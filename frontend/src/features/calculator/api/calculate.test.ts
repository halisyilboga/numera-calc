import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import axios from 'axios';
import { calculate } from './calculate';
import { Operator, CalculatorError } from '../types';

vi.mock('axios');

describe('calculate API client', () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('returns calculation result on success', async () => {
    const mockResponse = {
      data: {
        result: '0.3',
        operandA: '0.1',
        operandB: '0.2',
        operator: Operator.ADD,
      },
    };

    vi.mocked(axios.post).mockResolvedValue(mockResponse);

    const result = await calculate({
      operandA: '0.1',
      operandB: '0.2',
      operator: Operator.ADD,
    });

    expect(result.result).toBe('0.3');
    expect(axios.post).toHaveBeenCalledWith(
      'http://localhost:8080/api/calculate',
      { operandA: '0.1', operandB: '0.2', operator: Operator.ADD },
      { headers: { 'Content-Type': 'application/json' } }
    );
  });

  it('throws CalculatorError on API error with ProblemDetails', async () => {
    const problemDetails = {
      type: 'about:blank',
      title: 'Division by Zero',
      status: 422,
      detail: 'Cannot divide by zero',
    };

    const axiosError = {
      isAxiosError: true,
      response: {
        data: problemDetails,
        status: 422,
      },
      message: 'Request failed with status code 422',
    };

    vi.mocked(axios.post).mockRejectedValue(axiosError);
    vi.mocked(axios.isAxiosError).mockReturnValue(true);

    await expect(
      calculate({
        operandA: '10',
        operandB: '0',
        operator: Operator.DIVIDE,
      })
    ).rejects.toThrow(CalculatorError);
  });

  it('throws CalculatorError on network error', async () => {
    const networkError = {
      isAxiosError: true,
      message: 'Network Error',
      response: undefined,
    };

    vi.mocked(axios.post).mockRejectedValue(networkError);
    vi.mocked(axios.isAxiosError).mockReturnValue(true);

    await expect(
      calculate({
        operandA: '10',
        operandB: '5',
        operator: Operator.ADD,
      })
    ).rejects.toThrow(CalculatorError);
  });

  it('throws CalculatorError on unknown error', async () => {
    const unknownError = new Error('Something went wrong');

    vi.mocked(axios.post).mockRejectedValue(unknownError);
    vi.mocked(axios.isAxiosError).mockReturnValue(false);

    await expect(
      calculate({
        operandA: '10',
        operandB: '5',
        operator: Operator.ADD,
      })
    ).rejects.toThrow(CalculatorError);
  });

  it('handles non-Error unknown exceptions', async () => {
    vi.mocked(axios.post).mockRejectedValue('string error');
    vi.mocked(axios.isAxiosError).mockReturnValue(false);

    await expect(
      calculate({
        operandA: '10',
        operandB: '5',
        operator: Operator.ADD,
      })
    ).rejects.toThrow(CalculatorError);
  });
});
