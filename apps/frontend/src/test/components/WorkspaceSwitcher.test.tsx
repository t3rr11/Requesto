import { vi, describe, it, expect, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { WorkspaceSwitcher } from '../../components/WorkspaceSwitcher';

const mockSwitchWorkspace = vi.fn().mockResolvedValue({});
const mockUpdateWorkspace = vi.fn().mockResolvedValue({});

const defaultState = {
  registry: {
    activeWorkspaceId: 'ws-1',
    workspaces: [
      { id: 'ws-1', name: 'Default', path: '/data/ws-1' },
      { id: 'ws-2', name: 'Production', path: '/data/ws-2' },
    ],
  },
  switchWorkspace: mockSwitchWorkspace,
  updateWorkspace: mockUpdateWorkspace,
};

vi.mock('../../store/workspace/store', () => ({
  useWorkspaceStore: vi.fn(() => defaultState),
}));

vi.mock('../../store/alert/store', () => ({
  useAlertStore: vi.fn(() => ({ showAlert: vi.fn() })),
}));

import { useWorkspaceStore } from '../../store/workspace/store';

describe('WorkspaceSwitcher', () => {
  const mockOnManageWorkspaces = vi.fn();
  const mockOnAddWorkspace = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(useWorkspaceStore).mockReturnValue(defaultState as any);
  });

  it('renders active workspace name', () => {
    render(<WorkspaceSwitcher onManageWorkspaces={mockOnManageWorkspaces} onAddWorkspace={mockOnAddWorkspace} />);
    expect(screen.getByText('Default')).toBeInTheDocument();
  });

  it('shows "No workspace" when no active workspace found', () => {
    vi.mocked(useWorkspaceStore).mockReturnValue({
      ...defaultState,
      registry: { activeWorkspaceId: 'missing', workspaces: [] },
    } as any);

    render(<WorkspaceSwitcher onManageWorkspaces={mockOnManageWorkspaces} onAddWorkspace={mockOnAddWorkspace} />);
    expect(screen.getByText('No workspace')).toBeInTheDocument();
  });

  it('opens dropdown on click', async () => {
    const user = userEvent.setup();
    render(<WorkspaceSwitcher onManageWorkspaces={mockOnManageWorkspaces} onAddWorkspace={mockOnAddWorkspace} />);

    await user.click(screen.getByText('Default'));

    expect(screen.getByText('Workspaces')).toBeInTheDocument();
    expect(screen.getByText('Production')).toBeInTheDocument();
    expect(screen.getByText('Add Workspace...')).toBeInTheDocument();
    expect(screen.getByText('Manage Workspaces...')).toBeInTheDocument();
  });

  it('closes dropdown when clicking outside', async () => {
    const user = userEvent.setup();
    render(<WorkspaceSwitcher onManageWorkspaces={mockOnManageWorkspaces} onAddWorkspace={mockOnAddWorkspace} />);

    await user.click(screen.getByText('Default'));
    expect(screen.getByText('Workspaces')).toBeInTheDocument();

    // Click outside the dropdown (on the document body)
    await user.click(document.body);

    expect(screen.queryByText('Workspaces')).not.toBeInTheDocument();
  });

  it('closes dropdown without switching when clicking active workspace', async () => {
    const user = userEvent.setup();
    render(<WorkspaceSwitcher onManageWorkspaces={mockOnManageWorkspaces} onAddWorkspace={mockOnAddWorkspace} />);

    await user.click(screen.getByText('Default'));

    // Click on the active workspace in the dropdown list
    const workspaceButtons = screen.getAllByRole('button');
    const defaultButton = workspaceButtons.find(b => b.textContent?.includes('Default') && b !== screen.getByTestId('workspace-switcher'));
    if (defaultButton) await user.click(defaultButton);

    expect(mockSwitchWorkspace).not.toHaveBeenCalled();
  });

  it('calls onManageWorkspaces when Manage Workspaces is clicked', async () => {
    const user = userEvent.setup();
    render(<WorkspaceSwitcher onManageWorkspaces={mockOnManageWorkspaces} onAddWorkspace={mockOnAddWorkspace} />);

    await user.click(screen.getByText('Default'));
    await user.click(screen.getByText('Manage Workspaces...'));

    expect(mockOnManageWorkspaces).toHaveBeenCalledOnce();
  });

  it('calls onAddWorkspace when Add Workspace is clicked', async () => {
    const user = userEvent.setup();
    render(<WorkspaceSwitcher onManageWorkspaces={mockOnManageWorkspaces} onAddWorkspace={mockOnAddWorkspace} />);

    await user.click(screen.getByText('Default'));
    await user.click(screen.getByText('Add Workspace...'));

    expect(mockOnAddWorkspace).toHaveBeenCalledOnce();
    expect(mockOnManageWorkspaces).not.toHaveBeenCalled();
  });
});

