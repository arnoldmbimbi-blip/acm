import type { ProjectItem, SiteSettings } from '../types/portfolio';

export const HERO_PORTRAIT_URL = '/src/assets/images/hero_arnold_portrait_1796120060601.jpg';
export const ABOUT_STUDIO_URL = '/src/assets/images/about_arnold_studio_1796120062732.jpg';

const svgArtwork = (svgBody: string) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600">${svgBody}</svg>`,
  )}`;

export const ARTWORK_LOGO_MONOGRAM = svgArtwork(`
  <rect width="800" height="600" fill="#1C0D10"/>
  <rect x="44" y="44" width="712" height="512" fill="none" stroke="#8B1E2D" stroke-opacity="0.45" stroke-width="1.5"/>
  <circle cx="400" cy="270" r="118" fill="none" stroke="#F4ECEE" stroke-width="2.5"/>
  <path d="M330 330 L400 185 L470 330 M355 288 H445" fill="none" stroke="#F4ECEE" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>
  <circle cx="400" cy="222" r="9" fill="#A33A4B"/>
  <text x="400" y="442" fill="#F4ECEE" font-family="sans-serif" font-size="24" font-weight="700" letter-spacing="8" text-anchor="middle">ACM CREATIVE</text>
  <text x="400" y="476" fill="#D9BFC3" font-family="sans-serif" font-size="13" letter-spacing="5" text-anchor="middle">LOGOTYPE &amp; MONOGRAMME</text>
`);

export const ARTWORK_BUSINESS_CARD = svgArtwork(`
  <rect width="800" height="600" fill="#FAF7F8"/>
  <g transform="translate(130, 125) rotate(-5)">
    <rect width="420" height="245" rx="12" fill="#1C0D10"/>
    <rect x="28" y="28" width="40" height="40" rx="6" fill="#6E1320"/>
    <path d="M38 56 L48 36 L58 56" fill="none" stroke="#FFFFFF" stroke-width="2.5" stroke-linecap="round"/>
    <text x="28" y="168" fill="#FFFFFF" font-family="sans-serif" font-size="24" font-weight="700">Arnold MBIMBI</text>
    <text x="28" y="196" fill="#D9BFC3" font-family="sans-serif" font-size="13">Designer graphique · Créateur numérique</text>
  </g>
  <g transform="translate(260, 235) rotate(4)">
    <rect width="420" height="245" rx="12" fill="#6E1320"/>
    <rect x="16" y="16" width="388" height="213" rx="8" fill="none" stroke="#D9BFC3" stroke-opacity="0.35"/>
    <text x="36" y="110" fill="#FFFFFF" font-family="sans-serif" font-size="18" font-weight="700" letter-spacing="3">ACM CREATIVE</text>
    <text x="36" y="140" fill="#F4ECEE" font-family="sans-serif" font-size="13">Arnoldmbimbi@gmail.com</text>
    <text x="36" y="166" fill="#D9BFC3" font-family="sans-serif" font-size="13">+243 899 747 039</text>
  </g>
`);

export const ARTWORK_SOCIAL_GRID = svgArtwork(`
  <rect width="800" height="600" fill="#F4ECEE"/>
  <rect x="85" y="75" width="290" height="450" rx="22" fill="#FFFFFF" stroke="#E5D6D9" stroke-width="2"/>
  <rect x="105" y="115" width="250" height="250" rx="10" fill="#6E1320"/>
  <circle cx="230" cy="240" r="68" fill="none" stroke="#F4ECEE" stroke-width="2" stroke-dasharray="6 6"/>
  <text x="230" y="232" fill="#FFFFFF" font-family="sans-serif" font-size="22" font-weight="700" text-anchor="middle">ÉDITION</text>
  <text x="230" y="264" fill="#D9BFC3" font-family="sans-serif" font-size="14" letter-spacing="3" text-anchor="middle">CAMPAGNE 2026</text>
  <rect x="105" y="388" width="160" height="12" rx="4" fill="#1C1214"/>
  <rect x="105" y="414" width="220" height="8" rx="4" fill="#A33A4B" fill-opacity="0.45"/>
  <rect x="425" y="75" width="290" height="215" rx="18" fill="#1C0D10"/>
  <text x="455" y="150" fill="#FFFFFF" font-family="sans-serif" font-size="20" font-weight="700">Social Kit</text>
  <text x="455" y="182" fill="#D9BFC3" font-family="sans-serif" font-size="13">Format Carrousel · 1080×1350</text>
  <rect x="455" y="218" width="110" height="32" rx="16" fill="#8B1E2D"/>
  <rect x="425" y="310" width="290" height="215" rx="18" fill="#FFFFFF" stroke="#E5D6D9" stroke-width="2"/>
  <rect x="450" y="340" width="240" height="100" rx="10" fill="#8B1E2D"/>
  <text x="570" y="398" fill="#FFFFFF" font-family="sans-serif" font-size="18" font-weight="700" text-anchor="middle">BANNIÈRE DIGITALE</text>
  <rect x="450" y="460" width="180" height="10" rx="4" fill="#1C1214"/>
  <rect x="450" y="482" width="120" height="8" rx="4" fill="#A33A4B" fill-opacity="0.5"/>
