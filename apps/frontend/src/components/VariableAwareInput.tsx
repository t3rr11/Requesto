import { useState, useRef, useEffect, useLayoutEffect } from 'react';
import { useVariableScope } from '../hooks/useVariableScope';
import { useVariableDetection } from '../hooks/useVariableDetection';
import { VariableHighlight } from './variable-input/VariableHighlight';
import { VariableSuggestions } from './variable-input/VariableSuggestions';
import { VariableTooltip } from './variable-input/VariableTooltip';

interface VariableAwareInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  type?: string;
  collectionId?: string;
}

type TooltipState = {
  show: boolean;
  x: number;
  y: number;
  variableKey: string;
  variableValue: string;
  isSecret: boolean;
  sourceLabel?: string;
  sourceName?: string;
};

const emptyTooltip: TooltipState = {
  show: false,
  x: 0,
  y: 0,
  variableKey: '',
  variableValue: '',
  isSecret: false,
};

export function VariableAwareInput({
  value,
  onChange,
  placeholder,
  disabled,
  className,
  type = 'text',
  collectionId,
}: Readonly<VariableAwareInputProps>) {
  const [tooltip, setTooltip] = useState<TooltipState>(emptyTooltip);
  const [manualSuggestions, setManualSuggestions] = useState(false);
  const [clickedVariableStart, setClickedVariableStart] = useState(-1);
  const [hoveredStart, setHoveredStart] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const highlightRef = useRef<HTMLSpanElement>(null);
  const suggestionsRef = useRef<HTMLDivElement>(null);
  const { variables: enabledVariables, getSource } = useVariableScope(collectionId);

  const { showSuggestions: autoShowSuggestions, currentVariable } = useVariableDetection(
    value,
    inputRef,
    suggestionsRef
  );
  const showSuggestions = autoShowSuggestions || manualSuggestions;

  useEffect(() => {
    if (!manualSuggestions) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (suggestionsRef.current && !suggestionsRef.current.contains(event.target as Node)) {
        setManualSuggestions(false);
        setClickedVariableStart(-1);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [manualSuggestions]);

  // EXPLAIN: Keep the highlight overlay aligned with the input's horizontal scroll.
  const syncHighlightScroll = () => {
    if (highlightRef.current && inputRef.current) {
      highlightRef.current.style.transform = `translateX(${-inputRef.current.scrollLeft}px)`;
    }
  };

  useLayoutEffect(() => {
    syncHighlightScroll();
  }, [value]);

  const handleInputScroll = () => syncHighlightScroll();

  // GOTCHA: The scroll event lags a frame behind caret/drag scrolling, so sync every frame while focused.
  const frameRef = useRef(0);
  const stopSyncLoop = () => cancelAnimationFrame(frameRef.current);
  const startSyncLoop = () => {
    stopSyncLoop();
    const tick = () => {
      syncHighlightScroll();
      frameRef.current = requestAnimationFrame(tick);
    };
    tick();
  };

  useEffect(() => stopSyncLoop, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onChange(e.target.value);
    handleVariableLeave();
    setManualSuggestions(false);
    setClickedVariableStart(-1);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && inputRef.current) {
      const position = inputRef.current.selectionStart || 0;
      const textBeforeCursor = value.substring(0, position);

      if (textBeforeCursor.endsWith('}}')) {
        const lastOpenBrace = textBeforeCursor.lastIndexOf('{{');
        if (lastOpenBrace !== -1) {
          e.preventDefault();
          const before = value.substring(0, lastOpenBrace);
          const after = value.substring(position);
          onChange(before + after);
          setTimeout(() => {
            inputRef.current?.setSelectionRange(lastOpenBrace, lastOpenBrace);
          }, 0);
        }
      }
    }
  };

  const handleInsertVariable = (varKey: string) => {
    if (!inputRef.current) return;

    const input = inputRef.current;
    const position = input.selectionStart || 0;
    const textBeforeCursor = value.substring(0, position);
    const lastOpenBrace = clickedVariableStart >= 0 ? clickedVariableStart : textBeforeCursor.lastIndexOf('{{');

    let start = position;
    let end = position;

    if (lastOpenBrace !== -1) {
      if (clickedVariableStart >= 0) {
        const closingBraces = value.indexOf('}}', position);
        start = lastOpenBrace;
        end = closingBraces !== -1 ? closingBraces + 2 : position;
      } else if (!textBeforeCursor.substring(lastOpenBrace).includes('}}')) {
        start = lastOpenBrace;
        end = position;
      }
    }

    const before = value.substring(0, start);
    const after = value.substring(end);
    onChange(`${before}{{${varKey}}}${after}`);

    setTimeout(() => {
      const newPosition = start + varKey.length + 4;
      input.setSelectionRange(newPosition, newPosition);
      input.focus();
    }, 0);

    setManualSuggestions(false);
    setClickedVariableStart(-1);
  };

  const handleVariableHover = (rect: DOMRect, varKey: string) => {
    const variable = enabledVariables.find(v => v.key === varKey);

    if (variable) {
      const source = getSource(varKey);
      setTooltip({
        show: true,
        x: Math.max(rect.left, inputRef.current?.getBoundingClientRect().left ?? rect.left),
        y: rect.bottom + 5,
        variableKey: variable.key,
        variableValue: variable.currentValue ?? variable.value,
        isSecret: variable.isSecret === true,
        sourceLabel: source?.scope,
        sourceName: source?.name,
      });
    }
  };

  const handleVariableLeave = () => {
    setTooltip(emptyTooltip);
    setHoveredStart(-1);
  };

  const findVariableAt = (clientX: number, clientY: number) => {
    const input = inputRef.current;
    const overlay = highlightRef.current;
    if (!input || !overlay) return null;

    const inputRect = input.getBoundingClientRect();
    if (clientY < inputRect.top || clientY > inputRect.bottom) return null;

    const { paddingLeft, paddingRight } = getComputedStyle(input);
    const minX = inputRect.left + Number.parseFloat(paddingLeft);
    const maxX = inputRect.right - Number.parseFloat(paddingRight);

    for (const el of overlay.querySelectorAll<HTMLElement>('[data-var-key]')) {
      const rect = el.getBoundingClientRect();
      if (clientX >= Math.max(rect.left, minX) && clientX <= Math.min(rect.right, maxX)) {
        return {
          rect,
          key: el.dataset.varKey ?? '',
          index: Number(el.dataset.varIndex),
          start: Number(el.dataset.varStart),
        };
      }
    }
    return null;
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLInputElement>) => {
    const hit = e.buttons === 0 ? findVariableAt(e.clientX, e.clientY) : null;
    e.currentTarget.style.cursor = hit ? 'pointer' : '';
    if (!hit) {
      if (hoveredStart !== -1) handleVariableLeave();
      return;
    }
    if (hit.start !== hoveredStart) {
      setHoveredStart(hit.start);
      handleVariableHover(hit.rect, hit.key);
    }
  };

  const handleInputClick = (e: React.MouseEvent<HTMLInputElement>) => {
    if (e.currentTarget.selectionStart !== e.currentTarget.selectionEnd) return;
    const hit = findVariableAt(e.clientX, e.clientY);
    if (hit) handleVariableClick(hit.key, hit.index);
  };

  const handleVariableClick = (varKey: string, clickIndex: number) => {
    if (!inputRef.current) return;

    const regex = /\{\{([^}]+)\}\}/g;
    let match;
    let instanceCount = 0;
    let targetStart = -1;
    let targetCursor = -1;

    while ((match = regex.exec(value)) !== null) {
      if (match[1].trim() === varKey) {
        if (instanceCount === clickIndex) {
          targetStart = match.index;
          targetCursor = match.index + 2;
          break;
        }
        instanceCount++;
      }
    }

    if (targetCursor !== -1) {
      setClickedVariableStart(targetStart);
      inputRef.current.focus();
      inputRef.current.setSelectionRange(targetCursor, targetCursor);
      setManualSuggestions(true);
      handleVariableLeave();
    }
  };

  const showOverlay = type !== 'password';

  return (
    <div className="relative w-full">
      <input
        ref={inputRef}
        type={type}
        spellCheck="false"
        value={value}
        onChange={handleInputChange}
        onKeyDown={handleKeyDown}
        onScroll={handleInputScroll}
        onSelect={syncHighlightScroll}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleVariableLeave}
        onClick={handleInputClick}
        onFocus={startSyncLoop}
        onBlur={() => {
          stopSyncLoop();
          syncHighlightScroll();
        }}
        placeholder={placeholder}
        disabled={disabled}
        style={showOverlay ? { color: 'transparent' } : undefined}
        className={`${className} relative bg-transparent caret-gray-900 dark:caret-gray-100`}
      />

      {showOverlay && (
        <VariableHighlight
          value={value}
          enabledVariables={enabledVariables}
          className={`${className}${disabled ? ' opacity-50' : ''}`}
          overlayRef={highlightRef}
          hoveredStart={hoveredStart}
          getSource={getSource}
        />
      )}

      <VariableTooltip
        show={tooltip.show}
        x={tooltip.x}
        y={tooltip.y}
        variableKey={tooltip.variableKey}
        variableValue={tooltip.variableValue}
        isSecret={tooltip.isSecret}
        sourceLabel={tooltip.sourceLabel}
        sourceName={tooltip.sourceName}
      />

      <VariableSuggestions
        ref={suggestionsRef}
        show={showSuggestions}
        variables={enabledVariables}
        currentVariable={currentVariable}
        getSource={getSource}
        onInsert={handleInsertVariable}
      />
    </div>
  );
}
