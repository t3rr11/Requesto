import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '../components/Button';
import { useCollectionsStore } from '../store/collections/store';
import { UNCATEGORIZED_COLLECTION_ID } from '../store/collections/constants';
import { useTabsStore } from '../store/tabs/store';
import { useAlertStore } from '../store/alert/store';
import type { RequestSaveDraft } from '../store/collections/types';
import { extractPathnameFromUrl } from '../helpers/url';
import { parseLocationId } from '../helpers/folders';
import { LocationPicker } from './LocationPicker';
import { saveRequestSchema, type SaveRequestFormValues } from './schemas/requestSchemas';

const HTTP_METHODS = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'HEAD', 'OPTIONS'] as const;

interface SaveRequestFormProps {
  mode?: 'save' | 'create';
  currentRequest?: RequestSaveDraft | null;
  preselectedCollectionId?: string;
  preselectedFolderId?: string;
  onSuccess: () => void;
  onCancel: () => void;
}

export function SaveRequestForm({
  mode = 'save',
  currentRequest = null,
  preselectedCollectionId,
  preselectedFolderId,
  onSuccess,
  onCancel,
}: Readonly<SaveRequestFormProps>) {
  const { collections, saveRequest, createRequest, setActiveRequest } = useCollectionsStore();
  const { showAlert } = useAlertStore();
  const { markTabAsSaved, updateTabLabel, activeTabId } = useTabsStore();

  const fallbackLocation = `collection:${UNCATEGORIZED_COLLECTION_ID}`;
  const [initialLocationId] = useState(() => {
    if (preselectedFolderId) return `folder:${preselectedFolderId}`;
    if (preselectedCollectionId) return `collection:${preselectedCollectionId}`;
    return collections.length > 0 ? `collection:${collections[0].id}` : fallbackLocation;
  });

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    watch,
    setValue,
    reset,
  } = useForm<SaveRequestFormValues>({
    resolver: zodResolver(saveRequestSchema),
    defaultValues: {
      name: '',
      requestType: 'http',
      method: 'GET',
      locationId: initialLocationId,
    },
  });

  const requestType = watch('requestType');
  const locationId = watch('locationId');

  useEffect(() => {
    if (mode === 'save' && currentRequest) {
      const pathname = extractPathnameFromUrl(currentRequest.url);
      setValue('name', `${currentRequest.method} ${pathname}`);
    }
  }, [mode, currentRequest?.method, currentRequest?.url, setValue]);

  useEffect(() => {
    if (locationId === fallbackLocation) return;
    const [type, id] = locationId.split(':');
    const exists =
      (type === 'collection' && collections.some(c => c.id === id)) ||
      (type === 'folder' && collections.some(c => c.folders?.some(f => f.id === id)));
    if (!exists) {
      setValue('locationId', collections.length > 0 ? `collection:${collections[0].id}` : fallbackLocation);
    }
  }, [collections, locationId, setValue, fallbackLocation]);

  const onSubmit = async (data: SaveRequestFormValues) => {
    const location = parseLocationId(data.locationId, collections);
    if (!location) {
      showAlert('Error', 'Please select a location', 'error');
      return;
    }

    if (mode === 'save') {
      if (!currentRequest) {
        showAlert('Error', 'No request to save', 'error');
        return;
      }
      if (!currentRequest.url.trim()) {
        showAlert('Error', 'Request URL is required', 'error');
        return;
      }
      try {
        const savedRequestResult = await saveRequest(location.collectionId, {
          ...currentRequest,
          name: data.name,
          folderId: location.folderId,
        });
        setActiveRequest(savedRequestResult.id);
        if (activeTabId) {
          markTabAsSaved(activeTabId, savedRequestResult.id, location.collectionId);
          updateTabLabel(activeTabId, data.name);
        }
        showAlert('Success', 'Request saved successfully', 'success');
        reset();
        onSuccess();
      } catch {
        showAlert('Error', 'Failed to save request', 'error');
      }
      return;
    }

    try {
      const requestType = data.requestType ?? 'http';
      await createRequest(location.collectionId, {
        name: data.name,
        requestType,
        method: requestType === 'graphql' ? 'POST' : data.method ?? 'GET',
        url: 'http://localhost:3000',
        headers: {},
        body: '',
        folderId: location.folderId,
        ...(requestType === 'graphql' && {
          graphql: { document: '', variables: '', transport: 'post' as const },
        }),
      });
      showAlert('Success', 'Request created successfully', 'success');
      reset();
      onSuccess();
    } catch {
      showAlert('Error', 'Failed to create request', 'error');
    }
  };

  const handleCancel = () => {
    reset();
    onCancel();
  };

  const isCreate = mode === 'create';

  if (isCreate && collections.length === 0) {
    return (
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="bg-yellow-50 dark:bg-yellow-900/30 border border-yellow-200 dark:border-yellow-800 text-yellow-800 dark:text-yellow-400 px-3 py-2 rounded text-sm">
          No collections available. Please create a collection first.
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" onClick={handleCancel} variant="ghost" size="md">
            Cancel
          </Button>
          <Button type="submit" variant="primary" size="md" loading={isSubmitting} disabled>
            Create Request
          </Button>
        </div>
      </form>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div>
        <label htmlFor="request-name" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
          Request Name <span className="text-red-500 dark:text-red-400">*</span>
        </label>
        <input
          id="request-name"
          type="text"
          {...register('name')}
          placeholder="Get User by ID"
          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 focus:border-transparent bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500"
          autoFocus
        />
        {errors.name && (
          <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.name.message}</p>
        )}
      </div>

      {isCreate && (
        <>
          <div>
            <label htmlFor="request-type" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Request Type
            </label>
            <select
              id="request-type"
              {...register('requestType')}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 focus:border-transparent bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
            >
              <option value="http">HTTP</option>
              <option value="graphql">GraphQL</option>
            </select>
          </div>

          {requestType === 'http' && (
            <div>
              <label htmlFor="request-method" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                HTTP Method <span className="text-red-500 dark:text-red-400">*</span>
              </label>
              <select
                id="request-method"
                {...register('method')}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 focus:border-transparent bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
              >
                {HTTP_METHODS.map(m => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
            </div>
          )}
        </>
      )}

      <div>
        <label htmlFor="location-picker" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
          Save To <span className="text-red-500 dark:text-red-400">*</span>
        </label>
        <LocationPicker
          id="location-picker"
          collections={collections}
          value={locationId}
          onChange={value => setValue('locationId', value, { shouldValidate: true })}
        />
        {errors.locationId && (
          <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.locationId.message}</p>
        )}
      </div>

      {mode === 'save' && currentRequest && (
        <div className="bg-gray-50 dark:bg-gray-800 p-3 rounded-md text-sm">
          <div className="font-medium text-gray-700 dark:text-gray-300 mb-2">Request Preview:</div>
          <div className="space-y-1 text-gray-600 dark:text-gray-400">
            <div>
              <span className="font-semibold">{currentRequest.method}</span>{' '}
              {currentRequest.url || <span className="text-red-500 dark:text-red-400">No URL specified</span>}
            </div>
            {currentRequest.headers && Object.keys(currentRequest.headers).length > 0 && (
              <div className="text-xs">
                {Object.keys(currentRequest.headers).length} header(s)
              </div>
            )}
            {currentRequest.body && (
              <div className="text-xs">Body: {currentRequest.body.substring(0, 50)}...</div>
            )}
          </div>
        </div>
      )}

      {isCreate && (
        <div className="bg-blue-50 dark:bg-blue-900/30 border border-blue-200 dark:border-blue-800 text-blue-800 dark:text-blue-400 px-3 py-2 rounded text-sm">
          A new empty request will be created with a default URL that you can edit.
        </div>
      )}

      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" onClick={handleCancel} variant="ghost" size="md">
          Cancel
        </Button>
        <Button
          type="submit"
          variant="primary"
          size="md"
          loading={isSubmitting}
          disabled={isSubmitting || (mode === 'save' && !currentRequest?.url?.trim())}
        >
          {isCreate ? 'Create Request' : 'Save Request'}
        </Button>
      </div>
    </form>
  );
}
