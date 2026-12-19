import { useEffect, useState, useCallback } from 'react';
import { useCalculator } from '../hooks/useCalculator';
import { Display } from './Display';
import { Keypad } from './Keypad';
import { HistoryTape } from './HistoryTape';
import { Operator } from '../types';
import logo from '../assets/logo.png';
import './Calculator.css';

/**
 * Main Calculator Component
 *
 * Responsibilities:
 * - Layout and structure of the calculator
 * - Integration of Display, Keypad, and HistoryTape
 * - Error boundary and status management
 * - Keyboard event handling
 * Supports keyboard input including copy/paste
 */
export function Calculator() {
  const {
    display,
    expression,
    error,
    isLoading,
    history,
    currentOperator,
    inputNumber,
    inputOperator,
    inputDecimal,
    calculate,
    clear,
    deleteDigit,
    percent,
    negate,
    sqrt,
    invert,
    loadHistoryEntry,
    clearHistory,
    exportHistory,
  } = useCalculator();

  const [activeKey, setActiveKey] = useState<string | null>(null);

  const copyToClipboard = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(display);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  }, [display]);

  const pasteFromClipboard = useCallback(async () => {
    try {
      const text = await navigator.clipboard.readText();
      const cleanNumber = text.trim().replace(/,/g, ''); // Remove commas
      const isNegative = cleanNumber.startsWith('-');
      const digits = isNegative ? cleanNumber.slice(1) : cleanNumber;
      if (/^(?:\d+\.?\d*|\.\d+)$/.test(digits)) {
        // Input the magnitude first, then apply the sign to the final operand.
        clear();
        for (const char of digits) {
          if (char === '.') {
            inputDecimal();
          } else {
            inputNumber(char);
          }
        }
        if (isNegative) {
          negate();
        }
      }
    } catch (err) {
      console.error('Failed to paste:', err);
    }
  }, [clear, negate, inputDecimal, inputNumber]);

  // Keyboard event handler
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Copy/Paste with Ctrl/Cmd
      if ((e.ctrlKey || e.metaKey) && e.key === 'c') {
        e.preventDefault();
        copyToClipboard();
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key === 'v') {
        e.preventDefault();
        pasteFromClipboard();
        return;
      }

      // Prevent default for calculator keys
      if (/^[0-9.+\-*/=%]$/.test(e.key) || e.key === 'Enter' || e.key === 'Escape' || e.key === 'Backspace') {
        e.preventDefault();
      }

      // Visual feedback
      let keyId = e.key;
      if (e.key === 'Enter') keyId = '=';
      if (e.key === 'Escape') keyId = 'C';
      
      setActiveKey(keyId);
      setTimeout(() => setActiveKey(null), 150);

      // Number keys
      if (/^[0-9]$/.test(e.key)) {
        inputNumber(e.key);
      }
      // Decimal point
      else if (e.key === '.') {
        inputDecimal();
      }
      // Operators
      else if (e.key === '+') {
        inputOperator(Operator.ADD);
      } else if (e.key === '-') {
        inputOperator(Operator.SUBTRACT);
      } else if (e.key === '*') {
        inputOperator(Operator.MULTIPLY);
      } else if (e.key === '/') {
        inputOperator(Operator.DIVIDE);
      }
      // Percent
      else if (e.key === '%') {
        percent();
      }
      // Calculate
      else if (e.key === 'Enter' || e.key === '=') {
        calculate();
      }
      // Power
      else if (e.key === '^') {
        inputOperator(Operator.POWER);
      }
      // Clear
      else if (e.key === 'Escape' || e.key.toLowerCase() === 'c') {
        clear();
      }
      // Backspace
      else if (e.key === 'Backspace') {
        deleteDigit();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [inputNumber, inputOperator, inputDecimal, calculate, clear, deleteDigit, percent, copyToClipboard, pasteFromClipboard]);

  return (
    <div className="calculator-container">
      <div className="calculator">
        <div className="calculator-branding">
          <img src={logo} alt="Numera Calc" className="calculator-logo" />
        </div>
        <Display 
          value={display} 
          expression={expression}
          error={error} 
          isLoading={isLoading} 
        />
        <Keypad
          onNumberClick={inputNumber}
          onOperatorClick={inputOperator}
          onDecimalClick={inputDecimal}
          onEqualsClick={calculate}
          onClearClick={clear}
          onDeleteClick={deleteDigit}
          onNegateClick={negate}
          onPercentClick={percent}
          onSqrtClick={sqrt}
          onInvertClick={invert}
          activeOperator={currentOperator}
          activeKey={activeKey}
          disabled={isLoading}
        />
      </div>
      <HistoryTape
        history={history}
        onEntryClick={loadHistoryEntry}
        onClearHistory={clearHistory}
        onExportHistory={exportHistory}
      />
    </div>
  );
}
