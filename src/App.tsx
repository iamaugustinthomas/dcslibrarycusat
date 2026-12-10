import { useCallback, useEffect, useState } from 'react';
import { AdminLoginModal } from './components/AdminLoginModal';
import { ArchiveEditorModal } from './components/ArchiveEditorModal';
import { BookEditorModal } from './components/BookEditorModal';
import { ConfirmDialog } from './components/ConfirmDialog';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HeroCatalogSearch } from './components/HeroCatalogSearch';
import { LibraryInfoSection } from './components/LibraryInfoSection';
import { NewArrivalsCarousel } from './components/NewArrivalsCarousel';
import { NoticeEditorModal } from './components/NoticeEditorModal';
import { NoticesAndArchives } from './components/NoticesAndArchives';
import { ResourceDirectory } from './components/ResourceDirectory';
import { ResourceEditorModal } from './components/ResourceEditorModal';
import { SiteSettingsModal, type SettingsTab } from './components/SiteSettingsModal';
import { SplashScreen } from './components/SplashScreen';
import { ToastContainer } from './components/ToastContainer';
import { WelcomeSection } from './components/WelcomeSection';
import { libraryApi } from './services/api';
import type {
  AuthStatusResponse,
  DepartmentArchiveItem,
  NewBookItem,
  NoticeItem,
  ResourceLinkItem,
  SiteSettingsData,
  ToastMessage,
} from './types/library';
import { applyTypography } from './utils/fonts';

type DeleteTarget =
  | { kind: 'resource'; item: ResourceLinkItem }
  | { kind: 'notice'; item: NoticeItem }
  | { kind: 'archive'; item: DepartmentArchiveItem }
  | { kind: 'book'; item: NewBookItem }
  | null;

