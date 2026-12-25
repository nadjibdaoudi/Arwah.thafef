import { AnimatedText } from './AnimatedText';
import { ContactButton } from './ContactButton';
import { FadeIn } from './FadeIn';
import { useI18n } from '../i18n';

interface AboutSectionProps {
  onOpenBooking: () => void;
  aboutText?: string;
}

export function AboutSection({ onOpenBooking, aboutText }: AboutSectionProps) {
  const { t } = useI18n();
  const aboutCopy = aboutText?.trim() ? aboutText.trim() : t('about.text');
  return (
    <section
      id="about"
      className="relative min-h-screen flex flex-col items-center justify-center bg-[#0C0C0C] px-5 sm:px-8 md:px-10 py-36 sm:py-28 md:py-20 overflow-hidden"
    >
      {/* Top-Left: Barber Shears Emblem */}
      <div className="pointer-events-none select-none absolute top-[4%] left-[1%] sm:left-[2%] md:left-[4%] w-[110px] sm:w-[150px] md:w-[190px] z-0 opacity-75">
        <FadeIn delay={0.1} x={-80} y={0} duration={0.9}>
          <svg
            viewBox="0 0 120 120"
            fill="none"
            aria-hidden="true"
            className="w-full h-auto"
          >
            <defs>
              <linearGradient id="chrome-shears" x1="0" y1="0" x2="120" y2="120" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#BBCCD7" />
                <stop offset="100%" stopColor="#464B53" />
              </linearGradient>
            </defs>
            <circle cx="36" cy="84" r="14" stroke="url(#chrome-shears)" strokeWidth="5" />
            <circle cx="84" cy="84" r="14" stroke="url(#chrome-shears)" strokeWidth="5" />
            <path d="M46 74L84 22" stroke="url(#chrome-shears)" strokeWidth="6" strokeLinecap="round" />
            <path d="M74 74L36 22" stroke="url(#chrome-shears)" strokeWidth="6" strokeLinecap="round" />
            <circle cx="60" cy="54" r="4" fill="#BBCCD7" />
          </svg>
        </FadeIn>
      </div>

      {/* Bottom-Left: Classic Straight Razor Emblem */}
      <div className="pointer-events-none select-none absolute bottom-[8%] left-[3%] sm:left-[6%] md:left-[10%] w-[100px] sm:w-[135px] md:w-[170px] z-0 opacity-75">
        <FadeIn delay={0.25} x={-80} y={0} duration={0.9}>
          <svg
            viewBox="0 0 120 120"
            fill="none"
            aria-hidden="true"
            className="w-full h-auto"
          >
            <defs>
              <linearGradient id="chrome-razor" x1="0" y1="0" x2="120" y2="120" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#BBCCD7" />
                <stop offset="100%" stopColor="#464B53" />
              </linearGradient>
            </defs>
            <path d="M22 86L96 34" stroke="url(#chrome-razor)" strokeWidth="10" strokeLinecap="round" />
            <path d="M24 34L86 64L74 76L18 46Z" stroke="url(#chrome-razor)" strokeWidth="4" fill="#17191E" />
            <circle cx="24" cy="84" r="4" fill="#BBCCD7" />
          </svg>
        </FadeIn>
      </div>

      {/* Top-Right: Precision Clipper Emblem */}
      <div className="pointer-events-none select-none absolute top-[4%] right-[1%] sm:right-[2%] md:right-[4%] w-[110px] sm:w-[150px] md:w-[190px] z-0 opacity-75">
        <FadeIn delay={0.15} x={80} y={0} duration={0.9}>
          <svg
            viewBox="0 0 120 120"
            fill="none"
            aria-hidden="true"
            className="w-full h-auto"
          >
            <defs>
              <linearGradient id="chrome-clipper" x1="0" y1="0" x2="120" y2="120" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#BBCCD7" />
                <stop offset="100%" stopColor="#464B53" />
              </linearGradient>
            </defs>
            <rect x="40" y="34" width="40" height="62" rx="14" stroke="url(#chrome-clipper)" strokeWidth="5" fill="#121418" />
            <path d="M44 34V22M52 34V22M60 34V22M68 34V22M76 34V22" stroke="#BBCCD7" strokeWidth="4" strokeLinecap="round" />
            <rect x="55" y="50" width="10" height="18" rx="4" fill="url(#chrome-clipper)" />
          </svg>
        </FadeIn>
      </div>

      {/* Bottom-Right: Barber Pole Emblem */}
      <div className="pointer-events-none select-none absolute bottom-[8%] right-[3%] sm:right-[6%] md:right-[10%] w-[110px] sm:w-[150px] md:w-[190px] z-0 opacity-75">
        <FadeIn delay={0.3} x={80} y={0} duration={0.9}>
          <svg
            viewBox="0 0 120 120"
            fill="none"
            aria-hidden="true"
            className="w-full h-auto"
          >
            <defs>
              <linearGradient id="chrome-pole" x1="0" y1="0" x2="120" y2="120" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#BBCCD7" />
                <stop offset="100%" stopColor="#464B53" />
              </linearGradient>
            </defs>
            <rect x="44" y="24" width="32" height="72" rx="16" stroke="url(#chrome-pole)" strokeWidth="5" fill="#121418" />
            <path d="M46 44L74 32M46 62L74 50M46 80L74 68" stroke="#BBCCD7" strokeWidth="5" strokeLinecap="round" />
            <circle cx="60" cy="20" r="6" fill="url(#chrome-pole)" />
            <circle cx="60" cy="100" r="6" fill="url(#chrome-pole)" />
          </svg>
        </FadeIn>
      </div>

      {/* Centered Content */}
      <div className="relative z-10 flex flex-col items-center gap-16 sm:gap-20 md:gap-24 max-w-4xl mx-auto">
        <div className="flex flex-col items-center gap-10 sm:gap-14 md:gap-16">
          <FadeIn delay={0} y={40}>
            <h2
              className="hero-heading font-black uppercase leading-none tracking-tight text-center"
              style={{ fontSize: 'clamp(3rem, 12vw, 160px)' }}
            >
              {t('About us')}
            </h2>
          </FadeIn>

          <AnimatedText
            text={aboutCopy}
            className="text-[#D7E2EA] font-medium text-center leading-relaxed max-w-[560px]"
            style={{ fontSize: 'clamp(1rem, 2vw, 1.35rem)' }}
          />
        </div>

        <FadeIn delay={0.2} y={20}>
          <ContactButton label={t('Book Now')} onClick={onOpenBooking} />
        </FadeIn>
      </div>
    </section>
  );
}
