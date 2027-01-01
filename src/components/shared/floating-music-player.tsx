"use client";

import { useMediaQuery } from "@/hooks/use-media-query";
import { getEmbedUrl, getTrack, getTrackUrl, type ThemeKey } from "@/lib/spotify";
import { cn } from "@/lib/utils";
import { type PanInfo, animate, motion, useDragControls, useMotionValue } from "framer-motion";
import { ExternalLink, Loader2, Music, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useTheme } from "next-themes";
import { useCallback, useEffect, useId, useRef, useState } from "react";

type Corner = "br" | "bl" | "tr" | "tl";

/** How long the embed gets to fire `load` before we offer a direct "Open in Spotify" link. */
const EMBED_TIMEOUT_MS = 8000;

// Panel comes AFTER the pill in the DOM (so Tab goes pill → panel); flex direction puts it visually
// above the pill in bottom corners and below it in top corners.
const CORNER_CLASS: Record<Corner, string> = {
  br: "bottom-6 right-6 flex-col-reverse items-end",
  bl: "bottom-6 left-6 flex-col-reverse items-start",
  tr: "top-20 right-6 flex-col items-end",
  tl: "top-20 left-6 flex-col items-start",
};

/* Phones, upright or sideways, have no free corner over the hero, so there the launcher is a round button docked
   in the header, left of the theme toggle and menu (above the header, under the menu sheet, which comes later in
   the DOM). From 640px the header's content is a centred 40rem column, from 768px a 48rem one with smaller icons;
   the button stays 8px from them. The panel hangs below it, shifted back to the screen's right margin. */
const PHONE_QUERY = "(max-width: 639px), (max-width: 1023px) and (max-height: 500px)";
const PHONE_CLASS = "top-2.5 right-[120px] sm:right-[calc(50%-12.5rem)] md:right-[calc(50%-17.5rem)] z-50";

/* Lightweight Spotify embed launcher. Nothing third-party is requested until the first click;
   after that the iframe stays mounted (hidden when collapsed) so a playing track keeps playing. */
