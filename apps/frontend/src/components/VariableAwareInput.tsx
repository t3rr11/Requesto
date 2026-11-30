import { useState, useRef, useEffect } from 'react';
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
  const inputRef = useRef<HTMLInputElement>(null);
  const highlightRef = useRef<HTMLDivElement>(null);
  const suggestionsRef = useRef<HTMLDivElement>(null);
  const { variables: enabledVariables, getSource } = useVariableScope(collectionId);

  const { showSuggestions: autoShowSuggestions, currentVariable } = useVariableDetection(
    value,
    inputRef,
    suggestionsRef,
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
      highlightRef.current.scrollLeft = inputRef.current.scrollLeft;
    }
  };

  useEffect(() => {
    syncHighlightScroll();
  }, [value]);

  const handleInputScroll = () => syncHighlightScroll();

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onChange(e.target.value);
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
    const lastOpenBrace =
      clickedVariableStart >= 0 ? clickedVariableStart : textBeforeCursor.lastIndexOf('{{');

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

  const handleVariableHover = (e: React.MouseEvent, varKey: string) => {
    const rect = (e.target as HTMLElement).getBoundingClientRect();
    const variable = enabledVariables.find(v => v.key === varKey);

    if (variable) {
      const source = getSource(varKey);
      setTooltip({
        show: true,
        x: rect.left,
        y: rect.bottom + 5,
        variableKey: variable.key,
        variableValue: variable.currentValue ?? variable.value,
        isSecret: variable.isSecret === true,
        sourceLabel: source?.scope,
        sourceName: source?.name,
      });
    }
  };

  const handleVariableLeave = () => setTooltip(emptyTooltip);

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
        placeholder={placeholder}
        disabled={disabled}
        className={`${className} relative bg-transparent caret-gray-900 dark:caret-gray-100`}
      />

      <VariableHighlight
        value={value}
        enabledVariables={enabledVariables}
        className={className}
        overlayRef={highlightRef}
        onVariableHover={handleVariableHover}
        onVariableLeave={handleVariableLeave}
        onVariableClick={handleVariableClick}
      />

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
        onInsert={handleInsertVariable}
      />
    </div>
  );
}
