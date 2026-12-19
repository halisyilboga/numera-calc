import type { Operator, CalculationResult } from './index';

/**
 * FSM States for Calculator
 * Represents the current state of the calculator operation
 */
export enum CalculatorState {
  /** Initial state, no operation in progress */
  INIT = 'INIT',
  /** User is inputting first operand */
  INPUT_A = 'INPUT_A',
  /** Operator selected, waiting for second operand */
  OPERATOR = 'OPERATOR',
  /** User is inputting second operand */
  INPUT_B = 'INPUT_B',
  /** Calculation complete, showing result */
  RESULT = 'RESULT',
  /** Error state from calculation */
  ERROR = 'ERROR',
}

/**
 * History entry for calculation tape
 */
export interface HistoryEntry {
  id: string;
  timestamp: Date;
  operandA: string;
  operandB: string;
  operator: Operator;
  result: string;
  expression: string; // "0.1 + 0.2"
}

/**
 * Complete calculator state managed by reducer
 */
export interface CalculatorReducerState {
  // FSM state
  currentState: CalculatorState;
  
  // Display value
  display: string;
  
  // T052: Expression string for secondary display
  expression: string;
  
  // Operation building
  operandA: string | null;
  operator: Operator | null;
  operandB: string | null;
  
  // Result and error
  result: CalculationResult | null;
  error: string | null;
  
  // Loading state
  isLoading: boolean;
  
  // History
  history: HistoryEntry[];
}

/**
 * Action types for calculator reducer
 */
export type CalculatorAction =
  | { type: 'PASTE_NUMBER'; payload: string }
  | { type: 'INPUT_DIGIT'; payload: string }
  | { type: 'INPUT_DECIMAL' }
  | { type: 'SELECT_OPERATOR'; payload: Operator }
  | { type: 'CALCULATE_START' }
  | { type: 'CALCULATE_SUCCESS'; payload: CalculationResult }
  | { type: 'CHAIN_SUCCESS'; payload: { result: CalculationResult; nextOperator: Operator } }
  | { type: 'CALCULATE_ERROR'; payload: string }
  | { type: 'CLEAR' }
  | { type: 'CLEAR_ERROR' }
  | { type: 'LOAD_HISTORY_ENTRY'; payload: HistoryEntry }
  | { type: 'CLEAR_HISTORY' }
  | { type: 'DELETE' }
  | { type: 'PERCENT'; payload: string }  // Update with backend result
  | { type: 'SQRT'; payload: string }     // Square Root from backend
  | { type: 'INVERT'; payload: string }   // 1/x from backend
  | { type: 'NEGATE' };  // Toggle sign

/**
 * Initial state for calculator reducer
 */
export const initialCalculatorState: CalculatorReducerState = {
  currentState: CalculatorState.INIT,
  display: '0',
  expression: '',
  operandA: null,
  operator: null,
  operandB: null,
  result: null,
  error: null,
  isLoading: false,
  history: [],
};
