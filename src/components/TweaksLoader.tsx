"use client";
// Renders the tweak panel only under `next dev`. In production builds NODE_ENV is "production",
// this returns null and the dynamic import is dropped from the bundle.
import dynamic from "next/dynamic";

const Tweaks = process.env.NODE_ENV === "development" ? dynamic(() => import("./Tweaks"), { ssr: false }) : null;

export default function TweaksLoader() {
  return Tweaks ? <Tweaks /> : null;
}
