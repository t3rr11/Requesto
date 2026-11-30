import type { ReactNode } from 'react';
import type { EnvironmentVariable } from '../../store/environments/types';

interface VariableHighlightProps {
  value: string;
  enabledVariables: EnvironmentVariable[];
  className?: string;
  overlayRef?: React.RefObject<HTMLSpanElement | null>;
  hoveredStart?: number;
}

const variableColors = {
  defined: {
    idle: 'bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-400',
    hovered: 'bg-blue-200 dark:bg-blue-900/60 text-blue-700 dark:text-blue-400',
  },
  undefined: {
    idle: 'bg-yellow-100 dark:bg-yellow-900/40 text-yellow-700 dark:text-yellow-400',
    hovered: 'bg-yellow-200 dark:bg-yellow-900/60 text-yellow-700 dark:text-yellow-400',
  },
};

export function VariableHighlight({
  value,
  enabledVariables,
  className,
  overlayRef,
  hoveredStart = -1,
}: VariableHighlightProps) {
  if (!value) return null;

  const renderHighlightedContent = () => {
    const parts: (string | ReactNode)[] = [];
    let lastIndex = 0;
    const regex = /\{\{([^}]+)\}\}/g;
    let match;
    const variableInstances = new Map<string, number>();

    while ((match = regex.exec(value)) !== null) {
      if (match.index > lastIndex) {
        parts.push(<span key={`text-${lastIndex}`}>{value.substring(lastIndex, match.index)}</span>);
      }

      const varKey = match[1].trim();
      const isDefined = enabledVariables.some(v => v.key === varKey);
      const instanceIndex = variableInstances.get(varKey) || 0;
      variableInstances.set(varKey, instanceIndex + 1);

      const colors =
        variableColors[isDefined ? 'defined' : 'undefined'][match.index === hoveredStart ? 'hovered' : 'idle'];

      parts.push(
        <span
          key={`var-${match.index}`}
          spellCheck="false"
          data-var-key={varKey}
          data-var-index={instanceIndex}
          data-var-start={match.index}
          className={`rounded ${colors}`}
        >
          {match[0]}
        </span>
      );

      lastIndex = match.index + match[0].length;
    }

    if (lastIndex < value.length) {
      parts.push(<span key={`text-${lastIndex}`}>{value.substring(lastIndex)}</span>);
    }

    return parts;
  };

  return (
    <div
      className={`absolute inset-0 pointer-events-none ${className}`}
      style={{
        borderColor: 'transparent',
        background: 'transparent',
        boxShadow: 'none',
        outline: 'none',
        overflow: 'clip',
        overflowClipMargin: 'content-box',
      }}
      aria-hidden="true"
    >
      <span ref={overlayRef} className="inline-block whitespace-pre will-change-transform">
        {renderHighlightedContent()}
      </span>
    </div>
  );
}
