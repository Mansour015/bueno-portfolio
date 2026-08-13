import "server-only";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { PortfolioImage, Review } from "@/lib/supabase/types";

export async function getPublishedPortfolioImages(): Promise<PortfolioImage[]> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return [];
  const { data, error } = await supabase.from("portfolio_images").select("*").eq("is_published", true).order("is_featured", { ascending: false }).order("sort_order").order("created_at");
  if (error) { console.error("Unable to load published portfolio images", error); return []; }
  return data as PortfolioImage[];
}

export async function getPublishedReviews(): Promise<Review[]> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return [];
  const { data, error } = await supabase.from("reviews").select("*").eq("is_published", true).order("is_featured", { ascending: false }).order("sort_order").order("created_at");
  if (error) { console.error("Unable to load published reviews", error); return []; }
  return data as Review[];
}

export async function isPortfolioInitialized(): Promise<boolean> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return false;
  const { data, error } = await supabase.from("site_content").select("value").eq("key", "portfolio_initialized").maybeSingle();
  if (error) {
    console.error(`Unable to read portfolio state (${error.code ?? "unknown"}): ${error.message || "no message returned"}`);
    return false;
  }
  return data?.value && typeof data.value === "object" && (data.value as { initialized?: unknown }).initialized === true;
}

export function getPortfolioPublicUrl(storagePath: string): string | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) return null;
  return `${url}/storage/v1/object/public/portfolio/${storagePath.split("/").map(encodeURIComponent).join("/")}`;
}
