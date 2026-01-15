import { Operator } from '../types';
import './Display.css';

interface DisplayProps {
  value: string;
  expression?: string; // T052: Secondary display
  error: string | null;
  isLoading: boolean;
}

/**
 * T051: Format number with thousands separators
 * Only formats the integer part, preserves decimal precision
 */
function formatNumber(value: string): string {
  // Don't format if it's not a valid number
  if (!value || value === '-') return value;
  
  // T056: Handle trailing decimal - format integer part, keep decimal
  if (value.endsWith('.')) {
    const intPart = value.slice(0, -1);
    const formattedInt = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return `${formattedInt}.`;
  }
  
  const num = parseFloat(value);
  if (isNaN(num)) return value;
  
  // Split into integer and decimal parts
  const parts = value.split('.');
  const intPart = parts[0];
  const decPart = parts[1];
  
  // Format integer part with commas
  const formattedInt = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  
  return decPart !== undefined ? `${formattedInt}.${decPart}` : formattedInt;
}

/**
 * Calculator display component
 * Shows the current value with auto-scaling for long numbers
 * T043: Operator indicator, T051: Thousands separators, T052: Expression display
 */
export function Display({ value, expression, error, isLoading }: DisplayProps) {
  const formattedValue = formatNumber(value);
  
  return (
    <div className="calculator-display">
      {/* T052: Secondary expression display */}
      {expression && (
        <div className="display-expression">{expression}</div>
      )}
      {error ? (
        <div className="display-error">{error}</div>
      ) : isLoading ? (
        <div className="display-loading">Calculating...</div>
      ) : (
        <div className="display-value">{formattedValue}</div>
      )}
    </div>
  );
}
