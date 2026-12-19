import type {
  CalculatorReducerState,
  CalculatorAction,
  HistoryEntry,
} from '../types/state';
import { initialCalculatorState, CalculatorState } from '../types/state';

/**
 * Helper: Format operator for display
 */
function formatOperator(operator: string): string {
  const symbols: Record<string, string> = {
    ADD: '+',
    SUBTRACT: '-',
    MULTIPLY: '×',
    DIVIDE: '÷',
    POWER: '^',
  };
  return symbols[operator] || operator;
}

/**
 * Helper: Create history entry from calculation result
 */
function createHistoryEntry(
  operandA: string,
  operandB: string,
  operator: string,
  result: string
): HistoryEntry {
  return {
    id: `${Date.now()}-${Math.random()}`,
    timestamp: new Date(),
    operandA,
    operandB,
    operator: operator as import('../types').Operator,
    result,
    expression: `${operandA} ${formatOperator(operator)} ${operandB}`,
  };
}

/**
 * Helper: Start a fresh first operand, clearing any previous operation or error
 */
function startNewInput(
  state: CalculatorReducerState,
  displayValue: string
): CalculatorReducerState {
  return {
    ...state,
    currentState: CalculatorState.INPUT_A,
    display: displayValue,
    operandA: displayValue,
    operator: null,
    operandB: null,
    result: null,
    expression: '',
    error: null,
    isLoading: false,
  };
}

/**
 * Pure reducer function for calculator state transitions
 * Implements FSM pattern for robust state management
 */
