"use client";

import Image, { type ImageProps } from "next/image";
import { useState } from "react";
import { cn } from "@/lib/utils";

/** next/image that eases in once decoded — avoids the hard "pop" of photos loading. */
export function FadeImage({ className, alt, ...props }: ImageProps) {
  const [loaded, setLoaded] = useState(false);
  return (
    <Image
      {...props}
      alt={alt}
      onLoad={() => setLoaded(true)}
      className={cn("transition-[opacity,scale,filter,transform] duration-[1100ms] ease-[var(--ease-gg)]", loaded ? "scale-100 opacity-100 blur-0" : "scale-[1.04] opacity-0 blur-sm", className)}
    />
  );
}
