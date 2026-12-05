import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter, useLocation } from 'react-router';
import { Header } from '../../components/Header';

const mockToggleSidebar = vi.fn();
const mockTogglePanelLayout = vi.fn();
const mockOpenSettings = vi.fn();
const mockCloseSettings = vi.fn();
const mockSetSettingsTab = vi.fn();

// Selector-aware mock so components using `useUIStore(s => s.x)` get the field
const mockUIState = {
  isSidebarOpen: true,
  panelLayout: 'vertical',
  isSettingsOpen: false,
  settingsTab: 'general',
  toggleSidebar: mockToggleSidebar,
  togglePanelLayout: mockTogglePanelLayout,
  openSettings: mockOpenSettings,
  closeSettings: mockCloseSettings,
  setSettingsTab: mockSetSettingsTab,
};

vi.mock('../../store/ui/store', () => ({
  useUIStore: (selector?: (s: typeof mockUIState) => unknown) =>
    selector ? selector(mockUIState) : mockUIState,
}));

const mockToggleTheme = vi.fn();
vi.mock('../../store/theme/store', () => ({
  useThemeStore: () => ({
    isDarkMode: false,
    toggleTheme: mockToggleTheme,
  }),
}));

vi.mock('../../store/environments/store', () => ({
  useEnvironmentStore: () => ({
    environmentsData: { activeEnvironmentId: null, environments: [] },
    setActiveEnvironment: vi.fn(),
  }),
}));

// Renders the current pathname so navigation assertions can be made
function LocationProbe() {
  const location = useLocation();
  return <span data-testid="location-probe">{location.pathname}</span>;
}

describe('Header', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const renderHeader = (path = '/') =>
    render(
      <MemoryRouter initialEntries={[path]}>
        <Header />
        <LocationProbe />
      </MemoryRouter>,
    );

  it('renders app name', () => {
    renderHeader();
    expect(screen.getByText('Requesto')).toBeInTheDocument();
  });

  it('navigates to mock server when Mock Server is clicked from collections view', () => {
    renderHeader('/');
    fireEvent.click(screen.getByRole('button', { name: 'Mock Server' }));
    expect(screen.getByTestId('location-probe')).toHaveTextContent('/mock');
  });

  it('navigates to collections when Collections is clicked from mock server view', () => {
    renderHeader('/mock');
    fireEvent.click(screen.getByRole('button', { name: 'Collections' }));
    expect(screen.getByTestId('location-probe')).toHaveTextContent('/');
  });

  it('stays on collections view when Collections is clicked while already selected', () => {
    renderHeader('/');
    fireEvent.click(screen.getByRole('button', { name: 'Collections' }));
    expect(screen.getByTestId('location-probe')).toHaveTextContent('/');
  });

  it('stays on mock server view when Mock Server is clicked while already selected', () => {
    renderHeader('/mock');
    fireEvent.click(screen.getByRole('button', { name: 'Mock Server' }));
    expect(screen.getByTestId('location-probe')).toHaveTextContent('/mock');
  });

  it('toggles sidebar on button click', () => {
    renderHeader();
    const sidebarBtn = screen.getByRole('button', { name: 'Hide Sidebar' });
    fireEvent.click(sidebarBtn);
    expect(mockToggleSidebar).toHaveBeenCalledOnce();
  });

  it('toggles theme on button click', () => {
    renderHeader();
    const themeBtn = screen.getByRole('button', { name: 'Switch to Dark Mode' });
    fireEvent.click(themeBtn);
    expect(mockToggleTheme).toHaveBeenCalledOnce();
  });

  it('renders the environment switcher', () => {
    renderHeader();
    expect(screen.getByTestId('environment-switcher')).toBeInTheDocument();
  });

  it('toggles panel layout on button click', () => {
    renderHeader();
    const layoutBtn = screen.getByRole('button', { name: 'Switch to Horizontal Layout' });
    fireEvent.click(layoutBtn);
    expect(mockTogglePanelLayout).toHaveBeenCalledOnce();
  });

  it('opens help dialog', () => {
    renderHeader();
    const helpBtn = screen.getByRole('button', { name: 'Help' });
    fireEvent.click(helpBtn);
    expect(screen.getByText('Keyboard Shortcuts')).toBeInTheDocument();
  });

  it('opens settings dialog on the general tab', () => {
    renderHeader();
    const settingsBtn = screen.getByRole('button', { name: 'Settings' });
    fireEvent.click(settingsBtn);
    expect(mockOpenSettings).toHaveBeenCalledOnce();
  });
});

