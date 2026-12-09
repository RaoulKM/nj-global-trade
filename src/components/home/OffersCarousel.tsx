"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { Children, useCallback, useEffect, useRef, useState, type KeyboardEvent, type MouseEvent, type PointerEvent, type ReactNode } from "react";
import { cn } from "@/lib/utils";

type Props = {
  children: ReactNode;
  /** Nom du carrousel pour les lecteurs d'écran (ex. « Offres Sourcing ») */
  label: string;
  prevLabel: string;
  nextLabel: string;
};

const reducedMotion = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Carrousel des formules (page /tarifs)
 * - défilement natif avec aimantation (swipe au doigt, trackpad, molette + Maj)
 * - glisser à la souris sur ordinateur
 * - flèches, points et touches ← → du clavier
 * - si toutes les cartes tiennent à l'écran : affichage centré, sans commandes
 */
export function OffersCarousel({ children, label, prevLabel, nextLabel }: Props) {
  const slides = Children.toArray(children);
  const trackRef = useRef<HTMLDivElement>(null);
  const [state, setState] = useState({ page: 0, pages: 1, canPrev: false, canNext: false, overflow: false });

  // Largeur d'un pas = largeur d'une carte + l'espace entre deux cartes
  const step = useCallback(() => {
    const track = trackRef.current;
    const first = track?.children[0] as HTMLElement | undefined;
    if (!track || !first) return 1;
    const gap = parseFloat(getComputedStyle(track).columnGap || "0") || 0;
    return first.offsetWidth + gap;
  }, []);

  const measure = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    const s = step();
    const max = track.scrollWidth - track.clientWidth;
    const overflow = max > 4;
    const visible = Math.max(1, Math.round((track.clientWidth + 1) / s));
    const pages = overflow ? Math.max(1, slides.length - visible + 1) : 1;
    const page = Math.min(pages - 1, Math.round(track.scrollLeft / s));
    setState({ page, pages, overflow, canPrev: track.scrollLeft > 4, canNext: track.scrollLeft < max - 4 });
  }, [step, slides.length]);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    measure();
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(measure);
    };
    track.addEventListener("scroll", onScroll, { passive: true });
    const ro = new ResizeObserver(measure);
    ro.observe(track);
    return () => {
      track.removeEventListener("scroll", onScroll);
      ro.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [measure]);

  const scrollToPage = useCallback(
    (page: number) => {
      trackRef.current?.scrollTo({ left: page * step(), behavior: reducedMotion() ? "auto" : "smooth" });
    },
    [step],
  );

  const go = (dir: number) => scrollToPage(Math.max(0, Math.min(state.pages - 1, state.page + dir)));

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      go(1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      go(-1);
    }
  };

  // Glisser à la souris (le tactile utilise le défilement natif)
  const drag = useRef({ active: false, moved: false, startX: 0, startLeft: 0 });
  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    const track = trackRef.current;
    if (e.pointerType !== "mouse" || e.button !== 0 || !track || !state.overflow) return;
    drag.current = { active: true, moved: false, startX: e.clientX, startLeft: track.scrollLeft };
  };
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const track = trackRef.current;
    const d = drag.current;
    if (!d.active || !track) return;
    const dx = e.clientX - d.startX;
    if (!d.moved && Math.abs(dx) > 6) {
      d.moved = true;
      track.setPointerCapture(e.pointerId);
      track.style.scrollSnapType = "none";
      track.style.cursor = "grabbing";
    }
    if (d.moved) track.scrollLeft = d.startLeft - dx;
  };
  const endDrag = () => {
    const track = trackRef.current;
    const d = drag.current;
    if (!d.active || !track) return;
    d.active = false;
    if (!d.moved) return;
    track.style.cursor = "";
    // Se cale sur la carte la plus proche
    const target = Math.round(track.scrollLeft / step());
    track.style.scrollSnapType = "";
    scrollToPage(Math.max(0, Math.min(state.pages - 1, target)));
  };
  // Après un glisser, on n'ouvre pas le lien sous la souris
  const onClickCapture = (e: MouseEvent) => {
    if (drag.current.moved) {
      e.preventDefault();
      e.stopPropagation();
      drag.current.moved = false;
    }
  };

  return (
    <div role="region" aria-roledescription="carrousel" aria-label={label}>
      <div className="relative">
        <div
          ref={trackRef}
          tabIndex={state.overflow ? 0 : -1}
          onKeyDown={onKeyDown}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onClickCapture={onClickCapture}
          className={cn(
            // py : place pour les badges, l'ombre et l'effet de survol des cartes
            "-mx-4 flex snap-x snap-mandatory gap-6 overflow-x-auto scroll-px-4 px-4 pb-6 pt-5 outline-none",
            "[scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
            "focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-4 focus-visible:ring-offset-cream rounded-[2rem]",
            state.overflow ? "md:cursor-grab" : "justify-center",
          )}
        >
          {slides.map((slide, i) => (
            <div
              key={i}
              role="group"
              aria-roledescription="diapositive"
              aria-label={`${i + 1} / ${slides.length}`}
              className="w-[86%] max-w-[26rem] shrink-0 snap-start sm:w-[calc(50%-12px)] lg:w-[calc(33.333%-16px)]"
            >
              {slide}
            </div>
          ))}
        </div>

        {/* Fondus sur les bords : indiquent qu'il reste des cartes */}
        <div
          aria-hidden
          className={cn(
            "pointer-events-none absolute inset-y-0 -left-4 w-10 bg-gradient-to-r from-cream to-transparent transition-opacity duration-300 sm:w-14",
            state.canPrev ? "opacity-100" : "opacity-0",
          )}
        />
        <div
          aria-hidden
          className={cn(
            "pointer-events-none absolute inset-y-0 -right-4 w-10 bg-gradient-to-l from-cream to-transparent transition-opacity duration-300 sm:w-14",
            state.canNext ? "opacity-100" : "opacity-0",
          )}
        />
      </div>

      {state.overflow && (
        <div className="mt-2 flex items-center justify-center gap-4">
          <button
            type="button"
            onClick={() => go(-1)}
            disabled={!state.canPrev}
            aria-label={prevLabel}
            className="flex size-12 items-center justify-center rounded-full bg-white text-ink shadow-card ring-1 ring-ink/10 transition hover:bg-brand-500 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-white"
          >
            <ChevronLeft className="size-5" aria-hidden />
          </button>

          <div className="flex items-center gap-1">
            {Array.from({ length: state.pages }, (_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => scrollToPage(i)}
                aria-label={`${i + 1} / ${state.pages}`}
                aria-current={i === state.page}
                className="flex min-h-11 items-center p-1"
              >
                <span
                  className={cn(
                    "block h-2.5 rounded-full transition-all duration-300",
                    i === state.page ? "w-7 bg-brand-500" : "w-2.5 bg-ink/20 hover:bg-ink/40",
                  )}
                />
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => go(1)}
            disabled={!state.canNext}
            aria-label={nextLabel}
            className="flex size-12 items-center justify-center rounded-full bg-white text-ink shadow-card ring-1 ring-ink/10 transition hover:bg-brand-500 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-white"
          >
            <ChevronRight className="size-5" aria-hidden />
          </button>
        </div>
      )}
    </div>
  );
}
