import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  BookOpen,
  Briefcase,
  Check,
  Copy,
  CreditCard,
  Film,
  FileText,
  Globe,
  Hexagon,
  Layers,
  Mail,
  Menu,
  MessageCircle,
  Palette,
  Radio,
  Share2,
  Sparkles,
  Video,
  X,
} from 'lucide-react';
import { BrandMark, ResilientImage } from './components/BrandMark';
import { LightboxModal } from './components/LightboxModal';
import { AdminDrawer } from './components/AdminDrawer';
import {
  ABOUT_STUDIO_URL,
  DEFAULT_PROJECTS,
  DEFAULT_SETTINGS,
  HERO_PORTRAIT_URL,
} from './data/defaults';
import { CATEGORIES, COPY, SERVICES, SKILLS, type ServiceDef } from './data/i18n';
import { testFirestoreConnection } from './lib/firebase';
import {
  submitContactMessage,
  subscribePublishedProjects,
  subscribeSiteSettings,
} from './services/portfolioService';
import type { Lang, ProjectCategory, ProjectItem, SiteSettings } from './types/portfolio';

const SERVICE_ICONS: Record<ServiceDef['icon'], React.ComponentType<{ className?: string }>> = {
  logo: Hexagon,
  identity: Palette,
  poster: FileText,
  event: Sparkles,
  flyer: Layers,
  card: CreditCard,
  social: Share2,
  book: BookOpen,
  video: Video,
  motion: Film,
  visual: Briefcase,
  stream: Radio,
  web: Globe,
};

