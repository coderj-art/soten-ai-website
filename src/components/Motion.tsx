"use client";

import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

const motion = "(prefers-reduced-motion: no-preference)";
const desktop = "(min-width: 900px) and (min-height: 640px) and (pointer: fine)";

function animatePassage(section: HTMLElement) {
  const stage = section.querySelector<HTMLElement>(".passage-stage")!;
  const reel = stage.querySelector<HTMLElement>(".climb");
  const swap = stage.querySelector<HTMLElement>(".swap");
  const panels = Array.from((reel ?? swap)!.children) as HTMLElement[];
  const progressBar = stage.querySelector<HTMLElement>(".reel-progress span");
  let distance = 0;

  // Measure in the sideways layout. Large text or a short window can need
  // more room than a sticky stage allows. Leave that passage in reading order.
  function measure() {
    section.classList.add("moving");
    const fits = stage.offsetHeight <= window.innerHeight + 1;
    section.classList.toggle("moving", fits);
    distance = fits ? (reel ? panels.at(-1)!.offsetLeft - panels[0].offsetLeft : stage.clientWidth) : 0;
    section.style.setProperty("--travel", `${distance}px`);
    panels.forEach((panel) => {
      if (fits) panel.tabIndex = 0;
      else panel.removeAttribute("tabindex");
    });
  }
  measure();

  const move = reel && gsap.quickSetter(reel, "x", "px");
  const advance = progressBar && gsap.quickSetter(progressBar, "xPercent");
  const drift = reel && gsap.quickTo(reel, "--drift", { duration: 0.35, ease: "power3.out" });
  const settle = gsap.delayedCall(0.09, () => drift?.(0)).pause();

  function render(progress: number) {
    move?.(-distance * progress);
    advance?.((panels.length - 1) * 100 * progress);
    swap?.style.setProperty("--cut", `${100 * (1 - progress)}%`);
  }
  const trigger = ScrollTrigger.create({
    trigger: section, start: "top top", end: () => `+=${Math.max(distance, 1)}`,
    onRefreshInit: measure,
    onRefresh: (self) => render(self.progress),
    onUpdate: (self) => {
      render(self.progress);
      if (drift && self.isActive) {
        drift(gsap.utils.clamp(-14, 14, -self.getVelocity() / 150));
        settle.restart(true);
      }
    },
  });

  // Translate keyboard focus to the same vertical scroll coordinate as the
  // wheel. The clipped stage itself never becomes a second scroll container.
  function reveal(event: FocusEvent) {
    const index = panels.indexOf(event.target as HTMLElement);
    if (index < 0 || !distance) return;
    window.scrollTo({ top: trigger.start + distance * index / (panels.length - 1), behavior: "instant" });
  }
  function step(event: KeyboardEvent) {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    const current = panels.indexOf(event.target as HTMLElement);
    if (current < 0 || !distance) return;
    const next = panels[current + (event.key === "ArrowRight" ? 1 : -1)];
    if (next) {
      event.preventDefault();
      next.focus({ preventScroll: true });
    }
  }
  section.addEventListener("focusin", reveal);
  section.addEventListener("keydown", step);
  return () => {
    section.removeEventListener("focusin", reveal);
    section.removeEventListener("keydown", step);
    section.classList.remove("moving");
    section.style.removeProperty("--travel");
    panels.forEach((panel) => panel.removeAttribute("tabindex"));
    reel?.style.removeProperty("transform");
    reel?.style.removeProperty("--drift");
    progressBar?.style.removeProperty("transform");
    swap?.style.removeProperty("--cut");
  };
}

export default function Motion() {
  useEffect(() => {
    if (localStorage.getItem("tweak-still") === "1") return;
    gsap.registerPlugin(ScrollTrigger, SplitText);
    const mm = gsap.matchMedia();

    mm.add(`${motion} and ${desktop}`, () => {
      const cleanups = gsap.utils.toArray<HTMLElement>(".passage").map(animatePassage);
      ScrollTrigger.refresh();
      return () => cleanups.forEach((cleanup) => cleanup());
    });
    mm.add(motion, () => {
      const splits = gsap.utils.toArray<HTMLElement>("#build h2, #work h2, #price h2, .faq h2, #book h2")
        .map((heading) => SplitText.create(heading, {
          type: "lines", mask: "lines", autoSplit: true,
          onSplit: (split) => gsap.from(split.lines, {
            yPercent: 110, duration: 0.8, stagger: 0.1, ease: "expo.out",
            scrollTrigger: { trigger: heading, start: "top 85%", once: true },
          }),
        }));

      const plates = gsap.timeline({ scrollTrigger: {
        trigger: ".plates", start: "top bottom", end: "bottom 35%", scrub: true,
      } });
      plates.from(".terrain", { "--lift": "48%", ease: "none" }, 0)
        .from(".lens", { "--lift": "-48%", ease: "none" }, 0);

      gsap.utils.toArray<HTMLElement>(".rule").forEach((rule) => {
        gsap.from(rule, { scaleX: 0, transformOrigin: "left", duration: 0.8, ease: "power3.out",
          scrollTrigger: { trigger: rule, start: "top 90%", once: true },
        });
      });
      gsap.timeline({ scrollTrigger: { trigger: ".fig", start: "top 90%", once: true } })
        .to(".fig i", { scaleX: 1, transformOrigin: "right", duration: 0.32, ease: "power2.inOut" })
        .to(".fig i", { scaleX: 0, transformOrigin: "left", duration: 0.48, ease: "expo.out" });

      gsap.from(".book-view img", { scale: 1.2, yPercent: -4, ease: "none",
        scrollTrigger: { trigger: ".book-view", start: "clamp(top bottom)", end: "clamp(center center)", scrub: true },
      });
      return () => splits.forEach((split) => split.revert());
    });
    // A fragment can be resolved against the static page before hydration
    // adds scroll distance. Re-align it once the final layout is measurable.
    const fragment = location.hash;
    const target = document.getElementById(fragment.slice(1));
    const events = new AbortController();
    let frame = 0;
    if (target?.matches("#build, #how, #work, #price, #book")) {
      const cancel = () => events.abort();
      for (const event of ["wheel", "touchstart", "keydown", "pointerdown"]) {
        window.addEventListener(event, cancel, { passive: true, signal: events.signal });
      }
      const align = () => {
        void document.fonts.ready.then(() => {
          if (events.signal.aborted || location.hash !== fragment) return;
          frame = requestAnimationFrame(() => {
            if (!events.signal.aborted && location.hash === fragment) {
              target.scrollIntoView({ behavior: "instant" });
            }
            cancel();
          });
        });
      };
      if (document.readyState === "complete") align();
      else window.addEventListener("load", align, { once: true, signal: events.signal });
    }
    return () => {
      events.abort();
      cancelAnimationFrame(frame);
      mm.revert();
    };
  }, []);
  return null;
}
