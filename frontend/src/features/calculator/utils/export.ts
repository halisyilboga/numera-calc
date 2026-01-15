import type { HistoryEntry } from '../types/state';

/**
 * Exports calculation history to a CSV file
 * @param history Array of history entries
 */
export function exportHistoryToCsv(history: HistoryEntry[]): void {
  if (history.length === 0) {
    alert('No history to export');
    return;
  }

  // Create CSV content
  const csvHeader = 'Timestamp,Expression,Result\n';
  const csvRows = history
    .map((entry) => {
      const timestamp = entry.timestamp.toISOString();
      return `${timestamp},"${entry.expression}",${entry.result}`;
    })
    .join('\n');
  const csvContent = csvHeader + csvRows;

  // Create download link
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `calculator-history-${new Date().toISOString()}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link); // Clean up
  URL.revokeObjectURL(url);
}
