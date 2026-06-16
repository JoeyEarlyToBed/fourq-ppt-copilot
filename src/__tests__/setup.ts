import { vi } from 'vitest';

// Mock Zustand store for consistent test state
vi.mock('@/store/useFourQStore', () => ({
  useFourQStore: {
    getState: vi.fn(),
    setState: vi.fn(),
  },
}));
