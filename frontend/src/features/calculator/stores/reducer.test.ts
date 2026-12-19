import { describe, it, expect } from 'vitest';
import { calculatorReducer } from './reducer';
import { initialCalculatorState, CalculatorState } from '../types/state';
import { Operator } from '../types';

describe('calculatorReducer', () => {
  describe('INPUT_DIGIT', () => {
    it('transitions from INIT to INPUT_A on first digit', () => {
      const state = calculatorReducer(initialCalculatorState, {
        type: 'INPUT_DIGIT',
        payload: '5',
      });

      expect(state.currentState).toBe(CalculatorState.INPUT_A);
      expect(state.display).toBe('5');
      expect(state.operandA).toBe('5');
    });

    it('appends digit in INPUT_A state', () => {
      const currentState = {
        ...initialCalculatorState,
        currentState: CalculatorState.INPUT_A,
        display: '12',
        operandA: '12',
      };

      const state = calculatorReducer(currentState, {
        type: 'INPUT_DIGIT',
        payload: '3',
      });

      expect(state.display).toBe('123');
      expect(state.operandA).toBe('123');
    });

    it('transitions from OPERATOR to INPUT_B on first digit of second operand', () => {
      const currentState = {
        ...initialCalculatorState,
        currentState: CalculatorState.OPERATOR,
        display: '5',
        operandA: '5',
        operator: Operator.ADD,
      };

      const state = calculatorReducer(currentState, {
        type: 'INPUT_DIGIT',
        payload: '3',
      });

      expect(state.currentState).toBe(CalculatorState.INPUT_B);
      expect(state.display).toBe('3');
      expect(state.operandB).toBe('3');
    });

    it('starts new calculation from RESULT state', () => {
      const currentState = {
        ...initialCalculatorState,
        currentState: CalculatorState.RESULT,
        display: '8',
        result: { result: '8', operandA: '5', operandB: '3', operator: Operator.ADD },
      };

      const state = calculatorReducer(currentState, {
        type: 'INPUT_DIGIT',
        payload: '2',
      });

      expect(state.currentState).toBe(CalculatorState.INPUT_A);
      expect(state.display).toBe('2');
      expect(state.result).toBeNull();
    });
  });

  describe('INPUT_DECIMAL', () => {
    it('starts with "0." from INIT state', () => {
      const state = calculatorReducer(initialCalculatorState, {
        type: 'INPUT_DECIMAL',
      });

      expect(state.currentState).toBe(CalculatorState.INPUT_A);
      expect(state.display).toBe('0.');
      expect(state.operandA).toBe('0.');
    });

    it('adds decimal point if not present', () => {
      const currentState = {
        ...initialCalculatorState,
        currentState: CalculatorState.INPUT_A,
        display: '12',
        operandA: '12',
      };

      const state = calculatorReducer(currentState, {
        type: 'INPUT_DECIMAL',
      });

      expect(state.display).toBe('12.');
    });

    it('does not add second decimal point', () => {
      const currentState = {
        ...initialCalculatorState,
        currentState: CalculatorState.INPUT_A,
        display: '12.5',
        operandA: '12.5',
      };

      const state = calculatorReducer(currentState, {
        type: 'INPUT_DECIMAL',
      });

      expect(state.display).toBe('12.5');
    });
  });

  describe('SELECT_OPERATOR', () => {
    it('transitions from INPUT_A to OPERATOR', () => {
      const currentState = {
        ...initialCalculatorState,
        currentState: CalculatorState.INPUT_A,
        display: '42',
        operandA: '42',
      };

      const state = calculatorReducer(currentState, {
        type: 'SELECT_OPERATOR',
        payload: Operator.MULTIPLY,
      });

      expect(state.currentState).toBe(CalculatorState.OPERATOR);
      expect(state.operator).toBe(Operator.MULTIPLY);
      expect(state.operandA).toBe('42');
    });

    it('allows changing operator in OPERATOR state', () => {
      const currentState = {
        ...initialCalculatorState,
        currentState: CalculatorState.OPERATOR,
        operandA: '10',
        operator: Operator.ADD,
      };

      const state = calculatorReducer(currentState, {
        type: 'SELECT_OPERATOR',
        payload: Operator.SUBTRACT,
      });

      expect(state.operator).toBe(Operator.SUBTRACT);
    });
  });

  describe('CALCULATE_SUCCESS', () => {
    it('transitions to RESULT and adds to history', () => {
      const currentState = {
        ...initialCalculatorState,
        currentState: CalculatorState.INPUT_B,
        display: '2',
        operandA: '0.1',
        operandB: '0.2',
        operator: Operator.ADD,
        isLoading: true,
      };

      const state = calculatorReducer(currentState, {
        type: 'CALCULATE_SUCCESS',
        payload: {
          result: '0.3',
          operandA: '0.1',
          operandB: '0.2',
          operator: Operator.ADD,
        },
      });

      expect(state.currentState).toBe(CalculatorState.RESULT);
      expect(state.display).toBe('0.3');
      expect(state.isLoading).toBe(false);
      expect(state.history).toHaveLength(1);
      expect(state.history[0].expression).toBe('0.1 + 0.2');
      expect(state.history[0].result).toBe('0.3');
    });
  });

  describe('CALCULATE_ERROR', () => {
    it('transitions to ERROR state', () => {
      const currentState = {
        ...initialCalculatorState,
        currentState: CalculatorState.INPUT_B,
        isLoading: true,
      };

      const state = calculatorReducer(currentState, {
        type: 'CALCULATE_ERROR',
        payload: 'Cannot divide by zero',
      });

      expect(state.currentState).toBe(CalculatorState.ERROR);
      expect(state.error).toBe('Cannot divide by zero');
      expect(state.isLoading).toBe(false);
    });
  });

  describe('CLEAR', () => {
    it('resets to initial state but preserves history', () => {
      const currentState = {
        ...initialCalculatorState,
        currentState: CalculatorState.INPUT_B,
        display: '123',
        operandA: '45',
        operandB: '123',
        operator: Operator.MULTIPLY,
        history: [
          {
            id: '1',
            timestamp: new Date(),
            operandA: '1',
            operandB: '2',
            operator: Operator.ADD,
            result: '3',
            expression: '1 + 2',
          },
        ],
      };

      const state = calculatorReducer(currentState, { type: 'CLEAR' });

      expect(state.currentState).toBe(CalculatorState.INIT);
      expect(state.display).toBe('0');
      expect(state.operandA).toBeNull();
      expect(state.history).toHaveLength(1);
    });
  });

  describe('DELETE (Backspace)', () => {
    it('removes last digit in INPUT_A state', () => {
      const currentState = {
        ...initialCalculatorState,
        currentState: CalculatorState.INPUT_A,
        display: '123',
        operandA: '123',
      };

      const state = calculatorReducer(currentState, { type: 'DELETE' });

      expect(state.display).toBe('12');
      expect(state.operandA).toBe('12');
    });

    it('resets to INIT when deleting last digit of operandA', () => {
      const currentState = {
        ...initialCalculatorState,
        currentState: CalculatorState.INPUT_A,
        display: '5',
        operandA: '5',
      };

      const state = calculatorReducer(currentState, { type: 'DELETE' });

      expect(state.currentState).toBe(CalculatorState.INIT);
      expect(state.display).toBe('0');
    });

    it('returns to OPERATOR state when deleting last digit of operandB', () => {
      const currentState = {
        ...initialCalculatorState,
        currentState: CalculatorState.INPUT_B,
        display: '7',
        operandA: '5',
        operandB: '7',
        operator: Operator.ADD,
      };

      const state = calculatorReducer(currentState, { type: 'DELETE' });

      expect(state.currentState).toBe(CalculatorState.OPERATOR);
      expect(state.display).toBe('5');
      expect(state.operandB).toBeNull();
    });
  });

  describe('LOAD_HISTORY_ENTRY', () => {
    it('loads history entry to RESULT state', () => {
      const historyEntry = {
        id: '1',
        timestamp: new Date(),
        operandA: '10',
        operandB: '5',
        operator: Operator.DIVIDE,
        result: '2',
        expression: '10 ÷ 5',
      };

      const state = calculatorReducer(initialCalculatorState, {
        type: 'LOAD_HISTORY_ENTRY',
        payload: historyEntry,
      });

      expect(state.currentState).toBe(CalculatorState.RESULT);
      expect(state.display).toBe('2');
      expect(state.operandA).toBe('10');
      expect(state.operandB).toBe('5');
      expect(state.operator).toBe(Operator.DIVIDE);
    });
  });
  describe('PERCENT', () => {
    it('updates display with backend payload in INPUT_A state', () => {
      const currentState = {
        ...initialCalculatorState,
        currentState: CalculatorState.INPUT_A,
        display: '50',
        operandA: '50',
      };

      const state = calculatorReducer(currentState, {
        type: 'PERCENT',
        payload: '0.5',
      });

      expect(state.currentState).toBe(CalculatorState.INPUT_A);
      expect(state.display).toBe('0.5');
      expect(state.operandA).toBe('0.5');
    });

    it('updates display and expression with backend payload in INPUT_B state', () => {
      const currentState = {
        ...initialCalculatorState,
        currentState: CalculatorState.INPUT_B,
        display: '50',
        operandA: '100',
        operandB: '50',
        operator: Operator.ADD,
        expression: '100 + 50',
      };

      const state = calculatorReducer(currentState, {
        type: 'PERCENT',
        payload: '0.5',
      });

      expect(state.currentState).toBe(CalculatorState.INPUT_B);
      expect(state.display).toBe('0.5');
      expect(state.operandB).toBe('0.5');
      expect(state.expression).toBe('100 + 0.5');
    });
  });

  describe('SQRT', () => {
    it('updates display with backend payload', () => {
      const currentState = {
        ...initialCalculatorState,
        currentState: CalculatorState.INPUT_A,
        display: '9',
        operandA: '9',
      };

      const state = calculatorReducer(currentState, {
        type: 'SQRT',
        payload: '3',
      });

      expect(state.display).toBe('3');
      expect(state.operandA).toBe('3');
    });
  });

  describe('INVERT', () => {
    it('updates display with backend payload in INPUT_A state', () => {
      const currentState = {
        ...initialCalculatorState,
        currentState: CalculatorState.INPUT_A,
        display: '4',
        operandA: '4',
      };

      const state = calculatorReducer(currentState, {
        type: 'INVERT',
        payload: '0.25',
      });

      expect(state.display).toBe('0.25');
      expect(state.operandA).toBe('0.25');
    });

    it('updates display and expression with backend payload in INPUT_B state', () => {
      const currentState = {
        ...initialCalculatorState,
        currentState: CalculatorState.INPUT_B,
        display: '4',
        operandA: '10',
        operandB: '4',
        operator: Operator.ADD,
        expression: '10 + 4',
      };

      const state = calculatorReducer(currentState, {
        type: 'INVERT',
        payload: '0.25',
      });

      expect(state.display).toBe('0.25');
      expect(state.operandB).toBe('0.25');
      expect(state.expression).toBe('10 + 0.25');
    });
  });

  describe('SQRT in INPUT_B state', () => {
    it('updates display and expression in INPUT_B state', () => {
      const currentState = {
        ...initialCalculatorState,
        currentState: CalculatorState.INPUT_B,
        display: '9',
        operandA: '10',
        operandB: '9',
        operator: Operator.ADD,
        expression: '10 + 9',
      };

      const state = calculatorReducer(currentState, {
        type: 'SQRT',
        payload: '3',
      });

      expect(state.display).toBe('3');
      expect(state.operandB).toBe('3');
      expect(state.expression).toBe('10 + 3');
    });
  });

  describe('NEGATE', () => {
    it('toggles sign of positive number in INPUT_A state', () => {
      const currentState = {
        ...initialCalculatorState,
        currentState: CalculatorState.INPUT_A,
        display: '42',
        operandA: '42',
      };

      const state = calculatorReducer(currentState, { type: 'NEGATE' });

      expect(state.display).toBe('-42');
      expect(state.operandA).toBe('-42');
    });

    it('toggles sign of negative number in INPUT_A state', () => {
      const currentState = {
        ...initialCalculatorState,
        currentState: CalculatorState.INPUT_A,
        display: '-42',
        operandA: '-42',
      };

      const state = calculatorReducer(currentState, { type: 'NEGATE' });

      expect(state.display).toBe('42');
      expect(state.operandA).toBe('42');
    });

    it('toggles sign in INPUT_B state', () => {
      const currentState = {
        ...initialCalculatorState,
        currentState: CalculatorState.INPUT_B,
        display: '5',
        operandA: '10',
        operandB: '5',
        operator: Operator.ADD,
      };

      const state = calculatorReducer(currentState, { type: 'NEGATE' });

      expect(state.display).toBe('-5');
      expect(state.operandB).toBe('-5');
    });

    it('does not negate zero', () => {
      const currentState = {
        ...initialCalculatorState,
        currentState: CalculatorState.INPUT_A,
        display: '0',
        operandA: '0',
      };

      const state = calculatorReducer(currentState, { type: 'NEGATE' });

      expect(state.display).toBe('0');
    });

    it('works from RESULT state', () => {
      const currentState = {
        ...initialCalculatorState,
        currentState: CalculatorState.RESULT,
        display: '15',
        operandA: '15',
      };

      const state = calculatorReducer(currentState, { type: 'NEGATE' });

      expect(state.currentState).toBe(CalculatorState.INPUT_A);
      expect(state.display).toBe('-15');
      expect(state.operandA).toBe('-15');
    });
  });

  describe('ERROR recovery and expression sync', () => {
    const base = {
      ...initialCalculatorState,
      display: '12',
      operandA: '5',
      operandB: '12',
      operator: Operator.ADD,
      expression: '5 + 12',
    };
    const inB = { ...base, currentState: CalculatorState.INPUT_B };

    it.each([CalculatorState.INPUT_A, CalculatorState.RESULT])(
      'removes the sign with the last digit in %s',
      (currentState) => {
        const state = { ...initialCalculatorState, currentState, display: '-2', operandA: '-2' };
        expect(calculatorReducer(state, { type: 'DELETE' })).toEqual(initialCalculatorState);
      }
    );

    it('restores the pending expression when deleting a negative single digit', () => {
      const state = { ...inB, display: '-2', operandB: '-2', expression: '5 + -2' };
      expect(calculatorReducer(state, { type: 'DELETE' })).toMatchObject({
        currentState: CalculatorState.OPERATOR, display: '5', operandB: null, expression: '5 +',
      });
    });

    it('recovers from error on digit or decimal', () => {
      const errored = { ...inB, currentState: CalculatorState.ERROR, error: 'Cannot divide by zero' };
      expect(calculatorReducer(errored, { type: 'INPUT_DIGIT', payload: '7' })).toMatchObject({
        currentState: CalculatorState.INPUT_A, display: '7', operandA: '7', error: null, expression: '',
      });
      expect(calculatorReducer(errored, { type: 'INPUT_DECIMAL' })).toMatchObject({
        currentState: CalculatorState.INPUT_A, display: '0.', error: null,
      });
    });

    it('syncs expression on input, delete, negate and operator change', () => {
      const resultState = { ...inB, currentState: CalculatorState.RESULT, display: '3', expression: '1 + 2' };
      expect(calculatorReducer(resultState, { type: 'INPUT_DIGIT', payload: '5' }).expression).toBe('');
      expect(calculatorReducer(inB, { type: 'DELETE' }).expression).toBe('5 + 1');
      expect(calculatorReducer(inB, { type: 'NEGATE' }).expression).toBe('5 + -12');
      const changed = calculatorReducer(inB, { type: 'SELECT_OPERATOR', payload: Operator.MULTIPLY });
      expect(changed.expression).toBe('5 × 12');
    });

    it('syncs expression on chain, power formatting and history load', () => {
      const chained = calculatorReducer(inB, {
        type: 'CHAIN_SUCCESS',
        payload: {
          result: { result: '17', operandA: '5', operandB: '12', operator: Operator.ADD },
          nextOperator: Operator.POWER,
        },
      });
      expect(chained.expression).toBe('17 ^');
      const entry = { ...base, id: '1', timestamp: new Date(), result: '17' };
      expect(calculatorReducer(initialCalculatorState, { type: 'LOAD_HISTORY_ENTRY', payload: entry }).expression).toBe('5 + 12');
    });
  });
});
