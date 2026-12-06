"use client";

import { useEffect } from "react";
import gsap from "gsap";
import { CustomEase } from "gsap/CustomEase";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

const motion = "(prefers-reduced-motion: no-preference)";
const desktop = "(min-width: 900px) and (min-height: 640px) and (pointer: fine)";

/** Where each tool chip sits before it joins its layer: x, y, turn. */
const scatter = [[-140, 90, -14], [60, 150, 9], [-40, 44, -6], [120, 110, 16], [-200, 170, -11], [30, 64, 7], [-90, 200, 12], [160, 36, -8], [-20, 120, 5]];

function animatePassage(section: HTMLElement) {
  const stage = section.querySelector<HTMLElement>(".passage-stage")!;
  const reel = stage.querySelector<HTMLElement>(".climb");
  const swap = stage.querySelector<HTMLElement>(".swap");
  const panels = Array.from((reel ?? swap)!.querySelectorAll<HTMLElement>(":scope > li, :scope > .side"));
  const weeks = Array.from(swap?.querySelectorAll(".weeks li") ?? []).slice(1);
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
    weeks.forEach((week, i) => week.classList.toggle("off", i > Math.round(progress * 4)));
  }
  // A process frame plays once, as it comes into view.
  function light(progress: number) {
    if (!reel || !distance) return;
    const reached = Math.round(progress * (panels.length - 1));
    panels.forEach((panel, i) => { if (i <= reached) panel.classList.add("on"); });
  }
  const trigger = ScrollTrigger.create({
    trigger: section, start: "top top", end: () => `+=${Math.max(distance, 1)}`,
    onRefreshInit: measure,
    onRefresh: (self) => render(self.progress),
    onToggle: (self) => { if (self.isActive) light(self.progress); },
    onUpdate: (self) => {
      render(self.progress);
      light(self.progress);
      if (drift && self.isActive) {
        drift(gsap.utils.clamp(-14, 14, -self.getVelocity() / 150));
        settle.restart(true);
      }
    },
  });

  // Translate keyboard focus to the same vertical scroll coordinate as the
  // wheel. The clipped stage itself never becomes a second scroll container.
  function reveal(event: FocusEvent) {
    const index = panels.findIndex((panel) => panel.contains(event.target as Node));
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
    weeks.forEach((week) => week.classList.remove("off"));
  };
}

/** Buttons lean a few pixels toward the pointer. */
function magnetise(button: HTMLElement, signal: AbortSignal) {
  button.addEventListener("pointermove", (event) => {
    const box = button.getBoundingClientRect();
    button.style.setProperty("--mx", `${gsap.utils.clamp(-7, 7, (event.clientX - box.left - box.width / 2) * 0.16)}px`);
    button.style.setProperty("--my", `${gsap.utils.clamp(-5, 5, (event.clientY - box.top - box.height / 2) * 0.22)}px`);
  }, { signal });
  button.addEventListener("pointerleave", () => {
    button.style.removeProperty("--mx");
    button.style.removeProperty("--my");
  }, { signal });
}

