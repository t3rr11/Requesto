import type { Folder } from '../store/collections/types';

export interface FolderOption {
  id: string;
  name: string;
  depth: number;
}

export function flattenFolders(folders: Folder[] | undefined): FolderOption[] {
  const result: FolderOption[] = [];
  const byParent = new Map<string | undefined, Folder[]>();
  for (const folder of folders ?? []) {
    const key = folder.parentId ?? undefined;
    const siblings = byParent.get(key);
    if (siblings) {
      siblings.push(folder);
    } else {
      byParent.set(key, [folder]);
    }
  }
  const walk = (parentId: string | undefined, depth: number) => {
    for (const folder of byParent.get(parentId) ?? []) {
      result.push({ id: folder.id, name: folder.name, depth });
      walk(folder.id, depth + 1);
    }
  };
  walk(undefined, 0);
  return result;
}

export function isDescendantFolder(
  folders: Array<{ id: string; parentId?: string }> | undefined,
  ancestorId: string,
  folderId: string,
): boolean {
  let current = folders?.find(f => f.id === folderId);
  while (current?.parentId) {
    if (current.parentId === ancestorId) return true;
    current = folders?.find(f => f.id === current!.parentId);
  }
  return false;
}

export function parseLocationId(
  locationId: string,
  collections: Array<{ id: string; folders?: Array<{ id: string }> }>,
): { collectionId: string; folderId?: string } | null {
  const [type, id] = locationId.split(':');
  if (!id) return null;
  if (type === 'collection') return { collectionId: id };
  if (type === 'folder') {
    const collectionId = collections.find(c => c.folders?.some(f => f.id === id))?.id;
    return collectionId ? { collectionId, folderId: id } : null;
  }
  return null;
}
