import type { Lang, ProjectCategory } from '../types/portfolio';

export interface ServiceDef {
  id: number;
  code: string;
  icon:
    | 'logo'
    | 'identity'
    | 'poster'
    | 'event'
    | 'flyer'
    | 'card'
    | 'social'
    | 'book'
    | 'video'
    | 'motion'
    | 'visual'
    | 'stream'
    | 'web';
  title: Record<Lang, string>;
  desc: Record<Lang, string>;
}

export interface SkillDef {
  code: string;
  name: Record<Lang, string>;
  role: Record<Lang, string>;
}

export const CATEGORIES: { slug: 'all' | ProjectCategory; label: Record<Lang, string> }[] = [
  { slug: 'all', label: { fr: 'Tous les projets', en: 'All projects' } },
  { slug: 'affiches', label: { fr: 'Affiches', en: 'Posters' } },
  { slug: 'logos', label: { fr: 'Logos', en: 'Logos' } },
  { slug: 'identites-visuelles', label: { fr: 'Identités visuelles', en: 'Visual identities' } },
  { slug: 'flyers', label: { fr: 'Flyers', en: 'Flyers' } },
  { slug: 'cartes-de-visite', label: { fr: 'Cartes de visite', en: 'Business cards' } },
  { slug: 'reseaux-sociaux', label: { fr: 'Réseaux sociaux', en: 'Social media' } },
  { slug: 'brochures', label: { fr: 'Brochures', en: 'Brochures' } },
  { slug: 'videos', label: { fr: 'Vidéos & motion', en: 'Video & motion' } },
];

export const SERVICES: ServiceDef[] = [
  {
    id: 1,
    code: '01',
    icon: 'logo',
    title: { fr: 'Création de logos', en: 'Logo design' },
    desc: {
      fr: 'Un logo simple et reconnaissable, décliné pour tous vos supports.',
      en: 'A clean, memorable mark engineered for every print and digital touchpoint.',
    },
  },
  {
    id: 2,
    code: '02',
    icon: 'identity',
    title: { fr: 'Identité visuelle', en: 'Visual identity' },
    desc: {
      fr: "Couleurs, typographies et règles d'usage pour une image cohérente.",
      en: 'Color systems, typography and brand guidelines for lasting consistency.',
    },
  },
  {
    id: 3,
    code: '03',
    icon: 'poster',
    title: { fr: 'Affiches publicitaires', en: 'Advertising posters' },
    desc: {
      fr: 'Des affiches claires qui attirent le regard et portent votre message.',
      en: 'High-impact campaign posters that command attention and clarity.',
    },
  },
  {
    id: 4,
    code: '04',
    icon: 'event',
    title: { fr: 'Affiches événementielles', en: 'Event posters' },
    desc: {
      fr: "Concerts, cultes, mariages, conférences : l'affiche de votre événement.",
      en: 'Concerts, conferences, celebrations and gatherings shaped with presence.',
    },
  },
  {
    id: 5,
    code: '05',
    icon: 'flyer',
    title: { fr: 'Flyers et dépliants', en: 'Flyers & leaflets' },
    desc: {
      fr: "Des supports imprimés lisibles, prêts pour l'impression.",
      en: 'Structured, print-ready flyers and folded handouts built for readability.',
    },
  },
  {
    id: 6,
    code: '06',
    icon: 'card',
    title: { fr: 'Cartes de visite', en: 'Business cards' },
    desc: {
      fr: 'Une carte qui reflète le sérieux et la signature de votre activité.',
      en: 'Tactile business stationery reflecting the precision of your brand.',
    },
  },
  {
    id: 7,
    code: '07',
    icon: 'social',
    title: { fr: 'Design pour réseaux sociaux', en: 'Social media design' },
    desc: {
      fr: 'Publications, bannières et visuels adaptés à chaque plateforme.',
      en: 'Bespoke campaign templates, banners and feeds tailored per platform.',
    },
  },
  {
    id: 8,
    code: '08',
    icon: 'book',
    title: { fr: 'Brochures et catalogues', en: 'Brochures & catalogs' },
    desc: {
      fr: 'Mise en page de documents multipages, imprimés ou numériques.',
      en: 'Editorial multi-page layouts crafted for print and interactive PDFs.',
    },
  },
  {
    id: 9,
    code: '09',
    icon: 'video',
    title: { fr: 'Montage vidéo', en: 'Video editing' },
    desc: {
      fr: 'Montage, étalonnage et habillage de vos contenus vidéo.',
      en: 'Narrative editing, color grading and graphic packaging for video.',
    },
  },
  {
    id: 10,
    code: '10',
    icon: 'motion',
    title: { fr: 'Motion design', en: 'Motion design' },
    desc: {
      fr: 'Animations de logos, génériques et visuels en mouvement.',
      en: 'Logo reveals, title sequences and dynamic visual storytelling.',
    },
  },
  {
    id: 11,
    code: '11',
    icon: 'visual',
    title: { fr: 'Communication visuelle', en: 'Visual communication' },
    desc: {
      fr: 'Une communication graphique cohérente sur tous vos canaux.',
      en: 'Cohesive graphic direction across every physical and digital channel.',
    },
  },
  {
    id: 12,
    code: '12',
    icon: 'stream',
    title: { fr: 'Régie numérique et streaming', en: 'Digital production & live' },
    desc: {
      fr: 'Régie vidéo et diffusion en direct avec vMix et OBS Studio.',
      en: 'Multi-camera live switching and broadcast streaming via vMix & OBS Studio.',
    },
  },
  {
    id: 13,
    code: '13',
    icon: 'web',
    title: { fr: "Création de sites avec l'IA", en: 'AI-powered web design' },
    desc: {
      fr: "Sites web modernes conçus avec rigueur et intelligence artificielle.",
      en: 'Modern responsive websites architected with AI-assisted workflows.',
    },
  },
];

