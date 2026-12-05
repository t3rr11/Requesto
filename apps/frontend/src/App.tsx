import { useEffect } from 'react';
import { HashRouter, Routes, Route } from 'react-router';
import { Tooltip as ReactTooltip } from 'react-tooltip';
import { useCollectionsStore } from './store/collections/store';
import { useEnvironmentStore } from './store/environments/store';
import { useWorkspaceStore } from './store/workspace/store';
import { useGitStore } from './store/git/store';
import { useThemeStore } from './store/theme/store';
import { useUpdateStore } from './store/update/store';
import { useGitAutoRefresh } from './hooks/useGitAutoRefresh';
import { useReduceMotion } from './hooks/useReduceMotion';
import { Header } from './components/Header';
import { ToastContainer } from './components/ToastContainer';
import { UpdateDialog } from './components/UpdateDialog';
import { RequestsPage } from './pages/RequestsPage';
import { MockServerPage } from './pages/MockServerPage';
import { OAuthCallback } from './components/OAuthCallback';

function App() {
  const { loadCollections } = useCollectionsStore();
  const { loadEnvironments } = useEnvironmentStore();
  const { loadWorkspaces } = useWorkspaceStore();
  const { checkGit } = useGitStore();
  const { isDarkMode } = useThemeStore();
  const {
    dialogOpen: updateDialogOpen,
    setAvailable,
    setDownloading,
    setProgress,
    setDownloaded,
    setError,
    setDialogOpen,
  } = useUpdateStore();

  useEffect(() => {
    void loadWorkspaces().then(() => {
      void loadCollections();
      void loadEnvironments();
      void checkGit();
    });
  }, [loadWorkspaces, loadCollections, loadEnvironments, checkGit]);

  // Reload data stores when git operations change files on disk (e.g. after pull)
  useEffect(() => {
    const onFilesChanged = () => {
      void loadCollections();
      void loadEnvironments();
    };
    window.addEventListener('requesto:files-changed', onFilesChanged);
    return () => window.removeEventListener('requesto:files-changed', onFilesChanged);
  }, [loadCollections, loadEnvironments]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDarkMode);
  }, [isDarkMode]);

  useGitAutoRefresh();
  useReduceMotion();

  useEffect(() => {
    const api = window.electronAPI?.update;
    if (!api) return;
    const unsubAvailable = api.onAvailable(info => {
      // Periodic re-checks re-notify for updates the user already knows about.
      // Don't reset progress if this version is already downloading/downloaded.
      const { status, version } = useUpdateStore.getState();
      if (info.version === version && (status === 'downloading' || status === 'downloaded')) return;
      setAvailable(info);
    });
    const unsubProgress = api.onProgress(p => {
      setDownloading();
      setProgress(p);
    });
    const unsubDownloaded = api.onDownloaded(() => setDownloaded());
    const unsubError = api.onError(msg => setError(msg));
    return () => {
      unsubAvailable();
      unsubProgress();
      unsubDownloaded();
      unsubError();
    };
  }, [setAvailable, setDownloading, setProgress, setDownloaded, setError, setDialogOpen]);

  return (
    <HashRouter>
      <div className="h-screen bg-gray-50 dark:bg-gray-900 flex flex-col overflow-hidden">
        <Header />
        <div className="flex-1 overflow-hidden flex flex-col">
          <Routes>
            <Route path="/" element={<RequestsPage />} />
            <Route path="/mock" element={<MockServerPage />} />
            <Route path="/oauth/callback" element={<OAuthCallback />} />
          </Routes>
        </div>
        <UpdateDialog isOpen={updateDialogOpen} onClose={() => setDialogOpen(false)} />
        <ToastContainer />
        {/* Global tooltip for elements using data-tooltip-id="app-tooltip" */}
        <ReactTooltip id="app-tooltip" place="bottom" className="app-tooltip" delayShow={300} />
      </div>
    </HashRouter>
  );
}

export default App;
