import { vi, describe, it, expect, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useCollectionsStore } from '../../store/collections/store';
import { useTabsStore } from '../../store/tabs/store';
import { SaveRequestForm } from '../../forms/SaveRequestForm';

const { mockSaveRequest, mockCreateRequest, mockSetActiveRequest, mockMarkTabAsSaved, mockUpdateTabLabel } =
  vi.hoisted(() => ({
    mockSaveRequest: vi.fn(),
    mockCreateRequest: vi.fn(),
    mockSetActiveRequest: vi.fn(),
    mockMarkTabAsSaved: vi.fn(),
    mockUpdateTabLabel: vi.fn(),
  }));

const TEST_COLLECTIONS = [
  {
    id: 'col-1',
    name: 'My API',
    folders: [
      { id: 'f-1', name: 'Users', collectionId: 'col-1' },
      { id: 'f-2', name: 'Admin', parentId: 'f-1', collectionId: 'col-1' },
    ],
    requests: [],
  },
  { id: 'col-2', name: 'Other API', folders: [], requests: [] },
];

vi.mock('../../store/collections/store', () => ({
  useCollectionsStore: vi.fn(() => ({
    collections: TEST_COLLECTIONS,
    saveRequest: mockSaveRequest,
    createRequest: mockCreateRequest,
    setActiveRequest: mockSetActiveRequest,
  })),
}));

vi.mock('../../store/tabs/store', () => ({
  useTabsStore: vi.fn(() => ({
    markTabAsSaved: mockMarkTabAsSaved,
    updateTabLabel: mockUpdateTabLabel,
    activeTabId: 'tab-1',
  })),
}));

vi.mock('../../store/alert/store', () => ({
  useAlertStore: vi.fn(() => ({
    showAlert: vi.fn(),
  })),
}));