export function calculatorReducer(
  state: CalculatorReducerState,
  action: CalculatorAction
): CalculatorReducerState {
  switch (action.type) {
    case 'INPUT_DIGIT': {
      const digit = action.payload;

      // Start a fresh calculation from INIT, RESULT, or ERROR
      if (
        state.error ||
        state.currentState === CalculatorState.ERROR ||
        state.currentState === CalculatorState.INIT ||
        state.currentState === CalculatorState.RESULT
      ) {
        return startNewInput(state, digit);
      }

      switch (state.currentState) {
        case CalculatorState.INPUT_A: {
          // Append to first operand
          const newDisplayA = state.display === '0' ? digit : state.display + digit;
          return {
            ...state,
            display: newDisplayA,
            operandA: newDisplayA,
          };
        }

        case CalculatorState.OPERATOR:
          // Start second operand - T057: Start building full expression
          return {
            ...state,
            currentState: CalculatorState.INPUT_B,
            display: digit,
            operandB: digit,
            expression: `${state.operandA} ${formatOperator(state.operator!)} ${digit}`,
          };

        case CalculatorState.INPUT_B: {
          // Append to second operand
          // T048: Fix leading zero handling - ensure we replace '0' with new digit
          const isZero = state.display === '0' || state.operandB === '0';
          const newDisplayB = isZero ? digit : state.display + digit;
          
          return {
            ...state,
            display: newDisplayB,
            operandB: newDisplayB,
            // T057: Update expression to include operandB
            expression: `${state.operandA} ${formatOperator(state.operator!)} ${newDisplayB}`,
          };
        }

        default:
          return state;
      }
    }

    case 'INPUT_DECIMAL': {
      // Start a fresh calculation from INIT, RESULT, or ERROR
      if (
        state.error ||
        state.currentState === CalculatorState.ERROR ||
        state.currentState === CalculatorState.INIT ||
        state.currentState === CalculatorState.RESULT
      ) {
        return startNewInput(state, '0.');
      }

      switch (state.currentState) {
        case CalculatorState.INPUT_A:
          // Add decimal to first operand if not present
          if (!state.display.includes('.')) {
            const newDisplay = state.display + '.';
            return {
              ...state,
              display: newDisplay,
              operandA: newDisplay,
            };
          }
          return state;

        case CalculatorState.OPERATOR:
          // Start second operand with "0."
          return {
            ...state,
            currentState: CalculatorState.INPUT_B,
            display: '0.',
            operandB: '0.',
            expression: `${state.operandA} ${formatOperator(state.operator!)} 0.`,
          };

        case CalculatorState.INPUT_B:
          // Add decimal to second operand if not present
          if (!state.display.includes('.')) {
            const newDisplay = state.display + '.';
            return {
              ...state,
              display: newDisplay,
              operandB: newDisplay,
              expression: `${state.operandA} ${formatOperator(state.operator!)} ${newDisplay}`,
            };
          }
          return state;

        default:
          return state;
      }
    }

    case 'SELECT_OPERATOR': {
      const operator = action.payload;

      switch (state.currentState) {
        case CalculatorState.INIT:
          // No operand yet, ignore
          return state;

        case CalculatorState.INPUT_A:
        case CalculatorState.RESULT:
          // Store first operand and operator, build expression (T052)
          return {
            ...state,
            currentState: CalculatorState.OPERATOR,
            operandA: state.display,
            operandB: null,
            result: null,
            operator,
            expression: `${state.display} ${formatOperator(operator)}`,
          };

        case CalculatorState.OPERATOR:
          // Change operator and keep expression in sync
          return {
            ...state,
            operator,
            expression: `${state.operandA} ${formatOperator(operator)}`,
          };

        case CalculatorState.INPUT_B:
          // Replace pending operator while keeping the expression in sync
          return {
            ...state,
            operator,
            expression: `${state.operandA} ${formatOperator(operator)} ${state.operandB}`,
          };

        default:
          return state;
      }
    }

    case 'CALCULATE_START': {
      if (
        state.currentState !== CalculatorState.INPUT_B ||
        !state.operandA ||
        !state.operator ||
        !state.operandB
      ) {
        return state;
      }

      return {
        ...state,
        isLoading: true,
        error: null,
      };
    }

    case 'CALCULATE_SUCCESS': {
      const result = action.payload;
      const historyEntry = createHistoryEntry(
        result.operandA,
        result.operandB,
        result.operator,
        result.result
      );

      return {
        ...state,
        currentState: CalculatorState.RESULT,
        display: result.result,
        result,
        isLoading: false,
        operator: null, // Clear operator highlight after calculation
        operandA: result.result, // Prepare for continued calculation
        operandB: null,
        history: [historyEntry, ...state.history],
      };
    }

    // T041: Chain calculation - evaluate and set up for next operation
    case 'CHAIN_SUCCESS': {
      const { result, nextOperator } = action.payload;
      const historyEntry = createHistoryEntry(
        result.operandA,
        result.operandB,
        result.operator,
        result.result
      );

      return {
        ...state,
        currentState: CalculatorState.OPERATOR,
        display: result.result,
        result,
        isLoading: false,
        operandA: result.result, // Result becomes first operand
        operandB: null,
        operator: nextOperator, // Set the new operator
        expression: `${result.result} ${formatOperator(nextOperator)}`,
        history: [historyEntry, ...state.history],
      };
    }

    case 'CALCULATE_ERROR': {
      return {
        ...state,
        currentState: CalculatorState.ERROR,
        error: action.payload,
        isLoading: false,
      };
    }

    case 'CLEAR': {
      return {
        ...initialCalculatorState,
        history: state.history, // Preserve history
      };
    }

    case 'CLEAR_ERROR': {
      return {
        ...state,
        error: null,
      };
    }

    case 'LOAD_HISTORY_ENTRY': {
      const entry = action.payload;
      return {
        ...state,
        currentState: CalculatorState.RESULT,
        display: entry.result,
        operandA: entry.operandA,
        operandB: entry.operandB,
        operator: entry.operator,
        expression: entry.expression,
        result: {
          result: entry.result,
          operandA: entry.operandA,
          operandB: entry.operandB,
          operator: entry.operator,
        },
        error: null,
      };
    }

    case 'CLEAR_HISTORY': {
      return {
        ...state,
        history: [],
      };
    }

    case 'DELETE': {
      // Backspace functionality
      switch (state.currentState) {
        // T058: Handle RESULT state - allow editing the result
        case CalculatorState.RESULT: {
          if (state.display.length <= 1) {
            return {
              ...state,
              currentState: CalculatorState.INIT,
              display: '0',
              operandA: null,
              operandB: null,
              operator: null,
              result: null,
              expression: '',
            };
          }
          const newDisplay = state.display.slice(0, -1);
          return {
            ...state,
            currentState: CalculatorState.INPUT_A,
            display: newDisplay,
            operandA: newDisplay,
            operandB: null,
            operator: null,
            result: null,
            expression: '',
          };
        }

        case CalculatorState.INPUT_A: {
          if (state.display.length <= 1) {
            return {
              ...state,
              currentState: CalculatorState.INIT,
              display: '0',
              operandA: null,
              expression: '',
            };
          }
          const newDisplay = state.display.slice(0, -1);
          return {
            ...state,
            display: newDisplay,
            operandA: newDisplay,
          };
        }

        case CalculatorState.INPUT_B: {
          if (state.display.length <= 1) {
            return {
              ...state,
              currentState: CalculatorState.OPERATOR,
              display: state.operandA || '0',
              operandB: null,
              expression: `${state.operandA} ${formatOperator(state.operator!)}`,
            };
          }
          const newDisplay = state.display.slice(0, -1);
          return {
            ...state,
            display: newDisplay,
            operandB: newDisplay,
            expression: `${state.operandA} ${formatOperator(state.operator!)} ${newDisplay}`,
          };
        }

        default:
          return state;
      }
    }

    case 'PERCENT': {
      // Payload contains the calculated percent value from backend
      const percentValue = action.payload; 
      
      if (state.currentState === CalculatorState.INPUT_A || state.currentState === CalculatorState.RESULT) {
        return {
          ...state,
          currentState: CalculatorState.INPUT_A,
          display: percentValue,
          operandA: percentValue,
          operandB: null,
          operator: null,
          result: null,
          expression: '',
        };
      } else if (state.currentState === CalculatorState.INPUT_B) {
        return {
          ...state,
          display: percentValue,
          operandB: percentValue,
          // Update expression if we are in second operand
          expression: `${state.operandA} ${formatOperator(state.operator!)} ${percentValue}`,
        };
      }
      return state;
    }

    case 'SQRT':
    case 'INVERT': {
      // Logic same as percent - unitary operation result from backend
       const newValue = action.payload; 
      
      if (state.currentState === CalculatorState.INPUT_A || state.currentState === CalculatorState.RESULT) {
        return {
          ...state,
          currentState: CalculatorState.INPUT_A,
          display: newValue,
          operandA: newValue,
          operandB: null,
          operator: null,
          result: null,
          expression: '',
        };
      } else if (state.currentState === CalculatorState.INPUT_B) {
        return {
          ...state,
          display: newValue,
          operandB: newValue,
          // Update expression if we are in second operand
          expression: `${state.operandA} ${formatOperator(state.operator!)} ${newValue}`,
        };
      }
      return state;
    }

    // Negate - toggle sign of current value
    case 'NEGATE': {
      const currentValue = state.display;
      if (!currentValue || currentValue === '0') return state;
      
      const negatedValue = currentValue.startsWith('-') 
        ? currentValue.slice(1) 
        : `-${currentValue}`;
      
      if (state.currentState === CalculatorState.INPUT_A || state.currentState === CalculatorState.RESULT) {
        return {
          ...state,
          currentState: CalculatorState.INPUT_A,
          display: negatedValue,
          operandA: negatedValue,
          operandB: null,
          operator: null,
          result: null,
          expression: '',
        };
      } else if (state.currentState === CalculatorState.INPUT_B) {
        return {
          ...state,
          display: negatedValue,
          operandB: negatedValue,
          expression: `${state.operandA} ${formatOperator(state.operator!)} ${negatedValue}`,
        };
      }
      return state;
    }

    default:
      return state;
  }
}