export default function Motion() {
  useEffect(() => {
    if (localStorage.getItem("tweak-still") === "1") return;
    gsap.registerPlugin(ScrollTrigger, SplitText, CustomEase);
    CustomEase.create("enter", ".16,1,.3,1");
    const mm = gsap.matchMedia();

    mm.add(`${motion} and ${desktop}`, () => {
      const cleanups = gsap.utils.toArray<HTMLElement>(".passage").map(animatePassage);
      const pointer = new AbortController();
      gsap.utils.toArray<HTMLElement>(".btn").forEach((button) => magnetise(button, pointer.signal));
      ScrollTrigger.refresh();
      return () => {
        pointer.abort();
        cleanups.forEach((cleanup) => cleanup());
      };
    });
    mm.add(motion, () => {
      const splits = gsap.utils.toArray<HTMLElement>("#build h2, #work h2, #price h2, .faq h2, #book h2")
        .map((heading) => SplitText.create(heading, {
          type: "lines", mask: "lines", autoSplit: true,
          onSplit: (split) => gsap.from(split.lines, {
            yPercent: 110, duration: 0.8, stagger: 0.1, ease: "enter",
            scrollTrigger: { trigger: heading, start: "top 85%", once: true },
          }),
        }));

      // Scattered, grey tools join their layer as its line arrives.
      const phone = innerWidth < 760 ? 0.4 : 1;
      const layers = gsap.utils.toArray<HTMLElement>(".layers li");
      let chip = 0;
      layers.forEach((layer, depth) => {
        const from = Array.from(layer.querySelectorAll(".chip"), () => scatter[chip++ % scatter.length]);
        layer.classList.add("wait");
        gsap.from(layer.querySelectorAll(".chip"), {
          x: (i) => from[i][0] * phone, y: (i) => from[i][1] * phone, rotation: (i) => from[i][2],
          duration: 0.9, stagger: 0.05, ease: "enter",
          scrollTrigger: { trigger: layer, start: "top 58%", once: true, onEnter: () => layer.classList.remove("wait") },
        });
        gsap.fromTo(layer.querySelector(".slab"), { y: 14 * (depth + 1) }, { y: -14 * (depth + 1), ease: "none",
          scrollTrigger: { trigger: layer, start: "top bottom", end: "bottom top", scrub: true },
        });
      });

      // Stacked layouts: each process frame plays as it scrolls in.
      const how = document.querySelector<HTMLElement>("#how")!;
      const reel = how.querySelector<HTMLElement>(".climb")!;
      reel.classList.add("staged");
      const frames = gsap.utils.toArray<HTMLElement>(".climb li");
      frames.forEach((frame) => ScrollTrigger.create({
        trigger: frame, start: "top 72%", once: true,
        onEnter: () => { if (!how.classList.contains("moving")) frame.classList.add("on"); },
      }));

      const comparison = document.querySelector<HTMLElement>(".comparison")!;
      const weeks = gsap.utils.toArray<HTMLElement>(".weeks li").slice(1);
      ScrollTrigger.create({
        trigger: ".weeks", start: "top 80%", end: "top 35%",
        onUpdate: (self) => {
          if (comparison.classList.contains("moving")) return;
          weeks.forEach((week, i) => week.classList.toggle("off", i > Math.round(self.progress * 4)));
        },
      });
      gsap.fromTo(".system", { y: 36 }, { y: -36, ease: "none",
        scrollTrigger: { trigger: ".side.clear", start: "top bottom", end: "bottom top", scrub: true },
      });

      gsap.from(".gets li", { x: -40, autoAlpha: 0, duration: 0.7, stagger: 0.05, ease: "enter",
        scrollTrigger: { trigger: ".gets", start: "top 80%", once: true },
      });

      // The four businesses clear from storm grey to colour.
      const like = document.querySelector<HTMLElement>(".like")!;
      like.classList.add("storm");
      ScrollTrigger.create({ trigger: like, start: "top 75%", once: true, onEnter: () => like.classList.remove("storm") });
      gsap.utils.toArray<HTMLElement>(".like li").forEach((photo, i) => {
        gsap.fromTo(photo, { y: i % 2 ? 26 : 12 }, { y: i % 2 ? -26 : -12, ease: "none",
          scrollTrigger: { trigger: like, start: "top bottom", end: "bottom top", scrub: true },
        });
      });
      // The tool row only drifts while it is on screen.
      const row = document.querySelector<HTMLElement>(".toolrow")!;
      row.classList.add("drift");
      ScrollTrigger.create({ trigger: row, toggleClass: "run" });

      gsap.utils.toArray<HTMLElement>(".rule").forEach((rule) => {
        gsap.from(rule, { scaleX: 0, transformOrigin: "left", duration: 0.8, ease: "enter",
          scrollTrigger: { trigger: rule, start: "top 90%", once: true },
        });
      });
      gsap.timeline({ scrollTrigger: { trigger: ".fig", start: "top 90%", once: true } })
        .to(".fig i", { scaleX: 1, transformOrigin: "right", duration: 0.32, ease: "power2.inOut" })
        .to(".fig i", { scaleX: 0, transformOrigin: "left", duration: 0.48, ease: "enter" });

      return () => {
        splits.forEach((split) => split.revert());
        layers.forEach((layer) => layer.classList.remove("wait"));
        reel.classList.remove("staged");
        frames.forEach((frame) => frame.classList.remove("on"));
        weeks.forEach((week) => week.classList.remove("off"));
        like.classList.remove("storm");
        row.classList.remove("drift", "run");
      };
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
