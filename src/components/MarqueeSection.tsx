import { useEffect, useRef, useState } from 'react';
import {
  MARQUEE_ROW_1_IMAGES,
  MARQUEE_ROW_2_IMAGES,
} from '../data/portfolioData';
import {
  calculateMarqueeOffset,
  calculateMarqueeTransforms,
} from '../utils/portfolioMath';
import { ResilientImage } from './ResilientImage';
import { useI18n } from '../i18n';

const row1Tripled = [
  ...MARQUEE_ROW_1_IMAGES,
  ...MARQUEE_ROW_1_IMAGES,
  ...MARQUEE_ROW_1_IMAGES,
];
const row2Tripled = [
  ...MARQUEE_ROW_2_IMAGES,
  ...MARQUEE_ROW_2_IMAGES,
  ...MARQUEE_ROW_2_IMAGES,
];

export function MarqueeSection() {
  const { t } = useI18n();
  const sectionRef = useRef<HTMLElement>(null);
  const [offset, setOffset] = useState(0);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (prefersReducedMotion) return;

    let rafId = 0;

    const updateOffset = () => {
      if (!sectionRef.current) return;
      const rect = sectionRef.current.getBoundingClientRect();
      const sectionTop = rect.top + window.scrollY;
      const nextOffset = calculateMarqueeOffset(
        window.scrollY,
        sectionTop,
        window.innerHeight
      );
      setOffset(nextOffset);
    };

    const handleScroll = () => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(updateOffset);
    };

    updateOffset();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
    };
  }, []);

  const { row1X, row2X } = calculateMarqueeTransforms(offset);

  return (
    <section
      ref={sectionRef}
      aria-label={t('Barbershop Cuts and Craft Showcase')}
      className="bg-[#0C0C0C] pt-24 sm:pt-32 md:pt-40 pb-10 overflow-hidden"
    >
      <div className="flex flex-col gap-3">
        {/* Row 1: Moves RIGHT on scroll */}
        <div className="-ml-[2400px]">
          <div
            className="flex gap-3 w-max"
            style={{
              transform: `translateX(${row1X}px)`,
              willChange: 'transform',
            }}
          >
            {row1Tripled.map((item, idx) => (
              <ResilientImage
                key={`row1-${idx}`}
                src={item.src}
                alt={item.alt}
                loading="lazy"
                className="w-[420px] h-[270px] shrink-0 rounded-2xl object-cover bg-[#141414]"
              />
            ))}
          </div>
        </div>

        {/* Row 2: Moves LEFT on scroll */}
        <div className="-ml-[2400px]">
          <div
            className="flex gap-3 w-max"
            style={{
              transform: `translateX(${row2X}px)`,
              willChange: 'transform',
            }}
          >
            {row2Tripled.map((item, idx) => (
              <ResilientImage
                key={`row2-${idx}`}
                src={item.src}
                alt={item.alt}
                loading="lazy"
                className="w-[420px] h-[270px] shrink-0 rounded-2xl object-cover bg-[#141414]"
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
