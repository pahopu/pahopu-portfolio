"use client";
/* eslint-disable @next/next/no-img-element -- art-directed <picture> with pictures already sized for it */

import boat from "@/assets/hero-night/boat.webp";
import mist from "@/assets/hero-night/mist.webp";
import moon from "@/assets/hero-night/moon.webp";
import phone from "@/assets/hero-night/phone.webp";
import tablet from "@/assets/hero-night/tablet.webp";
import wide from "@/assets/hero-night/wide.webp";
import { mulberry32 } from "@/lib/prng";
import { cn } from "@/lib/utils";
import type { StaticImageData } from "next/image";
import { useEffect, useRef, useState } from "react";
import css from "./hero-night-sky.module.css";

/* Sized, so that nothing shifts when it loads */
const Picture = ({ of }: { of: StaticImageData }) => <img src={of.src} width={of.width} height={of.height} alt="" />;

/* Gold, pale blue and small round stars, in two bands: left and right of the text column. */
const STARS = [0, 1].map((side) => {
  const rnd = mulberry32(812 + side);
  return Array.from({ length: 15 }, (_, i) => {
    const pointed = i % 5 === 1 || i % 5 === 3;
    const star = {
      left: 5 + rnd() * 88,
      top: ((i + rnd() * 0.8) / 15) * 96,
      kind: i % 5 === 1 ? 0 : i % 5 === 3 ? 1 : 2,
      size: pointed ? 11 + rnd() * 9 : 3 + rnd() * 2.5,
      duration: 3 + rnd() * 3,
      delay: rnd() * 4,
    };
    const hidden = side ? star.top > 74 : (star.top > 8 && star.top < 44) || star.top > 58;
    return { ...star, hidden };
  });
});

/* Dark-theme hero artwork, painted by scripts/hero-night: a still bay at night, a thin moon, and a paper
   boat with a lamp inside it. Only the dark hero renders it, so the light theme never loads the pictures. */
export const HeroNightSky = () => {
  const ref = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);

  /* The scene fades in once it is whole; until then the hero shows its plain gradient. */
  useEffect(() => {
    let current = true;
    Promise.allSettled(Array.from(ref.current!.querySelectorAll("img"), (img) => img.decode())).then(() => current && setReady(true));
    return () => {
      current = false;
    };
  }, []);

  return (
    <div ref={ref} className={cn(css.scene, ready && css.ready)} aria-hidden>
      <picture>
        <source media="(max-width: 599px)" srcSet={phone.src} />
        <source media="(max-width: 1023px), (max-aspect-ratio: 1/1)" srcSet={tablet.src} />
        <img src={wide.src} alt="" className={css.backdrop} />
      </picture>

      {STARS.map((band, side) => (
        <div key={side} className={css.stars}>
          {band.map((s, i) => (
            <span
              key={i}
              className={cn(css.star, "star-twinkle", s.hidden && css.hidden)}
              style={{
                left: `${s.left}%`,
                top: `${s.top}%`,
                width: s.size,
                backgroundPositionX: `${s.kind * 50}%`,
                animationDelay: `${s.delay}s`,
                ["--twinkle-duration" as string]: `${s.duration}s`,
                ["--twinkle-min" as string]: 0.45,
                ["--twinkle-max" as string]: 0.95,
              }}
            />
          ))}
        </div>
      ))}

      <div className={css.stage}>
        <div className={cn(css.piece, css.moon)}>
          <div className={css.rise}><Picture of={moon} /></div>
        </div>
        <div className={cn(css.piece, css.mistNear)}>
          <div className="mist-drift"><Picture of={mist} /></div>
        </div>
        <div className={cn(css.piece, css.mistFar)}>
          <div className="mist-drift" style={{ animationDelay: "-20s" }}><Picture of={mist} /></div>
        </div>
        <div className={cn(css.piece, css.boat)}>
          <div className="boat-drift"><Picture of={boat} /></div>
        </div>
      </div>
      <div className={css.tooth} />
    </div>
  );
};
