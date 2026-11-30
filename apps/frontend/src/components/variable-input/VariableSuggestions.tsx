import { forwardRef } from 'react';
import type { EnvironmentVariable } from '../../store/environments/types';
import type { VariableSource } from '../../hooks/useVariableScope';
import { SCOPE_STYLES } from './ScopeStyles';
import { Button } from '../Button';

interface VariableSuggestionsProps {
  show: boolean;
  variables: EnvironmentVariable[];
  currentVariable: string;
  getSource: (key: string) => VariableSource | undefined;
  onInsert: (varKey: string) => void;
}

export const VariableSuggestions = forwardRef<HTMLDivElement, VariableSuggestionsProps>(
  ({ show, variables, currentVariable, getSource, onInsert }, ref) => {
    if (!show) return null;

    const filteredSuggestions = variables.filter(v =>
      v.key.toLowerCase().includes(currentVariable.toLowerCase()),
    );

    if (filteredSuggestions.length === 0) return null;

    return (
      <div
        ref={ref}
        className="absolute z-50 mt-1 w-full max-w-md bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg shadow-lg max-h-60 overflow-y-auto"
      >
        <div className="py-1">
          <div className="px-4 py-1 text-xs font-medium text-gray-500 dark:text-gray-400">
            Available Variables
          </div>
          {filteredSuggestions.map(variable => {
            const source = getSource(variable.key);
            const styles = source ? SCOPE_STYLES[source.scope] : undefined;

            return (
              <Button
                key={variable.key}
                type="button"
                onMouseDown={event => event.preventDefault()}
                onClick={() => onInsert(variable.key)}
                variant="ghost"
                size="md"
                className="w-full justify-start text-left rounded"
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    {styles && (
                      <span
                        className={`h-2 w-2 shrink-0 rounded-full ${styles.dot}`}
                        aria-hidden="true"
                      />
                    )}
                    <div className="font-mono text-sm text-gray-900 dark:text-gray-100 font-medium truncate">
                      {variable.key}
                    </div>
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-400 truncate">
                    {variable.isSecret === true ? '••••••••' : (variable.currentValue ?? variable.value)}
                  </div>
                </div>
                {source && styles && (
                  <span
                    className={`ml-3 shrink-0 rounded-full px-2 py-0.5 text-[10px] font-medium ${styles.badge}`}
                  >
                    {source.scope}
                  </span>
                )}
              </Button>
            );
          })}
        </div>
      </div>
    );
  },
);

VariableSuggestions.displayName = 'VariableSuggestions';
