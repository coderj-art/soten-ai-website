"use client";
import { useEffect } from "react";
/** Draws each [data-draw] demo in once, when it first comes into view. */
export default function Reveal() {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const els = [...document.querySelectorAll("[data-draw]")];
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }),
      { threshold: 0.3 },
    );
    els.forEach((e) => { e.classList.add("wait"); io.observe(e); });
    return () => io.disconnect();
  }, []);
  return null;
}
