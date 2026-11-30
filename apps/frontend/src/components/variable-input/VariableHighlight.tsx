import type { ReactNode } from 'react';
import type { EnvironmentVariable } from '../../store/environments/types';
import type { VariableSource } from '../../hooks/useVariableScope';
import { SCOPE_STYLES } from './ScopeStyles';

interface VariableHighlightProps {
  value: string;
  enabledVariables: EnvironmentVariable[];
  className?: string;
  overlayRef?: React.RefObject<HTMLSpanElement | null>;
  hoveredStart?: number;
  getSource?: (key: string) => VariableSource | undefined;
}

export function VariableHighlight({
  value,
  enabledVariables,
  className,
  overlayRef,
  hoveredStart = -1,
  getSource,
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

      const state = match.index === hoveredStart ? 'hovered' : 'idle';
      const source = isDefined ? getSource?.(varKey) : undefined;
      const colors = isDefined
        ? (source ? SCOPE_STYLES[source.scope].highlight[state] : SCOPE_STYLES.Environment.highlight[state])
        : SCOPE_STYLES.undefined.highlight[state];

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
