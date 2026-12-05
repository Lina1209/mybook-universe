"use client";
import { useEffect } from "react";
import { trackView } from "../lib/views";

export default function ViewTracker({ slug, title }: { slug: string; title: string }) {
  useEffect(() => {
    trackView(slug, title);
  }, [slug, title]);
  return null;
}
