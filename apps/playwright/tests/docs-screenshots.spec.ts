import { test as baseTest, expect, resetData, openMockServer, MOCK_URL, BACKEND_URL } from '../helpers/test-fixtures';
import { type APIRequestContext, type Page } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'child_process';

/**
 * Documentation screenshots for the VitePress website.
 *
 * Outputs go to apps/website/src/public/screenshots/{category}/{name}.png
 * so VitePress can reference them as /screenshots/{category}/{name}.png.
 *
 * Run with:  npm run screenshots:docs
 */

// Override appPage fixture to pre-set equal panel widths before app loads
const test = baseTest.extend<{ appPage: Page }>({
  appPage: async ({ page }, use) => {
    // Inject localStorage before navigation so Zustand hydrates with equal panels.
    // At 1920px viewport with ~240px sidebar, the content area is ~1680px.
    // Setting requestPanelWidth to 830 gives roughly 50/50 split.
    await page.addInitScript(() => {
      const uiState = {
        state: {
          isSidebarOpen: true,
          sidebarWidth: 280,
          requestPanelWidth: 810,
          requestPanelHeight: 400,
          panelLayout: 'horizontal',
          isConsoleOpen: false,
          consoleHeight: 300,
          expandedCollections: [],
          expandedFolders: [],
        },
      };
      localStorage.setItem('requesto-ui-storage', JSON.stringify(uiState));
      // Disable holiday & event themes so docs/README screenshots never
      // capture a seasonal decoration (e.g. the Halloween cobweb header).
      localStorage.setItem(
        'requesto-settings-storage',
        JSON.stringify({
          state: {
            insecureTls: false,
            saveRequestOnSend: false,
            disableEventThemes: true,
          },
          version: 0,
        }),
      );
    });
    await page.goto('/');
    await page.waitForSelector('text=Collections', { timeout: 15_000 });
    await page.waitForSelector('text=Sample API', { timeout: 10_000 });
    await use(page);
  },
});

test.use({ viewport: { width: 1920, height: 1080 } });

/** Widen the sidebar for screenshots that need more sidebar space */
async function widenSidebar(page: Page, width = 350) {
  await page.evaluate((w) => {
    const sidebar = document.querySelector('.flex-none.border-r') as HTMLElement;
    if (sidebar?.style) sidebar.style.width = `${w}px`;
  }, width);
  await page.waitForTimeout(200);
}

/** Wait for the response body Monaco editor to fully render */
async function waitForResponseBody(page: Page, expectedText?: string) {
  const responseEditor = page.locator('.monaco-editor').last();
  await responseEditor.waitFor({ state: 'visible', timeout: 10_000 });
  if (expectedText) {
    // The last editor may still be the request form's script editor while the
    // response body renders, so require the expected content to be visible.
    await expect(responseEditor).toContainText(expectedText, { timeout: 10_000 });
  } else {
    await page.waitForTimeout(1000);
  }
}

async function openGraphQLDocsRequest(page: Page) {
  await page.getByText('GraphQL API').click();
  await page.locator('[data-request-item]').filter({ has: page.getByLabel('GraphQL request') }).click();
  await expect(page.getByLabel('Request method or type')).toHaveValue('graphql:post');
  await expect(page.getByLabel('Refresh GraphQL schema')).toBeVisible({ timeout: 15_000 });
}

// ---------------------------------------------------------------------------
// Home / Introduction — hero & overview shots
// ---------------------------------------------------------------------------
test.describe('Home & Introduction', () => {
  test.beforeAll(() => {
    resetData();
  });

  test('app overview with request open', async ({ appPage, takeDocScreenshot, takeReadmeScreenshot }) => {
    // Expand Sample API to show folder structure
    await appPage.getByText('Sample API').click();
    await appPage.getByText('Users').click();

    // Open a saved request so the request/response panels are populated
    await appPage.getByText('GitHub API').click();
    await appPage.getByText('Get User').click();

    // Send request to populate the response panel
    await appPage.getByRole('button', { name: 'Send' }).click();
    const statusBadge = appPage.getByText('200 OK').first();
    await expect(statusBadge).toBeVisible({ timeout: 15_000 });
    await expect(appPage.getByText('octocat').first()).toBeVisible({ timeout: 5_000 });

    await waitForResponseBody(appPage, 'octocat');

    await takeDocScreenshot('introduction', 'app-overview');
    await takeDocScreenshot('home', 'hero-screenshot');

    // Also generate README hero images (images/example-light.png & images/example-dark.png)
    await takeReadmeScreenshot('example');
  });
});

// ---------------------------------------------------------------------------
// Getting Started — step-by-step tutorial screenshots
// ---------------------------------------------------------------------------
test.describe('Getting Started', () => {
  test.beforeAll(() => {
    resetData();
  });

  test('blank request tab', async ({ appPage, takeDocScreenshot }) => {
    // A new tab is the default state when no saved request is selected
    await appPage.getByLabel('New tab').click();
    await takeDocScreenshot('getting-started', 'blank-request-tab');
  });

  test('first GET request with response', async ({ appPage, takeDocScreenshot }) => {
    // Fill in a URL and send
    await appPage.getByLabel('New tab').click();
    const urlInput = appPage.getByPlaceholder('Enter request url');
    await urlInput.fill('https://api.github.com/users/octocat');

    await appPage.getByRole('button', { name: 'Send' }).click();

    const statusBadge = appPage.getByText('200 OK').first();
    await expect(statusBadge).toBeVisible({ timeout: 15_000 });
    await expect(appPage.getByText('octocat').first()).toBeVisible({ timeout: 5_000 });

    await waitForResponseBody(appPage, 'octocat');

    await takeDocScreenshot('getting-started', 'first-request');
  });

  test('save request dialog', async ({ appPage, takeDocScreenshot }) => {
    // Open a new tab with a URL so Save is meaningful
    await appPage.getByLabel('New tab').click();
    const urlInput = appPage.getByPlaceholder('Enter request url');
    await urlInput.fill('https://jsonplaceholder.typicode.com/users');

    // Click Save to open the dialog
    await appPage.getByRole('button', { name: 'Save' }).first().click();

    const dialogHeading = appPage.locator('h2', { hasText: 'Save Request' });
    await expect(dialogHeading).toBeVisible();
    const dialog = dialogHeading.locator('xpath=ancestor::div[contains(@class, "rounded-xl")]');

    // Fill in the form to make the dialog look realistic
    await dialog.locator('#request-name').fill('List Users');
    await dialog.locator('#collection-select').selectOption({ label: 'Sample API' });

    // Wait for dialog animation to fully settle
    await appPage.waitForTimeout(500);

    await takeDocScreenshot('getting-started', 'save-dialog');

    // Close the dialog
    await appPage.keyboard.press('Escape');
  });

  test('full interface overview', async ({ appPage, takeDocScreenshot }) => {
    // Expand collections, open a request, show console — full interface
    await appPage.getByText('Sample API').click();
    await appPage.getByText('Users').click();
    await appPage.getByText('List Users').click();

    // Send a request so response panel is filled
    await appPage.getByRole('button', { name: 'Send' }).click();
    const statusBadge = appPage.getByText('200 OK').first();
    await expect(statusBadge).toBeVisible({ timeout: 15_000 });

    await waitForResponseBody(appPage, 'Leanne Graham');

    // Open the console via the collapsed console bar at the bottom of the window
    const consoleBar = appPage.locator('.fixed.bottom-0.shadow-lg');
    if (await consoleBar.isVisible().catch(() => false)) {
      await consoleBar.click();
      await appPage.waitForTimeout(300);
    }

    await takeDocScreenshot('getting-started', 'interface-overview');

    // Close console for clean state
    const consoleHeader = appPage.locator('.fixed.bottom-0.shadow-2xl > .cursor-pointer');
    if (await consoleHeader.isVisible().catch(() => false)) {
      await consoleHeader.click();
      await appPage.waitForTimeout(300);
    }
  });
});