export const SKILLS: SkillDef[] = [
  { code: 'Ps', name: { fr: 'Adobe Photoshop', en: 'Adobe Photoshop' }, role: { fr: 'Retouche et composition', en: 'Retouching & compositing' } },
  { code: 'Ai', name: { fr: 'Adobe Illustrator', en: 'Adobe Illustrator' }, role: { fr: 'Dessin vectoriel & logos', en: 'Vector illustration & marks' } },
  { code: 'Id', name: { fr: 'Adobe InDesign', en: 'Adobe InDesign' }, role: { fr: 'Édition et mise en page', en: 'Editorial page layout' } },
  { code: 'Ae', name: { fr: 'Adobe After Effects', en: 'Adobe After Effects' }, role: { fr: 'Motion design & titres', en: 'Motion graphics & titles' } },
  { code: 'Pr', name: { fr: 'Adobe Premiere Pro', en: 'Adobe Premiere Pro' }, role: { fr: 'Montage & étalonnage', en: 'Video editing & grading' } },
  { code: 'vM', name: { fr: 'vMix', en: 'vMix' }, role: { fr: 'Régie vidéo multicaméra', en: 'Live video switching' } },
  { code: 'OBS', name: { fr: 'OBS Studio', en: 'OBS Studio' }, role: { fr: 'Diffusion en direct', en: 'Broadcast streaming' } },
  { code: 'IT', name: { fr: 'Maintenance informatique', en: 'IT engineering & support' }, role: { fr: 'Systèmes & postes studio', en: 'Systems & workstation setup' } },
  { code: 'IA', name: { fr: "Création avec l'IA", en: 'AI-assisted creation' }, role: { fr: 'Sites web & flux créatifs', en: 'Websites & creative workflows' } },
];

