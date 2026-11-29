import { useCallback, useState } from 'react';
import type { DragStartEvent, DragEndEvent, CollisionDetection } from '@dnd-kit/core';
import {
  useSensor,
  useSensors,
  PointerSensor,
  KeyboardSensor,
  closestCenter,
  pointerWithin,
} from '@dnd-kit/core';
import { sortableKeyboardCoordinates } from '@dnd-kit/sortable';
import { useCollectionsStore } from '../store/collections/store';
import { useUIStore } from '../store/ui/store';
import { isDescendantFolder } from '../helpers/folders';
import type { SavedRequest } from '../store/collections/types';

type ItemDragData = { type: string; collectionId?: string; folderId?: string };
type DropTarget = NonNullable<DragEndEvent['over']>;

export function useSidebarDragDrop() {
  const { collections, moveCollection, moveRequest, moveRequests, moveFolder } = useCollectionsStore();
  const { clearSelection, selectedRequestIds } = useUIStore();
  const [activeId, setActiveId] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const collisionDetection: CollisionDetection = useCallback(args => {
    const activeType = args.active.data.current?.type;

    if (activeType === 'collection') {
      return closestCenter({
        ...args,
        droppableContainers: args.droppableContainers.filter(c => c.data.current?.type === 'collection'),
      });
    }

    const containers = args.droppableContainers.filter(c => c.id !== args.active.id);

    if (activeType === 'folder') {
      const folderContainers = containers.filter(c => {
        const type = c.data.current?.type;
        return type === 'folder' || type === 'collection-root' || type === 'collection';
      });
      const specificity = (id: string | number) => {
        const type = folderContainers.find(c => c.id === id)?.data?.current?.type;
        switch (type) {
          case 'folder':
            return 0;
          case 'collection-root':
            return 1;
          default:
            return 2;
        }
      };
      const pointerCollisions = pointerWithin({ ...args, droppableContainers: folderContainers });
      if (pointerCollisions.length > 0) {
        return [...pointerCollisions].sort((a, b) => specificity(a.id) - specificity(b.id)).slice(0, 1);
      }
      return closestCenter({ ...args, droppableContainers: folderContainers });
    }

    if (args.pointerCoordinates) {
      const specificity = (id: string | number) => {
        const type = containers.find(c => c.id === id)?.data?.current?.type;
        switch (type) {
          case 'request':
            return 0;
          case 'folder':
            return 1;
          case 'collection-root':
            return 2;
          default:
            return 3;
        }
      };
      const pointerCollisions = pointerWithin({ ...args, droppableContainers: containers });
      if (pointerCollisions.length > 0) {
        return [...pointerCollisions].sort((a, b) => specificity(a.id) - specificity(b.id)).slice(0, 1);
      }
      return [];
    }

    return closestCenter({
      ...args,
      droppableContainers: containers.filter(c => c.data.current?.type !== 'collection'),
    });
  }, []);

  const handleDragStart = ({ active }: DragStartEvent) => {
    setActiveId(active.id as string);
    document.body.style.cursor = 'grabbing';
    document.body.style.userSelect = 'none';
  };

  const getSlotRequests = (collectionId: string, folderId?: string) =>
    (collections.find(c => c.id === collectionId)?.requests ?? [])
      .filter(r => r.folderId === folderId)
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

  const handleCollectionDrop = (activeId: string, over: DropTarget) => {
    const overData = over.data.current as { type: string; collectionId?: string } | undefined;
    if (!overData) return;

    let targetCollectionId: string | undefined;
    if (overData.type === 'collection') {
      targetCollectionId = over.id as string;
    } else if (overData.type === 'collection-root') {
      targetCollectionId = overData.collectionId;
    }
    if (!targetCollectionId) return;

    const targetIndex = collections.findIndex(c => c.id === targetCollectionId);
    if (targetIndex === -1) return;
    if (collections.findIndex(c => c.id === activeId) === targetIndex) return;
    void moveCollection(activeId, targetIndex);
  };

  const handleFolderDrop = (activeId: string, activeData: ItemDragData, over: DropTarget) => {
    const overData = over.data.current as ItemDragData | undefined;
    const isFolderTarget =
      overData?.type === 'folder' || overData?.type === 'collection-root' || overData?.type === 'collection';
    if (!overData || !isFolderTarget || !activeData.collectionId) return;

    const targetCollectionId = overData.collectionId;
    const targetParentId = overData.type === 'folder' ? overData.folderId : undefined;
    if (!targetCollectionId) return;

    const sourceCollection = collections.find(c => c.id === activeData.collectionId);
    if (
      targetParentId !== undefined &&
      (targetParentId === activeId || isDescendantFolder(sourceCollection?.folders, activeId, targetParentId))
    ) {
      return;
    }

    const draggedFolder = sourceCollection?.folders?.find(f => f.id === activeId);
    const alreadyInPlace =
      activeData.collectionId === targetCollectionId &&
      draggedFolder &&
      (draggedFolder.parentId ?? undefined) === targetParentId;
    if (alreadyInPlace) return;

    void moveFolder(activeData.collectionId, activeId, targetCollectionId, targetParentId);
  };

  const isRequestAlreadyInPlace = (
    activeId: string,
    activeData: ItemDragData,
    targetCollectionId: string,
    targetFolderId: string | undefined,
    targetOrder: number | undefined,
    activeIsMulti: boolean,
  ): boolean => {
    if (activeData.collectionId !== targetCollectionId || activeData.folderId !== targetFolderId) return false;
    if (targetOrder === undefined) return true;
    const slotRequests = getSlotRequests(targetCollectionId, targetFolderId);
    if (activeIsMulti) {
      const indices = [...selectedRequestIds]
        .map(id => slotRequests.findIndex(r => r.id === id))
        .filter(i => i !== -1);
      return indices.length === selectedRequestIds.size && indices.every((idx, i) => idx === targetOrder + i);
    }
    return slotRequests.findIndex(r => r.id === activeId) === targetOrder;
  };

  const handleRequestDrop = (activeId: string, activeData: ItemDragData, over: DropTarget) => {
    const overData = over.data.current as ItemDragData | undefined;
    if (!overData || !activeData.collectionId) return;

    let targetCollectionId: string | undefined;
    let targetFolderId: string | undefined;
    let targetOrder: number | undefined;

    if (overData.type === 'request') {
      targetCollectionId = overData.collectionId;
      targetFolderId = overData.folderId;
      if (!targetCollectionId) return;
      targetOrder = getSlotRequests(targetCollectionId, targetFolderId).findIndex(r => r.id === over.id);
      if (targetOrder === -1) return;
    } else if (overData.type === 'folder' || overData.type === 'collection-root') {
      targetCollectionId = overData.collectionId;
      targetFolderId = overData.folderId;
    } else if (overData.type === 'collection') {
      targetCollectionId = overData.collectionId;
    } else {
      return;
    }
    if (!targetCollectionId) return;

    const activeIsMulti = selectedRequestIds.size > 1 && selectedRequestIds.has(activeId);
    if (
      isRequestAlreadyInPlace(activeId, activeData, targetCollectionId, targetFolderId, targetOrder, activeIsMulti)
    ) {
      return;
    }

    if (activeIsMulti) {
      const allRequests = collections.flatMap(c => c.requests);
      const toMove = [...selectedRequestIds]
        .map(id => allRequests.find(r => r.id === id))
        .filter((r): r is SavedRequest => r !== undefined)
        .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
        .map(r => ({ sourceCollectionId: r.collectionId, requestId: r.id }));
      void moveRequests(toMove, targetCollectionId, targetFolderId, targetOrder);
      clearSelection();
      return;
    }

    void moveRequest(activeData.collectionId, activeId, targetCollectionId, targetFolderId, targetOrder);
    clearSelection();
  };

  const handleDragEnd = ({ active, over }: DragEndEvent) => {
    setActiveId(null);
    document.body.style.cursor = '';
    document.body.style.userSelect = '';
    if (!over || active.id === over.id) return;

    const activeData = active.data.current as ItemDragData | undefined;
    if (!activeData) return;

    if (activeData.type === 'collection') {
      handleCollectionDrop(active.id as string, over);
    } else if (activeData.type === 'folder') {
      handleFolderDrop(active.id as string, activeData, over);
    } else if (activeData.type === 'request') {
      handleRequestDrop(active.id as string, activeData, over);
    }
  };

  const handleDragCancel = () => {
    document.body.style.cursor = '';
    document.body.style.userSelect = '';
  };

  const activeCollection = activeId ? collections.find(c => c.id === activeId) : null;
  const activeFolder =
    activeId && !activeCollection ? collections.flatMap(c => c.folders ?? []).find(f => f.id === activeId) : null;
  const activeRequest =
    activeId && !activeCollection && !activeFolder
      ? collections.flatMap(c => c.requests).find(r => r.id === activeId)
      : null;

  return {
    sensors,
    collisionDetection,
    handleDragStart,
    handleDragEnd,
    handleDragCancel,
    activeCollection,
    activeFolder,
    activeRequest,
  };
}
