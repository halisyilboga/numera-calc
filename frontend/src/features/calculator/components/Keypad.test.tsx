import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Keypad } from './Keypad';
import { Operator } from '../types';

describe('Keypad Component', () => {
  const defaultProps = {
    onNumberClick: vi.fn(),
    onOperatorClick: vi.fn(),
    onDecimalClick: vi.fn(),
    onEqualsClick: vi.fn(),
    onClearClick: vi.fn(),
    onDeleteClick: vi.fn(),
    onNegateClick: vi.fn(),
    onPercentClick: vi.fn(),
    onSqrtClick: vi.fn(),
    onInvertClick: vi.fn(),
    activeOperator: null,
    activeKey: null,
    disabled: false,
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders all number buttons', () => {
    render(<Keypad {...defaultProps} />);
    
    for (let i = 0; i <= 9; i++) {
      expect(screen.getByText(i.toString())).toBeInTheDocument();
    }
  });

  it('renders operator buttons', () => {
    render(<Keypad {...defaultProps} />);
    
    expect(screen.getByText('÷')).toBeInTheDocument();
    expect(screen.getByText('×')).toBeInTheDocument();
    expect(screen.getByText('−')).toBeInTheDocument();
    expect(screen.getByText('+')).toBeInTheDocument();
  });

  it('renders function buttons', () => {
    render(<Keypad {...defaultProps} />);
    
    expect(screen.getByText('C')).toBeInTheDocument();
    expect(screen.getByText('=')).toBeInTheDocument();
    expect(screen.getByText('.')).toBeInTheDocument();
    expect(screen.getByText('⌫')).toBeInTheDocument();
  });

  it('renders scientific buttons', () => {
    render(<Keypad {...defaultProps} />);
    
    expect(screen.getByText('√')).toBeInTheDocument();
    expect(screen.getByText('1/x')).toBeInTheDocument();
    expect(screen.getByText('%')).toBeInTheDocument();
    expect(screen.getByText('±')).toBeInTheDocument();
  });

  it('calls onNumberClick when number is clicked', () => {
    render(<Keypad {...defaultProps} />);
    
    fireEvent.click(screen.getByText('5'));
    expect(defaultProps.onNumberClick).toHaveBeenCalledWith('5');
  });

  it('calls onOperatorClick when operator is clicked', () => {
    render(<Keypad {...defaultProps} />);
    
    fireEvent.click(screen.getByText('+'));
    expect(defaultProps.onOperatorClick).toHaveBeenCalledWith(Operator.ADD);
  });

  it('calls onDecimalClick when decimal is clicked', () => {
    render(<Keypad {...defaultProps} />);
    
    fireEvent.click(screen.getByText('.'));
    expect(defaultProps.onDecimalClick).toHaveBeenCalled();
  });

  it('calls onEqualsClick when equals is clicked', () => {
    render(<Keypad {...defaultProps} />);
    
    fireEvent.click(screen.getByText('='));
    expect(defaultProps.onEqualsClick).toHaveBeenCalled();
  });

  it('calls onClearClick when C is clicked', () => {
    render(<Keypad {...defaultProps} />);
    
    fireEvent.click(screen.getByText('C'));
    expect(defaultProps.onClearClick).toHaveBeenCalled();
  });

  it('calls onDeleteClick when backspace is clicked', () => {
    render(<Keypad {...defaultProps} />);
    
    fireEvent.click(screen.getByText('⌫'));
    expect(defaultProps.onDeleteClick).toHaveBeenCalled();
  });

  it('calls onNegateClick when +/- is clicked', () => {
    render(<Keypad {...defaultProps} />);
    
    fireEvent.click(screen.getByText('±'));
    expect(defaultProps.onNegateClick).toHaveBeenCalled();
  });

  it('calls onPercentClick when % is clicked', () => {
    render(<Keypad {...defaultProps} />);
    
    fireEvent.click(screen.getByText('%'));
    expect(defaultProps.onPercentClick).toHaveBeenCalled();
  });

  it('calls onSqrtClick when √ is clicked', () => {
    render(<Keypad {...defaultProps} />);
    
    fireEvent.click(screen.getByText('√'));
    expect(defaultProps.onSqrtClick).toHaveBeenCalled();
  });

  it('calls onInvertClick when 1/x is clicked', () => {
    render(<Keypad {...defaultProps} />);
    
    fireEvent.click(screen.getByText('1/x'));
    expect(defaultProps.onInvertClick).toHaveBeenCalled();
  });

  it('calls onOperatorClick with POWER when power button is clicked', () => {
    render(<Keypad {...defaultProps} />);
    fireEvent.click(screen.getByTitle('Power (^)'));
    expect(defaultProps.onOperatorClick).toHaveBeenCalledWith('POWER'); 
  });

  it('disables all buttons when disabled prop is true', () => {
    render(<Keypad {...defaultProps} disabled={true} />);
    
    const buttons = screen.getAllByRole('button');
    buttons.forEach(button => {
      expect(button).toBeDisabled();
    });
  });

  it('shows active operator highlighting', () => {
    render(<Keypad {...defaultProps} activeOperator={Operator.ADD} />);
    
    const addButton = screen.getByText('+');
    expect(addButton.className).toContain('key-operator-active');
  });

  it('shows active key highlighting', () => {
    render(<Keypad {...defaultProps} activeKey="5" />);
    
    const fiveButton = screen.getByText('5');
    expect(fiveButton.className).toContain('key-pressed');
  });
});