// ---------------------------------------------------------------------------
// Collections & Folders
// ---------------------------------------------------------------------------
test.describe('Collections', () => {
  test.beforeAll(() => {
    resetData();
  });

  test('sidebar with collections', async ({ appPage, takeDocScreenshot }) => {
    // Expand Sample API to show the nested tree structure
    await appPage.getByText('Sample API').click();
    await appPage.getByText('Users').click();

    await expect(appPage.getByText('List Users')).toBeVisible();
    await expect(appPage.getByText('GitHub API')).toBeVisible();

    await takeDocScreenshot('collections', 'sidebar-with-collections');
  });

  test('expanded collection tree', async ({ appPage, takeDocScreenshot }) => {
    await appPage.getByText('Sample API').click();
    await appPage.getByText('Users').click();
    await appPage.getByText('Posts').click();

    await expect(appPage.getByText('List Users')).toBeVisible();
    await expect(appPage.getByText('Create User')).toBeVisible();
    await expect(appPage.getByText('List Posts')).toBeVisible();

    await takeDocScreenshot('collections', 'expanded-collection');
  });

  test('create folder dialog', async ({ appPage, takeDocScreenshot }) => {
    // Widen sidebar so the hover actions are fully visible
    await widenSidebar(appPage, 400);

    // Expand collection to provide context
    await appPage.getByText('Sample API').click();

    // Hover to reveal action buttons, then click New Folder
    await appPage.getByText('Sample API').hover();
    await appPage.waitForTimeout(300);
    await appPage.getByTitle('New Folder').first().click();

    // Wait for the New Folder dialog to appear
    const dialogHeading = appPage.locator('h2', { hasText: 'New Folder' });
    await expect(dialogHeading).toBeVisible();

    // Fill in the name field so the dialog looks realistic
    await appPage.locator('#folder-name').fill('Products');
    await appPage.waitForTimeout(200);

    await takeDocScreenshot('collections', 'hover-actions');

    // Cancel folder creation
    await appPage.keyboard.press('Escape');
  });

  test('new collection dialog', async ({ appPage, takeDocScreenshot }) => {
    await appPage.getByTitle('New Collection').click();

    const dialogHeading = appPage.locator('h2', { hasText: 'New Collection' });
    await expect(dialogHeading).toBeVisible();

    await takeDocScreenshot('collections', 'new-collection-dialog');

    await appPage.keyboard.press('Escape');
  });

  test('context menu on collection', async ({ appPage, takeDocScreenshot }) => {
    await appPage.getByText('Sample API').click({ button: 'right' });

    // Wait for context menu to appear
    await expect(appPage.getByText('Rename')).toBeVisible();

    await takeDocScreenshot('collections', 'context-menu');

    // Dismiss context menu
    await appPage.keyboard.press('Escape');
  });

  test('search filter', async ({ appPage, takeDocScreenshot }) => {
    const searchInput = appPage.getByPlaceholder('Search collections...');
    await searchInput.fill('GitHub');

    await expect(appPage.getByText('GitHub API')).toBeVisible();

    await takeDocScreenshot('collections', 'search-filter');

    // Clear search
    await searchInput.clear();
  });
});

// ---------------------------------------------------------------------------
// Environments
// ---------------------------------------------------------------------------
test.describe('Environments', () => {
  test.beforeAll(() => {
    resetData();
  });

  test('active environment indicator', async ({ appPage, takeDocScreenshot }) => {
    await expect(appPage.getByText('Development')).toBeVisible();
    await takeDocScreenshot('environments', 'active-environment');
  });

  test('environment selector dropdown', async ({ appPage, takeDocScreenshot }) => {
    const envButton = appPage.getByText('Development').first();
    await envButton.click();

    await expect(appPage.getByText('Production')).toBeVisible();
    await expect(appPage.getByText('No Environment')).toBeVisible();

    await takeDocScreenshot('environments', 'selector-dropdown');

    // Close dropdown by pressing Escape
    await appPage.keyboard.press('Escape');
  });

  test('manage environments dialog', async ({ appPage, takeDocScreenshot }) => {
    await appPage.getByTestId('environment-switcher').click();
    await appPage.getByText('Manage Environments...').click();

    const dialogHeading = appPage.locator('h2', { hasText: 'Manage Environments' });
    await expect(dialogHeading).toBeVisible();
    const dialog = dialogHeading.locator('xpath=ancestor::div[contains(@class, "rounded-xl")]');

    // Select Development to show its variables
    await dialog.getByRole('button', { name: /Development/ }).click();

    await expect(dialog.locator('input[value="baseUrl"]')).toBeVisible();

    await takeDocScreenshot('environments', 'manage-dialog');
  });

  test('variable editor table', async ({ appPage, takeDocScreenshot }) => {
    // Open the Manage Environments dialog
    await appPage.getByTestId('environment-switcher').click();
    await appPage.getByText('Manage Environments...').click();

    const dialogHeading = appPage.locator('h2', { hasText: 'Manage Environments' });
    await expect(dialogHeading).toBeVisible();
    const dialog = dialogHeading.locator('xpath=ancestor::div[contains(@class, "rounded-xl")]');

    // Click Development to ensure variables are shown
    await dialog.getByRole('button', { name: /Development/ }).click();

    await expect(dialog.locator('input[value="baseUrl"]')).toBeVisible();
    await expect(dialog.locator('input[value="apiKey"]')).toBeVisible();

    await takeDocScreenshot('environments', 'variable-editor');

    // Close dialog
    await appPage.keyboard.press('Escape');
  });

  test('variable autocomplete in URL', async ({ appPage, takeDocScreenshot }) => {
    // Ensure Development is active
    await expect(appPage.getByText('Development').first()).toBeVisible();

    // Open a new tab and type {{ to trigger autocomplete
    await appPage.getByLabel('New tab').click();
    const urlInput = appPage.getByPlaceholder('Enter request url');
    await urlInput.fill('{{');

    // Wait for autocomplete suggestions
    await appPage.waitForTimeout(500);

    await takeDocScreenshot('environments', 'autocomplete');

    // Clear input
    await urlInput.clear();
  });
});

