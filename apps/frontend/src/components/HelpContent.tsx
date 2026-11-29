import { Keyboard } from 'lucide-react';
import { Button } from './Button';

interface HelpContentProps {
  onClose: () => void;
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
