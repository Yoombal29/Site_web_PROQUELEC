
import React, { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import useEmblaCarousel from "embla-carousel-react";
import { ArrowRight, ChevronLeft, ChevronRight, Loader2 } from "lucide-react";
import { useHomeSlides } from "@/hooks/useHomeData";

/* ─────────────────────────────────────────────────────────
   Types
───────────────────────────────────────────────────────── */
interface HeroBannerProps {
  slides?: any[];
  autoplayInterval?: number;
  styles?: React.CSSProperties;
  headline?: string;
  subheadline?: string;
  badgeText?: string;
  ctaLabel?: string;
  ctaHref?: string;
  secondaryCtaLabel?: string;
  secondaryCtaHref?: string;
  accentColor?: string;
  showStats?: boolean;
}

/* ─────────────────────────────────────────────────────────
   Animated word cycle
───────────────────────────────────────────────────────── */
const ROTATING_WORDS = ["Sécurité", "Qualité", "Performance", "Conformité"];

const DEFAULT_SLIDES = [
  {
    id: 'default-hero',
    badge: 'Excellence normative électrique',
    title: "L'excellence électrique au Sénégal",
    subtitle:
      "PROQUELEC accompagne les ménages, professionnels et collectivités pour des installations électriques sûres, conformes et durables.",
    description: '',
    background_url: '',
    cta_text: 'Découvrir PROQUELEC',
    cta_link: '/about',
    secondary_cta_text: 'Nous contacter',
    secondary_cta_link: '/contact',
    display_order: 0,
  },
] as const;

const RotatingWord = () => {
  const [index, setIndex] = useState(0);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const id = setInterval(() => {
      setVisible(false);
      setTimeout(() => {
        setIndex(i => (i + 1) % ROTATING_WORDS.length);
        setVisible(true);
      }, 300);
    }, 2600);
    return () => clearInterval(id);
  }, []);

  return (
    <span
      className="text-amber-400 inline-block transition-all duration-300"
      style={{ opacity: visible ? 1 : 0, transform: visible ? "translateY(0)" : "translateY(-8px)" }}
    >
      {ROTATING_WORDS[index]}
    </span>
  );
};