// ---------------------------------------------------------------------------
// Collection Variables
// ---------------------------------------------------------------------------
test.describe('Collection Variables', () => {
  test.beforeAll(() => {
    resetData();
  });

  test('collection variables dialog', async ({ appPage, takeDocScreenshot }) => {
    // Right-click the GitHub API collection and choose Variables
    await appPage.getByText('GitHub API').click({ button: 'right' });
    await expect(appPage.getByText('Variables', { exact: true })).toBeVisible();
    await appPage.getByText('Variables', { exact: true }).click();

    const dialogHeading = appPage.locator('h2', { hasText: 'Collection Variables' });
    await expect(dialogHeading).toBeVisible();

    // Wait for the seeded variables to render in the editor table
    await expect(appPage.locator('input[data-variable-name-input]').first()).toHaveValue('defaultPerPage');

    await appPage.waitForTimeout(400);

    await takeDocScreenshot('collection-variables', 'dialog');

    // Close dialog
    await appPage.keyboard.press('Escape');
  });
});

// ---------------------------------------------------------------------------
// OAuth 2.0
// ---------------------------------------------------------------------------
test.describe('OAuth', () => {
  test.beforeAll(() => {
    resetData();
  });

  test('oauth config form', async ({ appPage, takeDocScreenshot }) => {
    // Open a request and go to the Auth tab to show OAuth options
    await appPage.getByLabel('New tab').click();

    // Navigate to Auth tab
    await appPage.getByRole('tab', { name: 'Auth' }).click();

    await takeDocScreenshot('oauth', 'auth-tab');
  });

  test('request auth type selection', async ({ appPage, takeDocScreenshot }) => {
    // The Auth tab should already be visible; capture the auth type dropdown
    const authSelect = appPage.locator('select').filter({ hasText: /None|Bearer|Basic|OAuth/i });
    if (await authSelect.isVisible().catch(() => false)) {
      await authSelect.selectOption('bearer');
      await appPage.waitForTimeout(300);
    }

    await takeDocScreenshot('oauth', 'bearer-auth');
  });
});

// ---------------------------------------------------------------------------
// Settings — application-wide settings dialog
// ---------------------------------------------------------------------------
test.describe('Settings', () => {
  test.beforeAll(() => {
    resetData();
  });

  test('settings dialog', async ({ appPage, takeDocScreenshot }) => {
    // Open the Settings dialog from the gear icon in the header
    await appPage.locator('button[title="Settings"]').click();

    const dialogHeading = appPage.locator('h2', { hasText: 'Settings' });
    await expect(dialogHeading).toBeVisible();

    await takeDocScreenshot('settings', 'dialog');

    // Close dialog
    await appPage.keyboard.press('Escape');
  });

  test('settings dialog with warning', async ({ appPage, takeDocScreenshot }) => {
    await appPage.locator('button[title="Settings"]').click();

    const dialogHeading = appPage.locator('h2', { hasText: 'Settings' });
    await expect(dialogHeading).toBeVisible();
    const dialog = dialogHeading.locator('xpath=ancestor::div[contains(@class, "rounded-xl")]');

    // Toggle the insecureTls checkbox to reveal the amber security warning
    await dialog.locator('input[type="checkbox"]').first().check();
    await expect(dialog.getByText(/Disabling certificate verification/i)).toBeVisible();
    await appPage.waitForTimeout(200);

    await takeDocScreenshot('settings', 'dialog-warning');

    // Toggle back off and close so subsequent tests start clean
    await dialog.locator('input[type="checkbox"]').first().uncheck();
    await appPage.keyboard.press('Escape');
  });
});

// ---------------------------------------------------------------------------
// Console & Logging
// ---------------------------------------------------------------------------
test.describe('Console', () => {
  test.beforeAll(() => {
    resetData();
  });

  test('console expanded with logs', async ({ appPage, takeDocScreenshot }) => {
    // Send a request to generate console logs
    await appPage.getByText('GitHub API').click();
    await appPage.getByText('Get User').click();
    await appPage.getByRole('button', { name: 'Send' }).click();

    const statusBadge = appPage.getByText('200 OK').first();
    await expect(statusBadge).toBeVisible({ timeout: 15_000 });

    // Wait for the response body to render, not just the status badge
    await waitForResponseBody(appPage, 'octocat');

    // Open the console via the collapsed console bar at the bottom of the window
    const consoleBar = appPage.locator('.fixed.bottom-0.shadow-lg');
    if (await consoleBar.isVisible().catch(() => false)) {
      await consoleBar.click();
      await appPage.waitForTimeout(300);
    }

    await takeDocScreenshot('console', 'expanded-panel');
  });

  test('console expanded group details', async ({ appPage, takeDocScreenshot }) => {
    // Send a request to generate console logs
    await appPage.getByText('GitHub API').click();
    await appPage.getByText('Get User').click();
    await appPage.getByRole('button', { name: 'Send' }).click();

    const statusBadge = appPage.getByText('200 OK').first();
    await expect(statusBadge).toBeVisible({ timeout: 15_000 });

    // Wait for the response body to render, not just the status badge
    await waitForResponseBody(appPage, 'octocat');

    // Open the console via the collapsed console bar at the bottom of the window
    const consoleBar = appPage.locator('.fixed.bottom-0.shadow-lg');
    if (await consoleBar.isVisible().catch(() => false)) {
      await consoleBar.click();
      await appPage.waitForTimeout(300);
    }

    // Make console panel taller to show expanded details
    await appPage.evaluate(() => {
      const consoleEl = document.querySelector('.fixed.bottom-0') as HTMLElement;
      if (consoleEl) consoleEl.style.height = '500px';
    });
    await appPage.waitForTimeout(300);

    // Click the log group to expand it - scoped to the console panel
    const consolePanel = appPage.locator('.fixed.bottom-0');
    const logGroup = consolePanel.locator('.cursor-pointer').filter({ hasText: /api\.github\.com/ }).first();
    await logGroup.click();
    await appPage.waitForTimeout(500);

    await takeDocScreenshot('console', 'expanded-group');
  });
});

