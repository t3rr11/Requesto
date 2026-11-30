import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { VariableHighlight } from '../../components/variable-input/VariableHighlight';
import type { EnvironmentVariable } from '../../store/environments/types';

const enabledVars: EnvironmentVariable[] = [
  { key: 'host', value: 'example.com', enabled: true },
  { key: 'token', value: 'abc123', enabled: true },
];

describe('VariableHighlight', () => {
  it('renders nothing for empty value', () => {
    const { container } = render(<VariableHighlight value="" enabledVariables={enabledVars} />);
    expect(container.firstChild).toBeNull();
  });

  it('renders highlighted variables', () => {
    render(<VariableHighlight value="https://{{host}}/api" enabledVariables={enabledVars} />);
    expect(screen.getByText('{{host}}')).toBeInTheDocument();
  });

  it('applies blue style for defined variables', () => {
    render(<VariableHighlight value="{{host}}" enabledVariables={enabledVars} />);
    expect(screen.getByText('{{host}}').className).toContain('bg-blue-100');
  });

  it('applies red style for undefined variables', () => {
    render(<VariableHighlight value="{{unknown}}" enabledVariables={enabledVars} />);
    expect(screen.getByText('{{unknown}}').className).toContain('bg-red-100');
  });

  it('applies the scope style when getSource reports the scope', () => {
    render(
      <VariableHighlight
        value="{{host}} and {{token}}"
        enabledVariables={enabledVars}
        getSource={key =>
          key === 'host' ? { scope: 'Collection', name: 'My Collection' } : { scope: 'Environment', name: 'Dev' }
        }
      />,
    );
    expect(screen.getByText('{{host}}').className).toContain('bg-amber-100');
    expect(screen.getByText('{{token}}').className).toContain('bg-blue-100');
  });

  it('never intercepts pointer events so the input keeps handling the mouse', () => {
    const { container } = render(<VariableHighlight value="a {{host}} b" enabledVariables={enabledVars} />);
    expect(container.firstElementChild?.className).toContain('pointer-events-none');
    expect(screen.getByText('{{host}}').className).not.toContain('pointer-events-auto');
  });

  it('exposes variable key, instance index and start offset for hit-testing', () => {
    render(<VariableHighlight value="{{host}} and {{host}}" enabledVariables={enabledVars} />);
    const [first, second] = screen.getAllByText('{{host}}');
    expect(first.dataset.varKey).toBe('host');
    expect(first.dataset.varIndex).toBe('0');
    expect(second.dataset.varIndex).toBe('1');
    expect(second.dataset.varStart).toBe('13');
  });

  it('applies the hover style to the hovered variable only', () => {
    render(<VariableHighlight value="{{host}} and {{host}}" enabledVariables={enabledVars} hoveredStart={13} />);
    const [first, second] = screen.getAllByText('{{host}}');
    expect(first.className).toContain('bg-blue-100');
    expect(second.className).toContain('bg-blue-200');
  });
});