export default function App() {
  const [loading, setLoading] = useState(true);
  const [minSplashDone, setMinSplashDone] = useState(false);
  const [splashDismissed, setSplashDismissed] = useState(false);
  const [loadError, setLoadError] = useState('');

  const [settings, setSettings] = useState<SiteSettingsData | null>(null);
  const [resources, setResources] = useState<ResourceLinkItem[]>([]);
  const [notices, setNotices] = useState<NoticeItem[]>([]);
  const [archives, setArchives] = useState<DepartmentArchiveItem[]>([]);
  const [books, setBooks] = useState<NewBookItem[]>([]);

  // In-memory JWT token only (never persisted to localStorage/sessionStorage)
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [authStatus, setAuthStatus] = useState<AuthStatusResponse | null>(null);
  const [adminUsername, setAdminUsername] = useState<string | null>(null);

  // UI states
  const [bannerDismissed, setBannerDismissed] = useState(false);
  const [loginModalOpen, setLoginModalOpen] = useState(false);
  const [settingsModalOpen, setSettingsModalOpen] = useState(false);
  const [settingsInitialTab, setSettingsInitialTab] = useState<SettingsTab>('general');

  const [resourceModalOpen, setResourceModalOpen] = useState(false);
  const [editingResource, setEditingResource] = useState<ResourceLinkItem | null>(null);

  const [noticeModalOpen, setNoticeModalOpen] = useState(false);
  const [editingNotice, setEditingNotice] = useState<NoticeItem | null>(null);

  const [archiveModalOpen, setArchiveModalOpen] = useState(false);
  const [editingArchive, setEditingArchive] = useState<DepartmentArchiveItem | null>(null);

  const [bookModalOpen, setBookModalOpen] = useState(false);
  const [editingBook, setEditingBook] = useState<NewBookItem | null>(null);

  const [deleteTarget, setDeleteTarget] = useState<DeleteTarget>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);

  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const isAdmin = Boolean(authToken);

  const pushToast = useCallback((type: ToastMessage['type'], text: string) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { id, type, text }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 3600);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const loadPortalData = useCallback(async () => {
    setLoading(true);
    setLoadError('');
    try {
      const [bootstrap, status] = await Promise.all([
        libraryApi.getBootstrap(),
        libraryApi.getAuthStatus(),
      ]);
      setSettings(bootstrap.settings);
      setResources(bootstrap.resources);
      setNotices(bootstrap.notices);
      setArchives(bootstrap.archives);
      setBooks(bootstrap.books ?? []);
      setAuthStatus(status);
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'Unable to load library portal.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadPortalData();
  }, [loadPortalData]);

  useEffect(() => {
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const timer = window.setTimeout(() => {
      setMinSplashDone(true);
    }, reduced ? 200 : 850);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (settings?.typography) {
      applyTypography(settings.typography);
    }
  }, [settings?.typography]);

  // Refresh auth status when opening login modal
  async function handleOpenAdminLogin() {
    try {
      const status = await libraryApi.getAuthStatus(authToken);
      setAuthStatus(status);
    } catch {
      // Keep last known status
    }
    setLoginModalOpen(true);
  }

  async function handleSetupAdmin(username: string, password: string) {
    const res = await libraryApi.setupAdmin(username, password);
    setAuthToken(res.token);
    setAdminUsername(res.username);
    setAuthStatus((prev) =>
      prev
        ? { ...prev, authenticated: true, username: res.username, needsSetup: false }
        : {
            authenticated: true,
            username: res.username,
            needsSetup: false,
            envOverrideActive: false,
          }
    );
    pushToast('success', 'Librarian account activated. Librarian Mode is now active.');
  }

  async function handleLoginAdmin(username: string, password: string) {
    const res = await libraryApi.loginAdmin(username, password);
    setAuthToken(res.token);
    setAdminUsername(res.username);
    setAuthStatus((prev) =>
      prev
        ? { ...prev, authenticated: true, username: res.username }
        : {
            authenticated: true,
            username: res.username,
            needsSetup: false,
            envOverrideActive: false,
          }
    );
    pushToast('success', 'Signed in to Librarian Mode.');
  }

  function handleLogout() {
    setAuthToken(null);
    setAdminUsername(null);
    setAuthStatus((prev) => (prev ? { ...prev, authenticated: false, username: null } : null));
    pushToast('info', 'Signed out of Librarian Mode.');
  }

  function openSettingsTab(tab: SettingsTab) {
    setSettingsInitialTab(tab);
    setSettingsModalOpen(true);
  }

  async function handleUploadImage(file: File): Promise<string> {
    if (!authToken) throw new Error('Please sign in again.');
    const res = await libraryApi.uploadImage(file, authToken);
    pushToast('success', 'Image uploaded.');
    return res.imageUrl;
  }

  async function handleSaveSettings(nextSettings: SiteSettingsData) {
    if (!authToken) throw new Error('Please sign in again.');
    const res = await libraryApi.updateSettings(nextSettings, authToken);
    setSettings(res.settings);
    if (res.settings.announcement.enabled) {
      setBannerDismissed(false);
    }
    pushToast('success', 'Site settings saved.');
  }

  async function handleChangePassword(currentPassword: string, newPassword: string) {
    if (!authToken) throw new Error('Please sign in again.');
    await libraryApi.changePassword(currentPassword, newPassword, authToken);
    pushToast('success', 'Librarian password updated.');
  }

  async function handleSaveResource(
    payload: Omit<ResourceLinkItem, 'id' | 'order'>,
    existingId?: string
  ) {
    if (!authToken) throw new Error('Please sign in again.');
    if (existingId) {
      const { resource } = await libraryApi.updateResource(existingId, payload, authToken);
      setResources((prev) => prev.map((item) => (item.id === existingId ? resource : item)));
      pushToast('success', 'Resource updated.');
    } else {
      const { resource } = await libraryApi.createResource(payload, authToken);
      setResources((prev) => [...prev, resource]);
      pushToast('success', 'Resource saved.');
    }
  }

  async function handleMoveResource(resourceId: string, direction: 'prev' | 'next') {
    if (!authToken) return;
    const index = resources.findIndex((r) => r.id === resourceId);
    if (index === -1) return;
    const targetIndex = direction === 'prev' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= resources.length) return;

    const reordered = [...resources];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(targetIndex, 0, moved);
    setResources(reordered);

    try {
      const { resources: synced } = await libraryApi.reorderResources(
        reordered.map((r) => r.id),
        authToken
      );
      setResources(synced);
      pushToast('success', 'Portal order updated.');
    } catch (err) {
      pushToast('error', err instanceof Error ? err.message : 'Unable to reorder portals.');
      void loadPortalData();
    }
  }

  async function handleSaveNotice(payload: Omit<NoticeItem, 'id'>, existingId?: string) {
    if (!authToken) throw new Error('Please sign in again.');
    if (existingId) {
      const { notice } = await libraryApi.updateNotice(existingId, payload, authToken);
      setNotices((prev) =>
        sortNotices(prev.map((item) => (item.id === existingId ? notice : item)))
      );
      pushToast('success', 'Notice updated.');
    } else {
      const { notice } = await libraryApi.createNotice(payload, authToken);
      setNotices((prev) => sortNotices([notice, ...prev]));
      pushToast('success', 'Notice published.');
    }
  }

  async function handleTogglePinNotice(notice: NoticeItem) {
    if (!authToken) return;
    try {
      const { notice: updated } = await libraryApi.updateNotice(
        notice.id,
        {
          title: notice.title,
          content: notice.content,
          date: notice.date,
          category: notice.category,
          pinned: !notice.pinned,
        },
        authToken
      );
      setNotices((prev) =>
        sortNotices(prev.map((item) => (item.id === notice.id ? updated : item)))
      );
      pushToast('success', updated.pinned ? 'Notice pinned to top.' : 'Notice unpinned.');
    } catch (err) {
      pushToast('error', err instanceof Error ? err.message : 'Unable to update notice.');
    }
  }

  async function handleSaveArchive(
    payload: Omit<DepartmentArchiveItem, 'id' | 'order'>,
    existingId?: string
  ) {
    if (!authToken) throw new Error('Please sign in again.');
    if (existingId) {
      const { archive } = await libraryApi.updateArchive(existingId, payload, authToken);
      setArchives((prev) => prev.map((item) => (item.id === existingId ? archive : item)));
      pushToast('success', 'Archive updated.');
    } else {
      const { archive } = await libraryApi.createArchive(payload, authToken);
      setArchives((prev) => [...prev, archive]);
      pushToast('success', 'Archive link added.');
    }
  }

  async function handleSaveBook(
    payload: Omit<NewBookItem, 'id' | 'order'>,
    existingId?: string
  ) {
    if (!authToken) throw new Error('Please sign in again.');
    if (existingId) {
      const { book } = await libraryApi.updateBook(existingId, payload, authToken);
      setBooks((prev) => prev.map((item) => (item.id === existingId ? book : item)));
      pushToast('success', 'Book updated.');
    } else {
      const { book } = await libraryApi.createBook(payload, authToken);
      setBooks((prev) => [book, ...prev]);
      pushToast('success', 'New book added to carousel.');
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget || !authToken) return;
    setDeleteBusy(true);
    try {
      if (deleteTarget.kind === 'resource') {
        await libraryApi.deleteResource(deleteTarget.item.id, authToken);
        setResources((prev) => prev.filter((item) => item.id !== deleteTarget.item.id));
        pushToast('success', 'Resource deleted.');
      } else if (deleteTarget.kind === 'notice') {
        await libraryApi.deleteNotice(deleteTarget.item.id, authToken);
        setNotices((prev) => prev.filter((item) => item.id !== deleteTarget.item.id));
        pushToast('success', 'Notice deleted.');
      } else if (deleteTarget.kind === 'archive') {
        await libraryApi.deleteArchive(deleteTarget.item.id, authToken);
        setArchives((prev) => prev.filter((item) => item.id !== deleteTarget.item.id));
        pushToast('success', 'Archive link deleted.');
      } else if (deleteTarget.kind === 'book') {
        await libraryApi.deleteBook(deleteTarget.item.id, authToken);
        setBooks((prev) => prev.filter((item) => item.id !== deleteTarget.item.id));
        pushToast('success', 'Book removed from carousel.');
      }
      setDeleteTarget(null);
    } catch (err) {
      pushToast('error', err instanceof Error ? err.message : 'Deletion failed.');
    } finally {
      setDeleteBusy(false);
    }
  }

  const showSplash = !splashDismissed && !loadError && (loading || !minSplashDone);

  if (loadError && !settings) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#F8FAFC] px-4 text-center">
        <p className="font-serif text-2xl font-semibold text-[#0F172A]">
          Unable to reach library portal
        </p>
        <p className="mt-2 max-w-md text-sm text-slate-600">
          {loadError || 'Please retry loading the Department of Computer Science Library.'}
        </p>
        <button
          type="button"
          onClick={() => void loadPortalData()}
          className="mt-5 rounded-lg bg-[#1E3A8A] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#172554]"
        >
          Retry
        </button>
      </div>
    );
  }

  const deleteDialogTitle =
    deleteTarget?.kind === 'resource'
      ? 'Delete Resource Portal?'
      : deleteTarget?.kind === 'notice'
        ? 'Delete Library Notice?'
        : deleteTarget?.kind === 'archive'
          ? 'Delete Archive Link?'
          : deleteTarget?.kind === 'book'
            ? 'Remove Newly Added Book?'
            : '';

  const deleteDialogDescription = deleteTarget
    ? `Are you sure you want to permanently remove "${deleteTarget.item.title}"? This action cannot be undone.`
    : '';

  return (
    <div id="top" className="min-h-screen bg-[#F8FAFC] text-[#0F172A]">
      <SplashScreen
        visible={showSplash}
        readyToDismiss={!loading && Boolean(settings)}
        onDismiss={() => setSplashDismissed(true)}
      />
      {settings && (
        <>
      <Header
        settings={settings}
        isAdmin={isAdmin}
        adminUsername={adminUsername}
        bannerDismissed={bannerDismissed}
        onDismissBanner={() => setBannerDismissed(true)}
        onOpenAdminLogin={() => void handleOpenAdminLogin()}
        onLogout={handleLogout}
        onAddResource={() => {
          setEditingResource(null);
          setResourceModalOpen(true);
        }}
        onAddNotice={() => {
          setEditingNotice(null);
          setNoticeModalOpen(true);
        }}
        onOpenSettings={() => openSettingsTab('general')}
        onOpenImages={() => openSettingsTab('welcomeImages')}
        onOpenFonts={() => openSettingsTab('fonts')}
      />

      <main>
        <HeroCatalogSearch
          settings={settings}
          resourceCount={resources.length}
          isAdmin={isAdmin}
          onEditHeroSettings={() => openSettingsTab('general')}
          onChangeHeroImage={() => openSettingsTab('welcomeImages')}
        />

        <NewArrivalsCarousel
          books={books}
          opacUrl={settings.dcsKohaUrl}
          opacSearchTemplate={settings.opacSearchTemplate}
          isAdmin={isAdmin}
          onAddBook={() => {
            setEditingBook(null);
            setBookModalOpen(true);
          }}
          onEditBook={(book) => {
            setEditingBook(book);
            setBookModalOpen(true);
          }}
          onDeleteBook={(item) => setDeleteTarget({ kind: 'book', item })}
        />

        <WelcomeSection
          welcome={settings.welcomeSection}
          isAdmin={isAdmin}
          onEditWelcome={() => openSettingsTab('welcomeImages')}
        />

        <ResourceDirectory
          resources={resources}
          isAdmin={isAdmin}
          onAddResource={() => {
            setEditingResource(null);
            setResourceModalOpen(true);
          }}
          onEditResource={(resource) => {
            setEditingResource(resource);
            setResourceModalOpen(true);
          }}
          onDeleteResource={(item) => setDeleteTarget({ kind: 'resource', item })}
          onMoveResource={(id, dir) => void handleMoveResource(id, dir)}
        />

        <NoticesAndArchives
          notices={notices}
          archives={archives}
          isAdmin={isAdmin}
          onAddNotice={() => {
            setEditingNotice(null);
            setNoticeModalOpen(true);
          }}
          onEditNotice={(notice) => {
            setEditingNotice(notice);
            setNoticeModalOpen(true);
          }}
          onTogglePinNotice={(notice) => void handleTogglePinNotice(notice)}
          onDeleteNotice={(item) => setDeleteTarget({ kind: 'notice', item })}
          onAddArchive={() => {
            setEditingArchive(null);
            setArchiveModalOpen(true);
          }}
          onEditArchive={(archive) => {
            setEditingArchive(archive);
            setArchiveModalOpen(true);
          }}
          onDeleteArchive={(item) => setDeleteTarget({ kind: 'archive', item })}
        />

        <LibraryInfoSection
          libraryInfo={settings.libraryInfo}
          isAdmin={isAdmin}
          onEditLibraryInfo={() => openSettingsTab('libraryInfo')}
        />
      </main>

      <Footer
        settings={settings}
        isAdmin={isAdmin}
        onOpenAdminLogin={() => void handleOpenAdminLogin()}
        onOpenSettings={() => openSettingsTab('general')}
      />

      <AdminLoginModal
        open={loginModalOpen}
        authStatus={authStatus}
        onClose={() => setLoginModalOpen(false)}
        onSetupAdmin={handleSetupAdmin}
        onLoginAdmin={handleLoginAdmin}
      />

      <ResourceEditorModal
        open={resourceModalOpen}
        resource={editingResource}
        onClose={() => setResourceModalOpen(false)}
        onSave={handleSaveResource}
        onUploadImage={handleUploadImage}
      />

      <NoticeEditorModal
        open={noticeModalOpen}
        notice={editingNotice}
        onClose={() => setNoticeModalOpen(false)}
        onSave={handleSaveNotice}
      />

      <ArchiveEditorModal
        open={archiveModalOpen}
        archive={editingArchive}
        onClose={() => setArchiveModalOpen(false)}
        onSave={handleSaveArchive}
      />

      <BookEditorModal
        open={bookModalOpen}
        book={editingBook}
        onClose={() => setBookModalOpen(false)}
        onSave={handleSaveBook}
        onUploadImage={handleUploadImage}
      />

      <SiteSettingsModal
        open={settingsModalOpen}
        initialTab={settingsInitialTab}
        settings={settings}
        envOverrideActive={Boolean(authStatus?.envOverrideActive)}
        onClose={() => setSettingsModalOpen(false)}
        onSaveSettings={handleSaveSettings}
        onChangePassword={handleChangePassword}
        onUploadImage={handleUploadImage}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={deleteDialogTitle}
        description={deleteDialogDescription}
        confirmLabel="Delete Permanently"
        busy={deleteBusy}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => void handleConfirmDelete()}
      />

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
        </>
      )}
    </div>
  );
}

function sortNotices(list: NoticeItem[]): NoticeItem[] {
  return [...list].sort((a, b) => {
    if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
    return b.date.localeCompare(a.date);
  });
}