// ---------------------------------------------------------------------------
// UI Variants — theme & layout
// ---------------------------------------------------------------------------
test.describe('UI Variants', () => {
  test.beforeAll(() => {
    resetData();
  });

  test('dark theme', async ({ appPage, takeDocScreenshot }) => {
    // Open a request to make the screenshot more interesting
    await appPage.getByText('GitHub API').click();
    await appPage.getByText('Get User').click();

    // App starts in dark mode by default
    await takeDocScreenshot('ui', 'dark-theme');
  });

  test('light theme', async ({ appPage, takeDocScreenshot }) => {
    // Open a request
    await appPage.getByText('GitHub API').click();
    await appPage.getByText('Get User').click();

    // Switch to light mode
    const lightToggle = appPage.getByTitle('Switch to Light Mode');
    if (await lightToggle.isVisible().catch(() => false)) {
      await lightToggle.click();
      await appPage.waitForTimeout(300);
    }

    await takeDocScreenshot('ui', 'light-theme');

    // Switch back to dark mode
    const darkToggle = appPage.getByTitle('Switch to Dark Mode');
    if (await darkToggle.isVisible().catch(() => false)) {
      await darkToggle.click();
      await appPage.waitForTimeout(300);
    }
  });

  test('horizontal layout', async ({ appPage, takeDocScreenshot }) => {
    await appPage.getByText('GitHub API').click();
    await appPage.getByText('Get User').click();

    // Send request to show response
    await appPage.getByRole('button', { name: 'Send' }).click();
    const statusBadge = appPage.getByText('200 OK').first();
    await expect(statusBadge).toBeVisible({ timeout: 15_000 });

    await waitForResponseBody(appPage, 'octocat');

    await takeDocScreenshot('ui', 'horizontal-layout');
  });

  test('vertical layout', async ({ appPage, takeDocScreenshot }) => {
    // Toggle to vertical layout
    const verticalToggle = appPage.getByTitle('Switch to Vertical Layout');
    if (await verticalToggle.isVisible().catch(() => false)) {
      await verticalToggle.click();
      await appPage.waitForTimeout(300);
    }

    await takeDocScreenshot('ui', 'vertical-layout');

    // Switch back to horizontal
    const horizontalToggle = appPage.getByTitle('Switch to Horizontal Layout');
    if (await horizontalToggle.isVisible().catch(() => false)) {
      await horizontalToggle.click();
      await appPage.waitForTimeout(300);
    }
  });
});

// ---------------------------------------------------------------------------
// Workspaces
// ---------------------------------------------------------------------------

const WORKSPACE_DATA_DIR = path.resolve(__dirname, '..', 'test-data');

test.describe('Workspaces', () => {
  test.beforeAll(() => {
    resetData();
  });

  test('workspace switcher dropdown', async ({ appPage, takeDocScreenshot }) => {
    // Open the workspace switcher dropdown (title is the active workspace name)
    const switcher = appPage.getByTestId('workspace-switcher');
    await switcher.click();

    // Wait for dropdown to appear
    await expect(appPage.getByText('Workspaces', { exact: true })).toBeVisible();
    await expect(appPage.getByText('Add Workspace...')).toBeVisible();
    await expect(appPage.getByText('Manage Workspaces...')).toBeVisible();

    await takeDocScreenshot('workspaces', 'workspace-switcher');

    // Close dropdown
    await appPage.keyboard.press('Escape');
  });

  test('workspace manager dialog', async ({ appPage, takeDocScreenshot }) => {
    // Open the workspace switcher, then click Manage
    const switcher = appPage.getByTestId('workspace-switcher');
    await switcher.click();
    await appPage.getByText('Manage Workspaces...').click();

    const dialogHeading = appPage.locator('h2', { hasText: 'Manage Workspaces' });
    await expect(dialogHeading).toBeVisible();

    // Hover the workspace row so the export/rename/delete actions are visible
    const workspaceRow = appPage.locator('div.group').filter({ hasText: 'Active' }).first();
    await workspaceRow.hover();
    await appPage.waitForTimeout(300);

    await takeDocScreenshot('workspaces', 'workspace-manager-dialog');

    // Close dialog
    await appPage.keyboard.press('Escape');
  });

  /** Open the Add Workspace dialog via the switcher quick action */
  async function openAddWorkspaceDialog(page: Page) {
    const switcher = page.getByTestId('workspace-switcher');
    await switcher.click();
    await page.getByText('Add Workspace...').click();
    await expect(page.locator('h2', { hasText: 'Add Workspace' })).toBeVisible();
  }

  test('add workspace — new (create) mode', async ({ appPage, takeDocScreenshot }) => {
    await openAddWorkspaceDialog(appPage);

    await appPage.locator('#workspace-name').fill('My API Project');
    await appPage.waitForTimeout(300);

    await takeDocScreenshot('workspaces', 'add-workspace-create');
  });

  test('add workspace — open folder mode with live preview', async ({ appPage, takeDocScreenshot }) => {
    await openAddWorkspaceDialog(appPage);

    await appPage.getByTestId('workspace-mode-open').click();

    // Point at the active workspace directory so the preview finds Requesto data
    const preview = appPage.getByTestId('workspace-folder-preview');
    await appPage.locator('#workspace-path').fill(WORKSPACE_DATA_DIR);
    await expect(preview).toContainText('Requesto workspace found', { timeout: 10_000 });
    await appPage.waitForTimeout(300);

    await takeDocScreenshot('workspaces', 'add-workspace-open');

    // Close dialog
    await appPage.keyboard.press('Escape');
  });

  test('add workspace — clone from git mode', async ({ appPage, takeDocScreenshot }) => {
    await openAddWorkspaceDialog(appPage);

    await appPage.getByTestId('workspace-mode-clone').click();
    await appPage.locator('#workspace-name').fill('Shared API Collection');
    await appPage.locator('#repo-url').fill('https://github.com/team/api-collection.git');
    await appPage.waitForTimeout(300);

    await takeDocScreenshot('git', 'clone-workspace-form');

    // Close dialog
    await appPage.keyboard.press('Escape');
  });

  test('add workspace — import file mode', async ({ appPage, takeDocScreenshot }) => {
    await openAddWorkspaceDialog(appPage);

    await appPage.getByTestId('workspace-mode-import').click();
    await appPage.waitForTimeout(300);

    await takeDocScreenshot('workspaces', 'add-workspace-import');

    // Close dialog
    await appPage.keyboard.press('Escape');
  });
});

