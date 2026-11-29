import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { HelpContent } from '../../components/HelpContent';

describe('HelpContent', () => {
  const mockOnClose = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders keyboard shortcuts section', () => {
    render(<HelpContent onClose={mockOnClose} />);
    expect(screen.getByText('Keyboard Shortcuts')).toBeInTheDocument();
  });

  it('displays common shortcuts', () => {
    render(<HelpContent onClose={mockOnClose} />);
    expect(screen.getByText(/Save request/)).toBeInTheDocument();
    expect(screen.getByText(/Reload app/)).toBeInTheDocument();
  });

  it('displays zoom and reload shortcuts', () => {
    render(<HelpContent onClose={mockOnClose} />);
    expect(screen.getByText(/Reload app/)).toBeInTheDocument();
    expect(screen.getByText(/Zoom in/)).toBeInTheDocument();
    expect(screen.getByText(/Zoom out/)).toBeInTheDocument();
  });

  it('displays documentation links', () => {
    render(<HelpContent onClose={mockOnClose} />);
    expect(screen.getByRole('heading', { name: 'Documentation' })).toBeInTheDocument();

    const docsLink = screen.getByRole('link', { name: /Read the documentation/ });
    expect(docsLink).toHaveAttribute('href', 'https://requesto.com.au/guide/introduction.html');
    expect(docsLink).toHaveAttribute('target', '_blank');
  });

  it('displays links to report bugs and request features', () => {
    render(<HelpContent onClose={mockOnClose} />);
    expect(screen.getByText('Support & Feedback')).toBeInTheDocument();

    expect(screen.getByRole('link', { name: /Report a bug/ })).toHaveAttribute(
      'href',
      'https://github.com/t3rr11/Requesto/issues/new?labels=bug'
    );
    expect(screen.getByRole('link', { name: /Request a feature/ })).toHaveAttribute(
      'href',
      'https://github.com/t3rr11/Requesto/issues/new?labels=enhancement'
    );
  });

  it('links to open issues for known problems', () => {
    render(<HelpContent onClose={mockOnClose} />);
    expect(screen.getByRole('link', { name: /Browse open issues/ })).toHaveAttribute(
      'href',
      'https://github.com/t3rr11/Requesto/issues?q=is%3Aissue+is%3Aopen'
    );
  });

  it('calls onClose when Got it! button is clicked', () => {
    render(<HelpContent onClose={mockOnClose} />);
    const gotItBtn = screen.getByText('Got it!');
    fireEvent.click(gotItBtn);
    expect(mockOnClose).toHaveBeenCalledOnce();
  });
});
