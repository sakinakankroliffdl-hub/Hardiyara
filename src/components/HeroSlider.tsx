import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';

export interface HeroSlide {
  id: string;
  eyebrow: string;
  badge: string;
  heading: string;
  description: string;
  ctaLabel: string;
  ctaTo: string;
  image: string;
  alt: string;
  accentBg: string;
}

const HERO_SLIDES: HeroSlide[] = [
  {
    id: 'slide-1',
    eyebrow: 'Hadiyara Signature · Premium Bags Online',
    badge: 'New Season Edit',
    heading: 'Buy Bags Online',
    description:
      'Discover stylish and premium bags for every occasion. Shop your favourite bags online and upgrade your everyday style.',
    ctaLabel: 'SHOP NOW',
    ctaTo: '/shop',
    image: '/src/assets/images/hadiyara_hero_gift_campaign_1797352910768.jpg',
    alt: 'Buy bags online at Hadiyara featuring a terracotta stylish handbag and luxury keepsake box',
    accentBg: 'from-[#FDF6F0] via-[#FFFFFF] to-[#F7E5D7]',
  },
  {
    id: 'slide-2',
    eyebrow: "Indian Craftsmanship · Women's Bags & Fashion Bags",
    badge: 'Handcrafted Heritage',
    heading: 'Buy Bags That Elevate Your Every Day Outfits.',
    description:
      "Hadiyara celebrates the beauty of Indian craftsmanship with a thoughtful collection of stylish bags. From ethnic to fashionable handbags, and college to playful kids' bags, every design brings together elegance, creativity and modern style. Buy bags online crafted to stand out.",
    ctaLabel: 'EXPLORE COLLECTION',
    ctaTo: '/shop',
    image: '/src/assets/images/hero_luxury_handbags_1795428522397.jpg',
    alt: "Buy bags online — Hadiyara handcrafted espresso leather tote and women's fashion bag",
    accentBg: 'from-[#FAF1E8] via-[#FFFFFF] to-[#F2DEC9]',
  },
  {
    id: 'slide-3',
    eyebrow: 'Journey Edit · Travel Bags',
    badge: 'Spacious & Refined',
    heading: 'Buy Bags Online That Earn Compliments Like No Other with HADIYARA',
    description:
      'Make every journey special with spacious, stylish and practical travel bags. Shop bags online to find your perfect travel companion.',
    ctaLabel: 'SHOP TRAVEL BAGS',
    ctaTo: '/shop?category=tote-bags',
    image: '/src/assets/images/bag_travel_duffel.jpg',
    alt: 'Buy bags online — Hadiyara jet-black pebbled leather travel bag with cognac straps',
    accentBg: 'from-[#F6EFEA] via-[#FFFFFF] to-[#ECC8AE]/45',
  },
  {
    id: 'slide-4',
    eyebrow: 'Daily Carry · Stylish Handbags',
    badge: 'Everyday Essentials',
    heading: 'Buy Bags Online – Everyday Essentials',
    description:
      "Discover fashionable and functional women's bags designed to make your everyday life easier and more stylish.",
    ctaLabel: 'DISCOVER NOW',
    ctaTo: '/shop?category=shoulder-bags',
    image: '/src/assets/images/bag_tote_espresso_1795428521859.jpg',
    alt: 'Buy bags online — structured dark espresso everyday tote handbag for work and daily essentials',
    accentBg: 'from-[#FDF6F0] via-[#FAF4EE] to-[#ECC8AE]/40',
  },
  {
    id: 'slide-5',
    eyebrow: 'Statement Silhouettes · Fashion Bags',
    badge: 'Signature Statement',
    heading: 'Buy Bags Online – Style That Speaks',
    description:
      'Express your personality with beautiful fashion bags and stylish handbags. Find your favourite style and carry confidence everywhere.',
    ctaLabel: 'SHOP COLLECTION',
    ctaTo: '/shop?category=handbags',
    image: '/src/assets/images/bag_handbag_ivory_1795428520193.jpg',
    alt: 'Buy bags online — sculpted alabaster ivory top-handle fashion handbag with brass lock',
    accentBg: 'from-[#FBF4EC] via-[#FFFFFF] to-[#F5E0CE]',
  },
  {
    id: 'slide-6',
    eyebrow: 'Curated For You · Shop Bags Online',
    badge: 'Lifestyle Curation',
    heading: 'Buy Bags Online – Find Your Perfect Match',
    description:
      'From everyday stylish handbags to spacious travel bags, explore a collection of premium bags online designed for your lifestyle.',
    ctaLabel: 'SHOP NOW',
    ctaTo: '/shop?sort=popularity',
    image: '/src/assets/images/promo_atelier_campaign_1795428520777.jpg',
    alt: 'Buy bags online — curated Hadiyara collection of handbags, totes and travel companions',
    accentBg: 'from-[#FDF6F0] via-[#FFFFFF] to-[#ECC8AE]/50',
  },
];

