"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

export type Slide = {
  imageUrl: string;
  title: string;
  subtitle?: string;
  buttonText?: string;
  link?: string;
};

export default function HeroSlider({ slides }: { slides: Slide[] }) {
  const [index, setIndex] = useState(0);
  const count = slides.length;

  useEffect(() => {
    if (count < 2) return;
    const id = setInterval(() => setIndex((i) => (i + 1) % count), 6000);
    return () => clearInterval(id);
  }, [count]);

  if (count === 0) return null;
  const go = (n: number) => setIndex((n + count) % count);

  return (
    <section className="relative h-[280px] w-full overflow-hidden bg-navy sm:h-[380px] lg:h-[460px]" aria-roledescription="carousel">
      {slides.map((s, i) => (
        <div key={i} className={`absolute inset-0 transition-opacity duration-700 ${i === index ? "opacity-100" : "opacity-0"}`} aria-hidden={i !== index}>
          <img src={s.imageUrl} alt="" className="h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-navy/80 via-navy/40 to-transparent" />
          <div className="absolute inset-0 flex flex-col justify-center px-6 sm:px-12">
            <h2 className="max-w-md text-2xl font-bold text-white sm:text-4xl">{s.title}</h2>
            {s.subtitle && <p className="mt-2 max-w-md text-sm text-white/90 sm:text-base">{s.subtitle}</p>}
            {s.buttonText && s.link && (
              <Link href={s.link} className="btn-primary mt-4 w-fit">
                {s.buttonText}
              </Link>
            )}
          </div>
        </div>
      ))}

      <button aria-label="Previous slide" onClick={() => go(index - 1)} className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-white/80 px-3 py-2 text-navy">‹</button>
      <button aria-label="Next slide" onClick={() => go(index + 1)} className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-white/80 px-3 py-2 text-navy">›</button>

      <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-2">
        {slides.map((_, i) => (
          <button
            key={i}
            aria-label={`Go to slide ${i + 1}`}
            onClick={() => setIndex(i)}
            className={`h-2 w-2 rounded-full ${i === index ? "bg-gold" : "bg-white/60"}`}
          />
        ))}
      </div>
    </section>
  );
}
