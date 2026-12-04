import { readFileSync } from 'node:fs';
import { parseEnv } from 'node:util';
import { defineConfig, type PageData } from 'vitepress';
import llmstxt from 'vitepress-plugin-llms';
import { version } from '../../../package.json';

try {
  const rootEnv = parseEnv(readFileSync(new URL('../../../.env', import.meta.url), 'utf8'));
  for (const [key, value] of Object.entries(rootEnv)) {
    if (key.startsWith('OO_') && !(key in process.env)) process.env[key] = value;
  }
} catch {
  // No root .env
}

const SITE_URL = 'https://requesto.com.au';

// Landing page for each documentation section. Used in the nav dropdown.
const SECTIONS = [
  { text: 'Introduction', link: '/guide/introduction' },
  { text: 'Guides', link: '/guide/what-is-an-api-test-client' },
  { text: 'Features', link: '/features/' },
  { text: 'Deployment', link: '/deployment/docker' },
  { text: 'CLI & CI', link: '/cli/' },
  { text: 'Mock Server', link: '/mock-server/' },
  { text: 'Security', link: '/security' },
  { text: 'Alternatives', link: '/alternative/' },
];

export default defineConfig({
  title: 'Requesto',
  description: 'A lightweight, self-hosted API client. No accounts, no cloud, no telemetry. Run it locally or self-host with Docker.',
  base: '/',
  srcDir: 'src',
  ignoreDeadLinks: [/localhost/],

  sitemap: {
    hostname: SITE_URL,
  },

  vite: {
    // @ts-expect-error - monorepo Vite version mismatch: plugin resolves root Vite 8 types, VitePress bundles Vite 5
    plugins: [llmstxt()],
    envPrefix: ['VITE_', 'OO_'],
  },

  head: [
    ['link', { rel: 'icon', type: 'image/svg+xml', href: '/logo-blue.svg' }],
    ['link', { rel: 'icon', type: 'image/png', sizes: '48x48', href: '/favicon-48x48.png' }],
    ['link', { rel: 'icon', type: 'image/png', sizes: '32x32', href: '/favicon-32x32.png' }],
    ['meta', { name: 'theme-color', content: '#3b82f6' }],
    // Open Graph
    ['meta', { property: 'og:site_name', content: 'Requesto' }],
    ['meta', { property: 'og:type', content: 'website' }],
    ['meta', { property: 'og:image', content: `${SITE_URL}/og-image.png` }],
    ['meta', { property: 'og:image:width', content: '1200' }],
    ['meta', { property: 'og:image:height', content: '630' }],
    ['meta', { property: 'og:image:alt', content: 'Requesto - self-hosted API client' }],
    // Twitter Card
    ['meta', { name: 'twitter:card', content: 'summary_large_image' }],
    ['meta', { name: 'twitter:image', content: `${SITE_URL}/og-image.png` }],
    // JSON-LD: Organization
    ['script', { type: 'application/ld+json' }, JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'Organization',
      name: 'Requesto',
      url: SITE_URL,
      logo: `${SITE_URL}/logo-blue.svg`,
      sameAs: ['https://github.com/t3rr11/Requesto'],
    })],
  ],

  transformPageData(pageData: PageData) {
    const { title, description, relativePath } = pageData;
    const pageTitle = title ? `${title} | Requesto` : 'Requesto';
    const pageDesc = description || 'A lightweight, self-hosted API client. No accounts, no cloud, no telemetry.';
    const canonicalPath = relativePath.replace(/\.md$/, '').replace(/\/index$/, '/');
    const canonicalUrl = `${SITE_URL}/${canonicalPath}`;

    pageData.frontmatter.head ??= [];
    pageData.frontmatter.head.push(
      ['link', { rel: 'canonical', href: canonicalUrl }],
      ['meta', { property: 'og:title', content: pageTitle }],
      ['meta', { property: 'og:description', content: pageDesc }],
      ['meta', { property: 'og:url', content: canonicalUrl }],
      ['meta', { name: 'twitter:title', content: pageTitle }],
      ['meta', { name: 'twitter:description', content: pageDesc }],
    );

    // BreadcrumbList JSON-LD (skip for homepage)
    const segments = canonicalPath.replace(/\/$/, '').split('/').filter(Boolean);
    if (segments.length > 0) {
      const items = [
        { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
        ...segments.map((seg, i) => ({
          '@type': 'ListItem',
          position: i + 2,
          name: seg.charAt(0).toUpperCase() + seg.slice(1).replace(/-/g, ' '),
          item: `${SITE_URL}/${segments.slice(0, i + 1).join('/')}`,
        })),
      ];
      pageData.frontmatter.head.push(
        ['script', { type: 'application/ld+json' }, JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: items,
        })],
      );
    }
  },

  themeConfig: {
    logo: {
      light: '/logo-blue.svg',
      dark: '/logo.svg',
    },

    nav: [
      { text: 'Home', link: '/' },
      {
        text: 'Documentation',
        items: SECTIONS,
      },
      { text: 'Search', link: '/search' },
      { text: 'Download', link: '/guide/download' },
      {
        text: `v${version}`,
        items: [{ text: 'Changelog', link: 'https://github.com/t3rr11/Requesto/releases' }],
      },
    ],

    sidebar: [
      {
        text: 'Introduction',
        collapsed: true,
        items: [
          { text: 'What is Requesto?', link: '/guide/introduction' },
          { text: 'Why is Requesto free?', link: '/guide/why-is-requesto-free' },
          { text: 'Download & Install', link: '/guide/download' },
          { text: 'Getting Started', link: '/guide/getting-started' },
        ],
      },
      {
        text: 'Guides',
        collapsed: true,
        items: [
          { text: 'What is an API test client?', link: '/guide/what-is-an-api-test-client' },
          { text: 'New to API testing?', link: '/guide/api-testing-basics' },
          { text: 'Writing effective tests', link: '/guide/writing-effective-tests' },
          { text: 'Automating tests with the Collection Runner', link: '/guide/automating-with-the-runner' },
        ],
      },
      {
        text: 'Features',
        collapsed: true,
        items: [
          { text: 'Overview', link: '/features/' },
          { text: 'GraphQL', link: '/features/graphql' },
          { text: 'OAuth 2.0', link: '/features/oauth' },
          { text: 'Environments', link: '/features/environments' },
          { text: 'Collection Variables', link: '/features/collection-variables' },
          { text: 'Pre-request Scripts', link: '/features/pre-request-scripts' },
          { text: 'Tests', link: '/features/tests' },
          { text: 'Collection Runner', link: '/features/collection-runner' },
          { text: 'Workspaces', link: '/features/workspaces' },
          { text: 'Collections & Folders', link: '/features/collections' },
          { text: 'Request Documentation', link: '/features/documentation' },
          { text: 'Git Integration', link: '/features/git' },
          { text: 'OpenAPI Import & Sync', link: '/features/openapi' },
          { text: 'Console & Logging', link: '/features/console' },
          { text: 'Settings', link: '/features/settings' },
        ],
      },
      {
        text: 'Deployment',
        collapsed: true,
        items: [
          { text: 'Docker Deployment', link: '/deployment/docker' },
          { text: 'Desktop App', link: '/deployment/desktop' },
          { text: 'Building from Source', link: '/deployment/building' },
        ],
      },
      {
        text: 'CLI & CI',
        collapsed: true,
        items: [
          { text: 'CLI Overview', link: '/cli/' },
          { text: 'Quickstart', link: '/cli/quickstart' },
          { text: 'CI Authentication', link: '/cli/ci' },
          { text: 'CLI Reference', link: '/cli/reference' },
          { text: 'Docker Image', link: '/cli/docker' },
        ],
      },
      {
        text: 'Mock Server',
        collapsed: true,
        items: [
          { text: 'Mock Server Overview', link: '/mock-server/' },
          { text: 'Creating & Managing Endpoints', link: '/mock-server/endpoints' },
          { text: 'Static Endpoints', link: '/mock-server/static' },
          { text: 'Dynamic Endpoints', link: '/mock-server/dynamic' },
          { text: 'Calling & Debugging', link: '/mock-server/using' },
        ],
      },
      {
        text: 'Security',
        collapsed: true,
        items: [{ text: 'Security', link: '/security' }],
      },
      {
        text: 'Alternatives',
        collapsed: true,
        items: [
          { text: 'Requesto Alternatives', link: '/alternative/' },
          { text: 'Requesto vs Postman', link: '/alternative/requesto-vs-postman' },
          { text: 'Requesto vs Bruno', link: '/alternative/requesto-vs-bruno' },
          { text: 'Requesto vs Hoppscotch', link: '/alternative/requesto-vs-hoppscotch' },
          { text: 'Requesto vs Insomnia', link: '/alternative/requesto-vs-insomnia' },
        ],
      },
    ],

    socialLinks: [{ icon: 'github', link: 'https://github.com/t3rr11/Requesto' }],

    footer: {
      message: 'Released under the MIT License.',
      copyright: 'Copyright © 2026 Matthew Allen',
    },

    search: {
      provider: 'local',
    },

    editLink: {
      pattern: 'https://github.com/t3rr11/Requesto/edit/main/apps/website/src/:path',
      text: 'Edit this page on GitHub',
    },
  },
});