describe('SaveRequestForm', () => {
  const mockOnSuccess = vi.fn();
  const mockOnCancel = vi.fn();
  const currentRequest = {
    method: 'GET',
    url: 'https://api.example.com/users',
    headers: { 'Content-Type': 'application/json' },
    body: '',
    bodyType: 'json' as const,
    formDataEntries: [],
  };

  beforeEach(() => {
    vi.clearAllMocks();
    mockSaveRequest.mockResolvedValue({ id: 'saved-1' });
    mockCreateRequest.mockResolvedValue({ id: 'saved-1' });
    vi.mocked(useCollectionsStore).mockReturnValue({
      collections: TEST_COLLECTIONS,
      saveRequest: mockSaveRequest,
      createRequest: mockCreateRequest,
      setActiveRequest: mockSetActiveRequest,
    } as any);
    vi.mocked(useTabsStore).mockReturnValue({
      markTabAsSaved: mockMarkTabAsSaved,
      updateTabLabel: mockUpdateTabLabel,
      activeTabId: 'tab-1',
    } as any);
  });

  const openLocationPicker = async (user: ReturnType<typeof userEvent.setup>) => {
    await user.click(screen.getByLabelText(/save to/i));
  };

  it('renders save mode with auto-generated name and preview', () => {
    render(
      <SaveRequestForm onSuccess={mockOnSuccess} onCancel={mockOnCancel} currentRequest={currentRequest} />,
    );

    expect(screen.getByLabelText(/request name/i)).toHaveValue('GET /users');
    expect(screen.getByLabelText(/save to/i)).toBeInTheDocument();
    expect(screen.getByText('Request Preview:')).toBeInTheDocument();
    expect(screen.getByText('Save Request')).toBeInTheDocument();
  });

  it('shows a tree of collections and folders in the location picker', async () => {
    const user = userEvent.setup();
    render(
      <SaveRequestForm onSuccess={mockOnSuccess} onCancel={mockOnCancel} currentRequest={currentRequest} />,
    );

    await openLocationPicker(user);
    expect(screen.getByRole('option', { name: /My API/ })).toBeInTheDocument();
    // Collection starts collapsed; expand it to reveal folders
    await user.click(screen.getByRole('button', { name: /expand/i }));
    expect(screen.getByRole('option', { name: 'Users' })).toBeInTheDocument();
  });

  it('filters locations by search', async () => {
    const user = userEvent.setup();
    render(
      <SaveRequestForm onSuccess={mockOnSuccess} onCancel={mockOnCancel} currentRequest={currentRequest} />,
    );

    await openLocationPicker(user);
    await user.type(screen.getByPlaceholderText(/search/i), 'Users');
    expect(screen.getByRole('option', { name: 'Users' })).toBeInTheDocument();
    expect(screen.queryByRole('option', { name: /Other API/ })).not.toBeInTheDocument();
  });

  it('saves into the selected folder', async () => {
    const user = userEvent.setup();
    render(
      <SaveRequestForm onSuccess={mockOnSuccess} onCancel={mockOnCancel} currentRequest={currentRequest} />,
    );

    await openLocationPicker(user);
    await user.click(screen.getByRole('button', { name: /expand/i }));
    await user.click(screen.getByRole('option', { name: 'Users' }));

    const nameInput = screen.getByLabelText(/request name/i);
    await user.clear(nameInput);
    await user.type(nameInput, 'Get Users');
    await user.click(screen.getByText('Save Request'));

    await vi.waitFor(() => {
      expect(mockSaveRequest).toHaveBeenCalledWith('col-1', expect.objectContaining({
        name: 'Get Users',
        folderId: 'f-1',
      }));
      expect(mockMarkTabAsSaved).toHaveBeenCalledWith('tab-1', 'saved-1', 'col-1');
      expect(mockOnSuccess).toHaveBeenCalledOnce();
    });
  });

  it('does not overwrite a custom name when the request object is recreated', async () => {
    const user = userEvent.setup();
    const view = render(
      <SaveRequestForm onSuccess={mockOnSuccess} onCancel={mockOnCancel} currentRequest={currentRequest} />,
    );
    const nameInput = screen.getByLabelText(/request name/i);
    await user.clear(nameInput);
    await user.type(nameInput, 'List All Users');

    view.rerender(
      <SaveRequestForm
        onSuccess={mockOnSuccess}
        onCancel={mockOnCancel}
        currentRequest={{ ...currentRequest }}
      />,
    );

    expect(nameInput).toHaveValue('List All Users');
  });

  it('always offers Uncategorized when no user collections exist', async () => {
    vi.mocked(useCollectionsStore).mockReturnValue({
      collections: [],
      saveRequest: mockSaveRequest,
      createRequest: mockCreateRequest,
      setActiveRequest: mockSetActiveRequest,
    } as any);

    render(
      <SaveRequestForm onSuccess={mockOnSuccess} onCancel={mockOnCancel} currentRequest={currentRequest} />,
    );

    const user = userEvent.setup();
    await openLocationPicker(user);
    expect(screen.getByRole('option', { name: 'Uncategorized' })).toBeInTheDocument();
    expect(screen.getByText('Save Request')).not.toBeDisabled();
  });

  it('disables submit when currentRequest is null in save mode', () => {
    render(
      <SaveRequestForm onSuccess={mockOnSuccess} onCancel={mockOnCancel} currentRequest={null} />,
    );

    expect(screen.getByText('Save Request')).toBeDisabled();
  });

  it('calls onCancel when Cancel is clicked', async () => {
    const user = userEvent.setup();
    render(
      <SaveRequestForm onSuccess={mockOnSuccess} onCancel={mockOnCancel} currentRequest={currentRequest} />,
    );

    await user.click(screen.getByText('Cancel'));
    expect(mockOnCancel).toHaveBeenCalledOnce();
  });

  describe('create mode', () => {
    it('renders type and method fields without a preview', () => {
      render(
        <SaveRequestForm mode="create" onSuccess={mockOnSuccess} onCancel={mockOnCancel} />,
      );

      expect(screen.getByLabelText(/request name/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/request type/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/http method/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/save to/i)).toBeInTheDocument();
      expect(screen.queryByText('Request Preview:')).not.toBeInTheDocument();
      expect(screen.getByText('Create Request')).toBeInTheDocument();
    });

    it('creates the request in a preselected folder', async () => {
      const user = userEvent.setup();
      render(
        <SaveRequestForm
          mode="create"
          preselectedCollectionId="col-1"
          preselectedFolderId="f-1"
          onSuccess={mockOnSuccess}
          onCancel={mockOnCancel}
        />,
      );

      await user.type(screen.getByLabelText(/request name/i), 'Get Users');
      await user.click(screen.getByText('Create Request'));

      await vi.waitFor(() => {
        expect(mockCreateRequest).toHaveBeenCalledWith('col-1', expect.objectContaining({
          name: 'Get Users',
          folderId: 'f-1',
        }));
        expect(mockOnSuccess).toHaveBeenCalledOnce();
      });
    });

    it('shows a validation error for an empty name', async () => {
      const user = userEvent.setup();
      render(
        <SaveRequestForm mode="create" onSuccess={mockOnSuccess} onCancel={mockOnCancel} />,
      );

      await user.click(screen.getByText('Create Request'));
      expect(await screen.findByText('Request name is required')).toBeInTheDocument();
    });

    it('shows a warning when no collections exist', () => {
      vi.mocked(useCollectionsStore).mockReturnValue({
        collections: [],
        saveRequest: mockSaveRequest,
        createRequest: mockCreateRequest,
        setActiveRequest: mockSetActiveRequest,
      } as any);

      render(
        <SaveRequestForm mode="create" onSuccess={mockOnSuccess} onCancel={mockOnCancel} />,
      );
      expect(screen.getByText(/no collections available/i)).toBeInTheDocument();
    });
  });
});
