export type ProfileRole = "admin";

export interface Profile { id: string; role: ProfileRole; display_name: string | null; created_at: string; updated_at: string; }
export interface PortfolioImage { id: string; title: string | null; alt_text: string; category: string | null; storage_path: string; width: number | null; height: number | null; sort_order: number; is_featured: boolean; is_published: boolean; created_at: string; updated_at: string; }
export interface Review { id: string; reviewer_name: string; review_text: string; source: string | null; source_url: string | null; sort_order: number; is_featured: boolean; is_published: boolean; created_at: string; updated_at: string; }
export interface SiteContent { key: string; value: Record<string, unknown>; updated_at: string; }
