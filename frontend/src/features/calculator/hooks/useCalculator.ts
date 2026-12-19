import { useReducer, useCallback, useEffect } from 'react';
import { calculate as apiCalculate } from '../api/calculate';
import { Operator, CalculatorError } from '../types';
import type { CalculationResult } from '../types';
import { calculatorReducer } from '../stores/reducer';
import { initialCalculatorState } from '../types/state';
import type { HistoryEntry } from '../types/state';
import { exportHistoryToCsv } from '../utils/export';

const HISTORY_STORAGE_KEY = 'numera-calc-history';

export interface UseCalculatorReturn {
  // State
  display: string;
  // Expression for secondary display
  expression: string; 
  result: CalculationResult | null;
  error: string | null;
  isLoading: boolean;
  history: HistoryEntry[];
  currentOperator: Operator | null;

  // Actions
  pasteNumber: (text: string) => void;
  inputNumber: (digit: string) => void;
  inputOperator: (operator: Operator) => void;
  inputDecimal: () => void;
  calculate: () => Promise<void>;
  clear: () => void;
  clearError: () => void;
  deleteDigit: () => void;
  percent: () => void;
  negate: () => void;
  sqrt: () => void;
  invert: () => void;
  power: () => void;
  
  // History actions
  loadHistoryEntry: (entry: HistoryEntry) => void;
  clearHistory: () => void;
  exportHistory: () => void;
}

/**
 * Load history from localStorage
 */
function loadHistoryFromStorage(): HistoryEntry[] {
  try {
    const stored = localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!stored) return [];
    
    const parsed = JSON.parse(stored);
    // Convert timestamp strings back to Date objects
    return parsed.map((entry: { [key: string]: unknown; timestamp: string }) => ({
      ...entry,
      timestamp: new Date(entry.timestamp),
    }));
  } catch (error) {
    console.error('Failed to load history from localStorage:', error);
    return [];
  }
}

/**
 * Save history to localStorage
 */
function saveHistoryToStorage(history: HistoryEntry[]): void {
  try {
    localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history));
  } catch (error) {
    console.error('Failed to save history to localStorage:', error);
  }
}

/**
 * Custom hook for calculator state management
 * Uses useReducer with FSM pattern for robust state transitions
 */