/* ─────────────────────────────────────────────────────────
   Main component
───────────────────────────────────────────────────────── */
export const HeroBanner: React.FC<HeroBannerProps> = ({
  slides: propSlides,
  autoplayInterval = 8000,
  styles,
  headline,
  subheadline,
  badgeText,
  ctaLabel,
  ctaHref,
  secondaryCtaLabel,
  secondaryCtaHref,
  accentColor = "#f59e0b",
}) => {
  const { data: dbSlides, isLoading } = useHomeSlides();
  const slides =
    propSlides && propSlides.length > 0
      ? propSlides
      : dbSlides && dbSlides.length > 0
        ? dbSlides
        : DEFAULT_SLIDES;

  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true });
  const [selectedIndex, setSelectedIndex] = useState(0);

  const hasBuilderOverride = !!(headline || subheadline || ctaLabel);

  const scrollPrev = useCallback(() => emblaApi?.scrollPrev(), [emblaApi]);
  const scrollNext = useCallback(() => emblaApi?.scrollNext(), [emblaApi]);

  const onSelect = useCallback(() => {
    if (!emblaApi) return;
    setSelectedIndex(emblaApi.selectedScrollSnap());
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    onSelect();
    emblaApi.on("select", onSelect);
    const interval = setInterval(() => emblaApi.scrollNext(), autoplayInterval);
    return () => {
      clearInterval(interval);
      emblaApi.off("select", onSelect);
    };
  }, [emblaApi, onSelect, autoplayInterval]);

  if (isLoading && !propSlides) {
    return (
      <div className="relative h-[min(92vh,820px)] min-h-[560px] bg-[#020b1a] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 pointer-events-none bg-gradient-to-br from-[#054393]/40 via-transparent to-transparent" />
        <Loader2 className="w-7 h-7 text-amber-400 animate-spin" />
      </div>
    );
  }

  if (!slides || slides.length === 0) return null;

  return (
    <div className="relative overflow-hidden bg-[#020b1a]" style={styles}>
      <div ref={emblaRef} className="overflow-hidden">
        <div className="flex">
          {slides.map((slide, index) => {
            const isActive = selectedIndex === index;

            const title     = (hasBuilderOverride && index === 0) ? headline    : slide.title;
            const subtitle  = (hasBuilderOverride && index === 0) ? subheadline : slide.subtitle;
            const badge     = (hasBuilderOverride && index === 0 && badgeText)  ? badgeText   : slide.badge;
            const ctaTxt    = (hasBuilderOverride && index === 0 && ctaLabel)   ? ctaLabel    : slide.cta_text;
            const ctaLink   = (hasBuilderOverride && index === 0 && ctaHref)    ? ctaHref     : slide.cta_link;
            const secCtaTxt = (hasBuilderOverride && index === 0 && secondaryCtaLabel) ? secondaryCtaLabel : slide.secondary_cta_text;
            const secCtaLnk = (hasBuilderOverride && index === 0 && secondaryCtaHref)  ? secondaryCtaHref  : slide.secondary_cta_link;

            return (
              <div
                key={slide.id || index}
                className="relative flex-[0_0_100%] h-[min(92vh,820px)] min-h-[560px] flex items-center"
              >
                <div className="absolute inset-0 overflow-hidden">
                  {slide.background_url && (
                    <div
                      className="absolute inset-0 bg-cover bg-center transition-transform ease-out"
                      style={{
                        backgroundImage: `url(${slide.background_url})`,
                        transitionDuration: '10000ms',
                        transform: isActive ? "scale(1.03)" : "scale(1.08)",
                      }}
                    />
                  )}

                  <div className="absolute inset-0 bg-[#020b1a]/75" />
                  <div className="absolute inset-0 bg-gradient-to-r from-[#020b1a] via-[#020b1a]/80 to-[#020b1a]/35" />
                  <div className="absolute bottom-0 left-0 right-0 h-36 bg-gradient-to-t from-[#054393] to-transparent pointer-events-none z-10" />
                  <div
                    className="absolute right-0 top-0 bottom-0 w-[40%] pointer-events-none"
                    style={{ background: `linear-gradient(135deg, transparent 0%, ${accentColor}0a 100%)` }}
                  />
                  <div className="absolute top-[-10%] left-[8%] w-[420px] h-[420px] bg-proqblue/10 rounded-full blur-[120px]" />
                </div>

                <div className="relative z-10 container mx-auto px-6 md:px-12 lg:px-20 py-24">
                  <div className="max-w-3xl">
                    {badge && (
                      <div
                        className={`mb-8 transition-all duration-700 ${
                          isActive ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"
                        }`}
                        style={{ transitionDelay: "100ms" }}
                      >
                        <span className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-amber-400 bg-amber-400/10 border border-amber-400/20 rounded-md px-3.5 py-1.5">
                          <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                          {badge}
                        </span>
                      </div>
                    )}

                    <h1
                      className={`font-display text-4xl sm:text-5xl md:text-6xl lg:text-[4.25rem] font-bold leading-[1.05] tracking-tight mb-6 text-white transition-all duration-1000 ${
                        isActive ? "opacity-100 translate-y-0" : "opacity-0 translate-y-12"
                      }`}
                      style={{ transitionDelay: "250ms" }}
                    >
                      {(title || "").includes("|") ? (
                        (title || "").split("|").map((part: string, i: number) => (
                          <span key={i} className={i % 2 === 1 ? "text-amber-400" : "text-white"}>
                            {part.trim()}{" "}
                          </span>
                        ))
                      ) : title ? (
                        <>
                          <span className="text-white">
                            {(title || "").split(" ").slice(0, -2).join(" ")}{" "}
                          </span>
                          <span className="text-amber-400">
                            {(title || "").split(" ").slice(-2).join(" ")}
                          </span>
                        </>
                      ) : (
                        <>
                          L&apos;excellence électrique au <RotatingWord />
                        </>
                      )}
                    </h1>

                    {(subtitle || slide.description) && (
                      <p
                        className={`text-base md:text-lg text-white/65 max-w-xl mb-10 leading-relaxed transition-all duration-1000 ${
                          isActive ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
                        }`}
                        style={{ transitionDelay: "450ms" }}
                      >
                        {subtitle || slide.description}
                      </p>
                    )}

                    <div
                      className={`flex flex-wrap gap-3 transition-all duration-1000 ${
                        isActive ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
                      }`}
                      style={{ transitionDelay: "650ms" }}
                    >
                      {ctaTxt && (
                        <Link
                          to={ctaLink || "/contact"}
                          className="group inline-flex items-center gap-2.5 px-7 py-3.5 rounded-xl font-semibold text-sm transition-all hover:brightness-110 active:scale-[0.98]"
                          style={{ backgroundColor: accentColor, color: "#020b1a" }}
                        >
                          {ctaTxt}
                          <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                        </Link>
                      )}
                      {secCtaTxt && (
                        <Link
                          to={secCtaLnk || "#"}
                          className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl font-medium text-sm border border-white/15 text-white/80 hover:bg-white/[0.08] hover:text-white hover:border-white/25 transition-all"
                        >
                          {secCtaTxt}
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {slides.length > 1 && (
        <>
          <button
            onClick={scrollPrev}
            className="absolute left-5 top-1/2 -translate-y-1/2 w-10 h-10 rounded-xl bg-white/5 hover:bg-white/[0.12] text-white/55 hover:text-white transition-all backdrop-blur-md z-20 hidden md:flex items-center justify-center border border-white/[0.08] group"
            title="Précédent"
          >
            <ChevronLeft size={18} className="group-hover:-translate-x-0.5 transition-transform" />
          </button>
          <button
            onClick={scrollNext}
            className="absolute right-5 top-1/2 -translate-y-1/2 w-10 h-10 rounded-xl bg-white/5 hover:bg-white/[0.12] text-white/55 hover:text-white transition-all backdrop-blur-md z-20 hidden md:flex items-center justify-center border border-white/[0.08] group"
            title="Suivant"
          >
            <ChevronRight size={18} className="group-hover:translate-x-0.5 transition-transform" />
          </button>
        </>
      )}

      {slides.length > 1 && (
        <div className="absolute bottom-7 left-1/2 -translate-x-1/2 flex items-center gap-2 z-20">
          {slides.map((_, i) => (
            <button
              key={i}
              onClick={() => emblaApi?.scrollTo(i)}
              className={`rounded-full transition-all duration-500 ${
                selectedIndex === i
                  ? "w-7 h-1.5 bg-amber-400"
                  : "w-1.5 h-1.5 bg-white/25 hover:bg-white/50"
              }`}
              title={`Diapositive ${i + 1}`}
            />
          ))}
        </div>
      )}
    </div>
  );
};