`);

export const ARTWORK_BROCHURE_CATALOG = svgArtwork(`
  <rect width="800" height="600" fill="#241316"/>
  <rect x="115" y="95" width="280" height="410" fill="#FAF7F8"/>
  <rect x="395" y="95" width="290" height="410" fill="#FFFFFF"/>
  <line x1="395" y1="95" x2="395" y2="505" stroke="#D9BFC3" stroke-width="2"/>
  <rect x="145" y="135" width="220" height="140" fill="#6E1320"/>
  <text x="165" y="215" fill="#FFFFFF" font-family="sans-serif" font-size="22" font-weight="700">RAPPORT</text>
  <text x="165" y="242" fill="#D9BFC3" font-family="sans-serif" font-size="12" letter-spacing="3">BROCHURE INSTITUTIONNELLE</text>
  <rect x="145" y="305" width="180" height="10" fill="#1C1214"/>
  <rect x="145" y="328" width="220" height="7" fill="#5F4C50" fill-opacity="0.4"/>
  <rect x="145" y="345" width="200" height="7" fill="#5F4C50" fill-opacity="0.4"/>
  <rect x="145" y="362" width="160" height="7" fill="#5F4C50" fill-opacity="0.4"/>
  <text x="430" y="160" fill="#6E1320" font-family="sans-serif" font-size="14" font-weight="700" letter-spacing="2">02 / SOMMAIRE ÉDITORIAL</text>
  <rect x="430" y="190" width="220" height="2" fill="#E5D6D9"/>
  <rect x="430" y="215" width="210" height="8" fill="#1C1214" fill-opacity="0.8"/>
  <rect x="430" y="235" width="185" height="7" fill="#5F4C50" fill-opacity="0.4"/>
  <rect x="430" y="275" width="220" height="185" fill="#F4ECEE"/>
  <circle cx="540" cy="367" r="46" fill="#8B1E2D"/>
