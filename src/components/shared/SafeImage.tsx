"use client";

import Image, { type ImageProps } from "next/image";
import { useState } from "react";

const PLACEHOLDER = "/images/placeholders/image-unavailable.svg";

/**
 * next/image wrapper that falls back to a neutral placeholder when an image can't be loaded
 * (e.g. legacy /uploads/... URLs or deleted media).
 */
export function SafeImage({ src, alt, ...props }: ImageProps & { src: string }) {
  const legacy = typeof src === "string" && src.startsWith("/uploads/");
  const [failed, setFailed] = useState(false);
  const url = !src || legacy || failed ? PLACEHOLDER : src;
  return <Image {...props} src={url} alt={alt} unoptimized={url.endsWith(".svg")} onError={() => setFailed(true)} />;
}
