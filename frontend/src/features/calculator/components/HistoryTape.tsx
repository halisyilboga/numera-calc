import type { HistoryEntry } from '../types/state';
import './HistoryTape.css';

interface HistoryTapeProps {
  history: HistoryEntry[];
  onEntryClick: (entry: HistoryEntry) => void;
  onClearHistory: () => void;
  onExportHistory: () => void;
}

/**
 * History Tape component
 * Displays calculation history with interactive entries
 */
export function HistoryTape({
  history,
  onEntryClick,
  onClearHistory,
  onExportHistory,
}: HistoryTapeProps) {
  if (history.length === 0) {
    return (
      <div className="history-tape">
        <div className="history-header">
          <h3>History</h3>
        </div>
        <div className="history-empty">
          <p>No calculations yet</p>
        </div>
      </div>
    );
  }

  return (
    <div className="history-tape">
      <div className="history-header">
        <h3>History</h3>
        <div className="history-actions">
          <button
            className="history-action-btn"
            onClick={onExportHistory}
            title="Export as CSV"
          >
            📥 Export
          </button>
          <button
            className="history-action-btn history-action-clear"
            onClick={onClearHistory}
            title="Clear history"
          >
            🗑️ Clear
          </button>
        </div>
      </div>
      <div className="history-list">
        {history.map((entry) => (
          <div
            key={entry.id}
            className="history-entry"
            onClick={() => onEntryClick(entry)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onEntryClick(entry);
              }
            }}
          >
            <div className="history-expression">{entry.expression}</div>
            <div className="history-result">= {entry.result}</div>
            <div className="history-timestamp">
              {new Date(entry.timestamp).toLocaleTimeString()}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