export const FloatingMusicPlayer = () => {
  const t = useTranslations("player");
  const { resolvedTheme } = useTheme();
  const theme: ThemeKey = resolvedTheme === "dark" ? "dark" : "light";
  const track = getTrack(theme);

  const panelId = useId();
  const containerRef = useRef<HTMLDivElement>(null);
  const pillRef = useRef<HTMLButtonElement>(null);
  const isDraggingPlayerRef = useRef(false);

  const [corner, setCorner] = useState<Corner>("br");
  const [isExpanded, setIsExpanded] = useState(false);
  const [hasOpened, setHasOpened] = useState(false);
  // Track load/timeout per embed URL so a theme switch (new track) restarts the loading state
  const embedUrl = getEmbedUrl(theme);
  const [loadedUrl, setLoadedUrl] = useState<string | null>(null);
  const [timedOutUrl, setTimedOutUrl] = useState<string | null>(null);
  const isLoaded = loadedUrl === embedUrl;
  const hasTimedOut = timedOutUrl === embedUrl && !isLoaded;

  const dragX = useMotionValue(0);
  const dragY = useMotionValue(0);
  const controls = useDragControls();
  const isPhone = useMediaQuery(PHONE_QUERY);

  const close = useCallback(() => setIsExpanded(false), []);

  // On narrow screens the floating pill would sit on top of the contact fields (the form is as wide as the
  // screen), so it steps aside while the form is on screen. Still reachable: it returns on focus. The button
  // in the header covers nothing, so it stays.
  const [formInView, setFormInView] = useState(false);
  const overForm = formInView && !isPhone && !isExpanded;
  useEffect(() => {
    const form = document.querySelector("#contact form");
    if (!form || typeof IntersectionObserver === "undefined") return;
    const small = window.matchMedia("(min-width: 640px) and (max-width: 767px)");
    let visible = false;
    const sync = () => setFormInView(visible && small.matches);
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    observer.observe(form);
    small.addEventListener("change", sync);
    return () => {
      observer.disconnect();
      small.removeEventListener("change", sync);
    };
  }, []);

  // Offer a fallback if the embed never reports `load` (blocked, offline, slow network)
  useEffect(() => {
    if (!hasOpened || isLoaded) return;
    const id = setTimeout(() => setTimedOutUrl(embedUrl), EMBED_TIMEOUT_MS);
    return () => clearTimeout(id);
  }, [hasOpened, isLoaded, embedUrl]);

  // Close on outside click — skip during player drag
  useEffect(() => {
    if (!isExpanded) return;
    const handler = (e: MouseEvent | TouchEvent) => {
      if (isDraggingPlayerRef.current) return;
      const target = e.target as Element;
      // The theme toggle swaps the track in place, so it must not dismiss the panel
      if (target.closest?.("[data-keep-player-open]")) return;
      if (containerRef.current && !containerRef.current.contains(target)) close();
    };
    document.addEventListener("mousedown", handler);
    document.addEventListener("touchstart", handler);
    return () => {
      document.removeEventListener("mousedown", handler);
      document.removeEventListener("touchstart", handler);
    };
  }, [isExpanded, close]);

  // Escape dismisses the panel and hands focus back to the pill
  useEffect(() => {
    if (!isExpanded) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      close();
      pillRef.current?.focus();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [isExpanded, close]);

  const handleDragStart = useCallback(() => {
    isDraggingPlayerRef.current = true;
  }, []);

  const handleDragEnd = useCallback((_: PointerEvent, info: PanInfo) => {
    const isRight = info.point.x > window.innerWidth / 2;
    const isBottom = info.point.y - window.scrollY > window.innerHeight / 2;
    setCorner(`${isBottom ? "b" : "t"}${isRight ? "r" : "l"}` as Corner);
    animate(dragX, 0, { type: "spring", stiffness: 500, damping: 35 });
    animate(dragY, 0, { type: "spring", stiffness: 500, damping: 35 });
    setTimeout(() => { isDraggingPlayerRef.current = false; }, 100);
  }, [dragX, dragY]);

  const togglePanel = () => {
    if (isDraggingPlayerRef.current) return;
    setHasOpened(true);
    setIsExpanded((v) => !v);
  };

  return (
    <motion.div
      ref={containerRef}
      drag={!isPhone}
      dragMomentum={false}
      dragElastic={0.05}
      dragControls={controls}
      dragListener={false}
      style={{ x: dragX, y: dragY }}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      data-over-form={overForm ? "" : undefined}
      className={cn(
        "fixed flex gap-2.5 transition-opacity duration-200",
        isPhone ? PHONE_CLASS : ["z-40", CORNER_CLASS[corner]],
        overForm && "pointer-events-none opacity-0 focus-within:pointer-events-auto focus-within:opacity-100"
      )}
    >
      {/* Pill — also the drag handle */}
      <motion.button
        ref={pillRef}
        type="button"
        onPointerDown={(e) => { if (!isPhone) controls.start(e); }}
        onClick={togglePanel}
        whileHover={{ scale: 1.03 }}
        whileTap={{ scale: 0.97 }}
        aria-expanded={isExpanded}
        aria-controls={panelId}
        style={{ touchAction: isPhone ? "manipulation" : "none" }}
        className={cn(
          "select-none flex items-center rounded-full",
          isPhone
            ? "size-11 justify-center cursor-pointer"
            : "gap-2 pl-3 pr-3 h-9 max-md:h-11 min-w-0 cursor-grab active:cursor-grabbing",
          "bg-card/95 backdrop-blur-xl border shadow-lg transition-all duration-300",
          "outline-none focus-visible:ring-ring/50 focus-visible:ring-[3px]",
          isExpanded
            ? "border-primary/35 shadow-primary/10"
            : "border-border/60 shadow-black/5 hover:border-primary/25"
        )}
      >
        {!isPhone && <span className={cn("w-2 h-2 rounded-full shrink-0", isExpanded ? "bg-primary" : "bg-muted-foreground/35")} />}
        <span className={isPhone ? "sr-only" : "text-xs font-medium text-foreground/75 whitespace-nowrap max-w-[110px] truncate"}>
          {t("picks")}
        </span>
        {/* Our own drawn badge (no album art): the navbar star, in the active theme's colours. Alone in the
            header a second star would read as the logo, so phones get a music note. */}
        <span
          className="w-5 h-5 rounded-full shrink-0 flex items-center justify-center"
          style={{ backgroundColor: "var(--logo-bg)", color: "var(--logo-fg)" }}
          aria-hidden
        >
          {isPhone ? <Music size={11} strokeWidth={3} /> : <svg viewBox="0 0 24 24" width="11" height="11">
            <path
              d="M12 2L14.39 8.26L21 9.27L16.5 13.97L17.78 21L12 17.77L6.22 21L7.5 13.97L3 9.27L9.61 8.26Z"
              fill="currentColor" stroke="currentColor" strokeWidth="3" strokeLinejoin="round"
            />
          </svg>}
        </span>
      </motion.button>

      {hasOpened && (
        <section
          id={panelId}
          data-player-panel
          hidden={!isExpanded}
          aria-label={t("panel_label")}
          className={cn(
            // scrolls where a sideways phone is too short for it
            isPhone ? "absolute top-full -right-24 mt-4 max-h-[calc(100dvh-4.75rem)] overflow-y-auto" : "overflow-hidden",
            "w-[min(20rem,calc(100vw-3rem))] rounded-3xl bg-card/98 backdrop-blur-xl border border-border/50 shadow-2xl shadow-black/10 cursor-default animate-in fade-in-0 zoom-in-95 duration-200"
          )}
        >
          <div className="flex items-center justify-between px-4 pt-3 pb-1">
            <span className="text-xs font-bold uppercase tracking-widest text-primary-ink">♪ {track.ep}</span>
            <button
              type="button"
              onClick={() => { close(); pillRef.current?.focus(); }}
              className="p-1.5 -mr-1 rounded-full hover:bg-muted transition-colors text-muted-foreground hover:text-foreground cursor-pointer outline-none focus-visible:ring-ring/50 focus-visible:ring-[3px]"
              aria-label={t("close")}
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Official Spotify embed. Swapping `src` on theme change loads the other theme's
              track; the embed never autoplays (no autoplay param, no `allow="autoplay"`). */}
          <div className="px-3">
            {/* Fixed 152px box (the embed's own height) so loading → loaded never shifts layout */}
            <div className="relative h-[152px]" aria-busy={!isLoaded && !hasTimedOut}>
              <iframe
                src={embedUrl}
                title={t("iframe_title", { track: track.title })}
                width="100%"
                height="152"
                loading="lazy"
                allow="encrypted-media"
                onLoad={() => setLoadedUrl(embedUrl)}
                className="block rounded-xl border-0"
              />
              {/* Persistent polite live region: announces "Loading player", then the fallback */}
              <div aria-live="polite" className="absolute inset-0 pointer-events-none">
                {!isLoaded && !hasTimedOut && (
                  <div
                    data-testid="player-skeleton"
                    className="absolute inset-0 flex flex-col items-center justify-center gap-2 rounded-xl skeleton text-muted-foreground"
                  >
                    <Loader2 className="h-5 w-5 motion-safe:animate-spin" aria-hidden />
                    <span className="text-xs font-medium">{t("loading")}</span>
                  </div>
                )}
                {hasTimedOut && (
                  <div
                    data-testid="player-fallback"
                    className="pointer-events-auto absolute inset-0 flex flex-col items-center justify-center gap-2 rounded-xl bg-muted px-4 text-center"
                  >
                    <span className="text-xs text-muted-foreground">{t("timeout")}</span>
                    <a
                      href={getTrackUrl(theme)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full bg-primary px-3 py-1.5 text-xs font-bold text-primary-foreground outline-none focus-visible:ring-ring/50 focus-visible:ring-[3px]"
                    >
                      {t("open_spotify")} <ExternalLink className="h-3 w-3" aria-hidden />
                    </a>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="px-4 pt-2 pb-3 text-xs text-muted-foreground flex items-start justify-between gap-3">
            <span className="min-w-0 leading-snug">{t("credit_track", { track: track.title, artist: track.artist })}</span>
            <a
              href={getTrackUrl(theme)}
              target="_blank"
              rel="noopener noreferrer"
              className="shrink-0 inline-flex items-center gap-1 font-semibold text-primary-ink hover:underline underline-offset-2 rounded outline-none focus-visible:ring-ring/50 focus-visible:ring-[3px]"
            >
              {t("credit")} <ExternalLink className="h-3 w-3" aria-hidden />
            </a>
          </div>
        </section>
      )}
    </motion.div>
  );
};
