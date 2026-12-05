export type Lang = 'fr' | 'en';

export type ProjectCategory =
  | 'affiches'
  | 'logos'
  | 'identites-visuelles'
  | 'flyers'
  | 'cartes-de-visite'
  | 'reseaux-sociaux'
  | 'brochures'
  | 'videos';

export interface ProjectItem {
  id: string;
  name: string;
  category: ProjectCategory;
  descFr: string;
  descEn: string;
  image: string;
  client?: string;
  date?: string;
  published: boolean;
  featured?: boolean;
  ownerId?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
  isDefaultSeed?: boolean;
}

export interface ParcoursItem {
  id: string;
  year: string;
  titleFr: string;
  titleEn: string;
  detailFr: string;
  detailEn: string;
}

export interface SocialLink {
  label: string;
  url: string;
}

export interface SiteSettings {
  founderName: string;
  sloganFr: string;
  sloganEn: string;
  email: string;
  whatsapp: string;
  location: string;
  parcours: ParcoursItem[];
  socials: SocialLink[];
  updatedBy?: string;
  updatedAt?: unknown;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: 'new' | 'read' | 'archived';
  lang: Lang;
  createdAt?: unknown;
}
