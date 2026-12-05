import { useState, useRef, useEffect, useMemo } from 'react';
import { Folder as FolderIcon, FolderPlus, Play, Search, X, FileText, Braces, BookOpen, Download, Ellipsis } from 'lucide-react';
import { useUIStore } from '../store/ui/store';
import { useGitStore } from '../store/git/store';
import { useCollectionsStore } from '../store/collections/store';
import { useAlertStore } from '../store/alert/store';
import type { SavedRequest } from '../store/collections/types';
import { Dialog } from './Dialog';
import { ConfirmDialog } from './ConfirmDialog';
import { RenameForm } from '../forms/RenameForm';
import { NewCollectionForm } from '../forms/NewCollectionForm';
import { NewFolderForm } from '../forms/NewFolderForm';
import { SaveRequestForm } from '../forms/SaveRequestForm';
import { ImportOpenApiForm } from '../forms/ImportOpenApiForm';
import { CollectionRunnerDialog } from './CollectionRunnerDialog';
import { DocsDialog } from './docs/DocsDialog';
import { CollectionItem } from './sidebar/CollectionItem';
import { MethodBadge } from './sidebar/MethodBadge';
import { getGraphQLBadgeOperation } from '../helpers/request';
import { Button } from './Button';
import { ContextMenu } from './ContextMenu';
import { GitStatusBar } from './GitStatusBar';
import { GitAccordion } from './GitAccordion';
import { useDialog, useDialogWithData } from '../hooks/useDialog';
import { useResizablePanel } from '../hooks/useResizablePanel';
import { useSidebarDragDrop } from '../hooks/useSidebarDragDrop';
import { useSelectedRequestShortcuts } from '../hooks/useSelectedRequestShortcuts';
import { DndContext, DragOverlay } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';

interface RenameRequestData {
  request: SavedRequest;
}

interface RenameCollectionData {
  id: string;
  name: string;
}

interface RenameFolderData {
  collectionId: string;
  id: string;
  name: string;
}

interface NewFolderData {
  collectionId: string;
  parentId?: string;
}

interface NewRequestData {
  collectionId: string;
  folderId?: string;
}

