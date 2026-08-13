import Link from "next/link";
import { logout } from "@/app/admin/actions";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  return <main className="admin-shell"><header className="admin-header"><Link className="wordmark" href="/admin">bueno<span>.</span></Link><nav aria-label="Admin navigation"><Link href="/admin">Dashboard</Link><Link href="/admin/portfolio">Portfolio</Link><Link href="/admin/reviews">Reviews</Link><Link href="/">View website</Link></nav><form action={logout}><button className="admin-logout">Log out</button></form></header><div className="admin-content">{children}</div></main>;
}
