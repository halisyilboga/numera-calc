import '@testing-library/jest-dom';

// Mock localStorage for tests
global.localStorage = {
  getItem: (key: string) => {
    const store: Record<string, string> = {};
    return store[key] || null;
  },
  setItem: (key: string, value: string) => {
    const store: Record<string, string> = {};
    store[key] = value;
  },
  removeItem: (key: string) => {
    const store: Record<string, string> = {};
    delete store[key];
  },
  clear: () => {
    // no-op
  },
  key: (index: number) => null,
  length: 0,
};
