"use client";
import { useEffect, useRef, useState } from "react";
import { BOOKING_URL, CTA } from "@/lib/site";

export default function Booking() {
  const box = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); io.disconnect(); } }, { rootMargin: "600px" });
    io.observe(box.current!);
    return () => io.disconnect();
  }, []);
  return (
    <div className="cal" ref={box}>
      {near && <iframe title="Choose a time for your call" src={`${BOOKING_URL}?layout=month_view&theme=light`} loading="lazy" />}
      <p className="calalt">Calendar not loading? <a href={BOOKING_URL} target="_blank" rel="noopener noreferrer">{CTA} on Cal.com</a></p>
    </div>
  );
}