export function CollectionsSidebar() {
  const {
    isSidebarOpen,
    sidebarWidth,
    setSidebarWidth,
    isGitPanelOpen,
    gitPanelHeight,
    toggleGitPanel,
    setGitPanelHeight,
    setGitPanelOpen,
    clearSelection,
    selectedRequestIds,
  } = useUIStore();
  const { isRepo } = useGitStore();
  const [searchQuery, setSearchQuery] = useState('');
  const sidebarRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const {
    collections,
    loading,
    importCollection,
    exportAllCollections,
    updateCollection,
    updateRequest,
    updateFolder,
  } = useCollectionsStore();
  const { showAlert } = useAlertStore();

  const { confirmDialog: multiDeleteDialog } = useSelectedRequestShortcuts();
  const [runnerOpen, setRunnerOpen] = useState(false);

  // Close the git panel when switching to a workspace that isn't a git repo
  useEffect(() => {
    if (!isRepo && isGitPanelOpen) {
      setGitPanelOpen(false);
    }
  }, [isRepo, isGitPanelOpen, setGitPanelOpen]);

  const {
    sensors,
    collisionDetection,
    handleDragStart,
    handleDragEnd,
    handleDragCancel,
    activeCollection,
    activeFolder,
    activeRequest,
  } = useSidebarDragDrop();

  const { handleResizeStart } = useResizablePanel({
    containerRef: sidebarRef,
    axis: 'horizontal',
    onResize: setSidebarWidth,
    min: 200,
    max: 600,
  });

  const filteredCollections = useMemo(() => {
    if (!searchQuery.trim()) return collections;
    const query = searchQuery.toLowerCase();
    return collections.filter(collection => {
      if (collection.name.toLowerCase().includes(query)) return true;
      if (collection.requests.some(r => r.name.toLowerCase().includes(query) || r.url.toLowerCase().includes(query)))
        return true;
      if (collection.folders?.some(f => f.name.toLowerCase().includes(query))) return true;
      return false;
    });
  }, [collections, searchQuery]);

  const newCollectionDialog = useDialog();
  const importOpenApiDialog = useDialog();
  const renameRequestDialog = useDialogWithData<RenameRequestData>();
  const renameCollectionDialog = useDialogWithData<RenameCollectionData>();
  const renameFolderDialog = useDialogWithData<RenameFolderData>();
  const newFolderDialog = useDialogWithData<NewFolderData>();
  const newRequestDialog = useDialogWithData<NewRequestData>();
  const [actionsMenuPos, setActionsMenuPos] = useState<{ x: number; y: number } | null>(null);
  const actionsButtonRef = useRef<HTMLButtonElement>(null);
  const [docsDialogOpen, setDocsDialogOpen] = useState(false);
  const [docsInitialNodeId, setDocsInitialNodeId] = useState<string | null>(null);

  const handleViewDocs = () => {
    setDocsInitialNodeId(null);
    setDocsDialogOpen(true);
  };

  const { handleResizeStart: handleGitPanelResizeStart } = useResizablePanel({
    containerRef: sidebarRef,
    axis: 'vertical',
    onResize: setGitPanelHeight,
    min: 120,
    max: containerHeight => containerHeight * 0.7,
    origin: 'end',
  });

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (
        sidebarRef.current?.contains(target) &&
        !target.closest('[data-request-item]') &&
        !target.closest('[data-folder-item]') &&
        !target.closest('button')
      ) {
        clearSelection();
      }
    };
    document.addEventListener('click', handleClick);
    return () => document.removeEventListener('click', handleClick);
  }, [clearSelection]);

  const handleSaveRequestRename = async (newName: string) => {
    if (!renameRequestDialog.data) return;
    await updateRequest(renameRequestDialog.data.request.collectionId, renameRequestDialog.data.request.id, {
      name: newName,
    });
    renameRequestDialog.close();
  };

  const handleSaveCollectionRename = async (newName: string) => {
    if (!renameCollectionDialog.data) return;
    await updateCollection(renameCollectionDialog.data.id, { name: newName });
    renameCollectionDialog.close();
  };

  const handleSaveFolderRename = async (newName: string) => {
    if (!renameFolderDialog.data) return;
    await updateFolder(renameFolderDialog.data.collectionId, renameFolderDialog.data.id, { name: newName });
    renameFolderDialog.close();
  };

  const handleImportClick = () => fileInputRef.current?.click();

  const handleActionsMenuOpen = () => {
    if (actionsButtonRef.current) {
      const rect = actionsButtonRef.current.getBoundingClientRect();
      setActionsMenuPos({ x: rect.right - 180, y: rect.bottom + 4 });
    }
  };

  const handleExportAll = async () => {
    if (collections.length === 0) return;
    try {
      await exportAllCollections();
      showAlert(`Exported ${collections.length} collection${collections.length === 1 ? '' : 's'} to file`, 'success');
    } catch {
      showAlert('Failed to export collections', 'error');
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      await importCollection(file);
      showAlert('Imported successfully', 'success');
    } catch {
      showAlert('Failed to import collection. Please check the file format.', 'error');
    }
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  if (!isSidebarOpen) return null;

  return (
    <div
      ref={sidebarRef}
      className="bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-700 flex flex-col relative flex-none min-h-0"
      style={{ width: `${sidebarWidth}px` }}
    >
      <div className="px-4 pb-4 pt-2 border-b border-gray-200 dark:border-gray-700 @container">
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">Collections</h2>
          <Button
            ref={actionsButtonRef}
            onClick={handleActionsMenuOpen}
            variant="icon"
            size="sm"
            aria-label="More actions"
            data-tooltip-id="app-tooltip"
            data-tooltip-content="More actions"
          >
            <Ellipsis className="w-4 h-4" />
          </Button>
        </div>
        <div className="grid grid-cols-3 gap-2 mb-3">
          <Button
            onClick={newCollectionDialog.open}
            variant="secondary"
            size="sm"
            data-tooltip-id="app-tooltip"
            data-tooltip-content="New Collection"
            className="min-w-0 px-1!"
          >
            <FolderPlus className="w-4 h-4 shrink-0" />
            <span className="truncate">New</span>
          </Button>
          <Button
            onClick={handleViewDocs}
            variant="secondary"
            size="sm"
            data-tooltip-id="app-tooltip"
            data-tooltip-content="Workspace Documentation"
            disabled={collections.length === 0}
            className="min-w-0 px-1!"
          >
            <BookOpen className="w-4 h-4 shrink-0" />
            <span className="truncate">Docs</span>
          </Button>
          <Button
            onClick={() => setRunnerOpen(true)}
            variant="secondary"
            size="sm"
            data-tooltip-id="app-tooltip"
            data-tooltip-content="Run All Collections"
            disabled={collections.length === 0}
            className="min-w-0 px-1!"
          >
            <Play className="w-4 h-4 shrink-0" />
            <span className="truncate">Test</span>
          </Button>
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept=".json,application/json"
          onChange={handleFileChange}
          style={{ display: 'none' }}
        />
        <div className="relative">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400 dark:text-gray-500 pointer-events-none" />
          <input
            ref={searchInputRef}
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search collections..."
            className="w-full pl-8 pr-7 py-1.5 text-sm border border-gray-200 dark:border-gray-700 rounded-md bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500"
          />
          {searchQuery && (
            <button
              onClick={() => {
                setSearchQuery('');
                searchInputRef.current?.focus();
              }}
              className="absolute right-2 top-1/2 -translate-y-1/2 p-0.5 rounded hover:bg-gray-200 dark:hover:bg-gray-700"
            >
              <X className="w-3 h-3 text-gray-400 dark:text-gray-500" />
            </button>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        {loading ? (
          <div className="p-4 text-center text-gray-500 dark:text-gray-400">Loading collections...</div>
        ) : collections.length === 0 ? (
          <div className="p-4 text-center text-gray-500 dark:text-gray-400">
            <FolderIcon className="w-12 h-12 mx-auto mb-2 text-gray-300 dark:text-gray-600" />
            <p className="text-sm">No collections yet</p>
            <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">Create one to organize your requests</p>
          </div>
        ) : filteredCollections.length === 0 ? (
          <div className="p-4 text-center text-gray-500 dark:text-gray-400">
            <Search className="w-8 h-8 mx-auto mb-2 text-gray-300 dark:text-gray-600" />
            <p className="text-sm">No matching results</p>
            <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">Try a different search term</p>
          </div>
        ) : (
          <DndContext
            sensors={sensors}
            collisionDetection={collisionDetection}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
            onDragCancel={handleDragCancel}
          >
            <div className="py-2">
              <SortableContext items={filteredCollections.map(c => c.id)} strategy={verticalListSortingStrategy}>
                {filteredCollections.map(collection => (
                  <CollectionItem
                    key={collection.id}
                    collection={collection}
                    searchQuery={searchQuery}
                    onRenameRequest={request => renameRequestDialog.open({ request })}
                    onRenameCollection={(id, name) => renameCollectionDialog.open({ id, name })}
                    onRenameFolder={(collectionId, id, name) => renameFolderDialog.open({ collectionId, id, name })}
                    onCreateFolder={(collectionId, parentId) => newFolderDialog.open({ collectionId, parentId })}
                    onCreateRequest={(collectionId, folderId) => newRequestDialog.open({ collectionId, folderId })}
                    onOpenDocs={id => {
                      setDocsInitialNodeId(id);
                      setDocsDialogOpen(true);
                    }}
                  />
                ))}
              </SortableContext>
            </div>
            <DragOverlay dropAnimation={null}>
              {activeCollection && (
                <div className="bg-white dark:bg-gray-900 shadow-lg border border-gray-200 dark:border-gray-700 rounded py-2 px-3 flex items-center gap-2 opacity-90">
                  <FolderIcon className="w-4 h-4 text-orange-500 dark:text-orange-400 shrink-0" />
                  <span className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">
                    {activeCollection.name}
                  </span>
                </div>
              )}
              {activeFolder && (
                <div className="bg-white dark:bg-gray-900 shadow-lg border border-gray-200 dark:border-gray-700 rounded py-2 px-3 flex items-center gap-2 opacity-90">
                  <FolderIcon className="w-4 h-4 text-amber-500 dark:text-amber-400 shrink-0" />
                  <span className="text-sm text-gray-700 dark:text-gray-300 truncate">{activeFolder.name}</span>
                </div>
              )}
              {activeRequest &&
                (() => {
                  const isMulti = selectedRequestIds.has(activeRequest.id) && selectedRequestIds.size > 1;
                  const draggedRequests = isMulti
                    ? collections
                        .flatMap(c => c.requests)
                        .filter(r => selectedRequestIds.has(r.id))
                        .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
                    : [activeRequest];
                  return (
                    <div className="flex flex-col gap-0.5">
                      {draggedRequests.map((r, i) => (
                        <div
                          key={r.id}
                          className="bg-white dark:bg-gray-900 shadow-lg border border-gray-200 dark:border-gray-700 rounded py-2 px-3 flex items-center gap-2 opacity-90"
                          style={{ transform: `translateY(${i * 2}px)`, zIndex: draggedRequests.length - i }}
                        >
                          <MethodBadge
                            method={
                              r.requestType === 'graphql'
                                ? getGraphQLBadgeOperation(r.graphql?.document ?? '')
                                : r.method
                            }
                          />
                          <span className="text-sm text-gray-700 dark:text-gray-300 truncate">{r.name}</span>
                        </div>
                      ))}
                    </div>
                  );
                })()}
            </DragOverlay>
          </DndContext>
        )}
      </div>

      <Dialog isOpen={newCollectionDialog.isOpen} onClose={newCollectionDialog.close} title="New Collection">
        <NewCollectionForm onSuccess={newCollectionDialog.close} onCancel={newCollectionDialog.close} />
      </Dialog>

      <Dialog isOpen={newFolderDialog.isOpen} onClose={newFolderDialog.close} title="New Folder">
        {newFolderDialog.data && (
          <NewFolderForm
            collectionId={newFolderDialog.data.collectionId}
            parentId={newFolderDialog.data.parentId}
            onSuccess={newFolderDialog.close}
            onCancel={newFolderDialog.close}
          />
        )}
      </Dialog>

      <Dialog isOpen={newRequestDialog.isOpen} onClose={newRequestDialog.close} title="New Request">
        {newRequestDialog.data && (
          <SaveRequestForm
            mode="create"
            preselectedCollectionId={newRequestDialog.data.collectionId}
            preselectedFolderId={newRequestDialog.data.folderId}
            onSuccess={newRequestDialog.close}
            onCancel={newRequestDialog.close}
          />
        )}
      </Dialog>

      <Dialog isOpen={importOpenApiDialog.isOpen} onClose={importOpenApiDialog.close} title="Import from OpenAPI">
        <ImportOpenApiForm onSuccess={importOpenApiDialog.close} onCancel={importOpenApiDialog.close} />
      </Dialog>

      <CollectionRunnerDialog
        isOpen={runnerOpen}
        onClose={() => setRunnerOpen(false)}
        collections={collections}
      />

      <DocsDialog
        isOpen={docsDialogOpen}
        onClose={() => setDocsDialogOpen(false)}
        initialNodeId={docsInitialNodeId}
      />

      <RenameForm
        isOpen={renameRequestDialog.isOpen}
        onClose={renameRequestDialog.close}
        onSave={handleSaveRequestRename}
        currentName={renameRequestDialog.data?.request.name ?? ''}
        title="Rename Request"
        label="Request Name"
      />

      <RenameForm
        isOpen={renameCollectionDialog.isOpen}
        onClose={renameCollectionDialog.close}
        onSave={handleSaveCollectionRename}
        currentName={renameCollectionDialog.data?.name ?? ''}
        title="Rename Collection"
        label="Collection Name"
        placeholder="Enter collection name..."
      />

      <RenameForm
        isOpen={renameFolderDialog.isOpen}
        onClose={renameFolderDialog.close}
        onSave={handleSaveFolderRename}
        currentName={renameFolderDialog.data?.name ?? ''}
        title="Rename Folder"
        label="Folder Name"
        placeholder="Enter folder name..."
      />

      {actionsMenuPos && (
        <ContextMenu
          position={actionsMenuPos}
          onClose={() => setActionsMenuPos(null)}
          items={[
            {
              label: 'Import from File',
              icon: <FileText className="w-4 h-4" />,
              onClick: handleImportClick,
            },
            {
              label: 'Export to File',
              icon: <Download className="w-4 h-4" />,
              onClick: () => void handleExportAll(),
            },
            {
              label: 'Import from OpenAPI Spec',
              icon: <Braces className="w-4 h-4" />,
              onClick: () => importOpenApiDialog.open(),
            },
          ]}
        />
      )}

      {isGitPanelOpen && (
        <div className="flex flex-col flex-none min-h-0 overflow-hidden" style={{ height: `${gitPanelHeight}px` }}>
          <button
            className="h-1 bg-gray-200 dark:bg-gray-700 hover:bg-orange-500 cursor-ns-resize! transition-colors shrink-0"
            onMouseDown={handleGitPanelResizeStart}
            data-tooltip-id="app-tooltip"
            data-tooltip-content="Drag to resize"
            tabIndex={-1}
          />
          <GitStatusBar onTogglePanel={toggleGitPanel} />
          <GitAccordion isOpen />
        </div>
      )}
      {!isGitPanelOpen && <GitStatusBar onTogglePanel={toggleGitPanel} />}

      <ConfirmDialog {...multiDeleteDialog.props} />

      <button
        className="absolute top-0 right-0 w-1 h-full bg-gray-200 dark:bg-gray-700 hover:bg-orange-500 cursor-ew-resize! transition-colors"
        onMouseDown={handleResizeStart}
        data-tooltip-id="app-tooltip"
        data-tooltip-content="Drag to resize"
        tabIndex={-1}
      />
    </div>
  );
}
