import { describe, it, expect } from 'vitest';
import { flattenFolders, isDescendantFolder } from '../../helpers/folders';
import type { Folder } from '../../store/collections/types';

describe('flattenFolders', () => {
  it('returns an empty list for undefined or empty input', () => {
    expect(flattenFolders(undefined)).toEqual([]);
    expect(flattenFolders([])).toEqual([]);
  });

  it('lists root folders at depth 0', () => {
    const folders: Folder[] = [
      { id: 'f-1', name: 'Users', collectionId: 'col-1' },
      { id: 'f-2', name: 'Billing', collectionId: 'col-1' },
    ];
    expect(flattenFolders(folders)).toEqual([
      { id: 'f-1', name: 'Users', depth: 0 },
      { id: 'f-2', name: 'Billing', depth: 0 },
    ]);
  });

  it('nests children after their parents with increasing depth', () => {
    const folders: Folder[] = [
      { id: 'f-2', name: 'Admin', parentId: 'f-1', collectionId: 'col-1' },
      { id: 'f-1', name: 'Users', collectionId: 'col-1' },
      { id: 'f-3', name: 'Deep', parentId: 'f-2', collectionId: 'col-1' },
      { id: 'f-4', name: 'Billing', collectionId: 'col-1' },
    ];
    expect(flattenFolders(folders)).toEqual([
      { id: 'f-1', name: 'Users', depth: 0 },
      { id: 'f-2', name: 'Admin', depth: 1 },
      { id: 'f-3', name: 'Deep', depth: 2 },
      { id: 'f-4', name: 'Billing', depth: 0 },
    ]);
  });
});

describe('isDescendantFolder', () => {
  const folders = [
    { id: 'f-1', name: 'Users', collectionId: 'col-1' },
    { id: 'f-2', name: 'Admin', parentId: 'f-1', collectionId: 'col-1' },
    { id: 'f-3', name: 'Deep', parentId: 'f-2', collectionId: 'col-1' },
    { id: 'f-4', name: 'Billing', collectionId: 'col-1' },
  ];

  it('returns true for a direct child', () => {
    expect(isDescendantFolder(folders, 'f-1', 'f-2')).toBe(true);
  });

  it('returns true for a deeper descendant', () => {
    expect(isDescendantFolder(folders, 'f-1', 'f-3')).toBe(true);
  });

  it('returns false for a sibling', () => {
    expect(isDescendantFolder(folders, 'f-1', 'f-4')).toBe(false);
  });

  it('returns false when the target folder does not exist', () => {
    expect(isDescendantFolder(folders, 'f-1', 'nope')).toBe(false);
  });

  it('returns false for undefined folder lists', () => {
    expect(isDescendantFolder(undefined, 'f-1', 'f-2')).toBe(false);
  });
});