export function useCalculator(): UseCalculatorReturn {
  // Initialize state with history from localStorage
  const [state, dispatch] = useReducer(calculatorReducer, {
    ...initialCalculatorState,
    history: loadHistoryFromStorage(),
  });

  // Persist history to localStorage whenever it changes
  useEffect(() => {
    saveHistoryToStorage(state.history);
  }, [state.history]);

  const pasteNumber = useCallback((text: string) => {
    dispatch({ type: 'PASTE_NUMBER', payload: text });
  }, []);

  const inputNumber = useCallback((digit: string) => {
    dispatch({ type: 'INPUT_DIGIT', payload: digit });
  }, []);

  const inputDecimal = useCallback(() => {
    dispatch({ type: 'INPUT_DECIMAL' });
  }, []);

  const inputOperator = useCallback(async (operator: Operator) => {
    // If we're in INPUT_B state with a pending calculation, evaluate it first
    if (state.currentState === 'INPUT_B' && state.operandA && state.operator && state.operandB) {
      dispatch({ type: 'CALCULATE_START' });
      try {
        const calcResult = await apiCalculate({
          operandA: state.operandA,
          operandB: state.operandB,
          operator: state.operator,
        });
        // Chain: set result as new operandA and set the new operator
        dispatch({ type: 'CHAIN_SUCCESS', payload: { result: calcResult, nextOperator: operator } });
      } catch (err) {
        if (err instanceof CalculatorError) {
          dispatch({ type: 'CALCULATE_ERROR', payload: err.problemDetails.detail });
        } else {
          dispatch({ type: 'CALCULATE_ERROR', payload: 'An unexpected error occurred' });
        }
        console.error('Chain calculation error:', err);
      }
    } else {
      // Normal operator selection
      dispatch({ type: 'SELECT_OPERATOR', payload: operator });
    }
  }, [state.currentState, state.operandA, state.operator, state.operandB]);

  const calculate = useCallback(async () => {
    if (!state.operandA || !state.operator || !state.operandB) {
      return;
    }
    if (state.currentState !== 'INPUT_B') {
      return;
    }

    dispatch({ type: 'CALCULATE_START' });

    try {
      const calcResult = await apiCalculate({
        operandA: state.operandA,
        operandB: state.operandB,
        operator: state.operator,
      });

      dispatch({ type: 'CALCULATE_SUCCESS', payload: calcResult });
    } catch (err) {
      if (err instanceof CalculatorError) {
        dispatch({ type: 'CALCULATE_ERROR', payload: err.problemDetails.detail });
      } else {
        dispatch({ type: 'CALCULATE_ERROR', payload: 'An unexpected error occurred' });
      }
      console.error('Calculation error:', err);
    }
  }, [state.operandA, state.operator, state.operandB, state.currentState]);

  const clear = useCallback(() => {
    dispatch({ type: 'CLEAR' });
  }, []);

  const clearError = useCallback(() => {
    dispatch({ type: 'CLEAR_ERROR' });
  }, []);

  const deleteDigit = useCallback(() => {
    dispatch({ type: 'DELETE' });
  }, []);

  const loadHistoryEntry = useCallback((entry: HistoryEntry) => {
    dispatch({ type: 'LOAD_HISTORY_ENTRY', payload: entry });
  }, []);

  const clearHistory = useCallback(() => {
    dispatch({ type: 'CLEAR_HISTORY' });
  }, []);

  const exportHistory = useCallback(() => {
    exportHistoryToCsv(state.history);
  }, [state.history]);

  // T054: Percent - call backend
  const percent = useCallback(async () => {
    const currentValue = state.display;
    if (!currentValue || currentValue === '0') return;

    // Dispatch loading state if needed, or just partial update
    // But since it's a quick op, we might not need full loading state
    
    try {
      const calcResult = await apiCalculate({
        operandA: currentValue,
        operandB: '0', // Ignored by backend for PERCENT
        operator: Operator.PERCENT,
      });

      dispatch({ type: 'PERCENT', payload: calcResult.result });
    } catch (err) {
      if (err instanceof CalculatorError) {
        dispatch({ type: 'CALCULATE_ERROR', payload: err.problemDetails.detail });
      } else {
        dispatch({ type: 'CALCULATE_ERROR', payload: 'An unexpected error occurred' });
      }
      console.error('Percent calculation error:', err);
    }
  }, [state.display]);

  // Square Root
  const sqrt = useCallback(async () => {
    const currentValue = state.display;
    if (!currentValue) return;

    try {
      const calcResult = await apiCalculate({
        operandA: currentValue,
        operandB: '0',
        operator: Operator.SQRT,
      });
      dispatch({ type: 'SQRT', payload: calcResult.result });
    } catch (err) {
      if (err instanceof CalculatorError) {
        dispatch({ type: 'CALCULATE_ERROR', payload: err.problemDetails.detail });
      } else {
        dispatch({ type: 'CALCULATE_ERROR', payload: 'An unexpected error occurred' });
      }
    }
  }, [state.display]);

  // Invert (1/x)
  const invert = useCallback(async () => {
    const currentValue = state.display;
    if (!currentValue) return;

    try {
      const calcResult = await apiCalculate({
        operandA: currentValue,
        operandB: '0',
        operator: Operator.INVERT,
      });
      dispatch({ type: 'INVERT', payload: calcResult.result });
    } catch (err) {
      if (err instanceof CalculatorError) {
        dispatch({ type: 'CALCULATE_ERROR', payload: err.problemDetails.detail });
      } else {
        dispatch({ type: 'CALCULATE_ERROR', payload: 'An unexpected error occurred' });
      }
    }
  }, [state.display]);

  const power = useCallback(() => {
    inputOperator(Operator.POWER);
  }, [inputOperator]);

  const negate = useCallback(() => {
    dispatch({ type: 'NEGATE' });
  }, []);

  return {
    display: state.display,
    expression: state.expression,
    result: state.result,
    error: state.error,
    isLoading: state.isLoading,
    history: state.history,
    currentOperator: state.operator,
    pasteNumber,
    inputNumber,
    inputOperator,
    inputDecimal,
    calculate,
    clear,
    clearError,
    deleteDigit,
    percent,
    negate,
    sqrt,
    invert,
    power,
    loadHistoryEntry,
    clearHistory,
    exportHistory,
  };
}