// ---------------------------------------------------------------------------
// OpenAPI Import & Sync (doc screenshots)
// ---------------------------------------------------------------------------
test.describe('OpenAPI Docs', () => {
  const FIXTURES_DIR = path.resolve(__dirname, '..', 'fixtures');
  const SPEC_PATH = path.join(FIXTURES_DIR, 'openapi-spec.json');
  let originalSpecContent: Buffer;

  test.beforeAll(() => {
    resetData();
    // Save original spec content before any test modifies it
    originalSpecContent = fs.readFileSync(SPEC_PATH);
  });

  test('openapi import dialog', async ({ appPage, takeDocScreenshot }) => {
    const specPath = path.join(FIXTURES_DIR, 'openapi-spec.json').replace(/\\/g, '/');

    // Open the sidebar actions menu, then click "Import from OpenAPI Spec"
    await appPage.getByTitle('More actions').click();
    await appPage.getByText('Import from OpenAPI Spec').click();

    const dialogHeading = appPage.locator('h2', { hasText: 'Import from OpenAPI' });
    await expect(dialogHeading).toBeVisible();
    const dialog = dialogHeading.locator('xpath=ancestor::div[contains(@class, "rounded-xl")]');

    // Fill in the spec source
    await dialog.locator('#openapi-source').fill(specPath);

    // Enable linking so Sync from Spec is available later
    await dialog.locator('#link-spec-toggle').check();

    await takeDocScreenshot('openapi', 'import-dialog');

    // Submit the form
    await dialog.getByRole('button', { name: 'Import' }).click();

    // Wait for collection to appear
    await expect(appPage.getByText('Playwright Test API', { exact: true })).toBeVisible({ timeout: 15_000 });
  });

  test('imported collection structure', async ({ appPage, takeDocScreenshot }) => {
    // Expand the imported collection
    await appPage.getByText('Playwright Test API', { exact: true }).click();
    await expect(appPage.getByText('pets')).toBeVisible();
    await appPage.getByText('pets').click();
    await expect(appPage.getByText('List all pets')).toBeVisible();

    await takeDocScreenshot('openapi', 'imported-collection');
  });

  test('sync preview dialog', async ({ appPage, takeDocScreenshot }) => {
    // Replace the spec with the v2 that has a new operation
    const updatedSpec = path.join(FIXTURES_DIR, 'openapi-spec-v2.json');
    fs.copyFileSync(updatedSpec, SPEC_PATH);

    // Collapse the collection first so the right-click targets the collection header
    const collectionHeader = appPage.getByText('Playwright Test API', { exact: true });
    // Click to collapse if expanded
    await collectionHeader.click();
    await appPage.waitForTimeout(300);

    // Right-click the collection header
    await collectionHeader.click({ button: 'right' });
    await expect(appPage.getByText('Sync from Spec')).toBeVisible();
    await appPage.getByText('Sync from Spec').click();

    // Wait for sync preview dialog content
    const syncDialog = appPage.locator('h2', { hasText: 'Sync from OpenAPI Spec' });
    await expect(syncDialog).toBeVisible({ timeout: 15_000 });

    await takeDocScreenshot('openapi', 'sync-preview');

    // Close dialog
    await appPage.keyboard.press('Escape');
  });

  test.afterAll(() => {
    // Restore the original spec file exactly as it was
    fs.writeFileSync(SPEC_PATH, originalSpecContent);
  });
});

// ---------------------------------------------------------------------------
// Pre-request Scripts
// ---------------------------------------------------------------------------
test.describe('Pre-request Scripts', () => {
  test.beforeAll(() => {
    resetData();
  });

  test('pre-request script editor', async ({ appPage, takeDocScreenshot }) => {
    // Open the GitHub API collection and the Get User request (which has a preRequestScript)
    await appPage.getByText('GitHub API').click();
    await appPage.getByText('Get User').click();

    // Click the Pre-request tab in the request form
    await appPage.getByRole('tab', { name: /Pre-request/ }).click();

    // Wait for Monaco editor to be visible
    const editor = appPage.locator('.monaco-editor').first();
    await editor.waitFor({ state: 'visible', timeout: 10_000 });
    await appPage.waitForTimeout(800);

    await takeDocScreenshot('pre-request-scripts', 'editor');
  });
});

// ---------------------------------------------------------------------------
// Tests (Post-request scripts)
// ---------------------------------------------------------------------------
test.describe('Tests', () => {
  test.beforeAll(() => {
    resetData();
  });

  test('test script editor', async ({ appPage, takeDocScreenshot }) => {
    // Open the GitHub API collection and the Get User request (which has a testScript)
    await appPage.getByText('GitHub API').click();
    await appPage.getByText('Get User').click();

    // Click the Tests tab in the request form
    await appPage.getByRole('tab', { name: /^Tests/ }).click();

    // Wait for Monaco editor to be visible
    const editor = appPage.locator('.monaco-editor').first();
    await editor.waitFor({ state: 'visible', timeout: 10_000 });
    await appPage.waitForTimeout(800);

    await takeDocScreenshot('tests', 'editor');
  });

  test('test results after sending request', async ({ appPage, takeDocScreenshot }) => {
    // Open Get User and send it to generate test results
    await appPage.getByText('GitHub API').click();
    await appPage.getByText('Get User').click();

    await appPage.getByRole('button', { name: 'Send' }).click();

    const statusBadge = appPage.getByText('200 OK').first();
    await expect(statusBadge).toBeVisible({ timeout: 15_000 });

    // Wait for test results tab to show a pass/fail badge
    await expect(appPage.getByText('Test Results')).toBeVisible({ timeout: 5_000 });

    // Click the Test Results tab in the response panel
    await appPage.getByRole('button', { name: /Test Results/ }).click();
    await appPage.waitForTimeout(400);

    await takeDocScreenshot('tests', 'results');
  });
});

