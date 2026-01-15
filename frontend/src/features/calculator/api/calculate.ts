import axios, { AxiosError } from 'axios';
import type {
  CalculationRequest,
  CalculationResult,
  ProblemDetails,
} from '../types';
import { CalculatorError } from '../types';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080';

/**
 * Performs a calculation by calling the backend API
 * @throws {CalculatorError} if the API returns an error
 */
export async function calculate(
  request: CalculationRequest
): Promise<CalculationResult> {
  try {
    const response = await axios.post<CalculationResult>(
      `${API_BASE_URL}/api/calculate`,
      request,
      {
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );

    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      const axiosError = error as AxiosError<ProblemDetails>;

      // If the API returned a Problem Details response
      if (axiosError.response?.data) {
        throw new CalculatorError(axiosError.response.data);
      }

      // Network error or other issue
      throw new CalculatorError({
        type: 'about:blank',
        title: 'Network Error',
        status: 0,
        detail: axiosError.message || 'Failed to connect to calculator service',
      });
    }

    // Unknown error
    throw new CalculatorError({
      type: 'about:blank',
      title: 'Unknown Error',
      status: 500,
      detail: error instanceof Error ? error.message : 'An unknown error occurred',
    });
  }
}
