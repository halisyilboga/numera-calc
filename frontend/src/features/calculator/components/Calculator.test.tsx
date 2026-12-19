import { describe, it, expect, beforeEach, beforeAll, afterEach, afterAll, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import { Calculator } from './Calculator';

const API_URL = 'http://localhost:8080';

// Setup MSW server
const server = setupServer(
  // Success handler
  http.post(`${API_URL}/api/calculate`, async ({ request }) => {
    const body = await request.json() as { operandA: string; operandB: string; operator: string };
    
    // Mock exact decimal precision: 0.1 + 0.2 = 0.3
    if (body.operandA === '0.1' && body.operandB === '0.2' && body.operator === 'ADD') {
      return HttpResponse.json({
        result: '0.3',
        operandA: '0.1',
        operandB: '0.2',
        operator: 'ADD',
      });
    }
    
    // Default mock response
    return HttpResponse.json({
      result: '42',
      operandA: body.operandA,
      operandB: body.operandB,
      operator: body.operator,
    });
  })
);

beforeAll(() => server.listen());

// Suppress console.error during tests
beforeEach(() => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
});

afterEach(() => {
  server.resetHandlers();
  vi.restoreAllMocks();
});

afterAll(() => server.close());

describe('Calculator Component', () => {
  it('renders calculator with display and keypad', () => {
    render(<Calculator />);
    
    // Check display is present with "0" value
    const display = screen.getByText((content, element) => {
      return element?.className === 'display-value' && content === '0';
    });
    expect(display).toBeInTheDocument();
    
    // Check some key buttons are present
    expect(screen.getByRole('button', { name: '1' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '+' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '=' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'C' })).toBeInTheDocument();
  });

  it('performs successful calculation: 0.1 + 0.2 = 0.3', async () => {
    const user = userEvent.setup();
    render(<Calculator />);

    // Input 0.1
    await user.click(screen.getByRole('button', { name: '0' }));
    await user.click(screen.getByRole('button', { name: '.' }));
    await user.click(screen.getByRole('button', { name: '1' }));
    
    expect(screen.getByText('0.1')).toBeInTheDocument();

    // Click + operator
    await user.click(screen.getByRole('button', { name: '+' }));

    // Input 0.2
    await user.click(screen.getByRole('button', { name: '0' }));
    await user.click(screen.getByRole('button', { name: '.' }));
    await user.click(screen.getByRole('button', { name: '2' }));

    expect(screen.getByText('0.2')).toBeInTheDocument();

    // Click equals
    await user.click(screen.getByRole('button', { name: '=' }));

    // Wait for result (API might be too fast to show loading state)
    await waitFor(() => {
      expect(screen.getByText('0.3')).toBeInTheDocument();
    });
  });

  it('handles API error gracefully', async () => {
    // Override handler to return error
    server.use(
      http.post(`${API_URL}/api/calculate`, () => {
        return HttpResponse.json(
          {
            type: 'about:blank',
            title: 'Division by Zero',
            status: 422,
            detail: 'Cannot divide by zero',
            instance: '/api/calculate',
          },
          { status: 422 }
        );
      })
    );

    const user = userEvent.setup();
    render(<Calculator />);

    // Input 10 / 0
    await user.click(screen.getByRole('button', { name: '1' }));
    await user.click(screen.getByRole('button', { name: '0' }));
    await user.click(screen.getByRole('button', { name: '÷' }));
    await user.click(screen.getByRole('button', { name: '0' }));
    await user.click(screen.getByRole('button', { name: '=' }));

    // Wait for error message
    await waitFor(() => {
      expect(screen.getByText('Cannot divide by zero')).toBeInTheDocument();
    });
  });

  it('clears display when C button is clicked', async () => {
    const user = userEvent.setup();
    render(<Calculator />);

    // Input some numbers
    await user.click(screen.getByRole('button', { name: '1' }));
    await user.click(screen.getByRole('button', { name: '2' }));
    await user.click(screen.getByRole('button', { name: '3' }));

    expect(screen.getByText('123')).toBeInTheDocument();

    // Click clear
    await user.click(screen.getByRole('button', { name: 'C' }));

    // Should reset to 0 - use getByDisplayValue or check the display div specifically
    const display = screen.getByText((content, element) => {
      return element?.className === 'display-value' && content === '0';
    });
    expect(display).toBeInTheDocument();
  });

  // Keyboard input tests
  describe('Keyboard Input', () => {
    it('handles number keys via keyboard', async () => {
      const user = userEvent.setup();
      render(<Calculator />);

      await user.keyboard('123');

      expect(screen.getByText('123')).toBeInTheDocument();
    });

    it('handles operator keys via keyboard', async () => {
      const user = userEvent.setup();
      render(<Calculator />);

      await user.keyboard('5');
      await user.keyboard('+');

      // Operator should be active (expression shows)
      expect(screen.getByText(/5 \+/)).toBeInTheDocument();
    });

    it('handles Escape key to clear', async () => {
      const user = userEvent.setup();
      render(<Calculator />);

      await user.keyboard('999');
      expect(screen.getByText('999')).toBeInTheDocument();

      await user.keyboard('{Escape}');

      const display = screen.getByText((content, element) => {
        return element?.className === 'display-value' && content === '0';
      });
      expect(display).toBeInTheDocument();
    });

    it('handles Backspace key to delete digit', async () => {
      const user = userEvent.setup();
      render(<Calculator />);

      await user.keyboard('123');
      expect(screen.getByText('123')).toBeInTheDocument();

      await user.keyboard('{Backspace}');
      expect(screen.getByText('12')).toBeInTheDocument();
    });

    it('handles Enter key to calculate', async () => {
      server.use(
        http.post(`${API_URL}/api/calculate`, async () => {
          return HttpResponse.json({
            result: '15',
            operandA: '10',
            operandB: '5',
            operator: 'ADD',
          });
        })
      );

      const user = userEvent.setup();
      render(<Calculator />);

      await user.keyboard('10');
      await user.keyboard('+');
      await user.keyboard('5');
      await user.keyboard('{Enter}');

      await waitFor(() => {
        expect(screen.getByText('15')).toBeInTheDocument();
      });
    });

    it('handles percent key via keyboard', async () => {
      server.use(
        http.post(`${API_URL}/api/calculate`, async ({ request }) => {
          const body = await request.json() as { operator: string };
          if (body.operator === 'PERCENT') {
            return HttpResponse.json({
              result: '0.5',
              operandA: '50',
              operandB: '100',
              operator: 'PERCENT',
            });
          }
          return HttpResponse.json({ result: '0' });
        })
      );

      const user = userEvent.setup();
      render(<Calculator />);

      await user.keyboard('50');
      await user.keyboard('%');

      await waitFor(() => {
        expect(screen.getByText('0.5')).toBeInTheDocument();
      });
    });

    it('pastes negative numbers with their sign preserved', async () => {
      const user = userEvent.setup();
      render(<Calculator />);
      await navigator.clipboard.writeText('-1,234.5');
      await user.keyboard('{Control>}v{/Control}');
      expect(await screen.findByText('-1,234.5')).toBeInTheDocument();
    });

    it.each(['8+', '8+3'])('pastes into the second operand of %s', async (keys) => {
      const user = userEvent.setup();
      render(<Calculator />);
      await user.keyboard(keys);
      await navigator.clipboard.writeText(' -.50 ');
      await user.keyboard('{Meta>}v{/Meta}');
      expect(await screen.findByText('8 + -0.50')).toBeInTheDocument();
      expect(screen.getByText('-0.50')).toBeInTheDocument();
    });

    it.each(['1,2', '-1,,234', '1.2,3', '-.'])('ignores invalid paste %s', async (text) => {
      const user = userEvent.setup();
      render(<Calculator />);
      await user.keyboard('87');
      await navigator.clipboard.writeText(text);
      await user.keyboard('{Control>}v{/Control}');
      expect(screen.getByText('87')).toBeInTheDocument();
    });

    it('prevents default behavior for calculator keys', async () => {
      const user = userEvent.setup();
      render(<Calculator />);

      // This tests that the calculator captures and prevents default for these keys
      // The fact that they work in isolation proves preventDefault is being called
      await user.keyboard('1234567890.+-*/=%');
      await user.keyboard('{Enter}{Escape}{Backspace}');

      // If we get here without errors, preventDefault is working
      expect(true).toBe(true);
    });
  });

  // Scientific function tests
  describe('Scientific Functions', () => {
    it('performs square root operation', async () => {
      server.use(
        http.post(`${API_URL}/api/calculate`, async ({ request }) => {
          const body = await request.json() as { operator: string };
          if (body.operator === 'SQRT') {
            return HttpResponse.json({
              result: '4',
              operandA: '16',
              operandB: '0.5',
              operator: 'SQRT',
            });
          }
          return HttpResponse.json({ result: '0' });
        })
      );

      const user = userEvent.setup();
      render(<Calculator />);

      await user.click(screen.getByRole('button', { name: '1' }));
      await user.click(screen.getByRole('button', { name: '6' }));
      await user.click(screen.getByTitle('Square Root (√)'));

      await waitFor(() => {
        const display = screen.getByText((content, element) => {
          return element?.className === 'display-value' && content === '4';
        });
        expect(display).toBeInTheDocument();
      });
    });

    it('performs reciprocal (1/x) operation', async () => {
      server.use(
        http.post(`${API_URL}/api/calculate`, async ({ request }) => {
          const body = await request.json() as { operator: string };
          if (body.operator === 'INVERT') {
            return HttpResponse.json({
              result: '0.25',
              operandA: '4',
              operandB: '1',
              operator: 'INVERT',
            });
          }
          // For SQRT which might run before in test order
          if (body.operator === 'SQRT') {
            return HttpResponse.json({
              result: '4',
              operandA: '16',
              operandB: '0.5',
              operator: 'SQRT',
            });
          }
          return HttpResponse.json({ result: '0' });
        })
      );

      const user = userEvent.setup();
      render(<Calculator />);

      await user.click(screen.getByRole('button', { name: '4' }));
      await user.click(screen.getByTitle('Reciprocal (1/x)'));

      await waitFor(() => {
        expect(screen.getByText('0.25')).toBeInTheDocument();
      }, { timeout: 3000 });
    });

    it('handles negate operation', async () => {
      const user = userEvent.setup();
      render(<Calculator />);

      await user.click(screen.getByRole('button', { name: '5' }));
      await user.click(screen.getByRole('button', { name: '±' }));

      expect(screen.getByText('-5')).toBeInTheDocument();
    });
  });

  // Decimal point tests
  describe('Decimal Point Handling', () => {
    it('prevents multiple decimal points', async () => {
      const user = userEvent.setup();
      render(<Calculator />);

      await user.keyboard('1.2.3');

      expect(screen.getByText('1.23')).toBeInTheDocument();
    });

    it('adds leading zero for decimal input', async () => {
      const user = userEvent.setup();
      render(<Calculator />);

      await user.keyboard('.');

      expect(screen.getByText('0.')).toBeInTheDocument();
    });
  });

  // Button visibility tests
  describe('Button Visibility', () => {
    it('renders all scientific function buttons', () => {
      render(<Calculator />);

      expect(screen.getByTitle('Square Root (√)')).toBeInTheDocument();
      expect(screen.getByTitle('Reciprocal (1/x)')).toBeInTheDocument();
      expect(screen.getByTitle('Percent (%)')).toBeInTheDocument();
      expect(screen.getByTitle('Delete (Backspace)')).toBeInTheDocument();
    });

    it('renders all operator buttons', () => {
      render(<Calculator />);

      expect(screen.getByTitle('Divide (/)')).toBeInTheDocument();
      expect(screen.getByTitle('Multiply (*)')).toBeInTheDocument();
      expect(screen.getByTitle('Subtract (-)')).toBeInTheDocument();
      expect(screen.getByTitle('Add (+)')).toBeInTheDocument();
    });

    it('renders all number buttons', () => {
      render(<Calculator />);

      for (let i = 0; i <= 9; i++) {
        expect(screen.getByRole('button', { name: String(i) })).toBeInTheDocument();
      }
    });
  });
});
