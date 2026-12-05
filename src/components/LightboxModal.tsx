import React, { useEffect } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import type { Lang, ProjectItem } from '../types/portfolio';
import { CATEGORIES } from '../data/i18n';
import { ResilientImage } from './BrandMark';

interface LightboxModalProps {
  projects: ProjectItem[];
  currentIndex: number | null;
  lang: Lang;
  onClose: () => void;
  onNavigate: (newIndex: number) => void;
}

export function LightboxModal({
  projects,
  currentIndex,
  lang,
  onClose,
  onNavigate,
}: LightboxModalProps) {
  const isOpen = currentIndex !== null && projects[currentIndex] !== undefined;

  useEffect(() => {
    if (!isOpen || currentIndex === null) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') {
        onNavigate((currentIndex - 1 + projects.length) % projects.length);
      }
      if (e.key === 'ArrowRight') {
        onNavigate((currentIndex + 1) % projects.length);
      }
    };
    window.addEventListener('keydown', handleKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKey);
      document.body.style.overflow = '';
    };
  }, [isOpen, currentIndex, projects.length, onClose, onNavigate]);

  if (!isOpen || currentIndex === null) return null;

  const project = projects[currentIndex];
  const categoryLabel =
    CATEGORIES.find((c) => c.slug === project.category)?.label[lang] || project.category;
  const description =
    (lang === 'en' ? project.descEn : project.descFr) || project.descFr || project.descEn;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#13080A]/95 backdrop-blur-sm flex items-center justify-center p-4 md:p-8"
      role="dialog"
      aria-modal="true"
      aria-label={project.name}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <button
        type="button"
        onClick={onClose}
        aria-label={lang === 'fr' ? 'Fermer' : 'Close'}
        className="fixed top-4 right-4 md:top-6 md:right-6 z-20 w-11 h-11 rounded-full bg-white/10 border border-white/20 text-white flex items-center justify-center hover:bg-[#6E1320] hover:border-[#6E1320] transition-colors cursor-pointer"
      >
        <X className="w-5 h-5" />
      </button>

      {projects.length > 1 && (
        <button
          type="button"
          onClick={() => onNavigate((currentIndex - 1 + projects.length) % projects.length)}
          aria-label={lang === 'fr' ? 'Précédent' : 'Previous'}
          className="hidden sm:flex w-11 h-11 rounded-full bg-white/10 border border-white/20 text-white items-center justify-center hover:bg-[#6E1320] hover:border-[#6E1320] transition-colors shrink-0 cursor-pointer"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
      )}

      <figure className="max-w-4xl w-full flex flex-col items-center">
        <div className="w-full max-h-[68vh] rounded-2xl overflow-hidden bg-[#1C0D10] border border-white/10 flex items-center justify-center">
          <ResilientImage
            src={project.image}
            alt={project.name}
            fallbackTitle={project.name}
            loading="eager"
            className="max-h-[68vh] w-auto max-w-full object-contain"
          />
        </div>
        <figcaption className="mt-5 text-center max-w-2xl">
          <div className="flex items-center justify-center gap-2 text-xs font-mono text-[#D9BFC3] mb-1.5">
            <span>{categoryLabel}</span>
            {project.client && (
              <>
                <span aria-hidden="true">·</span>
                <span>{project.client}</span>
              </>
            )}
            {project.date && (
              <>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{project.date.slice(0, 4)}</span>
              </>
            )}
          </div>
          <h3 className="text-lg md:text-xl font-bold text-white mb-2">{project.name}</h3>
          {description && <p className="text-sm text-[#D9BFC3] leading-relaxed">{description}</p>}
          {projects.length > 1 && (
            <div className="flex sm:hidden items-center justify-center gap-4 mt-4">
              <button
                type="button"
                onClick={() => onNavigate((currentIndex - 1 + projects.length) % projects.length)}
                className="px-4 py-2 rounded-lg bg-white/10 text-white text-xs font-medium cursor-pointer"
              >
                {lang === 'fr' ? 'Précédent' : 'Previous'}
              </button>
              <span className="text-xs font-mono tabular-nums text-[#D9BFC3]">
                {currentIndex + 1} / {projects.length}
              </span>
              <button
                type="button"
                onClick={() => onNavigate((currentIndex + 1) % projects.length)}
                className="px-4 py-2 rounded-lg bg-white/10 text-white text-xs font-medium cursor-pointer"
              >
                {lang === 'fr' ? 'Suivant' : 'Next'}
              </button>
            </div>
          )}
        </figcaption>
      </figure>

      {projects.length > 1 && (
        <button
          type="button"
          onClick={() => onNavigate((currentIndex + 1) % projects.length)}
          aria-label={lang === 'fr' ? 'Suivant' : 'Next'}
          className="hidden sm:flex w-11 h-11 rounded-full bg-white/10 border border-white/20 text-white items-center justify-center hover:bg-[#6E1320] hover:border-[#6E1320] transition-colors shrink-0 cursor-pointer"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      )}
    </div>
  );
}
