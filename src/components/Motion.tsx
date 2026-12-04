"use client";
import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

/*
 * Below-the-hero motion. Timings are Polpharma's, read from its source with REA
 * (research/award-motion-2026-12-04/rea-pass.md): line rise, hairline draw, blur-to-sharp,
 * a scrubbed 4-step stage with a progress arc, and a curtain hand-off into the booking section.
 * The past-work storm-to-clear wipe follows Huxley's scrubbed clip-path.
 * Reduced motion (or the "still" tweak) skips all of it: the page reads in its final state.
 */
const PIN = "(min-width: 900px) and (min-height: 640px)";

export default function Motion() {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || localStorage.getItem("tweak-still") === "1") return;
    gsap.registerPlugin(ScrollTrigger, SplitText);
    const mm = gsap.matchMedia();
    const splits: SplitText[] = [];
    const cleanups: (() => void)[] = [];
    let ctx: gsap.Context | undefined;

    const raf = requestAnimationFrame(() => {
      ctx = gsap.context(() => {
        // headings and intro lines rise line by line from behind a mask
        document
          .querySelectorAll<HTMLElement>("main section:not(.stage) :is(h2, .lede, .result), .book .intro p")
          .forEach((el) => {
            splits.push(
              SplitText.create(el, {
                type: "lines", mask: "lines", autoSplit: true,
                onSplit: (s) =>
                  gsap.from(s.lines, {
                    yPercent: 110, duration: 0.8, stagger: 0.1, ease: "expo.out",
                    scrollTrigger: { trigger: el, start: "top 80%", once: true },
                  }),
              }),
            );
          });

        // the three layers come into focus one after another, like cloud clearing
        gsap.from(".layers li", {
          filter: "blur(8px)", opacity: 0, y: 40, duration: 0.8, stagger: 0.11, ease: "power3.out", clearProps: "filter",
          scrollTrigger: { trigger: ".layers", start: "top 80%", once: true },
        });
        gsap.from(".diag", {
          filter: "blur(8px)", opacity: 0, y: "2.5rem", duration: 1.2, ease: "power3.out", clearProps: "filter",
          scrollTrigger: { trigger: ".diag", start: "top 80%", once: true },
        });

        // hairlines draw across
        gsap.utils.toArray<HTMLElement>(".rule").forEach((r) =>
          gsap.fromTo(r, { clipPath: "inset(0% 100% 0% 0%)" }, {
            clipPath: "inset(0% 0% 0% 0%)", duration: 1, ease: "power3.out",
            scrollTrigger: { trigger: r, start: "top 85%", once: true },
          }),
        );

        // past work: the storm wipes back to the Before side, clear sky under After
        const swap = document.querySelector<HTMLElement>(".swap");
        if (swap) {
          gsap.fromTo(swap, { "--wipe": 0 }, {
            "--wipe": 1, ease: "none",
            scrollTrigger: { trigger: swap, start: "top 75%", end: "top 15%", scrub: true },
          });
        }

        // booking slides up over the questions like a curtain
        const faq = document.querySelector<HTMLElement>(".faq");
        const book = document.querySelector<HTMLElement>("#book");
        if (faq && book) {
          const fit = () => { faq.style.top = `${Math.min(0, innerHeight - faq.offsetHeight)}px`; };
          faq.classList.add("held"); book.classList.add("over"); fit();
          addEventListener("resize", fit);
          gsap.fromTo(faq, { "--cover": 0 }, {
            "--cover": 1, ease: "none",
            scrollTrigger: { trigger: book, start: "top bottom", end: "top top", scrub: true },
          });
          cleanups.push(() => {
            removeEventListener("resize", fit);
            faq.classList.remove("held"); book.classList.remove("over"); faq.style.top = "";
          });
        }
      });

      const steps = gsap.utils.toArray<HTMLElement>(".climb li");
      // big screens: the steps hold still while an orange sun climbs the arc and lights each in turn
      mm.add(PIN, () => {
        const how = document.querySelector<HTMLElement>(".how");
        const path = how?.querySelector<SVGPathElement>(".lit-path");
        const sun = how?.querySelector<HTMLElement>(".sun");
        if (!how || !path || !sun) return;
        how.classList.add("run");
        const svg = path.ownerSVGElement!, box = svg.parentElement!;
        const paths = svg.querySelectorAll("path");
        let len = 0, now = 0;
        const set = (p: number) => {
          now = p;
          path.style.strokeDashoffset = `${len * (1 - p)}`;
          const pt = path.getPointAtLength(len * p);
          sun.style.left = `${pt.x}px`;
          sun.style.top = `${pt.y}px`;
          const k = Math.min(steps.length - 1, Math.floor(p * steps.length));
          steps.forEach((s, i) => s.classList.toggle("lit", i <= k));
        };
        // drawn in real pixels so the dash length and the sun's position agree at any screen size
        const layout = () => {
          const w = box.clientWidth, h = box.clientHeight;
          svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
          const d = `M0 ${h} C ${w * 0.33} ${h}, ${w * 0.64} ${h * 0.62}, ${w} 0`;
          paths.forEach((el) => el.setAttribute("d", d));
          len = path.getTotalLength();
          path.style.strokeDasharray = `${len}`;
          set(now);
        };
        layout();
        ScrollTrigger.addEventListener("refresh", layout);
        ScrollTrigger.create({ trigger: how, start: "top top", end: "bottom bottom", onUpdate: (s) => set(s.progress) });
        ScrollTrigger.refresh();
        return () => {
          ScrollTrigger.removeEventListener("refresh", layout);
          how.classList.remove("run");
          path.style.strokeDasharray = path.style.strokeDashoffset = "";
          steps.forEach((s) => s.classList.remove("lit"));
        };
      });
      // phones and short screens: each step lights as it scrolls past
      mm.add(`not all and ${PIN}`, () => {
        steps.forEach((li) =>
          ScrollTrigger.create({ trigger: li, start: "top 62%", toggleClass: { targets: li, className: "lit" } }),
        );
      });
      ScrollTrigger.refresh();
    });

    return () => {
      cancelAnimationFrame(raf);
      mm.revert();
      ctx?.revert();
      splits.forEach((s) => s.revert());
      cleanups.forEach((f) => f());
    };
  }, []);
  return null;
}
