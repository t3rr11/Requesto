import { useState, useRef, useEffect } from 'react';
import {
  MoreVertical,
  Check,
  Copy,
  Download,
  Pencil,
  Trash2,
  Zap,
} from 'lucide-react';
import type { Environment } from '../store/environments/types';
import { useEnvironmentStore } from '../store/environments/store';
import { useAlertStore } from '../store/alert/store';
import { useConfirmDialog, useDialog } from '../hooks/useDialog';
import { ConfirmDialog } from './ConfirmDialog';
import { RenameForm } from '../forms/RenameForm';
import { duplicateEnvironment } from '../helpers/environment';

interface EnvironmentHeaderProps {
  environment: Environment;
  hasChanges: boolean;
  onSave: () => void;
  onNameChange: (name: string) => void;
}

export function EnvironmentHeader({
  environment,
  hasChanges,
  onSave,
  onNameChange,
}: EnvironmentHeaderProps) {
  const { environmentsData, setActiveEnvironment, deleteEnvironment, addEnvironment, exportEnvironment } =
    useEnvironmentStore();
  const { showAlert } = useAlertStore();
  const confirmDialog = useConfirmDialog();
  const renameDialog = useDialog();

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const isActive = environmentsData.activeEnvironmentId === environment.id;

  useEffect(() => {
    if (!isMenuOpen) return;
    const handleClickOutside = (e: MouseEvent | TouchEvent) => {
      const target = e.target as Node | null;
      if (target && menuRef.current && !menuRef.current.contains(target)) {
        setIsMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside, true);
    document.addEventListener('touchstart', handleClickOutside, true);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside, true);
      document.removeEventListener('touchstart', handleClickOutside, true);
    };
  }, [isMenuOpen]);

  const handleNameSubmit = async (newName: string) => {
    const trimmed = newName.trim();
    if (trimmed && trimmed !== environment.name) {
      onNameChange(trimmed);
    }
  };

  const handleRename = () => {
    setIsMenuOpen(false);
    renameDialog.open();
  };

  const handleSetActive = () => {
    setActiveEnvironment(environment.id);
    setIsMenuOpen(false);
  };

  const handleDuplicate = async () => {
    setIsMenuOpen(false);
    try {
      const dup = duplicateEnvironment(environment);
      await addEnvironment(dup);
      showAlert('Environment duplicated', 'success');
    } catch {
      showAlert('Failed to duplicate environment', 'error');
    }
  };

  const handleExport = async () => {
    setIsMenuOpen(false);
    try {
      await exportEnvironment(environment.id);
      showAlert('Environment exported', 'success');
    } catch {
      showAlert('Failed to export environment', 'error');
    }
  };

  const handleDelete = () => {
    setIsMenuOpen(false);
    confirmDialog.open({
      title: 'Delete Environment',
      message: `Are you sure you want to delete "${environment.name}"? This action cannot be undone.`,
      confirmText: 'Delete',
      variant: 'danger',
      onConfirm: async () => {
        try {
          await deleteEnvironment(environment.id);
          showAlert('Environment deleted', 'success');
        } catch {
          showAlert('Failed to delete environment', 'error');
        }
      },
    });
  };

  return (
    <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-gray-700">
      <div className="flex items-center gap-3 flex-1 min-w-0">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100 truncate" data-tooltip-id="app-tooltip" data-tooltip-content={environment.name}>
          {environment.name}
        </h2>

        {isActive && (
          <span className="flex items-center gap-1 px-2 py-0.5 text-xs font-medium text-green-700 bg-green-100 dark:text-green-400 dark:bg-green-900/30 rounded-full">
            <Zap className="w-3 h-3" />
            Active
          </span>
        )}

        {hasChanges && (
          <span className="text-xs text-amber-500 dark:text-amber-400">(unsaved)</span>
        )}
      </div>

      <div className="flex items-center gap-2">
        {hasChanges && (
          <button
            onClick={onSave}
            className="px-3 py-1.5 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-md"
          >
            Save
          </button>
        )}

        <div ref={menuRef} className="relative">
          <button
            type="button"
            aria-label="Environment menu"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
          >
            <MoreVertical className="w-5 h-5 text-gray-500 dark:text-gray-400" />
          </button>

          {isMenuOpen && (
            <div className="absolute right-0 top-full mt-1 w-48 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg z-50">
              {!isActive && (
                <button
                  onClick={handleSetActive}
                  className="flex items-center gap-2 w-full px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 first:rounded-t-lg"
                >
                  <Check className="w-4 h-4 text-green-500" />
                  Set Active
                </button>
              )}
              <button
                onClick={handleRename}
                className="flex items-center gap-2 w-full px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
              >
                <Pencil className="w-4 h-4" />
                Rename
              </button>
              <button
                onClick={handleDuplicate}
                className="flex items-center gap-2 w-full px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
              >
                <Copy className="w-4 h-4" />
                Duplicate
              </button>
              <button
                onClick={handleExport}
                className="flex items-center gap-2 w-full px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
              >
                <Download className="w-4 h-4" />
                Export
              </button>
              <button
                onClick={handleDelete}
                className="flex items-center gap-2 w-full px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-gray-100 dark:hover:bg-gray-700 last:rounded-b-lg"
              >
                <Trash2 className="w-4 h-4" />
                Delete
              </button>
            </div>
          )}
        </div>
      </div>

      <ConfirmDialog {...confirmDialog.props} />
      <RenameForm
        isOpen={renameDialog.isOpen}
        onClose={renameDialog.close}
        onSave={handleNameSubmit}
        currentName={environment.name}
        title="Rename Environment"
        label="Environment Name"
      />
    </div>
  );
}
