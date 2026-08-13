const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;

/** True only for public objects in this project's portfolio bucket. */
export function isSupabasePortfolioImage(src: string): boolean {
  if (!supabaseUrl) return false;
  try {
    const imageUrl = new URL(src);
    const projectUrl = new URL(supabaseUrl);
    return imageUrl.protocol === "https:"
      && imageUrl.hostname === projectUrl.hostname
      && imageUrl.pathname.startsWith("/storage/v1/object/public/portfolio/");
  } catch {
    return false;
  }
}
