import { BookOpen, Bug, ExternalLink, Keyboard, Lightbulb, LifeBuoy, List, Search } from 'lucide-react';
import { Button } from './Button';

const GITHUB_ISSUES_URL = 'https://github.com/t3rr11/Requesto/issues';
const DOCS_URL = 'https://requesto.com.au';

interface HelpContentProps {
  onClose: () => void;
}

interface HelpLink {
  label: string;
  description: string;
  href: string;
  icon: typeof BookOpen;
}

const documentationLinks: HelpLink[] = [
  {
    label: 'Read the documentation',
    description: 'Guides covering every feature',
    href: `${DOCS_URL}/guide/introduction.html`,
    icon: BookOpen,
  },
  {
    label: 'Search the docs',
    description: 'Look up a specific topic',
    href: `${DOCS_URL}/search.html`,
    icon: Search,
  },
];

const quickLinks: HelpLink[] = [
  {
    label: 'Browse open issues',
    description: 'Known problems and workarounds',
    href: `${GITHUB_ISSUES_URL}?q=is%3Aissue+is%3Aopen`,
    icon: List,
  },
  {
    label: 'Report a bug',
    description: 'Something not working as expected?',
    href: `${GITHUB_ISSUES_URL}/new?labels=bug`,
    icon: Bug,
  },
  {
    label: 'Request a feature',
    description: 'Ideas for making Requesto better',
    href: `${GITHUB_ISSUES_URL}/new?labels=enhancement`,
    icon: Lightbulb,
  },
];

function HelpLinkList({ links }: Readonly<{ links: HelpLink[] }>) {
  return (
    <div className="space-y-1">
      {links.map(({ label, description, href, icon: Icon }) => (
        <a
          key={href}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-between gap-2 rounded px-2 py-1.5 text-sm hover:bg-gray-100 dark:hover:bg-gray-700"
        >
          <span className="flex items-center gap-2 min-w-0">
            <Icon className="w-4 h-4 shrink-0 text-gray-500 dark:text-gray-400" />
            <span className="min-w-0">
              <span className="block text-gray-900 dark:text-gray-100">{label}</span>
              <span className="block text-xs text-gray-500 dark:text-gray-400 truncate">{description}</span>
            </span>
          </span>
          <ExternalLink className="w-3.5 h-3.5 shrink-0 text-gray-400 dark:text-gray-500" />
        </a>
      ))}
    </div>
  );
}

export function HelpContent({ onClose }: Readonly<HelpContentProps>) {
  return (
    <div className="space-y-6">
      <div>
        <h3 className="flex items-center gap-2 text-sm font-semibold text-gray-900 dark:text-gray-100 mb-3">
          <Keyboard className="w-4 h-4" />
          Keyboard Shortcuts
        </h3>
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-gray-600 dark:text-gray-400">Developer Console</span>
            <kbd className="px-2 py-0.5 bg-gray-100 dark:bg-gray-700 rounded text-xs font-mono">Ctrl + SHIFT + I</kbd>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-600 dark:text-gray-400">Save request</span>
            <kbd className="px-2 py-0.5 bg-gray-100 dark:bg-gray-700 rounded text-xs font-mono">Ctrl + S</kbd>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-600 dark:text-gray-400">Reload app</span>
            <kbd className="px-2 py-0.5 bg-gray-100 dark:bg-gray-700 rounded text-xs font-mono">Ctrl + R</kbd>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-600 dark:text-gray-400">Zoom in</span>
            <kbd className="px-2 py-0.5 bg-gray-100 dark:bg-gray-700 rounded text-xs font-mono">Ctrl + =</kbd>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-600 dark:text-gray-400">Zoom out</span>
            <kbd className="px-2 py-0.5 bg-gray-100 dark:bg-gray-700 rounded text-xs font-mono">Ctrl + -</kbd>
          </div>
        </div>
      </div>

      <div>
        <h3 className="flex items-center gap-2 text-sm font-semibold text-gray-900 dark:text-gray-100 mb-3">
          <BookOpen className="w-4 h-4" />
          Documentation
        </h3>
        <HelpLinkList links={documentationLinks} />
      </div>

      <div>
        <h3 className="flex items-center gap-2 text-sm font-semibold text-gray-900 dark:text-gray-100 mb-3">
          <LifeBuoy className="w-4 h-4" />
          Support &amp; Feedback
        </h3>
        <HelpLinkList links={quickLinks} />
      </div>

      <p className="text-xs text-gray-400 dark:text-gray-500">
        Version: {import.meta.env.PACKAGE_VERSION || 'unknown'}
      </p>

      <div className="flex justify-end">
        <Button onClick={onClose} variant="primary" size="sm">
          Got it!
        </Button>
      </div>
    </div>
  );
}