export default function App() {
  const [lang, setLang] = useState<Lang>(() => {
    const saved = localStorage.getItem('acm-lang');
    return saved === 'en' ? 'en' : 'fr';
  });
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [showToTop, setShowToTop] = useState(false);

  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SETTINGS);
  const [firestoreProjects, setFirestoreProjects] = useState<ProjectItem[] | null>(null);
  const [activeFilter, setActiveFilter] = useState<'all' | ProjectCategory>('all');
  const [showAllProjects, setShowAllProjects] = useState(false);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const [adminOpen, setAdminOpen] = useState(() => window.location.hash === '#admin');

  // Contact form state
  const [cName, setCName] = useState('');
  const [cEmail, setCEmail] = useState('');
  const [cSubject, setCSubject] = useState('');
  const [cMessage, setCMessage] = useState('');
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [formSending, setFormSending] = useState(false);
  const [formStatus, setFormStatus] = useState<{
    type: 'idle' | 'success' | 'error';
    text: string;
    waPayload?: string;
  }>({ type: 'idle', text: '' });
  const [copiedMail, setCopiedMail] = useState(false);

  const t = COPY[lang];

  useEffect(() => {
    document.documentElement.lang = lang;
    localStorage.setItem('acm-lang', lang);
  }, [lang]);

  useEffect(() => {
    testFirestoreConnection();
    const unsubSettings = subscribeSiteSettings((data) => setSettings(data));
    const unsubProjects = subscribePublishedProjects(
      (items) => setFirestoreProjects(items),
      () => setFirestoreProjects([]),
    );
    return () => {
      unsubSettings();
      unsubProjects();
    };
  }, []);

  useEffect(() => {
    const onScroll = () => setShowToTop(window.scrollY > 700);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onHash = () => {
      if (window.location.hash === '#admin') setAdminOpen(true);
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  // Use Firestore projects if at least 1 is published, else show curated starter works
  const allProjects = useMemo(() => {
    if (firestoreProjects && firestoreProjects.length > 0) return firestoreProjects;
    return DEFAULT_PROJECTS;
  }, [firestoreProjects]);

  const filteredProjects = useMemo(() => {
    if (activeFilter === 'all') return allProjects;
    return allProjects.filter((p) => p.category === activeFilter);
  }, [allProjects, activeFilter]);

  const displayedProjects = useMemo(() => {
    if (activeFilter === 'all' && !showAllProjects && filteredProjects.length > 6) {
      return filteredProjects.slice(0, 6);
    }
    return filteredProjects;
  }, [filteredProjects, activeFilter, showAllProjects]);

  const nameParts = settings.founderName.trim().split(/\s+/);
  const lastName = nameParts.length > 1 ? nameParts.pop() : '';
  const firstName = nameParts.join(' ');
  const cleanWa = settings.whatsapp.replace(/\D/g, '');
  const formattedWa = cleanWa.startsWith('243')
    ? `+243 ${cleanWa.slice(3, 6)} ${cleanWa.slice(6, 9)} ${cleanWa.slice(9)}`
    : `+${cleanWa}`;

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(settings.email);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = settings.email;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }
    setCopiedMail(true);
    setTimeout(() => setCopiedMail(false), 1800);
  };

  const validateContactForm = () => {
    const errs: Record<string, string> = {};
    if (cName.trim().length < 2) {
      errs.name = cName.trim()
        ? t.contact.form.errMin.replace('{n}', '2')
        : t.contact.form.errRequired;
    }
    if (!cEmail.trim()) {
      errs.email = t.contact.form.errRequired;
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cEmail.trim())) {
      errs.email = t.contact.form.errEmail;
    }
    if (cSubject.trim().length < 3) {
      errs.subject = cSubject.trim()
        ? t.contact.form.errMin.replace('{n}', '3')
        : t.contact.form.errRequired;
    }
    if (cMessage.trim().length < 10) {
      errs.message = cMessage.trim()
        ? t.contact.form.errMin.replace('{n}', '10')
        : t.contact.form.errRequired;
    }
    setFormErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormStatus({ type: 'idle', text: '' });
    if (!validateContactForm()) return;

    const waText = `${cSubject.trim()}\n\n${cMessage.trim()}\n\n— ${cName.trim()} (${cEmail.trim()})`;
    setFormSending(true);
    try {
      await submitContactMessage({
        name: cName,
        email: cEmail,
        subject: cSubject,
        message: cMessage,
        lang,
      });
      setFormStatus({
        type: 'success',
        text: t.contact.form.success,
        waPayload: waText,
      });
      setCName('');
      setCEmail('');
      setCSubject('');
      setCMessage('');
      setFormErrors({});
    } catch {
      setFormStatus({
        type: 'error',
        text: t.contact.form.errGeneric,
        waPayload: waText,
      });
    } finally {
      setFormSending(false);
    }
  };

  const navItems = [
    { href: '#accueil', label: t.nav.home },
    { href: '#apropos', label: t.nav.about },
    { href: '#services', label: t.nav.services },
    { href: '#portfolio', label: t.nav.portfolio },
    { href: '#competences', label: t.nav.skills },
  ];

  return (
    <div className="min-h-screen bg-white text-[#1C1214]">
      <a
        href="#accueil"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:bg-white focus:px-4 focus:py-2 focus:rounded-lg focus:shadow-lg focus:text-sm focus:font-semibold"
      >
        {lang === 'fr' ? 'Aller au contenu' : 'Skip to content'}
      </a>

      {/* TOP BAR CONTRACT: Strictly 3 zones separated by gap-8 */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#E5D6D9]">
        <div className="max-w-[1280px] mx-auto px-6 h-[72px] flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <a
            href="#accueil"
            className="inline-flex items-center gap-3 text-base md:text-lg font-bold tracking-tight text-[#1C1214] whitespace-nowrap shrink-0"
          >
            <BrandMark className="w-8 h-8 shrink-0" />
            <span>ACM Creative Évolution</span>
          </a>

          {/* Zone 2: 5 concise single-line text nav links */}
          <nav
            aria-label={lang === 'fr' ? 'Navigation principale' : 'Primary navigation'}
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#5F4C50]"
          >
            {navItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="relative py-1 hover:text-[#6E1320] transition-colors whitespace-nowrap shrink-0 after:content-[''] after:absolute after:left-0 after:right-0 after:bottom-0 after:h-[1.5px] after:bg-[#6E1320] after:scale-x-0 hover:after:scale-x-100 after:transition-transform after:origin-left"
              >
                {item.label}
              </a>
            ))}
          </nav>

          {/* Zone 3: 1 Primary CTA button (plus mobile drawer trigger on <md) */}
          <div className="flex items-center gap-3 shrink-0">
            <a
              href="#contact"
              className="hidden md:inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#6E1320] rounded-lg hover:bg-[#8B1E2D] transition-colors whitespace-nowrap shrink-0"
            >
              <span>{t.nav.cta}</span>
              <ArrowRight className="w-4 h-4" />
            </a>

            <button
              type="button"
              onClick={() => setMobileNavOpen((v) => !v)}
              aria-expanded={mobileNavOpen}
              aria-label={mobileNavOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
              className="md:hidden w-10 h-10 rounded-lg border border-[#E5D6D9] flex items-center justify-center text-[#1C1214] cursor-pointer"
            >
              {mobileNavOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Panel */}
        {mobileNavOpen && (
          <div className="md:hidden border-t border-[#E5D6D9] bg-white px-6 py-4 space-y-2">
            {navItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileNavOpen(false)}
                className="block py-2.5 text-sm font-medium text-[#1C1214] border-b border-[#F4ECEE]"
              >
                {item.label}
              </a>
            ))}
            <a
              href="#contact"
              onClick={() => setMobileNavOpen(false)}
              className="mt-3 inline-flex items-center justify-center gap-2 w-full px-4 py-3 text-sm font-semibold text-white bg-[#6E1320] rounded-lg"
            >
              <span>{t.nav.cta}</span>
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>
        )}
      </header>

      <main>
        {/* HERO SPLIT */}
        <section id="accueil" className="bg-[#FAF7F8] border-b border-[#E5D6D9]">
          <div className="max-w-[1280px] mx-auto px-6 pt-12 pb-14 md:pt-16 md:pb-16">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
              {/* Left Column: Typographic Hierarchy */}
              <div className="lg:col-span-7 flex flex-col justify-between py-2">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#8B1E2D] mb-4">
                    <span>{t.hero.eyebrow}</span>
                    {settings.location && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-[#5F4C50]">{settings.location}</span>
                      </>
                    )}
                  </div>

                  <h1 className="text-4xl sm:text-5xl lg:text-[3.75rem] font-extrabold tracking-tight leading-[1.06] text-[#1C1214] mb-6 max-w-2xl">
                    {firstName}{' '}
                    <span className="text-[#6E1320]">{lastName || settings.founderName}</span>
                  </h1>

                  <p className="font-serif italic text-2xl sm:text-[1.75rem] text-[#4A0C16] leading-snug mb-5 max-w-xl">
                    « {lang === 'fr' ? settings.sloganFr : settings.sloganEn} »
                  </p>

                  <p className="text-base text-[#5F4C50] leading-relaxed max-w-[56ch] mb-8">
                    {t.hero.lead}
                  </p>

                  <div className="flex flex-wrap items-center gap-4">
                    <a
                      href="#portfolio"
                      className="inline-flex items-center gap-2.5 px-6 py-3.5 text-sm font-semibold text-white bg-[#6E1320] rounded-lg hover:bg-[#8B1E2D] transition-colors whitespace-nowrap"
                    >
                      <span>{t.hero.ctaPrimary}</span>
                      <ArrowRight className="w-4 h-4" />
                    </a>
                    <a
                      href="#contact"
                      className="inline-flex items-center gap-2.5 px-6 py-3.5 text-sm font-semibold text-[#6E1320] bg-white border border-[#6E1320] rounded-lg hover:bg-[#6E1320] hover:text-white transition-colors whitespace-nowrap"
                    >
                      <Mail className="w-4 h-4" />
                      <span>{t.hero.ctaSecondary}</span>
                    </a>
                  </div>
                </div>

                {/* Utility Bar: Language Toggle + Quick Direct Channels */}
                <div className="mt-10 pt-6 border-t border-[#E5D6D9] flex flex-wrap items-center justify-between gap-4">
                  <div
                    className="inline-flex items-center p-1 bg-white border border-[#E5D6D9] rounded-lg"
                    role="group"
                    aria-label="Langue / Language"
                  >
                    <button
                      type="button"
                      onClick={() => setLang('fr')}
                      aria-pressed={lang === 'fr'}
                      className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                        lang === 'fr'
                          ? 'bg-[#6E1320] text-white'
                          : 'text-[#5F4C50] hover:text-[#1C1214]'
                      }`}
                    >
                      FR
                    </button>
                    <button
                      type="button"
                      onClick={() => setLang('en')}
                      aria-pressed={lang === 'en'}
                      className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                        lang === 'en'
                          ? 'bg-[#6E1320] text-white'
                          : 'text-[#5F4C50] hover:text-[#1C1214]'
                      }`}
                    >
                      EN
                    </button>
                  </div>

                  <div className="flex items-center gap-5 text-sm text-[#5F4C50]">
                    <a
                      href={`https://wa.me/${cleanWa}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 hover:text-[#6E1320] transition-colors whitespace-nowrap"
                    >
                      <MessageCircle className="w-4 h-4 text-[#6E1320]" />
                      <span>WhatsApp</span>
                    </a>
                    <a
                      href={`mailto:${settings.email}`}
                      className="inline-flex items-center gap-1.5 hover:text-[#6E1320] transition-colors whitespace-nowrap"
                    >
                      <Mail className="w-4 h-4 text-[#6E1320]" />
                      <span>{settings.email}</span>
                    </a>
                  </div>
                </div>
              </div>

              {/* Right Column: Matched-Height Studio Portrait */}
              <div className="lg:col-span-5 flex flex-col">
                <div className="relative flex-1 min-h-[380px] lg:min-h-[480px] rounded-2xl overflow-hidden bg-[#241316] border border-[#E5D6D9]">
                  <ResilientImage
                    src={HERO_PORTRAIT_URL}
                    alt={`Portrait de ${settings.founderName}`}
                    fallbackTitle={settings.founderName}
                    loading="eager"
                    className="w-full h-full object-cover object-top"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#13080A]/85 via-[#13080A]/35 to-transparent p-6">
                    <p className="text-xs font-mono text-[#D9BFC3]">ACM Creative Évolution</p>
                    <p className="text-sm font-medium text-white mt-0.5">{settings.founderName}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Full-Width Proof / KPI Strip Below the Hero Split */}
            <div className="mt-10 grid grid-cols-2 lg:grid-cols-4 bg-white border border-[#E5D6D9] rounded-2xl divide-y lg:divide-y-0 divide-x-0 lg:divide-x divide-[#E5D6D9]">
              <div className="p-6">
                <p className="text-3xl font-extrabold text-[#6E1320] tabular-nums">
                  {SERVICES.length}
                </p>
                <p className="text-xs font-medium text-[#5F4C50] mt-1">{t.hero.kpiServices}</p>
              </div>
              <div className="p-6 border-l border-[#E5D6D9] lg:border-l-0">
                <p className="text-3xl font-extrabold text-[#1C1214] tabular-nums">
                  0{SKILLS.length}
                </p>
                <p className="text-xs font-medium text-[#5F4C50] mt-1">{t.hero.kpiTools}</p>
              </div>
              <div className="p-6">
                <p className="text-3xl font-extrabold text-[#1C1214] tabular-nums">
                  0{CATEGORIES.length - 1}
                </p>
                <p className="text-xs font-medium text-[#5F4C50] mt-1">{t.hero.kpiCategories}</p>
              </div>
              <div className="p-6 border-l border-[#E5D6D9] lg:border-l-0">
                <p className="text-3xl font-extrabold text-[#1C1214] tabular-nums">FR / EN</p>
                <p className="text-xs font-medium text-[#5F4C50] mt-1">{t.hero.kpiLangs}</p>
              </div>
            </div>
          </div>
        </section>

        {/* MARQUEE SECTION DIVIDER */}
        <div
          className="bg-[#6E1320] text-white py-3.5 overflow-hidden border-b border-[#4A0C16]"
          aria-hidden="true"
        >
          <div className="flex whitespace-nowrap animate-marquee">
            {[0, 1].map((dup) => (
              <div key={dup} className="flex items-center gap-8 pr-8 text-xs font-medium tracking-wide">
                {t.marquee.map((phrase) => (
                  <React.Fragment key={`${dup}-${phrase}`}>
                    <span>{phrase}</span>
                    <span className="text-[#D9BFC3]">·</span>
                  </React.Fragment>
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* ABOUT & PARCOURS */}
        <section id="apropos" className="py-20 md:py-24 bg-white">
          <div className="max-w-[1280px] mx-auto px-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch">
              <div className="lg:col-span-5">
                <div className="h-full min-h-[340px] rounded-2xl overflow-hidden border border-[#E5D6D9] bg-[#FAF7F8]">
                  <ResilientImage
                    src={ABOUT_STUDIO_URL}
                    alt={`${settings.founderName} — Studio ACM Creative Évolution`}
                    fallbackTitle="ACM Studio"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>

              <div className="lg:col-span-7 flex flex-col justify-center">
                <p className="text-xs font-semibold text-[#8B1E2D] mb-2">{t.about.eyebrow}</p>
                <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight text-[#1C1214] mb-2">
                  {t.about.titlePrefix} {settings.founderName}
                </h2>
                <p className="text-base font-medium text-[#6E1320] mb-5">{t.about.role}</p>

                <p className="text-base text-[#5F4C50] leading-relaxed mb-7 max-w-[62ch]">
                  {t.about.intro}
                </p>

                <div className="mb-8 pb-6 border-b border-[#E5D6D9]">
                  <p className="text-xs font-semibold text-[#1C1214] mb-2.5">
                    {t.about.disciplinesTitle}
                  </p>
                  <p className="text-sm text-[#5F4C50] leading-relaxed">
                    {t.about.disciplines.map((d, i) => (
                      <React.Fragment key={d}>
                        <span className="text-[#1C1214] font-medium">{d}</span>
                        {i < t.about.disciplines.length - 1 && (
                          <span className="mx-2.5 text-[#A33A4B]" aria-hidden="true">
                            ·
                          </span>
                        )}
                      </React.Fragment>
                    ))}
                  </p>
                </div>

                <div>
                  <a
                    href="#contact"
                    className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#6E1320] rounded-lg hover:bg-[#8B1E2D] transition-colors whitespace-nowrap"
                  >
                    <span>{t.about.cta}</span>
                    <ArrowRight className="w-4 h-4" />
                  </a>
                </div>
              </div>
            </div>

            {/* 3-Column Editorial Summary: Vision, Values, Parcours */}
            <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-6">
              <article className="bg-[#FAF7F8] border border-[#E5D6D9] rounded-2xl p-7">
                <p className="text-xs font-mono text-[#8B1E2D] mb-2">01</p>
                <h3 className="text-lg font-bold text-[#1C1214] mb-3">{t.about.visionTitle}</h3>
                <p className="text-sm text-[#5F4C50] leading-relaxed">{t.about.vision}</p>
              </article>

              <article className="bg-[#FAF7F8] border border-[#E5D6D9] rounded-2xl p-7">
                <p className="text-xs font-mono text-[#8B1E2D] mb-2">02</p>
                <h3 className="text-lg font-bold text-[#1C1214] mb-3">{t.about.valuesTitle}</h3>
                <ul className="divide-y divide-[#E5D6D9]">
                  {t.about.values.map((val, idx) => (
                    <li
                      key={val}
                      className="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between text-sm font-medium text-[#1C1214]"
                    >
                      <span>{val}</span>
                      <span className="text-xs font-mono tabular-nums text-[#8B1E2D]">
                        0{idx + 1}
                      </span>
                    </li>
                  ))}
                </ul>
              </article>

              <article className="bg-[#FAF7F8] border border-[#E5D6D9] rounded-2xl p-7">
                <p className="text-xs font-mono text-[#8B1E2D] mb-2">03</p>
                <h3 className="text-lg font-bold text-[#1C1214] mb-3">{t.about.pathTitle}</h3>
                {settings.parcours.length === 0 ? (
                  <p className="text-sm text-[#5F4C50]">{t.about.pathEmpty}</p>
                ) : (
                  <ol className="divide-y divide-[#E5D6D9]">
                    {settings.parcours.slice(0, 4).map((item) => (
                      <li key={item.id} className="py-3 first:pt-0 last:pb-0">
                        <div className="flex items-baseline gap-2.5">
                          <span className="text-xs font-mono tabular-nums font-medium text-[#6E1320] shrink-0">
                            {item.year}
                          </span>
                          <div>
                            <p className="text-sm font-semibold text-[#1C1214] leading-snug">
                              {lang === 'fr' ? item.titleFr : item.titleEn || item.titleFr}
                            </p>
                            {(item.detailFr || item.detailEn) && (
                              <p className="text-xs text-[#5F4C50] mt-1 leading-relaxed">
                                {lang === 'fr' ? item.detailFr : item.detailEn || item.detailFr}
                              </p>
                            )}
                          </div>
                        </div>
                      </li>
                    ))}
                  </ol>
                )}
              </article>
            </div>
          </div>
        </section>

        {/* SERVICES (Contrasting Dark Studio Surface) */}
        <section id="services" className="py-20 md:py-24 bg-[#1C0D10] text-white">
          <div className="max-w-[1280px] mx-auto px-6">
            <div className="max-w-2xl mb-12">
              <p className="text-xs font-semibold text-[#D9BFC3] mb-2">{t.services.eyebrow}</p>
              <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight text-white mb-4">
                {t.services.title}
              </h2>
              <p className="text-base text-[#D9BFC3] leading-relaxed">{t.services.lead}</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {SERVICES.map((srv) => {
                const Icon = SERVICE_ICONS[srv.icon];
                return (
                  <article
                    key={srv.id}
                    className="group bg-[#261216] border border-white/10 rounded-2xl p-6 hover:border-[#A33A4B] hover:bg-[#2F161B] transition-colors"
                  >
                    <div className="flex items-center justify-between mb-5">
                      <span className="w-10 h-10 rounded-xl bg-[#6E1320] text-white flex items-center justify-center">
                        <Icon className="w-5 h-5" />
                      </span>
                      <span className="text-xs font-mono tabular-nums text-[#D9BFC3]/70">
                        {srv.code}
                      </span>
                    </div>
                    <h3 className="text-base font-bold text-white mb-2 tracking-wide">
                      {srv.title[lang]}
                    </h3>
                    <p className="text-sm text-[#D9BFC3] leading-relaxed tracking-[0.01em]">
                      {srv.desc[lang]}
                    </p>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* PORTFOLIO BENTO & MASONRY GALLERY */}
        <section id="portfolio" className="py-20 md:py-24 bg-white">
          <div className="max-w-[1280px] mx-auto px-6">
            <div className="flex flex-wrap items-end justify-between gap-6 mb-8">
              <div>
                <p className="text-xs font-semibold text-[#8B1E2D] mb-2">{t.portfolio.eyebrow}</p>
                <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight text-[#1C1214] mb-2">
                  {t.portfolio.title}
                </h2>
                <p className="text-base text-[#5F4C50] max-w-xl">{t.portfolio.sub}</p>
              </div>

              {activeFilter === 'all' && filteredProjects.length > 6 && (
                <button
                  type="button"
                  onClick={() => setShowAllProjects((v) => !v)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-[#6E1320] border border-[#6E1320] rounded-lg hover:bg-[#6E1320] hover:text-white transition-colors whitespace-nowrap cursor-pointer"
                >
                  <span>{showAllProjects ? t.portfolio.showLess : t.portfolio.viewAll}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Interactive Category Filter Segmented Control */}
            <div
              className="flex flex-wrap items-center gap-1.5 p-1.5 bg-[#FAF7F8] border border-[#E5D6D9] rounded-xl mb-10"
              role="group"
              aria-label={lang === 'fr' ? 'Filtrer les projets' : 'Filter projects'}
            >
              {CATEGORIES.map((cat) => {
                const isActive = activeFilter === cat.slug;
                return (
                  <button
                    key={cat.slug}
                    type="button"
                    onClick={() => setActiveFilter(cat.slug)}
                    className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isActive
                        ? 'bg-[#6E1320] text-white'
                        : 'text-[#5F4C50] hover:text-[#1C1214] hover:bg-white'
                    }`}
                  >
                    {cat.label[lang]}
                  </button>
                );
              })}
            </div>

            {displayedProjects.length === 0 ? (
              <div className="border border-dashed border-[#E5D6D9] rounded-2xl p-12 text-center text-sm text-[#5F4C50]">
                {t.portfolio.empty}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {displayedProjects.map((project, index) => {
                  const isFeaturedTile = project.featured && activeFilter === 'all' && index === 0;
                  const catLabel =
                    CATEGORIES.find((c) => c.slug === project.category)?.label[lang] ||
                    project.category;

                  return (
                    <button
                      key={project.id}
                      type="button"
                      onClick={() => setLightboxIdx(index)}
                      className={`group text-left bg-white border border-[#E5D6D9] rounded-2xl overflow-hidden hover:border-[#6E1320] transition-colors flex flex-col cursor-pointer ${
                        isFeaturedTile ? 'md:col-span-2' : ''
                      }`}
                    >
                      <div
                        className={`w-full overflow-hidden bg-[#FAF7F8] ${
                          isFeaturedTile ? 'aspect-[16/10]' : 'aspect-[4/3]'
                        }`}
                      >
                        <ResilientImage
                          src={project.image}
                          alt={project.name}
                          fallbackTitle={project.name}
                          className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                        />
                      </div>

                      <div className="p-5 flex items-center justify-between gap-4 border-t border-[#E5D6D9]">
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 text-xs text-[#5F4C50] mb-1">
                            <span>{catLabel}</span>
                            {project.client && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="truncate">{project.client}</span>
                              </>
                            )}
                            {project.date && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="font-mono tabular-nums">
                                  {project.date.slice(0, 4)}
                                </span>
                              </>
                            )}
                          </div>
                          <h3 className="text-base font-bold text-[#1C1214] truncate">
                            {project.name}
                          </h3>
                        </div>

                        <span className="w-9 h-9 rounded-full border border-[#E5D6D9] text-[#6E1320] flex items-center justify-center shrink-0 group-hover:bg-[#6E1320] group-hover:border-[#6E1320] group-hover:text-white transition-colors">
                          <ArrowUpRight className="w-4 h-4" />
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* SKILLS & MASTERED TOOLS */}
        <section id="competences" className="py-20 md:py-24 bg-[#FAF7F8] border-y border-[#E5D6D9]">
          <div className="max-w-[1280px] mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-5">
              <p className="text-xs font-semibold text-[#8B1E2D] mb-2">{t.skills.eyebrow}</p>
              <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight text-[#1C1214] mb-4">
                {t.skills.title}
              </h2>
              <p className="text-base text-[#5F4C50] leading-relaxed mb-7">{t.skills.lead}</p>
              <a
                href="#services"
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-[#6E1320] bg-white border border-[#6E1320] rounded-lg hover:bg-[#6E1320] hover:text-white transition-colors whitespace-nowrap"
              >
                <span>{t.skills.cta}</span>
                <ArrowRight className="w-4 h-4" />
              </a>
            </div>

            <ul className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {SKILLS.map((skill) => (
                <li
                  key={skill.code}
                  className="bg-white border border-[#E5D6D9] rounded-2xl p-4 flex items-center gap-3.5"
                >
                  <span className="w-11 h-11 rounded-xl bg-[#6E1320] text-white font-mono text-xs font-semibold flex items-center justify-center shrink-0">
                    {skill.code}
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-[#1C1214] truncate">{skill.name[lang]}</p>
                    <p className="text-xs text-[#5F4C50] truncate">{skill.role[lang]}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* CTA BAND */}
        <section className="py-16 bg-white">
          <div className="max-w-[1280px] mx-auto px-6">
            <div className="bg-[#4A0C16] text-white rounded-2xl p-8 md:p-12 flex flex-wrap items-center justify-between gap-8">
              <div className="max-w-xl">
                <p className="text-xs font-semibold text-[#D9BFC3] mb-2">{t.ctaBand.eyebrow}</p>
                <h2 className="text-2xl md:text-3xl font-extrabold text-white mb-3">
                  {t.ctaBand.title}
                </h2>
                <p className="text-sm md:text-base text-[#F4ECEE] leading-relaxed">
                  {t.ctaBand.text}
                </p>
              </div>
              <a
                href="#contact"
                className="inline-flex items-center gap-2 px-6 py-3.5 text-sm font-semibold text-[#4A0C16] bg-white rounded-lg hover:bg-[#F4ECEE] transition-colors whitespace-nowrap shrink-0"
              >
                <span>{t.ctaBand.button}</span>
                <ArrowRight className="w-4 h-4" />
              </a>
            </div>
          </div>
        </section>

        {/* CONTACT SECTION */}
        <section id="contact" className="pb-20 md:pb-24 bg-white">
          <div className="max-w-[1280px] mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            <div className="lg:col-span-5 space-y-6">
              <div>
                <p className="text-xs font-semibold text-[#8B1E2D] mb-2">{t.contact.eyebrow}</p>
                <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight text-[#1C1214] mb-3">
                  {t.contact.title}
                </h2>
                <p className="text-base text-[#5F4C50] leading-relaxed">{t.contact.lead}</p>
              </div>

              <div className="space-y-3">
                <div className="bg-[#FAF7F8] border border-[#E5D6D9] rounded-xl p-4 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-10 h-10 rounded-lg bg-[#6E1320] text-white flex items-center justify-center shrink-0">
                      <Mail className="w-4 h-4" />
                    </span>
                    <a
                      href={`mailto:${settings.email}`}
                      className="text-sm font-semibold text-[#1C1214] hover:text-[#6E1320] truncate"
                    >
                      {settings.email}
                    </a>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#6E1320] bg-white border border-[#E5D6D9] rounded-lg hover:bg-[#F4ECEE] shrink-0 cursor-pointer"
                  >
                    {copiedMail ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>{t.contact.copied}</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>{t.contact.copy}</span>
                      </>
                    )}
                  </button>
                </div>

                <a
                  href={`https://wa.me/${cleanWa}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-[#6E1320] text-white rounded-xl p-4 flex items-center justify-between gap-3 hover:bg-[#8B1E2D] transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <MessageCircle className="w-5 h-5" />
                    <div>
                      <p className="text-xs text-[#D9BFC3]">{t.contact.whatsappLabel}</p>
                      <p className="text-sm font-semibold font-mono tabular-nums">{formattedWa}</p>
                    </div>
                  </div>
                  <ArrowUpRight className="w-4 h-4" />
                </a>
              </div>

              {settings.socials.length > 0 && (
                <div className="pt-2 flex flex-wrap items-center gap-4 text-sm font-medium text-[#5F4C50]">
                  {settings.socials.map((soc) => (
                    <a
                      key={soc.label}
                      href={soc.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 hover:text-[#6E1320] transition-colors"
                    >
                      <span>{soc.label}</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </a>
                  ))}
                </div>
              )}
            </div>

            <form
              onSubmit={handleContactSubmit}
              noValidate
              className="lg:col-span-7 bg-[#FAF7F8] border border-[#E5D6D9] rounded-2xl p-6 md:p-8 space-y-5"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label htmlFor="cName" className="block text-xs font-semibold text-[#1C1214] mb-1.5">
                    {t.contact.form.name}
                  </label>
                  <input
                    id="cName"
                    type="text"
                    required
                    value={cName}
                    onChange={(e) => setCName(e.target.value)}
                    aria-invalid={Boolean(formErrors.name)}
                    className="w-full px-4 py-2.5 text-sm bg-white border border-[#E5D6D9] rounded-lg focus:border-[#6E1320]"
                  />
                  {formErrors.name && (
                    <p className="text-xs text-[#8B1E2D] mt-1" role="alert">
                      {formErrors.name}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="cEmail" className="block text-xs font-semibold text-[#1C1214] mb-1.5">
                    {t.contact.form.email}
                  </label>
                  <input
                    id="cEmail"
                    type="email"
                    required
                    value={cEmail}
                    onChange={(e) => setCEmail(e.target.value)}
                    aria-invalid={Boolean(formErrors.email)}
                    className="w-full px-4 py-2.5 text-sm bg-white border border-[#E5D6D9] rounded-lg focus:border-[#6E1320]"
                  />
                  {formErrors.email && (
                    <p className="text-xs text-[#8B1E2D] mt-1" role="alert">
                      {formErrors.email}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label htmlFor="cSubject" className="block text-xs font-semibold text-[#1C1214] mb-1.5">
                  {t.contact.form.subject}
                </label>
                <input
                  id="cSubject"
                  type="text"
                  required
                  value={cSubject}
                  onChange={(e) => setCSubject(e.target.value)}
                  aria-invalid={Boolean(formErrors.subject)}
                  className="w-full px-4 py-2.5 text-sm bg-white border border-[#E5D6D9] rounded-lg focus:border-[#6E1320]"
                />
                {formErrors.subject && (
                  <p className="text-xs text-[#8B1E2D] mt-1" role="alert">
                    {formErrors.subject}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="cMessage" className="block text-xs font-semibold text-[#1C1214] mb-1.5">
                  {t.contact.form.message}
                </label>
                <textarea
                  id="cMessage"
                  rows={5}
                  required
                  value={cMessage}
                  onChange={(e) => setCMessage(e.target.value)}
                  aria-invalid={Boolean(formErrors.message)}
                  className="w-full px-4 py-2.5 text-sm bg-white border border-[#E5D6D9] rounded-lg focus:border-[#6E1320]"
                />
                {formErrors.message && (
                  <p className="text-xs text-[#8B1E2D] mt-1" role="alert">
                    {formErrors.message}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                <button
                  type="submit"
                  disabled={formSending}
                  className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#6E1320] rounded-lg hover:bg-[#8B1E2D] transition-colors disabled:opacity-60 cursor-pointer"
                >
                  <span>{formSending ? t.contact.form.sending : t.contact.form.send}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              {formStatus.type !== 'idle' && (
                <div
                  role="status"
                  className={`p-4 rounded-xl text-sm border ${
                    formStatus.type === 'success'
                      ? 'bg-white border-[#6E1320]/30 text-[#1C1214]'
                      : 'bg-[#F4ECEE] border-[#8B1E2D] text-[#6E1320]'
                  }`}
                >
                  <p className="font-medium">{formStatus.text}</p>
                  {formStatus.waPayload && (
                    <a
                      href={`https://wa.me/${cleanWa}?text=${encodeURIComponent(formStatus.waPayload)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 mt-2 text-xs font-semibold text-[#6E1320] underline"
                    >
                      <span>{t.contact.form.waFollowup}</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
              )}
            </form>
          </div>
        </section>
      </main>

      {/* QUIET EDITORIAL FOOTER */}
      <footer className="bg-[#1C0D10] text-[#F4ECEE] border-t border-[#4A0C16]">
        <div className="max-w-[1280px] mx-auto px-6 py-14 grid grid-cols-1 md:grid-cols-3 gap-10">
          <div>
            <a href="#accueil" className="inline-flex items-center gap-3 text-white font-bold">
              <BrandMark className="w-9 h-9" />
              <span>ACM Creative Évolution</span>
            </a>
            <p className="text-sm text-[#D9BFC3] mt-3 max-w-xs leading-relaxed">
              {lang === 'fr' ? settings.sloganFr : settings.sloganEn}
            </p>
          </div>

          <nav aria-label={lang === 'fr' ? 'Pied de page' : 'Footer navigation'}>
            <ul className="grid grid-cols-2 gap-y-2.5 gap-x-6 text-sm">
              {navItems.map((item) => (
                <li key={item.href}>
                  <a href={item.href} className="hover:text-white text-[#D9BFC3] transition-colors">
                    {item.label}
                  </a>
                </li>
              ))}
              <li>
                <a href="#contact" className="hover:text-white text-[#D9BFC3] transition-colors">
                  {t.nav.contact}
                </a>
              </li>
            </ul>
          </nav>

          <div className="flex flex-col items-start gap-2.5 text-sm text-[#D9BFC3]">
            <a href={`mailto:${settings.email}`} className="hover:text-white transition-colors">
              {settings.email}
            </a>
            <a
              href={`https://wa.me/${cleanWa}`}
              target="_blank"
              rel="noopener noreferrer"
              className="font-mono tabular-nums hover:text-white transition-colors"
            >
              {formattedWa}
            </a>
            <button
              type="button"
              onClick={() => setAdminOpen(true)}
              className="mt-2 text-xs font-medium text-white/80 underline hover:text-white cursor-pointer"
            >
              {t.footer.adminLink}
            </button>
          </div>
        </div>

        <div className="border-t border-white/10 py-6 px-6 text-center text-xs text-[#D9BFC3]/80">
          © <span className="tabular-nums">{new Date().getFullYear()}</span> {t.footer.rights}
        </div>
      </footer>

      {showToTop && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label={lang === 'fr' ? 'Haut de page' : 'Back to top'}
          className="fixed right-5 bottom-5 z-30 w-11 h-11 rounded-full bg-[#6E1320] text-white shadow-lg flex items-center justify-center hover:bg-[#8B1E2D] transition-colors cursor-pointer"
        >
          <ArrowUp className="w-4 h-4" />
        </button>
      )}

      <LightboxModal
        projects={displayedProjects}
        currentIndex={lightboxIdx}
        lang={lang}
        onClose={() => setLightboxIdx(null)}
        onNavigate={(next) => setLightboxIdx(next)}
      />

      <AdminDrawer
        isOpen={adminOpen}
        onClose={() => {
          setAdminOpen(false);
          if (window.location.hash === '#admin') {
            history.replaceState(null, '', window.location.pathname + window.location.search);
          }
        }}
        lang={lang}
        settings={settings}
      />
    </div>
  );
}
