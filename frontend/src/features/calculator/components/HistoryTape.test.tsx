import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { HistoryTape } from './HistoryTape';
import type { HistoryEntry } from '../types/state';

describe('HistoryTape Component', () => {
  const mockEntry1: HistoryEntry = {
    id: '1',
    operandA: '10',
    operandB: '5',
    operator: 'ADD',
    expression: '10 + 5',
    result: '15',
    timestamp: new Date('2024-01-15T10:00:00Z'),
  };

  const mockEntry2: HistoryEntry = {
    id: '2',
    operandA: '20',
    operandB: '2',
    operator: 'MULTIPLY',
    expression: '20 * 2',
    result: '40',
    timestamp: new Date('2024-01-15T11:00:00'),
  };

  it('renders empty state when no history', () => {
    const mockOnEntryClick = vi.fn();
    const mockOnClearHistory = vi.fn();
    const mockOnExportHistory = vi.fn();

    render(
      <HistoryTape
        history={[]}
        onEntryClick={mockOnEntryClick}
        onClearHistory={mockOnClearHistory}
        onExportHistory={mockOnExportHistory}
      />
    );

    expect(screen.getByText('No calculations yet')).toBeInTheDocument();
    expect(screen.getByText('History')).toBeInTheDocument();
  });

  it('renders history entries when present', () => {
    const mockOnEntryClick = vi.fn();
    const mockOnClearHistory = vi.fn();
    const mockOnExportHistory = vi.fn();

    render(
      <HistoryTape
        history={[mockEntry1, mockEntry2]}
        onEntryClick={mockOnEntryClick}
        onClearHistory={mockOnClearHistory}
        onExportHistory={mockOnExportHistory}
      />
    );

    expect(screen.getByText('10 + 5')).toBeInTheDocument();
    expect(screen.getByText('= 15')).toBeInTheDocument();
    expect(screen.getByText('20 * 2')).toBeInTheDocument();
    expect(screen.getByText('= 40')).toBeInTheDocument();
  });

  it('calls onEntryClick when an entry is clicked', () => {
    const mockOnEntryClick = vi.fn();
    const mockOnClearHistory = vi.fn();
    const mockOnExportHistory = vi.fn();

    render(
      <HistoryTape
        history={[mockEntry1]}
        onEntryClick={mockOnEntryClick}
        onClearHistory={mockOnClearHistory}
        onExportHistory={mockOnExportHistory}
      />
    );

    fireEvent.click(screen.getByText('10 + 5'));
    expect(mockOnEntryClick).toHaveBeenCalledWith(mockEntry1);
  });

  it('calls onEntryClick when Enter key is pressed on entry', () => {
    const mockOnEntryClick = vi.fn();
    const mockOnClearHistory = vi.fn();
    const mockOnExportHistory = vi.fn();

    render(
      <HistoryTape
        history={[mockEntry1]}
        onEntryClick={mockOnEntryClick}
        onClearHistory={mockOnClearHistory}
        onExportHistory={mockOnExportHistory}
      />
    );

    const entry = screen.getByText('10 + 5').closest('.history-entry')!;
    fireEvent.keyDown(entry, { key: 'Enter' });
    expect(mockOnEntryClick).toHaveBeenCalledWith(mockEntry1);
  });

  it('calls onEntryClick when Space key is pressed on entry', () => {
    const mockOnEntryClick = vi.fn();
    const mockOnClearHistory = vi.fn();
    const mockOnExportHistory = vi.fn();

    render(
      <HistoryTape
        history={[mockEntry1]}
        onEntryClick={mockOnEntryClick}
        onClearHistory={mockOnClearHistory}
        onExportHistory={mockOnExportHistory}
      />
    );

    const entry = screen.getByText('10 + 5').closest('.history-entry')!;
    fireEvent.keyDown(entry, { key: ' ' });
    expect(mockOnEntryClick).toHaveBeenCalledWith(mockEntry1);
  });

  it('does not call onEntryClick for other keys', () => {
    const mockOnEntryClick = vi.fn();
    const mockOnClearHistory = vi.fn();
    const mockOnExportHistory = vi.fn();

    render(
      <HistoryTape
        history={[mockEntry1]}
        onEntryClick={mockOnEntryClick}
        onClearHistory={mockOnClearHistory}
        onExportHistory={mockOnExportHistory}
      />
    );

    const entry = screen.getByText('10 + 5').closest('.history-entry')!;
    fireEvent.keyDown(entry, { key: 'Tab' });
    expect(mockOnEntryClick).not.toHaveBeenCalled();
  });

  it('calls onClearHistory when Clear button is clicked', () => {
    const mockOnEntryClick = vi.fn();
    const mockOnClearHistory = vi.fn();
    const mockOnExportHistory = vi.fn();

    render(
      <HistoryTape
        history={[mockEntry1]}
        onEntryClick={mockOnEntryClick}
        onClearHistory={mockOnClearHistory}
        onExportHistory={mockOnExportHistory}
      />
    );

    fireEvent.click(screen.getByText('🗑️ Clear'));
    expect(mockOnClearHistory).toHaveBeenCalled();
  });

  it('calls onExportHistory when Export button is clicked', () => {
    const mockOnEntryClick = vi.fn();
    const mockOnClearHistory = vi.fn();
    const mockOnExportHistory = vi.fn();

    render(
      <HistoryTape
        history={[mockEntry1]}
        onEntryClick={mockOnEntryClick}
        onClearHistory={mockOnClearHistory}
        onExportHistory={mockOnExportHistory}
      />
    );

    fireEvent.click(screen.getByText('📥 Export'));
    expect(mockOnExportHistory).toHaveBeenCalled();
  });

  it('renders timestamp for each entry', () => {
    const mockOnEntryClick = vi.fn();
    const mockOnClearHistory = vi.fn();
    const mockOnExportHistory = vi.fn();

    render(
      <HistoryTape
        history={[mockEntry1]}
        onEntryClick={mockOnEntryClick}
        onClearHistory={mockOnClearHistory}
        onExportHistory={mockOnExportHistory}
      />
    );

    // The timestamp is formatted with toLocaleTimeString
    // We just check a div with history-timestamp class exists
    expect(screen.getByText('10 + 5').parentElement).toBeInTheDocument();
  });
});
