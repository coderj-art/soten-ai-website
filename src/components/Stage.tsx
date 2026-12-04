"use client";
import dynamic from "next/dynamic";
import { useEffect, useRef, useSyncExternalStore } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { beatAt, BOOKING_URL, CTA } from "@/lib/site";

const Slips = dynamic(() => import("./Slips"), { ssr: false });

const RM = "(prefers-reduced-motion: reduce)";
const watch = (cb: () => void) => {
  const m = matchMedia(RM);
  m.addEventListener("change", cb);
  return () => m.removeEventListener("change", cb);
};

/** The beat from which the sky has cleared and the text turns to ink. */
const CLEAR_FROM = 3;

export default function Stage() {
  const still = useSyncExternalStore(watch, () => matchMedia(RM).matches || localStorage.getItem("tweak-still") === "1", () => false);
  const root = useRef<HTMLElement>(null);
  const progress = useRef(0);
  useEffect(() => {
    const el = root.current!;
    if (still || innerHeight < 480) {
      el.classList.add("static");
      return () => el.classList.remove("static");
    }
    gsap.registerPlugin(ScrollTrigger);
    const beats = [...el.querySelectorAll<HTMLElement>(".beat")];
    el.classList.add("live");
    let now = -1;
    const show = (i: number) => {
      if (i === now) return;
      now = i;
      beats.forEach((b, k) => { b.classList.toggle("on", k === i); b.inert = k !== i; });
      const clear = i >= CLEAR_FROM;
      el.classList.toggle("clear", clear);
      document.documentElement.classList.toggle("sky-clear", clear);
    };
    show(0);
    const st = ScrollTrigger.create({
      trigger: el, start: "top top", end: "bottom bottom",
      onUpdate: (s) => { progress.current = s.progress; show(beatAt(s.progress, beats.length)); },
      onLeave: () => document.documentElement.classList.add("past-stage"),
      onEnterBack: () => document.documentElement.classList.remove("past-stage"),
    });
    const lenis = new Lenis({ anchors: true });
    lenis.on("scroll", ScrollTrigger.update);
    const raf = (t: number) => lenis.raf(t * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);
    return () => {
      st.kill(); gsap.ticker.remove(raf); lenis.destroy();
      el.classList.remove("live", "clear");
      document.documentElement.classList.remove("sky-clear", "past-stage");
      beats.forEach((b) => { b.classList.remove("on"); b.inert = false; });
    };
  }, [still]);
  return (
    <section ref={root} className="stage" aria-label="Introduction">
      <div className="pin">
        <Slips progress={progress} still={still} />
        <div className="beats">
          <div className="beat first on">
            <h1>Every question shouldn&apos;t have to come through you.</h1>
            <p className="sub">
              <span>You know where each job stands. Your team doesn&apos;t, so they ask you.</span>
              <span>We put what your business knows in one place they can ask.</span>
              <span>Then we can fix the job that eats your week.</span>
            </p>
            <div className="acts">
              <a className="btn" href="#book">{CTA}</a>
              <span className="why">Tell us where work keeps getting stuck.</span>
            </div>
          </div>
          <div className="beat">
            <h2>A quick question. Again.</h2>
            <p>Someone needs the latest update. A client is waiting (and the answer is in a chat from last week).</p>
            <p>Each question is small. Together, they make you the one every job has to pass through.</p>
          </div>
          <div className="beat">
            <h2>And when it gets busy, things slip.</h2>
            <p>A follow-up gets missed. A payment doesn&apos;t get chased. A warm lead goes quiet because nobody checked back in.</p>
          </div>
          <div className="beat">
            <h2>Start with the questions you already hear.</h2>
            <ul className="asks">
              <li>&ldquo;Where are we with this job?&rdquo;</li>
              <li>&ldquo;What did we agree with the client?&rdquo;</li>
              <li>&ldquo;How do we normally do this?&rdquo;</li>
            </ul>
            <p className="small">These are examples. What yours can answer depends on the records we can bring in. So first we find out what&apos;s there and what&apos;s missing.</p>
            <div className="acts">
              <a className="btn" href="#book">{CTA}</a>
              <span className="why">Tell us the question you hear most.</span>
            </div>
          </div>
        </div>
      </div>
      <noscript><a href={BOOKING_URL}>{CTA}</a></noscript>
    </section>
  );
}
