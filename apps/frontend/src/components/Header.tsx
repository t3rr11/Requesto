import { useUIStore } from '../store/ui/store';
import { useThemeStore } from '../store/theme/store';
import { useUpdateStore } from '../store/update/store';
import { useDialog, useDialogWithData } from '../hooks/useDialog';
import { Button } from './Button';
import { Dialog } from './Dialog';
import { EventHeaderDecoration } from './EventHeaderDecoration';
import { EventHangingOrnament } from './events/EventHangingOrnament';
import { HelpContent } from './HelpContent';
import { SettingsDialog } from './SettingsDialog';
import { WorkspaceSwitcher } from './WorkspaceSwitcher';
import { EnvironmentSwitcher } from './EnvironmentSwitcher';
import { WorkspaceManagerDialog } from './WorkspaceManagerDialog';
import { AddWorkspaceDialog, type AddWorkspaceMode } from './AddWorkspaceDialog';
import { useNavigate, useLocation } from 'react-router';
import {
  Moon,
  Sun,
  Columns2,
  Rows2,
  HelpCircle,
  PanelLeftClose,
  ArrowDownToLine,
  Settings as SettingsIcon,
  Server,
  FolderOpen,
} from 'lucide-react';

export function Header() {
  const { isSidebarOpen, toggleSidebar, panelLayout, togglePanelLayout } = useUIStore();
  const { isDarkMode, toggleTheme } = useThemeStore();
  const { status: updateStatus, setDialogOpen: setUpdateDialogOpen } = useUpdateStore();
  const helpDialog = useDialog();
  const workspaceManagerDialog = useDialog();
  const addWorkspaceDialog = useDialogWithData<AddWorkspaceMode | undefined>();
  const openSettings = useUIStore(s => s.openSettings);
  const navigate = useNavigate();
  const location = useLocation();
  const mockViewOpen = location.pathname === '/mock';

  const openAddWorkspace = (mode?: AddWorkspaceMode) => addWorkspaceDialog.open(mode);

  const showUpdateBadge =
    updateStatus === 'available' || updateStatus === 'downloading' || updateStatus === 'downloaded';

  return (
    <header className="relative bg-linear-to-r from-blue-600 to-blue-700 dark:from-gray-800 dark:to-gray-800 text-white shadow-lg border-b border-gray-300 dark:border-gray-700">
      <EventHeaderDecoration />
      <div className="relative flex items-center justify-between px-4 py-3">
        <div className="flex items-center gap-4">
          <Button
            onClick={toggleSidebar}
            variant="icon"
            size="md"
            className="text-white hover:bg-blue-500! dark:hover:bg-gray-700! hover:text-white!"
            aria-label={isSidebarOpen ? 'Hide Sidebar' : 'Show Sidebar'}
            data-tooltip-id="app-tooltip"
            data-tooltip-content={isSidebarOpen ? 'Hide Sidebar' : 'Show Sidebar'}
          >
            <PanelLeftClose className={`w-5 h-5 ${isSidebarOpen ? '' : 'rotate-180'}`} />
          </Button>

          <div className="flex items-center gap-3">
            <img src="./logo-white.png" alt="Requesto Logo" className="w-8 h-8" />
            <h1 className="text-xl font-bold">Requesto</h1>
          </div>

          <WorkspaceSwitcher
            onManageWorkspaces={workspaceManagerDialog.open}
            onAddWorkspace={openAddWorkspace}
            variant="header"
          />

          <span className="h-5 w-px bg-white/20 dark:bg-gray-600" aria-hidden="true" />

          <EnvironmentSwitcher />

          <span className="relative w-0 self-stretch -my-2" aria-hidden="true">
            <EventHangingOrnament />
          </span>
        </div>

        <div className="flex gap-2">
          <Button
            onClick={() => navigate('/')}
            variant="ghost"
            size="sm"
            className={`flex items-center gap-1.5 text-white hover:bg-blue-500! dark:hover:bg-gray-700! hover:text-white! px-3 ${!mockViewOpen ? 'bg-blue-500! dark:bg-gray-700!' : ''}`}
          >
            <FolderOpen className="w-4 h-4 shrink-0" />
            <span className="text-sm font-medium">Collections</span>
          </Button>
          <Button
            onClick={() => navigate('/mock')}
            variant="ghost"
            size="sm"
            className={`flex items-center gap-1.5 text-white hover:bg-blue-500! dark:hover:bg-gray-700! hover:text-white! px-3 ${mockViewOpen ? 'bg-blue-500! dark:bg-gray-700!' : ''}`}
          >
            <Server className="w-4 h-4 shrink-0" />
            <span className="text-sm font-medium">Mock Server</span>
          </Button>
        </div>

        <div className="flex items-center gap-3">
          {showUpdateBadge && (
            <Button
              onClick={() => setUpdateDialogOpen(true)}
              variant="ghost"
              size="sm"
              data-tooltip-id="app-tooltip"
              data-tooltip-content="Update available"
              className="flex items-center gap-1.5 text-white hover:bg-blue-500! dark:hover:bg-gray-700! hover:text-white! px-2"
            >
              <ArrowDownToLine className="w-4 h-4 shrink-0" />
              <span className="text-xs font-medium">Update available</span>
            </Button>
          )}
          <Button
            onClick={helpDialog.open}
            variant="icon"
            size="sm"
            aria-label="Help"
            data-tooltip-id="app-tooltip"
            data-tooltip-content="Help"
            className="text-white hover:bg-blue-500! dark:hover:bg-gray-700! hover:text-white!"
          >
            <HelpCircle className="w-5 h-5" />
          </Button>
          <Button
            onClick={toggleTheme}
            variant="icon"
            size="sm"
            aria-label={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            data-tooltip-id="app-tooltip"
            data-tooltip-content={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            className="text-white hover:bg-blue-500! dark:hover:bg-gray-700! hover:text-white!"
          >
            {isDarkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </Button>
          <Button
            onClick={togglePanelLayout}
            variant="icon"
            size="sm"
            aria-label={panelLayout === 'horizontal' ? 'Switch to Vertical Layout' : 'Switch to Horizontal Layout'}
            data-tooltip-id="app-tooltip"
            data-tooltip-content={panelLayout === 'horizontal' ? 'Switch to Vertical Layout' : 'Switch to Horizontal Layout'}
            className="text-white hover:bg-blue-500! dark:hover:bg-gray-700! hover:text-white!"
          >
            {panelLayout === 'horizontal' ? <Rows2 className="w-5 h-5" /> : <Columns2 className="w-5 h-5" />}
          </Button>
          <Button
            onClick={() => openSettings()}
            variant="icon"
            size="sm"
            aria-label="Settings"
            data-tooltip-id="app-tooltip"
            data-tooltip-content="Settings"
            className="text-white hover:bg-blue-500! dark:hover:bg-gray-700! hover:text-white!"
          >
            <SettingsIcon className="w-5 h-5" />
          </Button>
        </div>
      </div>

      <Dialog isOpen={helpDialog.isOpen} onClose={helpDialog.close} title="Help">
        <HelpContent onClose={helpDialog.close} />
      </Dialog>
      <SettingsDialog />
      <WorkspaceManagerDialog
        isOpen={workspaceManagerDialog.isOpen}
        onClose={workspaceManagerDialog.close}
        onAddWorkspace={openAddWorkspace}
      />
      <AddWorkspaceDialog
        isOpen={addWorkspaceDialog.isOpen}
        initialMode={addWorkspaceDialog.data ?? undefined}
        onClose={addWorkspaceDialog.close}
      />
    </header>
  );
}
