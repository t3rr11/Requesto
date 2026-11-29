import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ChevronDown, ChevronRight, Folder as FolderIcon, Package, Search, X } from 'lucide-react';
import type { Collection, Folder } from '../store/collections/types';
import { flattenFolders } from '../helpers/folders';
import { UNCATEGORIZED_COLLECTION_ID, UNCATEGORIZED_COLLECTION_NAME } from '../store/collections/constants';

const PANEL_MAX_HEIGHT = 320;

interface LocationPickerProps {
  id?: string;
  collections: Collection[];
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

interface FolderRow {
  kind: 'folder';
  id: string;
  name: string;
  depth: number;
  value: string;
  hasChildren: boolean;
}

interface CollectionRow {
  kind: 'collection';
  id: string;
  name: string;
  value: string;
  hasChildren: boolean;
}

type TreeRow = CollectionRow | FolderRow;

function folderPath(folders: Folder[], folderId: string): string[] {
  const path: string[] = [];
  let current = folders.find(f => f.id === folderId);
  while (current) {
    path.unshift(current.name);
    current = current.parentId ? folders.find(f => f.id === current!.parentId) : undefined;
  }
  return path;
}

function ancestorFolderIds(folders: Folder[] | undefined, folderId: string): string[] {
  const ids: string[] = [];
  let current = folders?.find(f => f.id === folderId);
  while (current?.parentId) {
    ids.push(current.parentId);
    current = folders?.find(f => f.id === current?.parentId);
  }
  return ids;
}

function buildCollectionRows(col: Collection): { collectionRow: CollectionRow; folderRows: FolderRow[] } {
  const folders = flattenFolders(col.folders);
  const collectionRow: CollectionRow = {
    kind: 'collection',
    id: col.id,
    name: col.name,
    value: `collection:${col.id}`,
    hasChildren: folders.length > 0,
  };
  const folderRows: FolderRow[] = folders.map(f => ({
    kind: 'folder',
    id: f.id,
    name: f.name,
    depth: f.depth,
    value: `folder:${f.id}`,
    hasChildren: (col.folders ?? []).some(other => other.parentId === f.id),
  }));
  return { collectionRow, folderRows };
}

function getBrowseRows(col: Collection, expanded: Set<string>): TreeRow[] {
  const { collectionRow, folderRows } = buildCollectionRows(col);
  if (!expanded.has(col.id)) return [collectionRow];
  const visibleFolderRows = folderRows.filter(f =>
    ancestorFolderIds(col.folders, f.id).every(id => expanded.has(id)),
  );
  return [collectionRow, ...visibleFolderRows];
}

function getSearchRows(col: Collection, query: string): TreeRow[] {
  const { collectionRow, folderRows } = buildCollectionRows(col);
  const matchedFolderRows = folderRows.filter(f => f.name.toLowerCase().includes(query));
  if (!col.name.toLowerCase().includes(query) && matchedFolderRows.length === 0) return [];
  const visibleFolderIds = new Set<string>();
  for (const folder of matchedFolderRows) {
    visibleFolderIds.add(folder.id);
    for (const parentId of ancestorFolderIds(col.folders, folder.id)) visibleFolderIds.add(parentId);
  }
  return [collectionRow, ...folderRows.filter(f => visibleFolderIds.has(f.id))];
}

export function LocationPicker({ id, collections, value, onChange, placeholder }: Readonly<LocationPickerProps>) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [expanded, setExpanded] = useState<Set<string>>(new Set());
  const triggerRef = useRef<HTMLButtonElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const [panelRect, setPanelRect] = useState<{ top?: number; bottom?: number; left: number; width: number } | null>(
    null,
  );

  const allCollections = useMemo<Collection[]>(() => {
    if (collections.some(c => c.id === UNCATEGORIZED_COLLECTION_ID)) return collections;
    return [
      ...collections,
      { id: UNCATEGORIZED_COLLECTION_ID, name: UNCATEGORIZED_COLLECTION_NAME, folders: [], requests: [] },
    ];
  }, [collections]);

  const selectedLabel = useMemo(() => {
    const [type, id] = value.split(':');
    if (!id) return '';
    for (const col of allCollections) {
      if (type === 'collection' && col.id === id) return col.name;
      const match = col.folders?.find(f => f.id === id);
      if (match) return `${col.name} › ${folderPath(col.folders ?? [], id).join(' › ')}`;
    }
    return '';
  }, [allCollections, value]);

