"use client";
import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");

/** Below-the-hero motion: headings rise word by word, cloud bands drift,
 *  the steps build up, and the "after" notes file themselves into line. */
export default function Motion() {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.registerPlugin(ScrollTrigger);
    let ctx: gsap.Context | undefined;
    const raf = requestAnimationFrame(() => {
      ctx = gsap.context(() => {
        document.querySelectorAll<HTMLElement>("main section:not(.stage) h2").forEach((h) => {
          if (!h.dataset.split) {
            const text = h.textContent ?? "";
            h.dataset.split = "1";
            h.innerHTML = `<span class="sr">${esc(text)}</span><span aria-hidden="true">${text
              .split(" ")
              .map((w) => `<span class="w"><span>${esc(w)}</span></span>`)
              .join(" ")}</span>`;
          }
          gsap.from(h.querySelectorAll(".w > span"), {
            yPercent: 115, duration: 1.1, ease: "expo.out", stagger: 0.06,
            scrollTrigger: { trigger: h, start: "top 88%", once: true },
          });
        });

        gsap.utils.toArray<HTMLElement>(".cloudband i").forEach((c, k) => {
          gsap.fromTo(c, { yPercent: -8, xPercent: k % 2 ? 4 : -4 }, {
            yPercent: 8, xPercent: k % 2 ? -4 : 4, ease: "none",
            scrollTrigger: { trigger: c.parentElement, start: "top bottom", end: "bottom top", scrub: true },
          });
        });

        const steps = gsap.utils.toArray<HTMLElement>(".climb li");
        gsap.from(steps, {
          y: (i) => 90 + i * 40, opacity: 0, stagger: 0.18, ease: "none",
          scrollTrigger: { trigger: ".climb", start: "top 88%", end: "top 30%", scrub: 0.8 },
        });
        steps.forEach((li) =>
          ScrollTrigger.create({ trigger: li, start: "top 62%", toggleClass: { targets: li, className: "lit" } }),
        );

        const filed = gsap.utils.toArray<HTMLElement>(".after li");
        gsap.from(filed, {
          x: (i) => [-160, 120, -90, 140][i % 4], y: (i) => [40, -30, 60, -20][i % 4],
          rotate: (i) => [-9, 7, -5, 10][i % 4], opacity: 0.35, ease: "power2.out", stagger: 0.08,
          scrollTrigger: { trigger: ".swap", start: "top 80%", end: "center 50%", scrub: 0.8 },
        });
      });
      ScrollTrigger.refresh();
    });
    return () => { cancelAnimationFrame(raf); ctx?.revert(); };
  }, []);
  return null;
}
