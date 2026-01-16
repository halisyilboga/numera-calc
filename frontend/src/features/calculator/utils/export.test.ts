import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { exportHistoryToCsv } from './export';
import type { HistoryEntry } from '../types/state';

describe('exportHistoryToCsv', () => {
  // Mock DOM methods and window functions
  let mockCreateObjectURL: ReturnType<typeof vi.fn>;
  let mockRevokeObjectURL: ReturnType<typeof vi.fn>;
  let mockAppendChild: ReturnType<typeof vi.fn>;
  let mockRemoveChild: ReturnType<typeof vi.fn>;
  let mockClick: ReturnType<typeof vi.fn>;
  let mockSetAttribute: ReturnType<typeof vi.fn>;
  let mockAlert: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    mockClick = vi.fn();
    mockSetAttribute = vi.fn();
    mockCreateObjectURL = vi.fn().mockReturnValue('blob:test-url');
    mockRevokeObjectURL = vi.fn();
    mockAppendChild = vi.fn();
    mockRemoveChild = vi.fn();
    mockAlert = vi.fn();

    vi.stubGlobal('URL', {
      createObjectURL: mockCreateObjectURL,
      revokeObjectURL: mockRevokeObjectURL,
    });

    vi.stubGlobal('alert', mockAlert);

    vi.spyOn(document, 'createElement').mockReturnValue({
      href: '',
      setAttribute: mockSetAttribute,
      click: mockClick,
    } as unknown as HTMLAnchorElement);

    vi.spyOn(document.body, 'appendChild').mockImplementation(mockAppendChild as unknown as (node: Node) => Node);
    vi.spyOn(document.body, 'removeChild').mockImplementation(mockRemoveChild as unknown as (node: Node) => Node);
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('shows alert when history is empty', () => {
    exportHistoryToCsv([]);
    
    expect(mockAlert).toHaveBeenCalledWith('No history to export');
    expect(mockCreateObjectURL).not.toHaveBeenCalled();
  });

  it('creates CSV with correct format', () => {
    const history: HistoryEntry[] = [
      {
        id: '1',
        operandA: '10',
        operandB: '5',
        operator: 'ADD',
        expression: '10 + 5',
        result: '15',
        timestamp: new Date('2024-01-15T10:00:00Z'),
      },
      {
        id: '2',
        operandA: '20',
        operandB: '2',
        operator: 'MULTIPLY',
        expression: '20 * 2',
        result: '40',
        timestamp: new Date('2024-01-15T11:00:00Z'),
      },
    ];

    exportHistoryToCsv(history);

    expect(mockAlert).not.toHaveBeenCalled();
    expect(mockCreateObjectURL).toHaveBeenCalled();
    
    // Verify Blob was created with CSV content
    const blobCall = mockCreateObjectURL.mock.calls[0][0];
    expect(blobCall).toBeInstanceOf(Blob);
  });

  it('triggers download with correct filename', () => {
    const history: HistoryEntry[] = [
      {
        id: '1',
        operandA: '10',
        operandB: '5',
        operator: 'ADD',
        expression: '10 + 5',
        result: '15',
        timestamp: new Date('2024-01-15T10:00:00Z'),
      },
    ];

    exportHistoryToCsv(history);

    expect(mockSetAttribute).toHaveBeenCalledWith(
      'download',
      expect.stringContaining('calculator-history-')
    );
    expect(mockClick).toHaveBeenCalled();
  });

  it('cleans up after download', () => {
    const history: HistoryEntry[] = [
      {
        id: '1',
        operandA: '10',
        operandB: '5',
        operator: 'ADD',
        expression: '10 + 5',
        result: '15',
        timestamp: new Date('2024-01-15T10:00:00Z'),
      },
    ];

    exportHistoryToCsv(history);

    expect(mockAppendChild).toHaveBeenCalled();
    expect(mockRemoveChild).toHaveBeenCalled();
    expect(mockRevokeObjectURL).toHaveBeenCalledWith('blob:test-url');
  });
});
