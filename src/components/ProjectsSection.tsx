import { useRef } from 'react';
import { motion, useScroll, useTransform, type MotionValue } from 'motion/react';
import type { StyleLookItem } from '../data/portfolioData';
import { calculateCardTargetScale } from '../utils/portfolioMath';
import { FadeIn } from './FadeIn';
import { LiveProjectButton } from './LiveProjectButton';
import { ResilientImage } from './ResilientImage';
import { localizeStyleLook, useI18n } from '../i18n';

interface StyleCardProps {
  styleLook: StyleLookItem;
  index: number;
  progress: MotionValue<number>;
  range: [number, number];
  targetScale: number;
  onSelectStyle: (styleLook: StyleLookItem) => void;
}

function StyleCard({
  styleLook,
  index,
  progress,
  range,
  targetScale,
  onSelectStyle,
}: StyleCardProps) {
  const { t, lang } = useI18n();
  const display = localizeStyleLook(styleLook, lang);
  const scale = useTransform(progress, range, [1, targetScale]);

  return (
    <div className="h-[82vh] sm:h-[85vh] flex items-start justify-center sticky top-12 sm:top-16 md:top-20">
      <motion.article
        style={{
          scale,
          top: `${index * 10}px`,
        }}
        className="relative w-full max-w-6xl rounded-[34px] sm:rounded-[44px] md:rounded-[54px] border-2 border-[#D7E2EA] bg-[#0C0C0C] p-4 sm:p-6 md:p-7 origin-top"
      >
        {/* Top Row */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 mb-4 sm:mb-5 md:mb-6">
          <div className="flex items-center gap-4 sm:gap-6 md:gap-8 min-w-0">
            <span
              className="font-black tabular-nums leading-none text-[#D7E2EA] shrink-0"
              style={{ fontSize: 'clamp(2.5rem, 7.5vw, 110px)' }}
            >
              {styleLook.number}
            </span>

            <div className="flex flex-col gap-1 min-w-0">
              <div className="flex items-center gap-2 text-[#D7E2EA]/70 text-xs sm:text-sm uppercase tracking-widest font-light">
                <span>{display.category}</span>
                {display.durationLabel ? (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{display.durationLabel}</span>
                  </>
                ) : null}
              </div>
              <h3 className="text-[#D7E2EA] font-medium uppercase tracking-wide text-xl sm:text-3xl md:text-4xl leading-tight truncate">
                {display.name}
              </h3>
            </div>
          </div>

          <div className="shrink-0 self-start sm:self-center">
            <LiveProjectButton
              label={t('View Style')}
              projectName={display.name}
              onClick={() => onSelectStyle(styleLook)}
            />
          </div>
        </div>

        {/* Bottom Row: Two-Column Image Grid */}
        <div className="flex flex-col md:flex-row gap-3 sm:gap-4 items-stretch">
          {/* Left Column (40%) */}
          <div className="w-full md:w-[40%] flex flex-col gap-3 sm:gap-4">
            <ResilientImage
              src={styleLook.col1Images[0]}
              alt={`${display.name} barber detail 1`}
              style={{ height: 'clamp(120px, 14vw, 200px)' }}
              className="w-full object-cover rounded-[28px] sm:rounded-[38px] md:rounded-[48px]"
              loading="lazy"
            />
            <ResilientImage
              src={styleLook.col1Images[1]}
              alt={`${display.name} barber detail 2`}
              style={{ height: 'clamp(150px, 19vw, 290px)' }}
              className="w-full object-cover rounded-[28px] sm:rounded-[38px] md:rounded-[48px]"
              loading="lazy"
            />
          </div>

          {/* Right Column (60%) */}
          <div className="w-full md:w-[60%] relative min-h-[210px]">
            <ResilientImage
              src={styleLook.col2Image}
              alt={`${display.name} signature look`}
              className="w-full h-[210px] md:absolute md:inset-0 md:h-full object-cover object-top rounded-[28px] sm:rounded-[38px] md:rounded-[48px]"
              loading="lazy"
            />
          </div>
        </div>
      </motion.article>
    </div>
  );
}

interface ProjectsSectionProps {
  styles: StyleLookItem[];
  loading?: boolean;
  error?: string;
  onRetry?: () => void;
  onSelectProject: (styleLook: StyleLookItem) => void;
}

export function ProjectsSection({
  styles,
  loading = false,
  error = '',
  onRetry,
  onSelectProject,
}: ProjectsSectionProps) {
  const { t } = useI18n();
  const containerRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end'],
  });

  return (
    <section
      id="projects"
      className="relative z-10 bg-[#0C0C0C] rounded-t-[40px] sm:rounded-t-[50px] md:rounded-t-[60px] -mt-10 sm:-mt-12 md:-mt-14 px-5 sm:px-8 md:px-10 pt-20 sm:pt-24 md:pt-32 pb-24 sm:pb-32"
    >
      <div className="max-w-6xl mx-auto">
        <FadeIn delay={0} y={40}>
          <h2
            className="hero-heading font-black uppercase text-center leading-none tracking-tight mb-16 sm:mb-20 md:mb-28"
            style={{ fontSize: 'clamp(3rem, 12vw, 160px)' }}
          >
            {t('Styles')}
          </h2>
        </FadeIn>

        <div ref={containerRef} className="relative">
          {styles.length === 0 ? (
            <div className="py-12 text-center border-t border-[#D7E2EA]/15">
              {loading ? (
                <p className="text-sm uppercase tracking-widest text-[#D7E2EA]/50 animate-pulse">
                  {t('Loading style looks…')}
                </p>
              ) : error ? (
                <div className="flex flex-col items-center gap-4">
                  <p className="text-sm text-[#D7E2EA]/70">
                    {t('Could not load the shop style gallery right now.')}
                  </p>
                  {onRetry ? (
                    <button
                      type="button"
                      onClick={onRetry}
                      className="px-6 py-2.5 rounded-full border border-[#D7E2EA]/40 text-xs uppercase tracking-widest font-medium hover:bg-[#D7E2EA] hover:text-[#0C0C0C] transition-colors cursor-pointer"
                    >
                      {t('Try Again')}
                    </button>
                  ) : null}
                </div>
              ) : (
                <p className="text-sm uppercase tracking-widest text-[#D7E2EA]/50">
                  {t('No style looks are available for this shop yet.')}
                </p>
              )}
            </div>
          ) : (
            styles.map((styleLook, index) => {
              const targetScale = calculateCardTargetScale(
                index,
                styles.length
              );
              const range: [number, number] = [
                index * (1 / styles.length),
                1,
              ];

              return (
                <StyleCard
                  key={styleLook.id || styleLook.number}
                  styleLook={styleLook}
                  index={index}
                  progress={scrollYProgress}
                  range={range}
                  targetScale={targetScale}
                  onSelectStyle={onSelectProject}
                />
              );
            })
          )}
        </div>
      </div>
    </section>
  );
}