// ---------------------------------------------------------------------------
// GraphQL
// ---------------------------------------------------------------------------
test.describe('GraphQL', () => {
  test.beforeAll(() => {
    resetData();
  });

  test('query editor with schema-aware tooling', async ({ appPage, takeDocScreenshot }) => {
    await openGraphQLDocsRequest(appPage);
    await appPage.locator('.monaco-editor').first().waitFor({ state: 'visible', timeout: 10_000 });
    await appPage.waitForTimeout(800);

    await takeDocScreenshot('graphql', 'query-editor');
  });

  test('variables editor', async ({ appPage, takeDocScreenshot }) => {
    await openGraphQLDocsRequest(appPage);
    await appPage.getByRole('tab', { name: 'Variables' }).click();
    const editor = appPage.locator('.monaco-editor').first();
    await editor.waitFor({ state: 'visible', timeout: 10_000 });
    await editor.click();
    await appPage.keyboard.press('Control+a');
    await appPage.keyboard.press('Backspace');
    await appPage.keyboard.insertText('{\n"id": "{{userId}}"');
    await expect(editor).toContainText('{{userId}}');
    await expect(editor.locator('.view-line')).toHaveCount(3);
    await appPage.getByRole('tab', { name: 'Variables' }).click();
    await appPage.waitForTimeout(500);

    await takeDocScreenshot('graphql', 'variables');
  });

  test('schema explorer and profile selector', async ({ appPage, takeDocScreenshot }) => {
    await openGraphQLDocsRequest(appPage);
    await appPage.getByLabel('View GraphQL schema').click();
    await expect(appPage.getByRole('heading', { name: 'GraphQL Schema' })).toBeVisible();
    await expect(appPage.getByLabel('Schema profile', { exact: true })).toHaveValue('gql-schema-test-api');
    await appPage.waitForTimeout(500);

    await takeDocScreenshot('graphql', 'schema-explorer');
  });

  test('add fields to the query from schema docs', async ({ appPage, takeDocScreenshot }) => {
    await openGraphQLDocsRequest(appPage);
    await appPage.getByLabel('View GraphQL schema').click();
    const schemaDialog = appPage.locator('div.fixed.inset-0.z-50', {
      has: appPage.getByRole('heading', { name: 'GraphQL Schema' }),
    });
    await expect(appPage.getByRole('heading', { name: 'GraphQL Schema' })).toBeVisible();
    await schemaDialog.getByRole('button', { name: 'Add users to query' }).waitFor({ state: 'visible', timeout: 15_000 });

    // Show the mutation root type so the "Add to mutation" buttons are visible
    await schemaDialog.getByRole('button', { name: 'Mutation', exact: true }).first().click();
    await schemaDialog.getByRole('button', { name: 'Add updateUserName to mutation' }).waitFor({ state: 'visible', timeout: 5_000 });
    await appPage.waitForTimeout(500);

    await takeDocScreenshot('graphql', 'add-to-query');

    // Adding a query field keeps the request a single valid operation
    await schemaDialog.getByRole('button', { name: 'Query', exact: true }).first().click();
    await schemaDialog.getByRole('button', { name: 'Add users to query' }).click();
    await expect(appPage.getByRole('heading', { name: 'GraphQL Schema' })).not.toBeVisible({ timeout: 5_000 });
    await expect(appPage.locator('.monaco-editor').first()).toContainText('users {', { timeout: 10_000 });
    await appPage.waitForTimeout(800);

    await takeDocScreenshot('graphql', 'add-to-query-result');
  });

  test('query response', async ({ appPage, takeDocScreenshot }) => {
    await openGraphQLDocsRequest(appPage);
    await appPage.getByRole('button', { name: 'Send' }).click();
    await expect(appPage.getByText('200 OK')).toBeVisible({ timeout: 15_000 });
    await expect(appPage.locator('.monaco-editor').last()).toContainText('Ada Lovelace');
    await waitForResponseBody(appPage);

    await takeDocScreenshot('graphql', 'response');
  });
});

