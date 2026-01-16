import { Operator } from '../types';
import './Keypad.css';

interface KeypadProps {
  onNumberClick: (digit: string) => void;
  onOperatorClick: (operator: Operator) => void;
  onDecimalClick: () => void;
  onEqualsClick: () => void;
  onClearClick: () => void;
  onDeleteClick: () => void;
  onNegateClick: () => void;
  onPercentClick: () => void;
  onSqrtClick: () => void;
  onInvertClick: () => void;
  activeOperator?: Operator | null;
  activeKey?: string | null;
  disabled?: boolean;
}

/**
 * Calculator keypad component
 * Industry-standard layout with backspace button
 * Visual feedback for keyboard input
 * Percent via keyboard only, Negation button
 */
export function Keypad({
  onNumberClick,
  onOperatorClick,
  onDecimalClick,
  onEqualsClick,
  onClearClick,
  onDeleteClick,
  onNegateClick,
  onPercentClick,
  onSqrtClick,
  onInvertClick,
  activeOperator = null,
  activeKey = null,
  disabled = false,
}: KeypadProps) {
  // Helper to check if key is active
  const isActive = (key: string) => activeKey === key ? 'key-pressed' : '';

  return (
    <div className="calculator-keypad">
      {/* Row 0: Scientific Functions */}
      <button
        className={`key key-scientific ${isActive('SQRT')}`}
        onClick={onSqrtClick}
        disabled={disabled}
        title="Square Root (√)"
      >
        √
      </button>
      <button
        className={`key key-scientific ${isActive('INVERT')}`}
        onClick={onInvertClick}
        disabled={disabled}
        title="Reciprocal (1/x)"
      >
        1/x
      </button>
     
      {/* Percent button */}
      <button
        className={`key key-scientific ${isActive('%')}`}
        onClick={onPercentClick}
        disabled={disabled}
        title="Percent (%)"
      >
        %
      </button>
       {/* Backspace Button */}
       <button
        className={`key key-function key-delete ${isActive('Backspace')}`}
        onClick={onDeleteClick}
        disabled={disabled}
        title="Delete (Backspace)"
      >
        ⌫
      </button>

      {/* Row 1: Clear, Power, Divide, Multiply */}
      <button
        className={`key key-clear ${isActive('C')}`}
        onClick={onClearClick}
        disabled={disabled}
        title="Clear (Esc)"
      >
        C
      </button>

      <button
        className={`key key-operator ${activeOperator === Operator.POWER ? 'key-operator-active' : ''} ${isActive('^')}`}
        onClick={() => onOperatorClick(Operator.POWER)}
        disabled={disabled}
        title="Power (^)"
      >
        ^
      </button>
     
      <button
        className={`key key-operator ${activeOperator === Operator.DIVIDE ? 'key-operator-active' : ''} ${isActive('/')}`}
        onClick={() => onOperatorClick(Operator.DIVIDE)}
        disabled={disabled}
        title="Divide (/)"
      >
        ÷
      </button>
      <button
        className={`key key-operator ${activeOperator === Operator.MULTIPLY ? 'key-operator-active' : ''} ${isActive('*')}`}
        onClick={() => onOperatorClick(Operator.MULTIPLY)}
        disabled={disabled}
        title="Multiply (*)"
      >
        ×
      </button>

      {/* Row 2: 7, 8, 9, Subtract */}
      <button className={`key key-number ${isActive('7')}`} onClick={() => onNumberClick('7')} disabled={disabled}>7</button>
      <button className={`key key-number ${isActive('8')}`} onClick={() => onNumberClick('8')} disabled={disabled}>8</button>
      <button className={`key key-number ${isActive('9')}`} onClick={() => onNumberClick('9')} disabled={disabled}>9</button>
      <button
        className={`key key-operator ${activeOperator === Operator.SUBTRACT ? 'key-operator-active' : ''} ${isActive('-')}`}
        onClick={() => onOperatorClick(Operator.SUBTRACT)}
        disabled={disabled}
        title="Subtract (-)"
      >
        −
      </button>

      {/* Row 3: 4, 5, 6, Add */}
      <button className={`key key-number ${isActive('4')}`} onClick={() => onNumberClick('4')} disabled={disabled}>4</button>
      <button className={`key key-number ${isActive('5')}`} onClick={() => onNumberClick('5')} disabled={disabled}>5</button>
      <button className={`key key-number ${isActive('6')}`} onClick={() => onNumberClick('6')} disabled={disabled}>6</button>
      <button
        className={`key key-operator key-add ${activeOperator === Operator.ADD ? 'key-operator-active' : ''} ${isActive('+')}`}
        onClick={() => onOperatorClick(Operator.ADD)}
        disabled={disabled}
        title="Add (+)"
      >
        +
      </button>

      {/* Row 4: 1, 2, 3 + partial Equals */}
      <button className={`key key-number ${isActive('1')}`} onClick={() => onNumberClick('1')} disabled={disabled}>1</button>
      <button className={`key key-number ${isActive('2')}`} onClick={() => onNumberClick('2')} disabled={disabled}>2</button>
      <button className={`key key-number ${isActive('3')}`} onClick={() => onNumberClick('3')} disabled={disabled}>3</button>
      {/* Equals spans 2 rows */}
      <button
        className={`key key-equals ${isActive('=')}`}
        onClick={onEqualsClick}
        disabled={disabled}
        title="Equals (Enter)"
      >=</button>

      {/* Row 5: +/-, 0, Decimal */}
      <button
        className={`key key-number ${isActive('+/-')}`}
        onClick={onNegateClick}
        disabled={disabled}
        title="Toggle Sign (±)"
      >
        ±
      </button>
      <button
        className={`key key-number ${isActive('0')}`}
        onClick={() => onNumberClick('0')}
        disabled={disabled}
      >
        0
      </button>
      <button
        className={`key key-number ${isActive('.')}`}
        onClick={onDecimalClick}
        disabled={disabled}
        title="Decimal Point (.)"
      >
        .
      </button>
     
    </div>
  );
}
