"use server";

import { readFile } from "node:fs/promises";
import path from "node:path";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { homepage } from "@/content/homepage";
import { requireAdmin } from "@/lib/supabase/auth";

export type FormState = { error?: string; success?: string; fields?: Record<string, string> };
export type BatchResult = { success: number; failed: { name: string; reason: string }[]; message: string };
const imageTypes = new Set(["image/jpeg", "image/png", "image/webp"]);
const maxBytes = 10 * 1024 * 1024;
const batchLimit = 25;
const uuid = /^[0-9a-f]{8}-[0-9a-f-]{27}$/i;
const legacyPrefix = "legacy";

function text(form: FormData, name: string, required = false) { const value = String(form.get(name) ?? "").trim(); if (required && !value) throw new Error(`${name.replaceAll("_", " ")} is required.`); return value || null; }
function number(form: FormData, name: string) { const value = Number(String(form.get(name) ?? "0").trim()); if (!Number.isInteger(value) || value < 0 || value > 100000) throw new Error("Sort order must be a whole number from 0 to 100000."); return value; }
function fields(form: FormData) { return Object.fromEntries([...form.entries()].filter(([, value]) => typeof value === "string") as [string, string][]); }
function extension(file: File) { return file.type === "image/jpeg" ? "jpg" : file.type === "image/png" ? "png" : "webp"; }
function pathFor(id: string, file: File) { return `${id}/${crypto.randomUUID()}.${extension(file)}`; }
function cleanFilename(name: string) { const cleaned = name.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ").replace(/\s+/g, " ").trim(); return cleaned ? cleaned.charAt(0).toUpperCase() + cleaned.slice(1) : "Holiday photograph by Bueno"; }
function altText(title: string | null, name: string) { return title?.trim() || cleanFilename(name) || "Holiday photograph by Bueno"; }
function validateFile(file: File | null, required: boolean) { if (!file || !file.size) { if (required) throw new Error("Please choose a JPEG, PNG, or WebP image."); return null; } if (!imageTypes.has(file.type)) throw new Error("Unsupported file type. Use JPEG, PNG, or WebP."); if (file.size > maxBytes) throw new Error("File exceeds the 10 MB limit."); return file; }
function portfolioValues(form: FormData, filename = "") { const title = text(form, "title"); const suppliedAlt = text(form, "alt_text"); return { title, alt_text: suppliedAlt || altText(title, filename), category: text(form, "category"), sort_order: number(form, "sort_order"), is_featured: form.get("is_featured") === "on", is_published: form.get("is_published") === "on" }; }
function reviewValues(form: FormData) { const sourceUrl = text(form, "source_url"); if (sourceUrl) { try { const url = new URL(sourceUrl); if (!/^https?:$/.test(url.protocol)) throw new Error(); } catch { throw new Error("Source URL must begin with http:// or https://."); } } return { reviewer_name: text(form, "reviewer_name", true), review_text: text(form, "review_text", true), source: text(form, "source"), source_url: sourceUrl, sort_order: number(form, "sort_order"), is_featured: form.get("is_featured") === "on", is_published: form.get("is_published") === "on" }; }
function done() { revalidatePath("/"); revalidatePath("/admin"); revalidatePath("/admin/portfolio"); }
function storageReason(message: string) { if (/row-level security|permission|not authorized/i.test(message)) return "Storage permission denied. Confirm the new storage-policy migration has run."; if (/bucket/i.test(message)) return "The portfolio storage bucket is unavailable."; return "Storage upload failed."; }

async function createImage(supabase: Awaited<ReturnType<typeof requireAdmin>>["supabase"], file: File, values: Omit<ReturnType<typeof portfolioValues>, "sort_order"> & { sort_order: number }, storagePath?: string) {
  const id = crypto.randomUUID(); const objectPath = storagePath ?? pathFor(id, file);
  const { error: uploadError } = await supabase.storage.from("portfolio").upload(objectPath, file, { contentType: file.type, upsert: false });
  if (uploadError) { console.error("Portfolio storage upload failed", { code: uploadError.name, message: uploadError.message, size: file.size, type: file.type }); throw new Error(storageReason(uploadError.message)); }
  const { error: insertError } = await supabase.from("portfolio_images").insert({ id, storage_path: objectPath, ...values });
  if (insertError) { console.error("Portfolio database insert failed", { code: insertError.code, message: insertError.message }); await supabase.storage.from("portfolio").remove([objectPath]); throw new Error("Database record could not be created."); }
}

export async function uploadPortfolioBatch(form: FormData): Promise<BatchResult> {
  const { supabase } = await requireAdmin(); const files = form.getAll("images").filter((value): value is File => value instanceof File && value.size > 0);
  if (!files.length) return { success: 0, failed: [], message: "Choose at least one image." }; if (files.length > batchLimit) return { success: 0, failed: [], message: `Choose no more than ${batchLimit} images at a time.` };
  const { data: last } = await supabase.from("portfolio_images").select("sort_order").order("sort_order", { ascending: false }).limit(1).maybeSingle(); const start = (last?.sort_order ?? -1) + 1;
  const category = text(form, "category"); const isPublished = form.get("is_published") === "on"; const results: BatchResult = { success: 0, failed: [], message: "" };
  for (let index = 0; index < files.length; index += 1) { const file = files[index]; try { validateFile(file, true); const title = text(form, `title_${index}`); const suppliedAlt = text(form, `alt_text_${index}`); await createImage(supabase, file, { title, alt_text: suppliedAlt || altText(title, file.name), category, sort_order: start + index, is_published: isPublished, is_featured: false }); results.success += 1; } catch (error) { results.failed.push({ name: file.name, reason: error instanceof Error ? error.message : "Upload failed." }); } }
  if (results.success) done(); results.message = `${results.success} uploaded successfully${results.failed.length ? `, ${results.failed.length} failed.` : "."}`; return results;
}

export async function savePortfolio(_: FormState, form: FormData): Promise<FormState> { const saved = fields(form); try { const { supabase } = await requireAdmin(); const id = String(form.get("id") ?? ""); if (id && !uuid.test(id)) throw new Error("Invalid photograph."); const file = validateFile(form.get("image") as File | null, !id); const values = portfolioValues(form, file?.name ?? ""); if (!id) { await createImage(supabase, file!, values); done(); return { success: "Photograph added." }; }
  const { data: existing, error } = await supabase.from("portfolio_images").select("storage_path").eq("id", id).single(); if (error || !existing) throw new Error("Photograph not found."); let replacement: string | null = null; if (file) { replacement = pathFor(id, file); const { error: uploadError } = await supabase.storage.from("portfolio").upload(replacement, file, { contentType: file.type }); if (uploadError) throw new Error(storageReason(uploadError.message)); } const { error: updateError } = await supabase.from("portfolio_images").update({ ...values, ...(replacement ? { storage_path: replacement } : {}) }).eq("id", id); if (updateError) { if (replacement) await supabase.storage.from("portfolio").remove([replacement]); throw new Error("The photograph could not be updated."); } if (replacement) await supabase.storage.from("portfolio").remove([existing.storage_path]); done(); return { success: "Photograph saved." };
  } catch (error) { return { error: error instanceof Error ? error.message : "Unable to save photograph.", fields: saved }; } }

export async function importCurrentWebsitePhotographs(): Promise<BatchResult> { const { supabase } = await requireAdmin(); const sources = homepage.portfolio; const paths = sources.map((item) => `${legacyPrefix}/${path.basename(item.src)}`); const { data: existing } = await supabase.from("portfolio_images").select("storage_path").in("storage_path", paths); const known = new Set((existing ?? []).map((item) => item.storage_path)); const result: BatchResult = { success: 0, failed: [], message: "" };
  for (let index = 0; index < sources.length; index += 1) { const source = sources[index]; const filename = path.basename(source.src); const storagePath = `${legacyPrefix}/${filename}`; if (known.has(storagePath)) continue; try { const bytes = await readFile(path.join(process.cwd(), "public", "images", "portfolio", filename)); const mime = filename.endsWith(".png") ? "image/png" : filename.endsWith(".webp") ? "image/webp" : "image/jpeg"; const file = new File([bytes], filename, { type: mime }); await createImage(supabase, file, { title: source.label || cleanFilename(filename), alt_text: source.alt || altText(source.label, filename), category: null, sort_order: index, is_published: true, is_featured: false }, storagePath); result.success += 1; } catch (error) { result.failed.push({ name: filename, reason: error instanceof Error ? error.message : "Import failed." }); } }
  if (!result.failed.length) await supabase.from("site_content").upsert({ key: "portfolio_initialized", value: { initialized: true } }); if (result.success) done(); result.message = `${result.success} imported successfully${result.failed.length ? `, ${result.failed.length} failed.` : "."}`; return result; }

export async function deletePortfolio(form: FormData) { const { supabase } = await requireAdmin(); const id = String(form.get("id") ?? ""); if (!uuid.test(id)) return; const { data } = await supabase.from("portfolio_images").select("storage_path").eq("id", id).single(); const { error } = await supabase.from("portfolio_images").delete().eq("id", id); if (!error && data?.storage_path) await supabase.storage.from("portfolio").remove([data.storage_path]); if (!error) done(); }
export async function saveReview(_: FormState, form: FormData): Promise<FormState> { const saved = fields(form); try { const { supabase } = await requireAdmin(); const id = String(form.get("id") ?? ""); if (id && !uuid.test(id)) throw new Error("Invalid review."); const result = id ? await supabase.from("reviews").update(reviewValues(form)).eq("id", id) : await supabase.from("reviews").insert(reviewValues(form)); if (result.error) throw new Error("The review could not be saved."); revalidatePath("/"); revalidatePath("/admin/reviews"); return { success: id ? "Review saved." : "Review added." }; } catch (error) { return { error: error instanceof Error ? error.message : "Unable to save review.", fields: saved }; } }
export async function deleteReview(form: FormData) { const { supabase } = await requireAdmin(); const id = String(form.get("id") ?? ""); if (!uuid.test(id)) return; await supabase.from("reviews").delete().eq("id", id); revalidatePath("/"); revalidatePath("/admin/reviews"); }
export async function logout() { const { supabase } = await requireAdmin(); await supabase.auth.signOut(); redirect("/admin/login"); }
