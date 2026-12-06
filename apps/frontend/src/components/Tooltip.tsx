import { useId, cloneElement, isValidElement, type ReactElement, type ReactNode } from 'react';
import { Tooltip as ReactTooltip } from 'react-tooltip';
import 'react-tooltip/dist/react-tooltip.css';

interface TooltipProps {
  content: string;
  children: ReactNode;
  className?: string;
}

export function Tooltip({ content, children, className }: Readonly<TooltipProps>) {
  const id = useId();

  return (
    <span className={`inline-flex ${className ?? ''}`}>
      {isValidElement(children)
        ? cloneElement(children as ReactElement<Record<string, unknown>>, {
            'data-tooltip-id': id,
            'data-tooltip-content': content || undefined,
          })
        : children}
      {content && (
        <ReactTooltip id={id} place="bottom" className="app-tooltip" delayShow={300} />
      )}
    </span>
  );
}
