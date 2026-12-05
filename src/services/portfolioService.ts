import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from '../lib/firebase';
import type {
  ContactMessage,
  Lang,
  ProjectCategory,
  ProjectItem,
  SiteSettings,
} from '../types/portfolio';
import { DEFAULT_SETTINGS } from '../data/defaults';

function createSafeId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}-${Date.now()}-${rand}`;
}

export function subscribePublishedProjects(
  onData: (items: ProjectItem[]) => void,
  onError?: (err: Error) => void,
) {
  const path = 'projects';
  const q = query(collection(db, path), where('published', '==', true));
  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs
        .map((d) => ({ id: d.id, ...(d.data() as Omit<ProjectItem, 'id'>) }))
        .sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')));
      onData(list);
    },
    (error) => {
      if (onError) onError(error);
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (e) {
        console.error(e);
      }
    },
  );
}

export function subscribeAllProjectsAdmin(
  onData: (items: ProjectItem[]) => void,
  onError?: (err: Error) => void,
) {
  const path = 'projects';
  return onSnapshot(
    collection(db, path),
    (snap) => {
      const list = snap.docs
        .map((d) => ({ id: d.id, ...(d.data() as Omit<ProjectItem, 'id'>) }))
        .sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')));
      onData(list);
    },
    (error) => {
      if (onError) onError(error);
      handleFirestoreError(error, OperationType.LIST, path);
    },
  );
}

export async function fetchSiteSettings(): Promise<SiteSettings | null> {
  const path = 'settings/site';
  try {
    const snap = await getDoc(doc(db, 'settings', 'site'));
    if (!snap.exists()) return null;
    const raw = snap.data() as Partial<SiteSettings>;
    return {
      founderName: raw.founderName || DEFAULT_SETTINGS.founderName,
      sloganFr: raw.sloganFr || DEFAULT_SETTINGS.sloganFr,
      sloganEn: raw.sloganEn || DEFAULT_SETTINGS.sloganEn,
      email: raw.email || DEFAULT_SETTINGS.email,
      whatsapp: raw.whatsapp || DEFAULT_SETTINGS.whatsapp,
      location: raw.location || DEFAULT_SETTINGS.location,
      parcours: Array.isArray(raw.parcours) ? raw.parcours : DEFAULT_SETTINGS.parcours,
      socials: Array.isArray(raw.socials) ? raw.socials : DEFAULT_SETTINGS.socials,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export function subscribeSiteSettings(onData: (settings: SiteSettings) => void) {
  const path = 'settings/site';
  return onSnapshot(
    doc(db, 'settings', 'site'),
    (snap) => {
      if (!snap.exists()) {
        onData(DEFAULT_SETTINGS);
        return;
      }
      const raw = snap.data() as Partial<SiteSettings>;
      onData({
        founderName: raw.founderName || DEFAULT_SETTINGS.founderName,
        sloganFr: raw.sloganFr || DEFAULT_SETTINGS.sloganFr,
        sloganEn: raw.sloganEn || DEFAULT_SETTINGS.sloganEn,
        email: raw.email || DEFAULT_SETTINGS.email,
        whatsapp: raw.whatsapp || DEFAULT_SETTINGS.whatsapp,
        location: raw.location || DEFAULT_SETTINGS.location,
        parcours: Array.isArray(raw.parcours) ? raw.parcours : DEFAULT_SETTINGS.parcours,
        socials: Array.isArray(raw.socials) ? raw.socials : DEFAULT_SETTINGS.socials,
      });
    },
    (error) => {
      console.warn('Settings listener warning:', error.message);
    },
  );
}

export async function saveSiteSettings(settings: SiteSettings): Promise<void> {
  const path = 'settings/site';
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Authentification requise.');

  const payload = {
    founderName: settings.founderName.trim().slice(0, 100),
    sloganFr: settings.sloganFr.trim().slice(0, 200),
    sloganEn: settings.sloganEn.trim().slice(0, 200),
    email: settings.email.trim().slice(0, 150),
    whatsapp: settings.whatsapp.replace(/[^\d+\s-]/g, '').trim().slice(0, 30),
    location: (settings.location || '').trim().slice(0, 100),
    parcours: settings.parcours.slice(0, 15).map((p) => ({
      id: String(p.id || createSafeId('parcours')).slice(0, 64),
      year: String(p.year || '').trim().slice(0, 16),
      titleFr: String(p.titleFr || '').trim().slice(0, 140),
      titleEn: String(p.titleEn || '').trim().slice(0, 140),
      detailFr: String(p.detailFr || '').trim().slice(0, 300),
      detailEn: String(p.detailEn || '').trim().slice(0, 300),
    })),
    socials: settings.socials
      .filter((s) => s.label.trim() && /^https?:\/\//i.test(s.url.trim()))
      .slice(0, 10)
      .map((s) => ({
        label: s.label.trim().slice(0, 40),
        url: s.url.trim().slice(0, 240),
      })),
    updatedBy: uid,
    updatedAt: serverTimestamp(),
  };

  try {
    const existingSnap = await getDoc(doc(db, 'settings', 'site'));
    if (existingSnap.exists()) {
      await updateDoc(doc(db, 'settings', 'site'), payload);
    } else {
      await setDoc(doc(db, 'settings', 'site'), payload);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export interface ProjectInput {
  name: string;
  category: ProjectCategory;
  descFr: string;
  descEn: string;
  image: string;
  client?: string;
  date?: string;
  published: boolean;
  featured?: boolean;
}

export async function createProject(input: ProjectInput, customId?: string): Promise<string> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Authentification requise.');
  const id = customId || createSafeId('proj');
  const path = `projects/${id}`;

  const payload = {
    name: input.name.trim().slice(0, 120),
    category: input.category,
    descFr: input.descFr.trim().slice(0, 1000),
    descEn: input.descEn.trim().slice(0, 1000),
    image: input.image.trim().slice(0, 450000),
    client: (input.client || '').trim().slice(0, 120),
    date: (input.date || new Date().getFullYear().toString()).trim().slice(0, 20),
    published: Boolean(input.published),
    featured: Boolean(input.featured),
    ownerId: uid,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'projects', id), payload);
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateProject(id: string, input: Partial<ProjectInput>): Promise<void> {
  const path = `projects/${id}`;
  const patch: Record<string, unknown> = {
    updatedAt: serverTimestamp(),
  };
  if (input.name !== undefined) patch.name = input.name.trim().slice(0, 120);
  if (input.category !== undefined) patch.category = input.category;
  if (input.descFr !== undefined) patch.descFr = input.descFr.trim().slice(0, 1000);
  if (input.descEn !== undefined) patch.descEn = input.descEn.trim().slice(0, 1000);
  if (input.image !== undefined) patch.image = input.image.trim().slice(0, 450000);
  if (input.client !== undefined) patch.client = input.client.trim().slice(0, 120);
  if (input.date !== undefined) patch.date = input.date.trim().slice(0, 20);
  if (input.published !== undefined) patch.published = Boolean(input.published);
  if (input.featured !== undefined) patch.featured = Boolean(input.featured);

  try {
    await updateDoc(doc(db, 'projects', id), patch);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteProject(id: string): Promise<void> {
  const path = `projects/${id}`;
  try {
    await deleteDoc(doc(db, 'projects', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function submitContactMessage(data: {
  name: string;
  email: string;
  subject: string;
  message: string;
  lang: Lang;
}): Promise<string> {
  const id = createSafeId('msg');
  const path = `contactMessages/${id}`;
  const payload = {
    name: data.name.trim().slice(0, 120),
    email: data.email.trim().slice(0, 150),
    subject: data.subject.trim().slice(0, 200),
    message: data.message.trim().slice(0, 4000),
    status: 'new' as const,
    lang: data.lang,
    createdAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'contactMessages', id), payload);
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export function subscribeContactMessagesAdmin(
  onData: (messages: ContactMessage[]) => void,
  onError?: (err: Error) => void,
) {
  const path = 'contactMessages';
  return onSnapshot(
    collection(db, path),
    (snap) => {
      const list = snap.docs
        .map((d) => ({ id: d.id, ...(d.data() as Omit<ContactMessage, 'id'>) }))
        .sort((a, b) => {
          const tA = (a.createdAt as { seconds?: number } | undefined)?.seconds || 0;
          const tB = (b.createdAt as { seconds?: number } | undefined)?.seconds || 0;
          return tB - tA;
        });
      onData(list);
    },
    (error) => {
      if (onError) onError(error);
      handleFirestoreError(error, OperationType.LIST, path);
    },
  );
}

export async function updateMessageStatus(
  id: string,
  status: 'new' | 'read' | 'archived',
): Promise<void> {
  const path = `contactMessages/${id}`;
  try {
    await updateDoc(doc(db, 'contactMessages', id), { status });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteContactMessage(id: string): Promise<void> {
  const path = `contactMessages/${id}`;
  try {
    await deleteDoc(doc(db, 'contactMessages', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function seedStarterProjects(items: ProjectItem[]): Promise<number> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Authentification requise.');
  const existing = await getDocs(collection(db, 'projects'));
  const existingIds = new Set(existing.docs.map((d) => d.id));
  let count = 0;

  for (const item of items) {
    if (existingIds.has(item.id)) continue;
    await createProject(
      {
        name: item.name,
        category: item.category,
        descFr: item.descFr,
        descEn: item.descEn,
        image: item.image,
        client: item.client || '',
        date: item.date || '2026',
        published: true,
        featured: Boolean(item.featured),
      },
      item.id,
    );
    count++;
  }
  return count;
}
