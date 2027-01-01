"use client";
/* eslint-disable @next/next/no-img-element -- art-directed <picture> with pictures already sized for it */

import balloons from "@/assets/hero-day/day-balloons.webp";
import cloud from "@/assets/hero-day/day-cloud.webp";
import phone from "@/assets/hero-day/day-phone.webp";
import plane from "@/assets/hero-day/day-plane.webp";
import sun from "@/assets/hero-day/day-sun.webp";
import tablet from "@/assets/hero-day/day-tablet.webp";
import wide from "@/assets/hero-day/day-wide.webp";
import { cn } from "@/lib/utils";
import type { StaticImageData } from "next/image";
import { useEffect, useRef, useState } from "react";
import css from "./hero-day-sky.module.css";

/* Sized, so that nothing shifts when it loads */
const Picture = ({ of }: { of: StaticImageData }) => <img src={of.src} width={of.width} height={of.height} alt="" />;

/* Paper scraps: [which of the sprite's six, left %, top %, px, turn]. */
type Scraps = readonly (readonly [kind: number, left: number, top: number, size: number, turn: number])[];
const STRIP: Scraps = [[0, 7, 78, 21, -8], [5, 21, 26, 16, -14], [4, 42, 62, 13, 20], [3, 56, 10, 19, 12], [2, 81, 52, 14, 0], [1, 96, 56, 14, 24]];
const BY_SUN: Scraps = [[2, 77, 122, 13, 0], [1, 71, 153, 13, 24]];
const BY_CLOUD: Scraps = [[0, 42, -16, 23, 12], [1, -6, 2, 15, -30], [2, -3, 178, 13, 0]];

const Scrap = ({ of: [kind, left, top, size, turn], i }: { of: Scraps[number]; i: number }) => (
  <span
    className={cn(css.scrap, "ill-float")}
    style={{ left: `${left}%`, top: `${top}%`, width: size, rotate: `${turn}deg`, backgroundPositionX: `${kind * 20}%`, animationDelay: `${-i * 0.7}s` }}
  />
);

/* Light-theme hero artwork, painted by scripts/hero-day: the night hero's bay by day, with balloons and a paper
   plane. Only the light hero renders it, so the dark theme never loads the pictures. */
export const HeroDaySky = () => {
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
      <div className={css.stage}>
        <picture>
          <source media="(max-width: 599px)" srcSet={phone.src} />
          <source media="(max-width: 1279px), (max-aspect-ratio: 1/1)" srcSet={tablet.src} />
          <img src={wide.src} alt="" className={css.backdrop} />
        </picture>
        <div className={cn(css.piece, css.sun)}>
          <Picture of={sun} />
          <div className={css.near}>{BY_SUN.map((s, i) => <Scrap key={i} of={s} i={i} />)}</div>
        </div>
        <div className={cn(css.piece, css.cloud)}>
          <div className="cloud-drift"><Picture of={cloud} /></div>
          <div className={css.near}>{BY_CLOUD.map((s, i) => <Scrap key={i} of={s} i={i + 2} />)}</div>
        </div>
        <div className={cn(css.piece, css.balloons)}>
          <div className="balloon-sway"><Picture of={balloons} /></div>
        </div>
        <div className={cn(css.piece, css.plane)}>
          <div className="plane-drift"><Picture of={plane} /></div>
        </div>
      </div>
      <div className={css.strip}>{STRIP.map((s, i) => <Scrap key={i} of={s} i={i} />)}</div>
      <div className={css.tooth} />
    </div>
  );
};
