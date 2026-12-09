import { SERVICES, type ServiceItem } from '../data/portfolioData';
import { FadeIn } from './FadeIn';

interface ServicesSectionProps {
  onBookService: (service: ServiceItem) => void;
}

export function ServicesSection({ onBookService }: ServicesSectionProps) {
  return (
    <section
      id="services"
      className="bg-white text-[#0C0C0C] rounded-t-[40px] sm:rounded-t-[50px] md:rounded-t-[60px] px-5 sm:px-8 md:px-10 pt-20 sm:pt-24 md:pt-32 pb-28 sm:pb-36 md:pb-44"
    >
      <div className="max-w-5xl mx-auto">
        <FadeIn delay={0} y={40}>
          <h2
            className="text-[#0C0C0C] font-black uppercase text-center leading-none tracking-tight mb-16 sm:mb-20 md:mb-28"
            style={{ fontSize: 'clamp(3rem, 12vw, 160px)' }}
          >
            Services
          </h2>
        </FadeIn>

        <div className="flex flex-col">
          {SERVICES.map((service, i) => (
            <FadeIn key={service.number} delay={Math.min(i, 3) * 0.08} y={30}>
              <article
                className={`flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-10 md:gap-14 py-8 sm:py-10 md:py-12 border-t border-[rgba(12,12,12,0.15)] ${
                  i === SERVICES.length - 1
                    ? 'border-b border-[rgba(12,12,12,0.15)]'
                    : ''
                }`}
              >
                <span
                  className="font-black text-[#0C0C0C] tabular-nums leading-none shrink-0"
                  style={{ fontSize: 'clamp(3rem, 10vw, 140px)' }}
                >
                  {service.number}
                </span>

                <div className="flex-1 flex flex-col gap-2 sm:gap-3">
                  <div className="flex flex-wrap items-baseline justify-between gap-3">
                    <h3
                      className="font-medium uppercase text-[#0C0C0C] leading-tight"
                      style={{ fontSize: 'clamp(1rem, 2.2vw, 2.1rem)' }}
                    >
                      {service.name}
                    </h3>

                    <span className="text-sm sm:text-base font-medium uppercase tracking-wider text-[#0C0C0C] tabular-nums whitespace-nowrap">
                      ${service.price} · {service.durationMinutes} min
                    </span>
                  </div>

                  <p
                    className="font-light leading-relaxed max-w-2xl text-[#0C0C0C] opacity-60"
                    style={{ fontSize: 'clamp(0.85rem, 1.6vw, 1.25rem)' }}
                  >
                    {service.description}
                  </p>

                  <div className="pt-1">
                    <button
                      type="button"
                      onClick={() => onBookService(service)}
                      className="text-xs sm:text-sm font-medium uppercase tracking-widest text-[#0C0C0C] underline underline-offset-4 hover:opacity-60 transition-opacity cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0C0C0C] rounded-sm"
                    >
                      Book {service.name}
                    </button>
                  </div>
                </div>
              </article>
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  );
}