`);

export const DEFAULT_SETTINGS: SiteSettings = {
  founderName: 'Arnold MBIMBI',
  sloganFr: "L'image créatrice de vos idées en visuel.",
  sloganEn: 'The creative image of your ideas in visual form.',
  email: 'Arnoldmbimbi@gmail.com',
  whatsapp: '243899747039',
  location: 'Kinshasa, RD Congo',
  parcours: [
    {
      id: 'p-1',
      year: '2026',
      titleFr: 'Fondateur & Directeur Créatif — ACM Creative Évolution',
      titleEn: 'Founder & Creative Director — ACM Creative Évolution',
      detailFr: 'Identités visuelles, design événementiel, régie streaming et sites web assistés par l’IA.',
      detailEn: 'Brand identities, event design, live streaming production and AI-assisted websites.',
    },
    {
      id: 'p-2',
      year: '2024',
      titleFr: 'Régisseur numérique & Monteur vidéo',
      titleEn: 'Digital Stage Operator & Video Editor',
      detailFr: 'Production multicaméra en direct sous vMix / OBS Studio et habillage motion After Effects.',
      detailEn: 'Multi-camera live broadcasting with vMix / OBS Studio and After Effects motion graphics.',
    },
    {
      id: 'p-3',
      year: '2022',
      titleFr: 'Informaticien & Designer graphique indépendant',
      titleEn: 'IT Specialist & Independent Graphic Designer',
      detailFr: 'Allier maîtrise technique informatique et création de supports imprimés et digitaux.',
      detailEn: 'Bridging IT systems expertise with print and digital graphic craftsmanship.',
    },
  ],
  socials: [
    { label: 'Behance', url: 'https://www.behance.net' },
    { label: 'Instagram', url: 'https://www.instagram.com' },
    { label: 'LinkedIn', url: 'https://www.linkedin.com' },
  ],
};

export const DEFAULT_PROJECTS: ProjectItem[] = [
  {
    id: 'seed-poster-soundscapes',
    name: 'Architectural Soundscapes — Affiche culturelle',
    category: 'affiches',
    client: 'The Concrete Pavilion',
    date: '2026',
    descFr:
      'Affiche grand format conçue autour d’une grille géométrique moderniste bordeaux et ivoire, pensée pour l’affichage urbain et l’édition limitée.',
    descEn:
      'Large-format exhibition and concert poster built on a modernist burgundy and ivory geometric grid for urban display and limited print.',
    image: '/src/assets/images/work_poster_event_1796120062225.jpg',
    published: true,
    featured: true,
    isDefaultSeed: true,
  },
  {
    id: 'seed-identity-aura',
    name: 'Aura — Identité visuelle complète',
    category: 'identites-visuelles',
    client: 'Maison Aura',
    date: '2026',
    descFr:
      'Direction artistique globale incluant logotype, charte graphique reliée, papeterie gaufrée et cartes de visite bordeaux sur papier texturé.',
    descEn:
      'Full visual identity system spanning primary wordmark, hardbound brand book, embossed stationery and textured burgundy business cards.',
    image: '/src/assets/images/work_brand_identity_1796120062464.jpg',
    published: true,
    featured: true,
    isDefaultSeed: true,
  },
  {
    id: 'seed-flyer-edition',
    name: 'Édition 01 — Dépliants & flyers suisses',
    category: 'flyers',
    client: 'Studio Overview',
    date: '2025',
    descFr:
      'Série de dépliants trois volets et fiches de présentation imprimés sur papier brut, structurés selon une typographie suisse rigoureuse.',
    descEn:
      'Series of trifold leaflets and studio overview flyers printed on uncoated stock with disciplined Swiss typographic hierarchy.',
    image: '/src/assets/images/work_flyer_print_1796120064186.jpg',
    published: true,
    featured: false,
    isDefaultSeed: true,
  },
  {
    id: 'seed-motion-campaign',
    name: 'Modern Motion 3D — Habillage vidéo & régie',
    category: 'videos',
    client: 'ACM Studio Live',
    date: '2026',
    descFr:
      'Direction motion design sous After Effects et habillage d’antenne pour diffusion en direct vMix et OBS Studio.',
    descEn:
      'After Effects 3D motion direction and broadcast graphics package engineered for live vMix and OBS Studio productions.',
    image: '/src/assets/images/work_motion_social_1796120064264.jpg',
    published: true,
    featured: false,
    isDefaultSeed: true,
  },
  {
    id: 'seed-logo-acm',
    name: 'ACM — Monogramme & logotype signature',
    category: 'logos',
    client: 'ACM Creative Évolution',
    date: '2026',
    descFr:
      'Construction vectorielle du monogramme ACM alliant géométrie architecturale et contraste bordeaux profond.',
    descEn:
      'Vector construction of the ACM monogram combining architectural geometry with deep crimson contrast.',
    image: ARTWORK_LOGO_MONOGRAM,
    published: true,
    featured: false,
    isDefaultSeed: true,
  },
  {
    id: 'seed-cards-executive',
    name: 'Cartes de visite — Édition bordeaux & noir',
    category: 'cartes-de-visite',
    client: 'Direction Exécutive',
    date: '2025',
    descFr:
      'Cartes de visite recto-verso à finition mate avec hiérarchie claire des coordonnées et monogramme en réserve.',
    descEn:
      'Double-sided matte business cards with clean contact hierarchy and custom monogram mark.',
    image: ARTWORK_BUSINESS_CARD,
    published: true,
    featured: false,
    isDefaultSeed: true,
  },
  {
    id: 'seed-social-kit',
    name: 'Kit réseaux sociaux — Campagne éditoriale',
    category: 'reseaux-sociaux',
    client: 'Campagne Digitale',
    date: '2025',
    descFr:
      'Système modulaire de carrousels, stories et bannières sociales garantissant une cohérence visuelle sur chaque canal.',
    descEn:
      'Modular social media carousel, story and banner system ensuring crisp brand consistency across platforms.',
    image: ARTWORK_SOCIAL_GRID,
    published: true,
    featured: false,
    isDefaultSeed: true,
  },
  {
    id: 'seed-brochure-annual',
    name: 'Brochure institutionnelle & catalogue',
    category: 'brochures',
    client: 'Édition Corporate',
    date: '2025',
    descFr:
      'Mise en page InDesign multipages avec grille modulaire, sommaire structuré et préparation prépresse complète.',
    descEn:
      'Multi-page InDesign layout featuring modular grids, structured table of contents and full prepress output.',
    image: ARTWORK_BROCHURE_CATALOG,
    published: true,
    featured: false,
    isDefaultSeed: true,
  },
];
