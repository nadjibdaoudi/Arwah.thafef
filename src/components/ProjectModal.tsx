import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import type { StyleLookItem } from '../data/portfolioData';
import { ResilientImage } from './ResilientImage';
import { localizeStyleLook, useI18n } from '../i18n';

interface ProjectModalProps {
  project: StyleLookItem | null;
  onClose: () => void;
  onBookStyle: (serviceId: string) => void;
}

export function ProjectModal({
  project,
  onClose,
  onBookStyle,
}: ProjectModalProps) {
  const { t, lang } = useI18n();
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    setActiveIndex(0);
  }, [project]);

  useEffect(() => {
    if (!project) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') setActiveIndex((prev) => (prev + 1) % 3);
      if (e.key === 'ArrowLeft') setActiveIndex((prev) => (prev + 2) % 3);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [project, onClose]);

  if (!project) return null;
  const display = localizeStyleLook(project, lang);

  const gallery = [
    project.col2Image,
    project.col1Images[0],
    project.col1Images[1],
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="style-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4 sm:p-6 md:p-10"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-5xl rounded-[32px] border border-[#D7E2EA]/25 bg-[#0C0C0C] p-5 sm:p-8 text-[#D7E2EA] max-h-[92vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 mb-6">
          <div>
            <div className="flex items-center gap-2 text-xs uppercase tracking-widest text-[#D7E2EA]/60 mb-1">
              <span>{project.number}</span>
              <span aria-hidden="true">·</span>
              <span>{display.category}</span>
              {display.durationLabel ? (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{display.durationLabel}</span>
                </>
              ) : null}
            </div>
            <h3
              id="style-modal-title"
              className="text-2xl sm:text-4xl font-bold uppercase tracking-tight"
            >
              {display.name}
            </h3>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t('Close style preview')}
            className="w-11 h-11 rounded-full border border-[#D7E2EA]/30 flex items-center justify-center text-[#D7E2EA] hover:bg-[#D7E2EA]/10 transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Main Viewer */}
        <div className="relative rounded-3xl overflow-hidden bg-[#141414] border border-[#D7E2EA]/15 mb-4">
          <ResilientImage
            src={gallery[activeIndex]}
            alt={`${display.name} look ${activeIndex + 1}`}
            className="w-full h-[260px] sm:h-[420px] md:h-[480px] object-cover object-top"
          />

          <button
            type="button"
            onClick={() => setActiveIndex((prev) => (prev + 2) % 3)}
            aria-label={t('Previous style photo')}
            className="absolute left-3 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-black/70 border border-[#D7E2EA]/30 flex items-center justify-center text-[#D7E2EA] hover:bg-black/90 transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => setActiveIndex((prev) => (prev + 1) % 3)}
            aria-label={t('Next style photo')}
            className="absolute right-3 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-black/70 border border-[#D7E2EA]/30 flex items-center justify-center text-[#D7E2EA] hover:bg-black/90 transition-colors cursor-pointer"
          >
            <ChevronRight className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Thumbnails & Summary */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mt-5">
          <p className="text-sm sm:text-base font-light text-[#D7E2EA]/80 max-w-xl leading-relaxed">
            {display.summary}
          </p>

          <div className="flex items-center gap-3 shrink-0">
            {gallery.map((imgUrl, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setActiveIndex(idx)}
                aria-label={t('View look photo {n}', { n: idx + 1 })}
                className={`w-16 h-12 rounded-xl overflow-hidden border-2 transition-opacity cursor-pointer ${
                  activeIndex === idx
                    ? 'border-[#D7E2EA] opacity-100'
                    : 'border-transparent opacity-50 hover:opacity-80'
                }`}
              >
                <ResilientImage
                  src={imgUrl}
                  alt={`${display.name} thumbnail ${idx + 1}`}
                  className="w-full h-full object-cover"
                />
              </button>
            ))}

            <button
              type="button"
              onClick={() => {
                onClose();
                onBookStyle(project.serviceId);
              }}
              className="ml-2 px-5 py-2.5 rounded-full border border-[#D7E2EA] text-xs uppercase tracking-widest font-medium hover:bg-[#D7E2EA] hover:text-[#0C0C0C] transition-colors cursor-pointer whitespace-nowrap"
            >
              {t('Book This Style')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
