import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Display } from './Display';

describe('Display Component', () => {
  it('renders the formatted value when not loading and no error', () => {
    render(<Display value="1234567" expression="" error={null} isLoading={false} />);
    expect(screen.getByText('1,234,567')).toBeInTheDocument();
  });

  it('renders error message when error is present', () => {
    render(<Display value="123" expression="" error="Division by zero" isLoading={false} />);
    expect(screen.getByText('Division by zero')).toBeInTheDocument();
    expect(screen.queryByText('1,234,567')).not.toBeInTheDocument();
  });

  it('renders loading state when isLoading is true', () => {
    render(<Display value="123" expression="" error={null} isLoading={true} />);
    expect(screen.getByText('Calculating...')).toBeInTheDocument();
  });

  it('renders expression when provided', () => {
    render(<Display value="15" expression="10 + 5" error={null} isLoading={false} />);
    expect(screen.getByText('10 + 5')).toBeInTheDocument();
    expect(screen.getByText('15')).toBeInTheDocument();
  });

  it('does not render expression when empty', () => {
    render(<Display value="42" expression="" error={null} isLoading={false} />);
    expect(screen.getByText('42')).toBeInTheDocument();
    // expression div should not be present
  });

  it('formats numbers with thousands separators', () => {
    render(<Display value="1000000" expression="" error={null} isLoading={false} />);
    expect(screen.getByText('1,000,000')).toBeInTheDocument();
  });

  it('preserves decimal precision when formatting', () => {
    render(<Display value="1234567.89" expression="" error={null} isLoading={false} />);
    expect(screen.getByText('1,234,567.89')).toBeInTheDocument();
  });

  it('handles trailing decimal correctly', () => {
    render(<Display value="1234." expression="" error={null} isLoading={false} />);
    expect(screen.getByText('1,234.')).toBeInTheDocument();
  });

  it('handles negative sign alone', () => {
    render(<Display value="-" expression="" error={null} isLoading={false} />);
    expect(screen.getByText('-')).toBeInTheDocument();
  });

  it('handles empty value', () => {
    render(<Display value="" expression="" error={null} isLoading={false} />);
    // Should render empty or fallback
  });

  it('handles non-numeric value by returning as-is', () => {
    render(<Display value="Error" expression="" error={null} isLoading={false} />);
    expect(screen.getByText('Error')).toBeInTheDocument();
  });

  it('prioritizes error over loading state', () => {
    render(<Display value="123" expression="" error="Some error" isLoading={true} />);
    expect(screen.getByText('Some error')).toBeInTheDocument();
    expect(screen.queryByText('Calculating...')).not.toBeInTheDocument();
  });
});