// ---------------------------------------------------------------------------
// Collection Runner
// ---------------------------------------------------------------------------
test.describe('Collection Runner', () => {
  test.beforeAll(() => {
    resetData();
  });

  test('collection runner dialog', async ({ appPage, takeDocScreenshot }) => {
    // Right-click the GitHub API collection to open the context menu
    await appPage.getByText('GitHub API').click({ button: 'right' });
    await expect(appPage.getByText('Run Collection')).toBeVisible();
    await appPage.getByText('Run Collection').click();

    // Wait for the runner dialog to appear
    const dialogHeading = appPage.locator('h2', { hasText: 'Run: GitHub API' });
    await expect(dialogHeading).toBeVisible({ timeout: 5_000 });
    await appPage.waitForTimeout(400);

    await takeDocScreenshot('collection-runner', 'dialog');

    // Click Run Collection to execute the requests
    await appPage.getByRole('button', { name: 'Run Collection' }).click();

    // Wait for the run to complete - status badge changes from running to passed/warned/failed/error
    await expect(appPage.locator('text=/passed|warnings|failed|error/i').first()).toBeVisible({ timeout: 20_000 });
    await appPage.waitForTimeout(600);

    await takeDocScreenshot('collection-runner', 'results');

    // The request row auto-expanded with its Tests tab. Open the Variables tab
    // to show the per-request view of script-made changes.
    const variablesTab = appPage.getByRole('button', { name: /^Variables \(/ });
    await expect(variablesTab).toBeVisible({ timeout: 5_000 });
    await variablesTab.click();
    await appPage.waitForTimeout(400);

    await takeDocScreenshot('collection-runner', 'request-variables');

    // Close dialog
    await appPage.keyboard.press('Escape');
  });
});

// ---------------------------------------------------------------------------
// Git Panel — requires a git-initialized workspace
// ---------------------------------------------------------------------------

const GIT_WORKSPACE_DIR = path.resolve(__dirname, '..', 'test-data');
const GIT_DIR = path.join(GIT_WORKSPACE_DIR, '.git');

/** Extended fixture that pre-opens the git panel via localStorage. */
const gitTest = test.extend<{ appPage: Page }>({
  appPage: async ({ page }, use) => {
    await page.addInitScript(() => {
      const uiState = {
        state: {
          isSidebarOpen: true,
          sidebarWidth: 350,
          requestPanelWidth: 810,
          requestPanelHeight: 400,
          panelLayout: 'horizontal',
          isConsoleOpen: false,
          consoleHeight: 300,
          expandedCollections: [],
          expandedFolders: [],
          gitPanelHeight: 460,
        },
      };
      localStorage.setItem('requesto-ui-storage', JSON.stringify(uiState));
      // Disable holiday & event themes for screenshots (see appPage above).
      localStorage.setItem(
        'requesto-settings-storage',
        JSON.stringify({
          state: {
            insecureTls: false,
            saveRequestOnSend: false,
            disableEventThemes: true,
          },
          version: 0,
        }),
      );
    });
    await page.goto('/');
    await page.waitForSelector('text=Collections', { timeout: 15_000 });
    // Wait for the backend to detect the git repo, then open the panel by clicking the status bar.
    const gitStatusBtn = page.locator('button[title*="Branch:"]');
    await gitStatusBtn.waitFor({ state: 'visible', timeout: 15_000 });
    await gitStatusBtn.click();
    await page.waitForTimeout(400);
    await use(page);
  },
});

gitTest.describe('Git Panel', () => {
  gitTest.beforeAll(() => {
    resetData();
    // Initialise a git repository in the test workspace so the git panel activates.
    try {
      execSync('git init', { cwd: GIT_WORKSPACE_DIR, stdio: 'pipe' });
      execSync('git config user.email "test@requesto.test"', { cwd: GIT_WORKSPACE_DIR, stdio: 'pipe' });
      execSync('git config user.name "Requesto Test"', { cwd: GIT_WORKSPACE_DIR, stdio: 'pipe' });
      // Stage Requesto data files and create an initial commit so HEAD exists.
      execSync('git add .requesto', { cwd: GIT_WORKSPACE_DIR, stdio: 'pipe' });
      execSync('git commit -m "Initial commit"', { cwd: GIT_WORKSPACE_DIR, stdio: 'pipe' });
      // Create a second branch for screenshot variety.
      execSync('git branch feature/team-api', { cwd: GIT_WORKSPACE_DIR, stdio: 'pipe' });
    } catch (e) {
      console.warn('Git setup skipped (git not available or already initialised):', e);
    }
  });

  gitTest.afterAll(() => {
    // Remove the test git repository so it does not affect subsequent test runs.
    if (fs.existsSync(GIT_DIR)) {
      fs.rmSync(GIT_DIR, { recursive: true, force: true });
    }
  });

  gitTest('git changes panel', async ({ appPage, takeDocScreenshot }) => {
    // The git panel header should appear once the backend detects the repo.
    await expect(appPage.getByText('Changes')).toBeVisible({ timeout: 10_000 });

    await takeDocScreenshot('git', 'changes-panel');
  });

  gitTest('git branches panel', async ({ appPage, takeDocScreenshot }) => {
    await expect(appPage.getByText('Branches')).toBeVisible({ timeout: 10_000 });

    // Expand the Branches section.
    await appPage.getByText('Branches').click();
    await appPage.waitForTimeout(400);

    // The branch list should show at least the current branch (main or master).
    await expect(appPage.locator('span.flex-1.truncate.font-mono.cursor-pointer').filter({ hasText: /^(main|master)$/ })).toBeVisible({ timeout: 5_000 });

    await takeDocScreenshot('git', 'branches-panel');
  });
});



// ---------------------------------------------------------------------------
// Mock Server
// ---------------------------------------------------------------------------

const DEFAULT_MOCK_URL = 'http://localhost:4748';

async function selectMockEndpoint(page: Page, name: string) {
  await page.locator('button', { hasText: name }).first().click();
  await expect(page.getByPlaceholder('Untitled Endpoint')).toHaveValue(name);

  // The test backend uses its own mock port; show the default one users will see in the docs
  const baseUrl = page.getByTitle('Mock server base URL');
  await expect(baseUrl).toHaveText(MOCK_URL);
  await baseUrl.evaluate((el, url) => {
    el.textContent = url;
  }, DEFAULT_MOCK_URL);
}

/** Send a realistic mix of requests so the mock request log has something to show */
async function sendMockTraffic(request: APIRequestContext) {
  await request.delete(`${BACKEND_URL}/api/mock/logs`);
  await request.get(`${MOCK_URL}/api/users`);
  await request.get(`${MOCK_URL}/api/users/2`);
  await request.get(`${MOCK_URL}/health`);
  await request.post(`${MOCK_URL}/api/orders`, { data: { item: 'Keyboard', quantity: 1 } });
  await request.get(`${MOCK_URL}/api/users/99`);
  await request.get(`${MOCK_URL}/api/unknown`);
}

/** Make the log panel taller so expanded entries fit in the screenshot */
async function growMockLog(page: Page, height = 560) {
  await page.evaluate((h) => {
    const panel = document.querySelector('.fixed.bottom-0') as HTMLElement;
    if (panel) panel.style.height = `${h}px`;
  }, height);
  await page.waitForTimeout(300);
}

test.describe('Mock Server (empty workspace)', () => {
  test.beforeAll(() => {
    resetData();
  });

  test('empty state', async ({ appPage, takeDocScreenshot }) => {
    await openMockServer(appPage);
    await expect(appPage.getByText('Create your first mock endpoint')).toBeVisible();

    await takeDocScreenshot('mock-server', 'empty-state');
  });

  test('new static endpoint dialog', async ({ appPage, takeDocScreenshot }) => {
    await openMockServer(appPage);
    await appPage.getByRole('button', { name: 'Create Endpoint' }).click();

    const dialogHeading = appPage.locator('h2', { hasText: 'New Mock Endpoint' });
    await expect(dialogHeading).toBeVisible();

    await appPage.locator('#mock-endpoint-name').fill('Health Check');
    await appPage.locator('#mock-endpoint-path').fill('/health');
    await appPage.waitForTimeout(300);

    await takeDocScreenshot('mock-server', 'new-endpoint-static');

    await appPage.keyboard.press('Escape');
  });

  test('new dynamic endpoint dialog', async ({ appPage, takeDocScreenshot }) => {
    await openMockServer(appPage);
    await appPage.getByRole('button', { name: 'Create Endpoint' }).click();

    const dialogHeading = appPage.locator('h2', { hasText: 'New Mock Endpoint' });
    await expect(dialogHeading).toBeVisible();
    const dialog = dialogHeading.locator('xpath=ancestor::div[contains(@class, "rounded-xl")]');

    await dialog.getByRole('button', { name: 'Dynamic' }).click();
    await appPage.locator('#mock-endpoint-name').fill('Users API');
    await appPage.locator('#mock-endpoint-path').fill('/api/users');
    await expect(dialog.getByText('Dynamic: Full CRUD routes backed by a dataset of records.')).toBeVisible();
    await appPage.waitForTimeout(300);

    await takeDocScreenshot('mock-server', 'new-endpoint-dynamic');

    await appPage.keyboard.press('Escape');
  });
});

test.describe('Mock Server', () => {
  test.beforeAll(() => {
    resetData({ mock: true });
  });

  test('overview with request log', async ({ appPage, request, takeDocScreenshot }) => {
    await sendMockTraffic(request);
    await openMockServer(appPage);
    await selectMockEndpoint(appPage, 'Users API');

    await waitForResponseBody(appPage, 'Ada Lovelace');
    await expect(appPage.locator('.fixed.bottom-0')).toContainText('/api/unknown', { timeout: 10_000 });

    await takeDocScreenshot('mock-server', 'overview');
  });

  test('static endpoint editor', async ({ appPage, takeDocScreenshot }) => {
    await openMockServer(appPage);
    await selectMockEndpoint(appPage, 'Orders');

    await expect(appPage.getByRole('tab', { name: 'GET' })).toHaveAttribute('aria-selected', 'true');
    await waitForResponseBody(appPage, 'shipped');

    await takeDocScreenshot('mock-server', 'static-editor');
  });

  test('static response options and headers', async ({ appPage, takeDocScreenshot }) => {
    await openMockServer(appPage);
    await selectMockEndpoint(appPage, 'Orders');

    await appPage.getByRole('tab', { name: 'POST' }).click();
    await expect(appPage.getByRole('tab', { name: 'POST' })).toHaveAttribute('aria-selected', 'true');
    await expect(appPage.locator('input[value="Location"]')).toBeVisible();
    await waitForResponseBody(appPage, '1003');

    await takeDocScreenshot('mock-server', 'static-response-options');
  });

  test('dynamic endpoint editor', async ({ appPage, takeDocScreenshot }) => {
    await openMockServer(appPage);
    await selectMockEndpoint(appPage, 'Users API');

    await expect(appPage.getByText('Routes are handled automatically')).toBeVisible();
    await expect(appPage.getByText('4 records')).toBeVisible();
    await waitForResponseBody(appPage, 'Ada Lovelace');

    await takeDocScreenshot('mock-server', 'dynamic-editor');
  });

  test('endpoint context menu', async ({ appPage, takeDocScreenshot }) => {
    await openMockServer(appPage);
    await selectMockEndpoint(appPage, 'Users API');
    await waitForResponseBody(appPage, 'Ada Lovelace');

    await appPage.locator('button', { hasText: 'Users API' }).first().click({ button: 'right' });
    await expect(appPage.getByText('Clear Data')).toBeVisible();

    await takeDocScreenshot('mock-server', 'context-menu');

    await appPage.keyboard.press('Escape');
  });

  test('request log with expanded entry', async ({ appPage, request, takeDocScreenshot }) => {
    await sendMockTraffic(request);
    await openMockServer(appPage);
    await selectMockEndpoint(appPage, 'Users API');

    const logPanel = appPage.locator('.fixed.bottom-0');
    await expect(logPanel).toContainText('/api/users/2', { timeout: 10_000 });
    await growMockLog(appPage);

    await logPanel.locator('.cursor-pointer').filter({ hasText: '/api/users/2' }).first().click();
    await expect(logPanel.getByText('Grace Hopper')).toBeVisible();
    await appPage.waitForTimeout(300);

    await takeDocScreenshot('mock-server', 'request-log');
  });
});

// ---------------------------------------------------------------------------
// Guides — screenshots for /guide pages
// ---------------------------------------------------------------------------
test.describe('Guide screenshots', () => {
  test.beforeAll(() => {
    resetData();
  });

  test('anatomy of the response panel', async ({ appPage, takeDocScreenshot }) => {
    await appPage.getByLabel('New tab').click();
    const urlInput = appPage.getByPlaceholder('Enter request url');
    await urlInput.fill('{{baseUrl}}/users/1');

    await appPage.getByRole('button', { name: 'Send' }).click();

    const statusBadge = appPage.getByText('200 OK').first();
    await expect(statusBadge).toBeVisible({ timeout: 15_000 });
    await expect(appPage.getByText('Leanne Graham').first()).toBeVisible({ timeout: 5_000 });

    await waitForResponseBody(appPage, 'Leanne Graham');

    await takeDocScreenshot('api-basics', 'anatomy-of-a-response');

    // Open the response Headers tab for the headers screenshot.
    // The request panel has a Headers tab too, so take the last one (response panel).
    await appPage.getByRole('button', { name: 'Headers' }).last().click();
    await appPage.waitForTimeout(400);

    await takeDocScreenshot('api-basics', 'response-headers');
  });

  test('collection variables in a test script', async ({ appPage, takeDocScreenshot }) => {
    await appPage.getByText('GitHub API').click();
    await appPage.getByText('Get User').click();

    // Point the request at a page size parameter backed by the collection
    // variable, so the editor content and the URL bar tell the same story.
    const urlInput = appPage.getByPlaceholder('Enter request url');
    await urlInput.fill('https://api.github.com/users/octocat?per_page={{defaultPerPage}}');

    await appPage.getByRole('tab', { name: /^Tests/ }).click();

    const editor = appPage.locator('.monaco-editor').first();
    await editor.waitFor({ state: 'visible', timeout: 10_000 });
    await editor.click();
    await appPage.keyboard.press('Control+a');
    await appPage.keyboard.press('Backspace');
    await appPage.keyboard.insertText(
      "// defaultPerPage is a Number variable on the collection (value 30)\ntest('the page size matches the collection default', () => {\n  expect(request.params.per_page).toBe(String(collection.get('defaultPerPage')));\n});"
    );
    await expect(editor).toContainText("collection.get('defaultPerPage')", { timeout: 10_000 });
    // Normalise indentation: Monaco auto-indent can over-indent lines inserted
    // as one block, so run Format Document before capturing.
    await appPage.keyboard.press('Shift+Alt+F');
    await appPage.waitForTimeout(800);

    await takeDocScreenshot('writing-tests', 'collection-variables');
  });

  test('chaining a token between requests', async ({ appPage, takeDocScreenshot }) => {
    // A login-style request in a new tab; the script shows the chaining pattern
    await appPage.getByLabel('New tab').click();

    await appPage.getByLabel('Request method or type').selectOption('POST');
    const urlInput = appPage.getByPlaceholder('Enter request url');
    await urlInput.fill('{{baseUrl}}/auth/login');

    await appPage.getByRole('tab', { name: /^Tests/ }).click();

    const editor = appPage.locator('.monaco-editor').first();
    await editor.waitFor({ state: 'visible', timeout: 10_000 });
    await editor.click();
    await appPage.keyboard.press('Control+a');
    await appPage.keyboard.press('Backspace');
    await appPage.keyboard.insertText(
      "// A login request whose response body carries the token\ntest('capture the token for later requests', () => {\n  const data = response.json();\n  environment.set('authToken', data.token);\n});"
    );
    await expect(editor).toContainText("environment.set('authToken'", { timeout: 10_000 });
    // Normalise indentation: Monaco auto-indent can over-indent lines inserted
    // as one block, so run Format Document before capturing.
    await appPage.keyboard.press('Shift+Alt+F');
    await appPage.waitForTimeout(800);

    await takeDocScreenshot('writing-tests', 'chaining-values');
  });
});