export const COPY = {
  fr: {
    nav: {
      home: 'Accueil',
      about: 'À propos',
      services: 'Services',
      portfolio: 'Portfolio',
      skills: 'Compétences',
      contact: 'Contact',
      cta: 'Me contacter',
    },
    hero: {
      eyebrow: 'Designer graphique et créateur numérique',
      lead: 'Je crée des logos, des identités visuelles, des affiches et des expériences numériques qui donnent une forme claire à vos idées.',
      ctaPrimary: 'Découvrir mes créations',
      ctaSecondary: 'Me contacter',
      portraitCaption: "L'image créatrice de vos idées en visuel.",
      kpiServices: 'Services créatifs',
      kpiTools: 'Outils maîtrisés',
      kpiCategories: 'Pôles visuels',
      kpiLangs: 'Langues (FR / EN)',
    },
    marquee: [
      'Création de logos',
      'Identité visuelle',
      'Affiches & flyers',
      'Motion design',
      'Régie numérique',
      "Sites web avec l'IA",
    ],
    about: {
      eyebrow: 'À propos',
      titlePrefix: 'Je suis',
      role: 'Fondateur d’ACM Creative Évolution',
      intro:
        'ACM Creative Évolution est ma marque personnelle et professionnelle. J’allie précision informatique et sensibilité graphique pour transformer chaque idée en support visuel mémorable.',
      disciplinesTitle: 'Expertises transversales',
      disciplines: [
        'Informaticien',
        'Designer graphique',
        'Régisseur numérique',
        'Créateur visuel indépendant',
        "Créateur de sites avec l'IA",
      ],
      cta: 'Travaillons ensemble',
      visionTitle: 'Vision créative',
      vision:
        'Allier rigueur technique et sens visuel pour créer des images qui communiquent avec justesse et des supports qui durent.',
      valuesTitle: 'Valeurs fondatrices',
      values: ['Créativité', 'Évolution', 'Excellence'],
      pathTitle: 'Parcours',
      pathEmpty: 'Le parcours peut être enrichi à tout moment depuis l’espace d’administration.',
    },
    services: {
      eyebrow: 'Mes services',
      title: 'Des services pour donner vie à vos idées',
      lead: "Treize prestations visuelles et numériques, de l'intention initiale au livrable prêt à diffuser.",
    },
    portfolio: {
      eyebrow: 'Mes réalisations',
      title: 'Sélection de créations récentes',
      sub: 'Identités visuelles, affiches culturelles, éditions imprimées et productions numériques.',
      viewAll: 'Voir tous les projets',
      showLess: 'Réduire la sélection',
      empty: 'Aucun projet publié dans cette catégorie pour le moment.',
      clientLabel: 'Client',
    },
    skills: {
      eyebrow: 'Mes compétences',
      title: 'Des outils professionnels maîtrisés au service de votre image',
      lead: "De la conception vectorielle à la régie vidéo en direct et aux sites assistés par l'IA, chaque outil répond à une exigence de finition.",
      cta: 'Explorer les services',
    },
    ctaBand: {
      eyebrow: 'Parlons-en',
      title: 'Un projet en tête ?',
      text: 'Je suis disponible pour de nouveaux mandats et collaborations créatives. Construisons ensemble une identité qui vous distingue.',
      button: 'Démarrer un projet',
    },
    contact: {
      eyebrow: 'Contact',
      title: 'Parlons de votre projet',
      lead: 'Décrivez votre besoin via le formulaire ci-contre. Votre message est enregistré directement dans mon espace, ou échangeons instantanément sur WhatsApp.',
      copy: 'Copier',
      copied: 'Copié',
      whatsappLabel: 'WhatsApp direct',
      form: {
        name: 'Nom complet',
        email: 'Adresse email',
        subject: 'Sujet du projet',
        message: 'Votre message',
        send: 'Envoyer le message',
        sending: 'Envoi en cours...',
        success: 'Votre message a bien été enregistré. Arnold vous répondra rapidement.',
        waFollowup: 'Poursuivre aussi sur WhatsApp',
        errRequired: 'Ce champ est obligatoire.',
        errEmail: 'Entrez une adresse email valide.',
        errMin: 'Trop court (minimum {n} caractères).',
        errGeneric: "Impossible d'envoyer le message pour le moment. Utilisez WhatsApp ou l'email.",
      },
    },
    footer: {
      adminLink: 'Espace d’administration',
      rights: 'ACM Creative Évolution · Tous droits réservés',
    },
  },
  en: {
    nav: {
      home: 'Home',
      about: 'About',
      services: 'Services',
      portfolio: 'Portfolio',
      skills: 'Skills',
      contact: 'Contact',
      cta: 'Contact me',
    },
    hero: {
      eyebrow: 'Graphic Designer & Digital Creator',
      lead: 'I craft logos, visual identities, posters and digital experiences that give your ideas a clear, enduring form.',
      ctaPrimary: 'Discover my work',
      ctaSecondary: 'Contact me',
      portraitCaption: 'The creative image of your ideas in visual form.',
      kpiServices: 'Creative services',
      kpiTools: 'Tools mastered',
      kpiCategories: 'Visual disciplines',
      kpiLangs: 'Languages (FR / EN)',
    },
    marquee: [
      'Logo design',
      'Visual identity',
      'Posters & print',
      'Motion design',
      'Live production',
      'AI-powered websites',
    ],
    about: {
      eyebrow: 'About me',
      titlePrefix: "I'm",
      role: 'Founder of ACM Creative Évolution',
      intro:
        'ACM Creative Évolution is my personal and professional practice. I unite technical rigor with graphic sensibility to translate every idea into memorable visual communication.',
      disciplinesTitle: 'Core disciplines',
      disciplines: [
        'IT specialist',
        'Graphic designer',
        'Digital stage operator',
        'Independent visual creator',
        'AI-powered website creator',
      ],
      cta: "Let's work together",
      visionTitle: 'Creative vision',
      vision:
        'Combining technical rigor and visual sense to create imagery that communicates clearly and materials built to last.',
      valuesTitle: 'Brand values',
      values: ['Creativity', 'Evolution', 'Excellence'],
      pathTitle: 'Background',
      pathEmpty: 'Milestones can be added anytime from the admin studio.',
    },
    services: {
      eyebrow: 'My services',
      title: 'Services that bring your ideas to life',
      lead: 'Thirteen visual and digital capabilities, from initial concept to broadcast-ready execution.',
    },
    portfolio: {
      eyebrow: 'Selected work',
      title: 'Recent creations',
      sub: 'Visual identities, cultural posters, print publications and digital motion campaigns.',
      viewAll: 'View all projects',
      showLess: 'Show fewer',
      empty: 'No published projects in this category yet.',
      clientLabel: 'Client',
    },
    skills: {
      eyebrow: 'My skills',
      title: 'Professional tools mastered to elevate your brand',
      lead: 'From vector craftsmanship and editorial layout to live streaming production and AI-assisted web creation.',
      cta: 'Explore services',
    },
    ctaBand: {
      eyebrow: "Let's talk",
      title: 'Got a project in mind?',
      text: "I'm open to new commissions and creative collaborations. Let's build something distinctive together.",
      button: 'Start a project',
    },
    contact: {
      eyebrow: 'Contact',
      title: "Let's talk about your project",
      lead: 'Share your brief through the form. Your inquiry is saved directly to my workspace, or reach out immediately on WhatsApp.',
      copy: 'Copy',
      copied: 'Copied',
      whatsappLabel: 'Direct WhatsApp',
      form: {
        name: 'Full name',
        email: 'Email address',
        subject: 'Project subject',
        message: 'Message',
        send: 'Send message',
        sending: 'Sending...',
        success: 'Your message has been saved. Arnold will get back to you shortly.',
        waFollowup: 'Also continue on WhatsApp',
        errRequired: 'This field is required.',
        errEmail: 'Enter a valid email address.',
        errMin: 'Too short (minimum {n} characters).',
        errGeneric: 'Could not send message right now. Please use WhatsApp or email.',
      },
    },
    footer: {
      adminLink: 'Admin Studio',
      rights: 'ACM Creative Évolution · All rights reserved',
    },
  },
} as const;
