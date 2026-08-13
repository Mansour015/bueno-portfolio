import Image from "next/image";
import Link from "next/link";
import { BulkPortfolioUpload, DeletePortfolioButton, ImportWebsitePhotographs, PortfolioForm } from "@/components/admin-forms";
import { homepage } from "@/content/homepage";
import { requireAdmin } from "@/lib/supabase/auth";
import { getPortfolioPublicUrl } from "@/lib/supabase/repositories";
import { isSupabasePortfolioImage } from "@/lib/supabase/image";
import type { PortfolioImage } from "@/lib/supabase/types";

export default async function PortfolioPage({ searchParams }: { searchParams: Promise<{ edit?: string }> }) {
  const { supabase } = await requireAdmin(); const { edit } = await searchParams;
  const { data } = await supabase.from("portfolio_images").select("*").order("sort_order").order("created_at");
  const images = (data ?? []) as PortfolioImage[]; const editing = images.find((image) => image.id === edit);
  const legacy = new Set(homepage.portfolio.map((image) => `legacy/${image.src.split("/").pop()}`));
  const imported = images.filter((image) => legacy.has(image.storage_path)).length;
  return <><div className="admin-title"><p className="eyebrow">Portfolio</p><h1>Photographs</h1><p>Upload images, arrange their order, and choose what appears publicly.</p></div>
    {!editing ? <ImportWebsitePhotographs available={homepage.portfolio.length} imported={imported}/> : null}
    <div className="admin-manager">{editing ? <PortfolioForm item={editing}/> : <BulkPortfolioUpload/>}<section className="admin-list"><div className="admin-list-heading"><h2>All photographs</h2>{editing ? <Link href="/admin/portfolio">Cancel editing</Link> : null}</div>{images.length ? images.map((image) => { const src = getPortfolioPublicUrl(image.storage_path) ?? "/images/portfolio/3ae681bf-c543-41d8-97a5-e99b4716a8ae.jpg"; return <article className="admin-item" key={image.id}><Image src={src} alt={image.alt_text} width={120} height={90} unoptimized={isSupabasePortfolioImage(src)}/><div><h3>{image.title || "Untitled photograph"}</h3><p>#{image.sort_order} · {image.is_published ? "Published" : "Private"}{image.is_featured ? " · Featured" : ""}</p></div><div className="admin-item-actions"><Link href={`/admin/portfolio?edit=${image.id}`}>Edit</Link><DeletePortfolioButton id={image.id}/></div></article>; }) : <p className="admin-empty">No photographs yet. Add the first one using this form.</p>}</section></div></>;
}
