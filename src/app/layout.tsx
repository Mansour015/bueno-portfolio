import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "bueno — Hotel holiday photography",
  description: "Cinematic holiday photography for tourists and families staying at hotels.",
  openGraph: {
    title: "bueno — Hotel holiday photography",
    description: "Your holiday. Your story. Captured by Bueno.",
    type: "website",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
