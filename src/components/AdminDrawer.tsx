import React, { useEffect, useState } from 'react';
import {
  Check,
  Edit3,
  Eye,
  EyeOff,
  Inbox,
  LogIn,
  LogOut,
  Plus,
  Save,
  Settings,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import { ADMIN_EMAIL, auth, googleProvider } from '../lib/firebase';
import { CATEGORIES } from '../data/i18n';
import { DEFAULT_PROJECTS } from '../data/defaults';
import {
  createProject,
  deleteContactMessage,
  deleteProject,
  saveSiteSettings,
  seedStarterProjects,
  subscribeAllProjectsAdmin,
  subscribeContactMessagesAdmin,
  updateMessageStatus,
  updateProject,
} from '../services/portfolioService';
import type {
  ContactMessage,
  Lang,
  ParcoursItem,
  ProjectCategory,
  ProjectItem,
  SiteSettings,
} from '../types/portfolio';
import { ResilientImage } from './BrandMark';

interface AdminDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  lang: Lang;
  settings: SiteSettings;
}

type AdminTab = 'projects' | 'settings' | 'messages';

async function compressImageFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Lecture du fichier impossible.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Format image invalide.'));
      img.onload = () => {
        const maxDim = 1200;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          const ratio = Math.min(maxDim / width, maxDim / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas indisponible.'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        let quality = 0.82;
        let dataUrl = canvas.toDataURL('image/jpeg', quality);
        while (dataUrl.length > 360000 && quality > 0.4) {
          quality -= 0.1;
          dataUrl = canvas.toDataURL('image/jpeg', quality);
        }
        resolve(dataUrl);
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export function AdminDrawer({ isOpen, onClose, lang, settings }: AdminDrawerProps) {
  const [user, setUser] = useState<User | null>(auth.currentUser);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState('');
  const [activeTab, setActiveTab] = useState<AdminTab>('projects');

  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [statusNotice, setStatusNotice] = useState('');
  const [busy, setBusy] = useState(false);

  // Project editor state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showProjectForm, setShowProjectForm] = useState(false);
  const [pName, setPName] = useState('');
  const [pCategory, setPCategory] = useState<ProjectCategory>('affiches');
  const [pClient, setPClient] = useState('');
  const [pDate, setPDate] = useState('2026');
  const [pDescFr, setPDescFr] = useState('');
  const [pDescEn, setPDescEn] = useState('');
  const [pImage, setPImage] = useState('/src/assets/images/work_poster_event_1796120062225.jpg');
  const [pPublished, setPPublished] = useState(true);
  const [pFeatured, setPFeatured] = useState(false);

  // Settings editor state
  const [draftSettings, setDraftSettings] = useState<SiteSettings>(settings);

  useEffect(() => {
    setDraftSettings(settings);
  }, [settings]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => setUser(u));
    return () => unsub();
  }, []);

  const isAuthorizedAdmin = Boolean(
    user && user.email?.toLowerCase() === ADMIN_EMAIL && user.emailVerified,
  );

  useEffect(() => {
    if (!isOpen || !isAuthorizedAdmin) return;
    const unsubProj = subscribeAllProjectsAdmin(
      (list) => setProjects(list),
      (err) => setStatusNotice(err.message),
    );
    const unsubMsg = subscribeContactMessagesAdmin(
      (list) => setMessages(list),
      (err) => setStatusNotice(err.message),
    );
    return () => {
      unsubProj();
      unsubMsg();
    };
  }, [isOpen, isAuthorizedAdmin]);

  if (!isOpen) return null;

  const handleGoogleSignIn = async () => {
    setAuthError('');
    setAuthLoading(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setAuthError(
        err instanceof Error
          ? err.message
          : lang === 'fr'
            ? 'Connexion interrompue.'
            : 'Sign-in interrupted.',
      );
    } finally {
      setAuthLoading(false);
    }
  };

  const resetProjectForm = () => {
    setEditingId(null);
    setPName('');
    setPCategory('affiches');
    setPClient('');
    setPDate('2026');
    setPDescFr('');
    setPDescEn('');
    setPImage('/src/assets/images/work_poster_event_1796120062225.jpg');
    setPPublished(true);
    setPFeatured(false);
    setShowProjectForm(false);
  };

  const openEditProject = (proj: ProjectItem) => {
    setEditingId(proj.id);
    setPName(proj.name);
    setPCategory(proj.category);
    setPClient(proj.client || '');
    setPDate(proj.date || '2026');
    setPDescFr(proj.descFr || '');
    setPDescEn(proj.descEn || '');
    setPImage(proj.image);
    setPPublished(proj.published);
    setPFeatured(Boolean(proj.featured));
    setShowProjectForm(true);
  };

  const handleSaveProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pName.trim().length < 2 || !pImage.trim()) return;
    setBusy(true);
    setStatusNotice('');
    try {
      const payload = {
        name: pName,
        category: pCategory,
        client: pClient,
        date: pDate,
        descFr: pDescFr,
        descEn: pDescEn || pDescFr,
        image: pImage,
        published: pPublished,
        featured: pFeatured,
      };
      if (editingId) {
        await updateProject(editingId, payload);
        setStatusNotice(lang === 'fr' ? 'Projet mis à jour.' : 'Project updated.');
      } else {
        await createProject(payload);
        setStatusNotice(lang === 'fr' ? 'Nouveau projet publié.' : 'New project created.');
      }
      resetProjectForm();
    } catch (err) {
      setStatusNotice(err instanceof Error ? err.message : 'Erreur Firestore.');
    } finally {
      setBusy(false);
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true);
    try {
      const compressed = await compressImageFile(file);
      setPImage(compressed);
      setStatusNotice(
        lang === 'fr' ? 'Image optimisée et prête.' : 'Image compressed and ready.',
      );
    } catch (err) {
      setStatusNotice(err instanceof Error ? err.message : 'Erreur image.');
    } finally {
      setBusy(false);
    }
  };

  const handleSeedProjects = async () => {
    setBusy(true);
    setStatusNotice('');
    try {
      const added = await seedStarterProjects(DEFAULT_PROJECTS);
      setStatusNotice(
        lang === 'fr'
          ? `${added} projet(s) de démonstration importé(s) dans Firestore.`
          : `${added} starter project(s) imported to Firestore.`,
      );
    } catch (err) {
      setStatusNotice(err instanceof Error ? err.message : 'Erreur lors de l’import.');
    } finally {
      setBusy(false);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setStatusNotice('');
    try {
      await saveSiteSettings(draftSettings);
      setStatusNotice(
        lang === 'fr'
          ? 'Réglages et parcours enregistrés dans Firestore.'
          : 'Settings and background saved to Firestore.',
      );
    } catch (err) {
      setStatusNotice(err instanceof Error ? err.message : 'Erreur lors de la sauvegarde.');
    } finally {
      setBusy(false);
    }
  };

  const addParcoursRow = () => {
    if (draftSettings.parcours.length >= 15) return;
    const next: ParcoursItem = {
      id: `p-${Date.now()}`,
      year: new Date().getFullYear().toString(),
      titleFr: '',
      titleEn: '',
      detailFr: '',
      detailEn: '',
    };
    setDraftSettings((prev) => ({ ...prev, parcours: [next, ...prev.parcours] }));
  };

  const unreadCount = messages.filter((m) => m.status === 'new').length;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#13080A]/60 backdrop-blur-xs flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label={lang === 'fr' ? "Espace d'administration" : 'Admin Studio'}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-4xl bg-white h-full overflow-y-auto shadow-2xl border-l border-[#E5D6D9] flex flex-col">
        {/* Top Admin Bar */}
        <div className="sticky top-0 z-10 bg-white/95 backdrop-blur border-b border-[#E5D6D9] px-6 py-4 flex items-center justify-between gap-4">
          <div>
            <p className="text-xs font-mono text-[#8B1E2D]">ACM Creative Évolution</p>
            <h2 className="text-lg font-bold text-[#1C1214]">
              {lang === 'fr' ? "Espace d'administration" : 'Admin Studio'}
            </h2>
          </div>
          <div className="flex items-center gap-3">
            {user && (
              <button
                type="button"
                onClick={() => signOut(auth)}
                className="inline-flex items-center gap-2 px-3 py-2 text-xs font-medium text-[#5F4C50] border border-[#E5D6D9] rounded-lg hover:bg-[#FAF7F8] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>{lang === 'fr' ? 'Déconnexion' : 'Sign out'}</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label={lang === 'fr' ? 'Fermer' : 'Close'}
              className="w-9 h-9 rounded-lg border border-[#E5D6D9] flex items-center justify-center text-[#1C1214] hover:bg-[#FAF7F8] transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="p-6 flex-1">
          {!user ? (
            <div className="max-w-md mx-auto my-12 bg-[#FAF7F8] border border-[#E5D6D9] rounded-2xl p-8 text-center">
              <h3 className="text-xl font-bold text-[#1C1214] mb-2">
                {lang === 'fr' ? 'Connexion créateur' : 'Creator Sign-In'}
              </h3>
              <p className="text-sm text-[#5F4C50] mb-6 leading-relaxed">
                {lang === 'fr'
                  ? `Connectez-vous avec votre compte Google administrateur (${ADMIN_EMAIL}) pour gérer vos projets, votre parcours et vos messages clients.`
                  : `Sign in with your administrator Google account (${ADMIN_EMAIL}) to manage portfolio works, career background and client inquiries.`}
              </p>
              {authError && (
                <p className="text-xs text-[#6E1320] bg-[#F4ECEE] border border-[#E5D6D9] rounded-lg p-3 mb-4">
                  {authError}
                </p>
              )}
              <button
                type="button"
                disabled={authLoading}
                onClick={handleGoogleSignIn}
                className="inline-flex items-center justify-center gap-2.5 w-full px-5 py-3 text-sm font-semibold text-white bg-[#6E1320] rounded-lg hover:bg-[#8B1E2D] transition-colors disabled:opacity-60 cursor-pointer"
              >
                <LogIn className="w-4 h-4" />
                <span>
                  {authLoading
                    ? lang === 'fr'
                      ? 'Connexion...'
                      : 'Signing in...'
                    : lang === 'fr'
                      ? 'Continuer avec Google'
                      : 'Continue with Google'}
                </span>
              </button>
            </div>
          ) : !isAuthorizedAdmin ? (
            <div className="max-w-md mx-auto my-12 bg-[#FAF7F8] border border-[#E5D6D9] rounded-2xl p-8 text-center">
              <h3 className="text-lg font-bold text-[#1C1214] mb-2">
                {lang === 'fr' ? 'Accès réservé' : 'Restricted Access'}
              </h3>
              <p className="text-sm text-[#5F4C50] mb-5 leading-relaxed">
                {lang === 'fr'
                  ? `Connecté en tant que ${user.email}. Seul le compte administrateur (${ADMIN_EMAIL}) est autorisé à modifier le portfolio.`
                  : `Signed in as ${user.email}. Only the administrator account (${ADMIN_EMAIL}) can edit this portfolio.`}
              </p>
              <button
                type="button"
                onClick={() => signOut(auth)}
                className="px-4 py-2 text-sm font-semibold text-white bg-[#6E1320] rounded-lg hover:bg-[#8B1E2D] cursor-pointer"
              >
                {lang === 'fr' ? 'Changer de compte' : 'Switch account'}
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Admin Navigation Tabs */}
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E5D6D9] pb-4">
                <div className="inline-flex items-center gap-1 p-1 bg-[#FAF7F8] border border-[#E5D6D9] rounded-lg">
                  <button
                    type="button"
                    onClick={() => setActiveTab('projects')}
                    className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      activeTab === 'projects'
                        ? 'bg-[#6E1320] text-white'
                        : 'text-[#5F4C50] hover:text-[#1C1214]'
                    }`}
                  >
                    {lang === 'fr' ? 'Projets' : 'Projects'} ({projects.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('settings')}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      activeTab === 'settings'
                        ? 'bg-[#6E1320] text-white'
                        : 'text-[#5F4C50] hover:text-[#1C1214]'
                    }`}
                  >
                    <Settings className="w-3.5 h-3.5" />
                    <span>{lang === 'fr' ? 'Parcours & Réglages' : 'Background & Settings'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('messages')}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      activeTab === 'messages'
                        ? 'bg-[#6E1320] text-white'
                        : 'text-[#5F4C50] hover:text-[#1C1214]'
                    }`}
                  >
                    <Inbox className="w-3.5 h-3.5" />
                    <span>
                      Messages ({messages.length}
                      {unreadCount > 0 ? ` · ${unreadCount} ${lang === 'fr' ? 'nouveau' : 'new'}` : ''})
                    </span>
                  </button>
                </div>

                {statusNotice && (
                  <p className="text-xs font-medium text-[#6E1320] bg-[#F4ECEE] px-3 py-1.5 rounded-md">
                    {statusNotice}
                  </p>
                )}
              </div>

              {/* TAB 1: PROJECTS */}
              {activeTab === 'projects' && (
                <div className="space-y-6">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className="text-sm text-[#5F4C50]">
                      {lang === 'fr'
                        ? 'Ajoutez, modifiez ou masquez vos créations en temps réel.'
                        : 'Add, edit or toggle visibility of your creations in real time.'}
                    </p>
                    <div className="flex flex-wrap items-center gap-2">
                      {projects.length === 0 && (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={handleSeedProjects}
                          className="px-3.5 py-2 text-xs font-semibold text-[#6E1320] bg-[#FAF7F8] border border-[#E5D6D9] rounded-lg hover:bg-[#F4ECEE] transition-colors whitespace-nowrap cursor-pointer"
                        >
                          {lang === 'fr'
                            ? 'Importer les 8 créations initiales'
                            : 'Import 8 starter works'}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          resetProjectForm();
                          setShowProjectForm(true);
                        }}
                        className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#6E1320] rounded-lg hover:bg-[#8B1E2D] transition-colors whitespace-nowrap cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>{lang === 'fr' ? 'Nouveau projet' : 'New project'}</span>
                      </button>
                    </div>
                  </div>

                  {showProjectForm && (
                    <form
                      onSubmit={handleSaveProject}
                      className="bg-[#FAF7F8] border border-[#E5D6D9] rounded-xl p-5 space-y-4"
                    >
                      <div className="flex items-center justify-between">
                        <h3 className="text-sm font-bold text-[#1C1214]">
                          {editingId
                            ? lang === 'fr'
                              ? 'Modifier le projet'
                              : 'Edit project'
                            : lang === 'fr'
                              ? 'Ajouter un projet'
                              : 'Add a project'}
                        </h3>
                        <button
                          type="button"
                          onClick={resetProjectForm}
                          className="text-xs text-[#5F4C50] hover:text-[#1C1214] cursor-pointer"
                        >
                          {lang === 'fr' ? 'Annuler' : 'Cancel'}
                        </button>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-medium text-[#1C1214] mb-1">
                            {lang === 'fr' ? 'Titre du projet *' : 'Project title *'}
                          </label>
                          <input
                            type="text"
                            required
                            minLength={2}
                            maxLength={120}
                            value={pName}
                            onChange={(e) => setPName(e.target.value)}
                            className="w-full px-3 py-2 text-sm bg-white border border-[#E5D6D9] rounded-lg"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-[#1C1214] mb-1">
                            {lang === 'fr' ? 'Catégorie *' : 'Category *'}
                          </label>
                          <select
                            value={pCategory}
                            onChange={(e) => setPCategory(e.target.value as ProjectCategory)}
                            className="w-full px-3 py-2 text-sm bg-white border border-[#E5D6D9] rounded-lg"
                          >
                            {CATEGORIES.filter((c) => c.slug !== 'all').map((c) => (
                              <option key={c.slug} value={c.slug}>
                                {c.label[lang]}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-[#1C1214] mb-1">
                            {lang === 'fr' ? 'Client / Marque' : 'Client / Brand'}
                          </label>
                          <input
                            type="text"
                            maxLength={120}
                            value={pClient}
                            onChange={(e) => setPClient(e.target.value)}
                            className="w-full px-3 py-2 text-sm bg-white border border-[#E5D6D9] rounded-lg"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-[#1C1214] mb-1">
                            {lang === 'fr' ? 'Année' : 'Year'}
                          </label>
                          <input
                            type="text"
                            maxLength={20}
                            value={pDate}
                            onChange={(e) => setPDate(e.target.value)}
                            placeholder="2026"
                            className="w-full px-3 py-2 text-sm bg-white border border-[#E5D6D9] rounded-lg font-mono tabular-nums"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-medium text-[#1C1214] mb-1">
                            {lang === 'fr' ? 'Description (FR)' : 'Description (FR)'}
                          </label>
                          <textarea
                            rows={3}
                            maxLength={1000}
                            value={pDescFr}
                            onChange={(e) => setPDescFr(e.target.value)}
                            className="w-full px-3 py-2 text-sm bg-white border border-[#E5D6D9] rounded-lg"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-[#1C1214] mb-1">
                            {lang === 'fr' ? 'Description (EN)' : 'Description (EN)'}
                          </label>
                          <textarea
                            rows={3}
                            maxLength={1000}
                            value={pDescEn}
                            onChange={(e) => setPDescEn(e.target.value)}
                            className="w-full px-3 py-2 text-sm bg-white border border-[#E5D6D9] rounded-lg"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-[#1C1214] mb-1">
                          {lang === 'fr'
                            ? 'Image (URL ou import depuis votre appareil)'
                            : 'Image (URL or upload from device)'}
                        </label>
                        <div className="flex flex-wrap items-center gap-3">
                          <input
                            type="text"
                            required
                            value={pImage}
                            onChange={(e) => setPImage(e.target.value)}
                            className="flex-1 min-w-[200px] px-3 py-2 text-sm bg-white border border-[#E5D6D9] rounded-lg"
                          />
                          <label className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-[#6E1320] bg-white border border-[#E5D6D9] rounded-lg hover:bg-[#F4ECEE] cursor-pointer">
                            <Upload className="w-3.5 h-3.5" />
                            <span>{lang === 'fr' ? 'Importer image' : 'Upload file'}</span>
                            <input
                              type="file"
                              accept="image/*"
                              onChange={handleImageUpload}
                              className="hidden"
                            />
                          </label>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                        <div className="flex items-center gap-6">
                          <label className="inline-flex items-center gap-2 text-xs font-medium text-[#1C1214] cursor-pointer">
                            <input
                              type="checkbox"
                              checked={pPublished}
                              onChange={(e) => setPPublished(e.target.checked)}
                              className="accent-[#6E1320]"
                            />
                            <span>{lang === 'fr' ? 'Publié sur le site' : 'Published'}</span>
                          </label>
                          <label className="inline-flex items-center gap-2 text-xs font-medium text-[#1C1214] cursor-pointer">
                            <input
                              type="checkbox"
                              checked={pFeatured}
                              onChange={(e) => setPFeatured(e.target.checked)}
                              className="accent-[#6E1320]"
                            />
                            <span>{lang === 'fr' ? 'Mise en avant (grand format)' : 'Featured'}</span>
                          </label>
                        </div>
                        <button
                          type="submit"
                          disabled={busy}
                          className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-white bg-[#6E1320] rounded-lg hover:bg-[#8B1E2D] disabled:opacity-60 cursor-pointer"
                        >
                          <Save className="w-3.5 h-3.5" />
                          <span>{lang === 'fr' ? 'Enregistrer' : 'Save project'}</span>
                        </button>
                      </div>
                    </form>
                  )}

                  {projects.length === 0 ? (
                    <div className="border border-dashed border-[#E5D6D9] rounded-xl p-8 text-center text-sm text-[#5F4C50]">
                      {lang === 'fr'
                        ? 'Aucun projet dans Firestore pour le moment. Le site affiche actuellement les créations intégrées par défaut.'
                        : 'No projects in Firestore yet. The live site is currently displaying built-in starter works.'}
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {projects.map((proj) => (
                        <div
                          key={proj.id}
                          className="border border-[#E5D6D9] rounded-xl overflow-hidden bg-white flex flex-col"
                        >
                          <div className="h-40 bg-[#FAF7F8] overflow-hidden">
                            <ResilientImage
                              src={proj.image}
                              alt={proj.name}
                              fallbackTitle={proj.name}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                            <div>
                              <div className="flex items-center gap-2 text-xs text-[#5F4C50] mb-1">
                                <span>
                                  {CATEGORIES.find((c) => c.slug === proj.category)?.label[lang]}
                                </span>
                                <span aria-hidden="true">·</span>
                                <span className="tabular-nums">{proj.date || '2026'}</span>
                                <span aria-hidden="true">·</span>
                                <span className={proj.published ? 'text-[#1C1214] font-medium' : 'text-[#8B1E2D]'}>
                                  {proj.published
                                    ? lang === 'fr'
                                      ? 'Publié'
                                      : 'Live'
                                    : lang === 'fr'
                                      ? 'Brouillon'
                                      : 'Draft'}
                                </span>
                              </div>
                              <h4 className="font-bold text-sm text-[#1C1214] line-clamp-1">
                                {proj.name}
                              </h4>
                            </div>
                            <div className="flex items-center gap-2 pt-2 border-t border-[#E5D6D9]">
                              <button
                                type="button"
                                onClick={() => openEditProject(proj)}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[#1C1214] bg-[#FAF7F8] rounded-md hover:bg-[#F4ECEE] cursor-pointer"
                              >
                                <Edit3 className="w-3 h-3" />
                                <span>{lang === 'fr' ? 'Modifier' : 'Edit'}</span>
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  updateProject(proj.id, { published: !proj.published })
                                }
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[#5F4C50] bg-[#FAF7F8] rounded-md hover:bg-[#F4ECEE] cursor-pointer"
                              >
                                {proj.published ? (
                                  <>
                                    <EyeOff className="w-3 h-3" />
                                    <span>{lang === 'fr' ? 'Masquer' : 'Hide'}</span>
                                  </>
                                ) : (
                                  <>
                                    <Eye className="w-3 h-3" />
                                    <span>{lang === 'fr' ? 'Publier' : 'Publish'}</span>
                                  </>
                                )}
                              </button>
                              <button
                                type="button"
                                onClick={() => deleteProject(proj.id)}
                                aria-label="Delete"
                                className="ml-auto p-1.5 text-[#8B1E2D] hover:bg-[#F4ECEE] rounded-md cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* TAB 2: SETTINGS & PARCOURS */}
              {activeTab === 'settings' && (
                <form onSubmit={handleSaveSettings} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-[#1C1214] mb-1">
                        {lang === 'fr' ? 'Nom du fondateur' : 'Founder name'}
                      </label>
                      <input
                        type="text"
                        required
                        value={draftSettings.founderName}
                        onChange={(e) =>
                          setDraftSettings({ ...draftSettings, founderName: e.target.value })
                        }
                        className="w-full px-3 py-2 text-sm border border-[#E5D6D9] rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#1C1214] mb-1">
                        {lang === 'fr' ? 'Localisation' : 'Location'}
                      </label>
                      <input
                        type="text"
                        value={draftSettings.location}
                        onChange={(e) =>
                          setDraftSettings({ ...draftSettings, location: e.target.value })
                        }
                        className="w-full px-3 py-2 text-sm border border-[#E5D6D9] rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#1C1214] mb-1">
                        {lang === 'fr' ? 'Email de contact' : 'Contact email'}
                      </label>
                      <input
                        type="email"
                        required
                        value={draftSettings.email}
                        onChange={(e) =>
                          setDraftSettings({ ...draftSettings, email: e.target.value })
                        }
                        className="w-full px-3 py-2 text-sm border border-[#E5D6D9] rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#1C1214] mb-1">
                        WhatsApp (format international)
                      </label>
                      <input
                        type="text"
                        required
                        value={draftSettings.whatsapp}
                        onChange={(e) =>
                          setDraftSettings({ ...draftSettings, whatsapp: e.target.value })
                        }
                        className="w-full px-3 py-2 text-sm border border-[#E5D6D9] rounded-lg font-mono tabular-nums"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#1C1214] mb-1">
                        Slogan (FR)
                      </label>
                      <input
                        type="text"
                        required
                        value={draftSettings.sloganFr}
                        onChange={(e) =>
                          setDraftSettings({ ...draftSettings, sloganFr: e.target.value })
                        }
                        className="w-full px-3 py-2 text-sm border border-[#E5D6D9] rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#1C1214] mb-1">
                        Slogan (EN)
                      </label>
                      <input
                        type="text"
                        required
                        value={draftSettings.sloganEn}
                        onChange={(e) =>
                          setDraftSettings({ ...draftSettings, sloganEn: e.target.value })
                        }
                        className="w-full px-3 py-2 text-sm border border-[#E5D6D9] rounded-lg"
                      />
                    </div>
                  </div>

                  {/* Parcours Editor */}
                  <div className="pt-4 border-t border-[#E5D6D9] space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-bold text-[#1C1214]">
                        {lang === 'fr' ? 'Étapes du parcours' : 'Career milestones'}
                      </h3>
                      <button
                        type="button"
                        onClick={addParcoursRow}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#6E1320] bg-[#FAF7F8] border border-[#E5D6D9] rounded-lg hover:bg-[#F4ECEE] cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>{lang === 'fr' ? 'Ajouter une étape' : 'Add milestone'}</span>
                      </button>
                    </div>

                    <div className="space-y-3">
                      {draftSettings.parcours.map((item, idx) => (
                        <div
                          key={item.id}
                          className="p-4 bg-[#FAF7F8] border border-[#E5D6D9] rounded-xl space-y-3"
                        >
                          <div className="flex items-center justify-between gap-3">
                            <input
                              type="text"
                              value={item.year}
                              onChange={(e) => {
                                const next = [...draftSettings.parcours];
                                next[idx] = { ...item, year: e.target.value };
                                setDraftSettings({ ...draftSettings, parcours: next });
                              }}
                              placeholder="2026"
                              className="w-24 px-2.5 py-1.5 text-xs font-mono tabular-nums bg-white border border-[#E5D6D9] rounded-md"
                            />
                            <button
                              type="button"
                              onClick={() => {
                                const next = draftSettings.parcours.filter((_, i) => i !== idx);
                                setDraftSettings({ ...draftSettings, parcours: next });
                              }}
                              className="text-xs text-[#8B1E2D] hover:underline cursor-pointer"
                            >
                              {lang === 'fr' ? 'Supprimer' : 'Remove'}
                            </button>
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            <input
                              type="text"
                              value={item.titleFr}
                              placeholder="Titre (FR)"
                              onChange={(e) => {
                                const next = [...draftSettings.parcours];
                                next[idx] = { ...item, titleFr: e.target.value };
                                setDraftSettings({ ...draftSettings, parcours: next });
                              }}
                              className="px-3 py-1.5 text-xs bg-white border border-[#E5D6D9] rounded-md"
                            />
                            <input
                              type="text"
                              value={item.titleEn}
                              placeholder="Title (EN)"
                              onChange={(e) => {
                                const next = [...draftSettings.parcours];
                                next[idx] = { ...item, titleEn: e.target.value };
                                setDraftSettings({ ...draftSettings, parcours: next });
                              }}
                              className="px-3 py-1.5 text-xs bg-white border border-[#E5D6D9] rounded-md"
                            />
                            <input
                              type="text"
                              value={item.detailFr}
                              placeholder="Détail (FR)"
                              onChange={(e) => {
                                const next = [...draftSettings.parcours];
                                next[idx] = { ...item, detailFr: e.target.value };
                                setDraftSettings({ ...draftSettings, parcours: next });
                              }}
                              className="px-3 py-1.5 text-xs bg-white border border-[#E5D6D9] rounded-md"
                            />
                            <input
                              type="text"
                              value={item.detailEn}
                              placeholder="Detail (EN)"
                              onChange={(e) => {
                                const next = [...draftSettings.parcours];
                                next[idx] = { ...item, detailEn: e.target.value };
                                setDraftSettings({ ...draftSettings, parcours: next });
                              }}
                              className="px-3 py-1.5 text-xs bg-white border border-[#E5D6D9] rounded-md"
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="flex justify-end pt-4 border-t border-[#E5D6D9]">
                    <button
                      type="submit"
                      disabled={busy}
                      className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-white bg-[#6E1320] rounded-lg hover:bg-[#8B1E2D] disabled:opacity-60 cursor-pointer"
                    >
                      <Save className="w-3.5 h-3.5" />
                      <span>{lang === 'fr' ? 'Enregistrer les réglages' : 'Save settings'}</span>
                    </button>
                  </div>
                </form>
              )}

              {/* TAB 3: MESSAGES */}
              {activeTab === 'messages' && (
                <div className="space-y-4">
                  {messages.length === 0 ? (
                    <div className="border border-dashed border-[#E5D6D9] rounded-xl p-8 text-center text-sm text-[#5F4C50]">
                      {lang === 'fr'
                        ? 'Aucun message reçu pour le moment.'
                        : 'No contact inquiries received yet.'}
                    </div>
                  ) : (
                    messages.map((m) => (
                      <article
                        key={m.id}
                        className="border border-[#E5D6D9] rounded-xl p-5 bg-white space-y-3"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div>
                            <div className="flex items-center gap-2 text-xs text-[#5F4C50] mb-1">
                              <span className="font-semibold text-[#1C1214]">{m.name}</span>
                              <span aria-hidden="true">·</span>
                              <a href={`mailto:${m.email}`} className="text-[#6E1320] underline">
                                {m.email}
                              </a>
                              <span aria-hidden="true">·</span>
                              <span className="uppercase font-mono">{m.lang}</span>
                              <span aria-hidden="true">·</span>
                              <span className={m.status === 'new' ? 'text-[#6E1320] font-semibold' : ''}>
                                {m.status === 'new'
                                  ? lang === 'fr'
                                    ? 'Nouveau'
                                    : 'New'
                                  : m.status === 'read'
                                    ? lang === 'fr'
                                      ? 'Lu'
                                      : 'Read'
                                    : lang === 'fr'
                                      ? 'Archivé'
                                      : 'Archived'}
                              </span>
                            </div>
                            <h4 className="text-sm font-bold text-[#1C1214]">{m.subject}</h4>
                          </div>
                          <div className="flex items-center gap-2">
                            {m.status === 'new' && (
                              <button
                                type="button"
                                onClick={() => updateMessageStatus(m.id, 'read')}
                                className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium bg-[#FAF7F8] border border-[#E5D6D9] rounded-md hover:bg-[#F4ECEE] cursor-pointer"
                              >
                                <Check className="w-3 h-3" />
                                <span>{lang === 'fr' ? 'Marquer lu' : 'Mark read'}</span>
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => deleteContactMessage(m.id)}
                              aria-label="Delete message"
                              className="p-1.5 text-[#8B1E2D] hover:bg-[#F4ECEE] rounded-md cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                        <p className="text-sm text-[#5F4C50] whitespace-pre-line leading-relaxed">
                          {m.message}
                        </p>
                      </article>
                    ))
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
