export const SCOPE_STYLES = {
  Environment: {
    dot: 'bg-blue-500 dark:bg-blue-400',
    badge: 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-400',
    highlight: {
      idle: 'bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-400',
      hovered: 'bg-blue-200 dark:bg-blue-900/60 text-blue-700 dark:text-blue-400',
    },
  },
  Collection: {
    dot: 'bg-amber-500 dark:bg-amber-400',
    badge: 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-400',
    highlight: {
      idle: 'bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-400',
      hovered: 'bg-amber-200 dark:bg-amber-900/60 text-amber-700 dark:text-amber-400',
    },
  },
  undefined: {
    highlight: {
      idle: 'bg-red-100 dark:bg-red-900/40 text-red-700 dark:text-red-400',
      hovered: 'bg-red-200 dark:bg-red-900/60 text-red-700 dark:text-red-400',
    },
  },
} as const;