  useEffect(() => {
    if (!open) return;
    const updatePanelRect = () => {
      const rect = triggerRef.current?.getBoundingClientRect();
      if (!rect) return;
      const spaceBelow = window.innerHeight - rect.bottom;
      const openUp = spaceBelow < PANEL_MAX_HEIGHT && rect.top > spaceBelow;
      setPanelRect(
        openUp
          ? { bottom: window.innerHeight - rect.top + 4, left: rect.left, width: rect.width }
          : { top: rect.bottom + 4, left: rect.left, width: rect.width },
      );
    };
    const handleMouseDown = (e: MouseEvent) => {
      if (
        !triggerRef.current?.contains(e.target as Node) &&
        !(e.target as HTMLElement).closest('[data-location-picker-panel]')
      ) {
        setOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    updatePanelRect();
    document.addEventListener('mousedown', handleMouseDown);
    document.addEventListener('keydown', handleKeyDown);
    window.addEventListener('scroll', updatePanelRect, true);
    window.addEventListener('resize', updatePanelRect);
    return () => {
      document.removeEventListener('mousedown', handleMouseDown);
      document.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('scroll', updatePanelRect, true);
      window.removeEventListener('resize', updatePanelRect);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    setExpanded(() => {
      const next = new Set<string>();
      const [type, id] = value.split(':');
      for (const col of allCollections) {
        if ((type === 'collection' && col.id === id) || col.folders?.some(f => f.id === id)) {
          next.add(col.id);
          if (type === 'folder') {
            let current = col.folders?.find(f => f.id === id);
            while (current?.parentId) {
              next.add(current.parentId);
              current = col.folders?.find(f => f.id === current!.parentId);
            }
          }
        }
      }
      return next;
    });
    requestAnimationFrame(() => searchInputRef.current?.focus());
  }, [open, allCollections, value]);

  const rows = useMemo<TreeRow[]>(() => {
    const q = query.trim().toLowerCase();
    const out: TreeRow[] = [];
    for (const col of allCollections) {
      if (q) {
        out.push(...getSearchRows(col, q));
      } else {
        out.push(...getBrowseRows(col, expanded));
      }
    }
    return out;
  }, [allCollections, query, expanded]);

  const toggleExpanded = (id: string) => {
    setExpanded(prev => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const handleSelect = (rowValue: string) => {
    onChange(rowValue);
    setOpen(false);
    setQuery('');
  };

  return (
    <div className="relative">
      <button
        id={id}
        ref={triggerRef}
        type="button"
        onClick={() => setOpen(prev => !prev)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className={`w-full px-3 py-2 border rounded-md bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 flex items-center justify-between gap-2 text-left transition-colors ${
          open
            ? 'border-blue-500 dark:border-blue-400 ring-2 ring-blue-500/30'
            : 'border-gray-300 dark:border-gray-600 focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 focus:border-transparent'
        }`}
      >
        <span className={`truncate text-sm ${selectedLabel ? '' : 'text-gray-400 dark:text-gray-500'}`}>
          {selectedLabel || placeholder || 'Choose a collection or folder…'}
        </span>
        <ChevronDown className={`w-4 h-4 text-gray-400 shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open &&
        panelRect &&
        createPortal(
          <div
            data-location-picker-panel
            style={{
              position: 'fixed',
              top: panelRect.top,
              bottom: panelRect.bottom,
              left: panelRect.left,
              width: panelRect.width,
              maxHeight: PANEL_MAX_HEIGHT,
            }}
            className="z-60 rounded-md border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-800 shadow-lg flex flex-col"
          >
            <div className="p-2 border-b border-gray-100 dark:border-gray-700 shrink-0">
              <div className="relative">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400 pointer-events-none" />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={query}
                  onChange={e => setQuery(e.target.value)}
                  placeholder="Search collections and folders…"
                  className="w-full pl-8 pr-7 py-1.5 text-sm border border-gray-200 dark:border-gray-700 rounded-md bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    className="absolute right-2 top-1/2 -translate-y-1/2 p-0.5 rounded hover:bg-gray-200 dark:hover:bg-gray-700"
                    aria-label="Clear search"
                  >
                    <X className="w-3 h-3 text-gray-400" />
                  </button>
                )}
              </div>
            </div>

            <div role="listbox" className="flex-1 min-h-0 overflow-y-auto py-1">
            {rows.length === 0 ? (
              <div className="px-3 py-4 text-sm text-gray-400 dark:text-gray-500 text-center">
                No matching collections or folders
              </div>
            ) : (
              rows.map(row => {
                const isSelected = row.value === value;
                const isCollection = row.kind === 'collection';
                const indent = isCollection ? 0 : (row as FolderRow).depth;
                return (
                  <div
                    key={row.value}
                    role="option"
                    aria-selected={isSelected}
                    tabIndex={-1}
                    onClick={() => handleSelect(row.value)}
                    onKeyDown={e => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        handleSelect(row.value);
                      }
                    }}
                    className={`flex items-center gap-2 cursor-pointer text-sm pl-2 pr-2 py-1.5 ${
                      isSelected ? 'bg-blue-50 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300' : 'hover:bg-gray-50 dark:hover:bg-gray-700/50 text-gray-900 dark:text-gray-100'
                    }`}
                    style={{ paddingLeft: `${8 + indent * 16}px` }}
                  >
                    {row.hasChildren ? (
                      <button
                        type="button"
                        onClick={e => {
                          e.stopPropagation();
                          toggleExpanded(row.id);
                        }}
                        className="p-0.5 rounded hover:bg-gray-200 dark:hover:bg-gray-600 shrink-0"
                        aria-label={expanded.has(row.id) ? 'Collapse' : 'Expand'}
                      >
                        {expanded.has(row.id) ? (
                          <ChevronDown className="w-3.5 h-3.5 text-gray-400" />
                        ) : (
                          <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
                        )}
                      </button>
                    ) : (
                      <span className="w-5.5 shrink-0" />
                    )}
                    {isCollection ? (
                      <Package className="w-4 h-4 text-orange-500 dark:text-orange-400 shrink-0" />
                    ) : (
                      <FolderIcon className="w-4 h-4 text-amber-500 dark:text-amber-400 shrink-0" />
                    )}
                    <span className={`truncate ${isCollection ? 'font-medium' : ''}`}>{row.name}</span>
                  </div>
                );
              })
            )}
          </div>
        </div>,
          document.body,
        )}
    </div>
  );
}
