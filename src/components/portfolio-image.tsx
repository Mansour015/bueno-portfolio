"use client";

import Image from "next/image";
import { useState } from "react";
import { isSupabasePortfolioImage } from "@/lib/supabase/image";

export function PortfolioImage({ src, alt, width, height, sizes }: { src: string; alt: string; width: number; height: number; sizes: string }) {
  const [failed, setFailed] = useState(false);
  if (failed) return <div className="work-card__error" role="status">Photograph unavailable</div>;
  const unoptimized = isSupabasePortfolioImage(src);
  return <Image src={src} alt={alt} width={width} height={height} sizes={sizes} unoptimized={unoptimized} onError={() => { if (process.env.NODE_ENV === "development") console.warn("Portfolio image failed to load", src); setFailed(true); }} />;
}
