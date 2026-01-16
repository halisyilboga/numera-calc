/**
 * Operator constants matching backend API
 */
export const Operator = {
  ADD: 'ADD',
  SUBTRACT: 'SUBTRACT',
  MULTIPLY: 'MULTIPLY',
  DIVIDE: 'DIVIDE',
  PERCENT: 'PERCENT',
  SQRT: 'SQRT',
  INVERT: 'INVERT',
  POWER: 'POWER',
} as const;

export type Operator = typeof Operator[keyof typeof Operator];

/**
 * Request structure for calculation API
 * Note: All operands are strings to preserve precision
 */
export interface CalculationRequest {
  operandA: string;
  operandB: string;
  operator: Operator;
}

/**
 * Response structure from calculation API
 * Includes audit trail with echoed inputs
 */
export interface CalculationResult {
  result: string;
  operandA: string;
  operandB: string;
  operator: Operator;
}

/**
 * RFC 7807 Problem Details error response
 */
export interface ProblemDetails {
  type: string;
  title: string;
  status: number;
  detail: string;
  instance?: string;
}

/**
 * Calculator error with problem details
 */
export class CalculatorError extends Error {
  problemDetails: ProblemDetails;

  constructor(problemDetails: ProblemDetails, message?: string) {
    super(message || problemDetails.detail);
    this.name = 'CalculatorError';
    this.problemDetails = problemDetails;
  }
}
