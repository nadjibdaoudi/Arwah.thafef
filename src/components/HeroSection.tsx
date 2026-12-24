import { HERO_PORTRAIT_URL } from '../data/portfolioData';
import { ContactButton } from './ContactButton';
import { FadeIn } from './FadeIn';
import { Magnet } from './Magnet';
import { ResilientImage } from './ResilientImage';
import { useI18n } from '../i18n';

interface HeroSectionProps {
  onOpenBooking: () => void;
  disableMagnet?: boolean;
  shopLogoUrl?: string;
  shopName?: string;
}

export function HeroSection({
  onOpenBooking,
  disableMagnet = false,
  shopLogoUrl,
  shopName,
}: HeroSectionProps) {
  const { t } = useI18n();
  return (
    <section
      className="relative h-screen min-h-[640px] flex flex-col justify-between bg-[#0C0C0C]"
      style={{ overflowX: 'clip' }}
    >
      {/* Top Navigation */}
      <FadeIn delay={0} y={-20} as="header" className="relative z-20">
        <nav
          aria-label={t('Primary navigation')}
          className="flex items-center justify-between px-6 md:px-10 pt-6 md:pt-8"
        >
          <a
            href="#about"
            className="text-[#D7E2EA] font-medium uppercase tracking-wider text-sm md:text-lg lg:text-[1.4rem] whitespace-nowrap shrink-0 hover:opacity-70 transition-opacity duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D7E2EA] rounded-sm"
          >
            {t('About')}
          </a>
          <a
            href="#services"
            className="text-[#D7E2EA] font-medium uppercase tracking-wider text-sm md:text-lg lg:text-[1.4rem] whitespace-nowrap shrink-0 hover:opacity-70 transition-opacity duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D7E2EA] rounded-sm"
          >
            {t('Prices')}
          </a>
          <a
            href="#projects"
            className="text-[#D7E2EA] font-medium uppercase tracking-wider text-sm md:text-lg lg:text-[1.4rem] whitespace-nowrap shrink-0 hover:opacity-70 transition-opacity duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D7E2EA] rounded-sm"
          >
            {t('Gallery')}
          </a>
          <button
            type="button"
            onClick={onOpenBooking}
            className="text-[#D7E2EA] font-medium uppercase tracking-wider text-sm md:text-lg lg:text-[1.4rem] whitespace-nowrap shrink-0 hover:opacity-70 transition-opacity duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D7E2EA] rounded-sm"
          >
            {t('Book Now')}
          </button>
        </nav>
      </FadeIn>

      {/* Massive Hero Heading */}
      <div className="overflow-hidden mt-6 sm:mt-4 md:-mt-3 px-2 sm:px-4 relative z-0">
        <FadeIn delay={0.15} y={40}>
          <h1 className="hero-heading font-black uppercase tracking-tight leading-none whitespace-nowrap w-full text-center text-[11.5vw] sm:text-[12vw] md:text-[12.2vw] lg:text-[12.5vw] select-none">
            {shopLogoUrl ? shopName || 'Crown Barber' : 'Crown Barber'}
          </h1>
        </FadeIn>
      </div>

      {/* Centered Magnetic Portrait */}
      <div className="absolute left-1/2 -translate-x-1/2 z-10 w-[260px] sm:w-[340px] md:w-[400px] lg:w-[460px] top-1/2 -translate-y-1/2 sm:top-auto sm:translate-y-0 sm:bottom-0 pointer-events-auto">
        <FadeIn delay={0.6} y={30}>
          <Magnet
            padding={150}
            strength={3}
            disabled={disableMagnet}
            activeTransition="transform 0.3s ease-out"
            inactiveTransition="transform 0.6s ease-in-out"
            className="w-full"
          >
            <ResilientImage
              src={shopLogoUrl || HERO_PORTRAIT_URL}
              alt={
                shopLogoUrl
                  ? shopName
                    ? `${shopName} logo`
                    : t('Shop logo')
                  : shopName
                    ? `${shopName} master barber portrait`
                    : t('Crown Barber master barber portrait')
              }
              className={
                shopLogoUrl
                  ? "w-full h-auto max-h-[46vh] object-contain select-none drop-shadow-[0_20px_50px_rgba(0,0,0,0.55)]"
                  : "w-full h-auto object-contain select-none [mask-image:radial-gradient(ellipse_at_center,black_62%,transparent_96%)]"
              }
              draggable={false}
            />
          </Magnet>
        </FadeIn>
      </div>

      {/* Bottom Bar */}
      <div className="relative z-20 flex justify-between items-end gap-4 px-6 md:px-10 pb-7 sm:pb-8 md:pb-10 mt-auto">
        <FadeIn delay={0.35} y={20}>
          <p
            className="text-[#D7E2EA] font-light uppercase tracking-wide leading-snug max-w-[170px] sm:max-w-[240px] md:max-w-[280px]"
            style={{ fontSize: 'clamp(0.75rem, 1.4vw, 1.5rem)' }}
          >
            {t("a men's barbershop crafted for sharp cuts and effortless online booking")}
          </p>
        </FadeIn>

        <FadeIn delay={0.5} y={20}>
          <ContactButton label={t('Book Now')} onClick={onOpenBooking} />
        </FadeIn>
      </div>
    </section>
  );
}