const AUTOPLAY_INTERVAL_MS = 5500;

export function HeroSlider() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);

  const totalSlides = HERO_SLIDES.length;

  const goToSlide = useCallback(
    (index: number) => {
      setActiveIndex(((index % totalSlides) + totalSlides) % totalSlides);
    },
    [totalSlides]
  );

  const goNext = useCallback(() => {
    goToSlide(activeIndex + 1);
  }, [activeIndex, goToSlide]);

  const goPrev = useCallback(() => {
    goToSlide(activeIndex - 1);
  }, [activeIndex, goToSlide]);

  useEffect(() => {
    if (isPaused) return;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % totalSlides);
    }, AUTOPLAY_INTERVAL_MS);

    return () => window.clearInterval(timer);
  }, [isPaused, totalSlides]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      goNext();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      goPrev();
    }
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLElement>) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLElement>) => {
    if (touchStartX.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const delta = touchStartX.current - endX;
    if (Math.abs(delta) > 45) {
      if (delta > 0) goNext();
      else goPrev();
    }
    touchStartX.current = null;
  };

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Hadiyara Featured Bag Collections"
      tabIndex={0}
      onKeyDown={handleKeyDown}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocus={() => setIsPaused(true)}
      onBlur={() => setIsPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="relative overflow-hidden border-b border-[#ECC8AE] bg-[#FDF6F0] focus:outline-none"
    >
      {/* Slide Track */}
      <div
        className="flex transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
        style={{ transform: `translate3d(-${activeIndex * 100}%, 0, 0)` }}
      >
        {HERO_SLIDES.map((slide, idx) => {
          const isActive = idx === activeIndex;
          const HeadingTag = idx === 0 ? 'h1' : 'h2';

          return (
            <div
              key={slide.id}
              role="group"
              aria-roledescription="slide"
              aria-label={`Slide ${idx + 1} of ${totalSlides}: ${slide.heading}`}
              aria-hidden={!isActive}
              className={`w-full shrink-0 bg-gradient-to-br ${slide.accentBg}`}
            >
              <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 items-stretch min-h-[540px] lg:min-h-[610px]">
                {/* Left Column: Crawlable Editorial Copy & CTA */}
                <div className="lg:col-span-6 px-6 sm:px-10 lg:px-14 py-10 sm:py-14 lg:py-20 flex flex-col justify-center order-2 lg:order-1">
                  <div
                    className={`transition-all duration-700 ease-out motion-reduce:transition-none ${
                      isActive ? 'opacity-100 translate-y-0' : 'opacity-40 translate-y-2'
                    }`}
                  >
                    <div className="flex flex-wrap items-center gap-3 mb-4">
                      <span className="inline-block px-3 py-1 bg-[#ECC8AE]/55 border border-[#C7765E]/30 text-[10.5px] tracking-[0.2em] uppercase font-semibold text-[#0A0A0A]">
                        {slide.badge}
                      </span>
                      <p className="text-[11px] sm:text-xs tracking-[0.2em] uppercase text-[#A65B45] font-semibold">
                        {slide.eyebrow}
                      </p>
                    </div>

                    <HeadingTag className="font-serif text-3xl sm:text-4xl lg:text-[50px] leading-[1.09] font-medium text-[#0A0A0A] mb-5">
                      {slide.heading.includes(' – ') ? (
                        <>
                          {slide.heading.split(' – ')[0]}
                          <span className="text-[#C7765E] font-sans font-normal mx-1.5" aria-hidden="true">
                            –
                          </span>
                          <span className="block sm:inline">{slide.heading.split(' – ')[1]}</span>
                        </>
                      ) : (
                        slide.heading
                      )}
                    </HeadingTag>

                    <p className="text-[15px] sm:text-base text-[#4A4A4A] leading-[1.75] mb-8 max-w-xl">
                      {slide.description}
                    </p>

                    <div className="flex flex-wrap items-center gap-4">
                      <Link
                        to={slide.ctaTo}
                        tabIndex={isActive ? 0 : -1}
                        className="group/btn px-7 py-3.5 bg-[#C7765E] text-white text-xs font-semibold tracking-[0.18em] uppercase hover:bg-[#0A0A0A] transition-all duration-300 inline-flex items-center gap-3 shadow-sm hover:shadow-md whitespace-nowrap"
                      >
                        <span>{slide.ctaLabel}</span>
                        <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover/btn:translate-x-1" />
                      </Link>
                      <span className="text-xs font-mono tracking-widest text-[#6E5D53]">
                        0{idx + 1} / 0{totalSlides}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Right Column: Large Bag / Model Photography */}
                <div className="lg:col-span-6 relative order-1 lg:order-2 flex items-center justify-center p-4 sm:p-6 lg:py-10 lg:pr-14 lg:pl-4">
                  <Link
                    to={slide.ctaTo}
                    tabIndex={isActive ? 0 : -1}
                    aria-label={`${slide.heading} — ${slide.ctaLabel}`}
                    className="relative w-full h-[300px] sm:h-[400px] lg:h-[510px] overflow-hidden border border-[#ECC8AE] bg-white shadow-[0_20px_50px_rgba(10,10,10,0.08)] group/img block"
                  >
                    <img
                      src={slide.image}
                      alt={slide.alt}
                      loading="eager"
                      decoding="async"
                      fetchPriority={idx === 0 ? 'high' : 'auto'}
                      className={`w-full h-full object-cover object-center transition-transform duration-1000 ease-out group-hover/img:scale-[1.03] ${
                        isActive ? 'scale-100' : 'scale-[1.02]'
                      }`}
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0A0A0A]/20 via-transparent to-transparent" />
                    <span className="pointer-events-none absolute bottom-4 left-4 bg-white/92 backdrop-blur-xs border border-[#ECC8AE] px-3.5 py-1.5 text-[10.5px] tracking-[0.18em] uppercase font-medium text-[#0A0A0A]">
                      Hadiyara · {slide.badge}
                    </span>
                  </Link>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Navigation Arrows (Desktop side controls) */}
      <button
        type="button"
        onClick={goPrev}
        aria-label="Previous slide"
        className="hidden lg:flex items-center justify-center w-11 h-11 rounded-full bg-white/92 backdrop-blur-xs border border-[#ECC8AE] text-[#0A0A0A] hover:bg-[#C7765E] hover:text-white hover:border-[#C7765E] transition-all shadow-sm absolute left-4 xl:left-5 top-1/2 -translate-y-1/2 z-20 cursor-pointer"
      >
        <ChevronLeft className="w-5 h-5" />
      </button>

      <button
        type="button"
        onClick={goNext}
        aria-label="Next slide"
        className="hidden lg:flex items-center justify-center w-11 h-11 rounded-full bg-white/92 backdrop-blur-xs border border-[#ECC8AE] text-[#0A0A0A] hover:bg-[#C7765E] hover:text-white hover:border-[#C7765E] transition-all shadow-sm absolute right-4 xl:right-5 top-1/2 -translate-y-1/2 z-20 cursor-pointer"
      >
        <ChevronRight className="w-5 h-5" />
      </button>

      {/* Bottom Pagination Dots + Mobile/Tablet Arrows */}
      <div className="relative z-20 bg-white/75 backdrop-blur-xs border-t border-[#ECC8AE]/70 py-3 px-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between lg:justify-center gap-4">
          <button
            type="button"
            onClick={goPrev}
            aria-label="Previous slide"
            className="lg:hidden p-1.5 text-[#0A0A0A] hover:text-[#C7765E] cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-2.5" role="tablist" aria-label="Choose a slide">
            {HERO_SLIDES.map((slide, idx) => {
              const active = idx === activeIndex;
              return (
                <button
                  key={slide.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-label={`Go to slide ${idx + 1}: ${slide.heading}`}
                  onClick={() => goToSlide(idx)}
                  className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                    active
                      ? 'w-9 bg-[#C7765E]'
                      : 'w-2.5 bg-[#0A0A0A]/25 hover:bg-[#C7765E]/60'
                  }`}
                />
              );
            })}
          </div>

          <button
            type="button"
            onClick={goNext}
            aria-label="Next slide"
            className="lg:hidden p-1.5 text-[#0A0A0A] hover:text-[#C7765E] cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </section>
  );
}
