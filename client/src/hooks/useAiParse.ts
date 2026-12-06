import { useState, useRef } from 'react';
import axiosInstance from '../api/axiosInstance';
import type { ParsedJobDescription } from '../types';
import { AxiosError } from 'axios';

interface UseAiParseReturn {
  parse: (jobDescription: string) => Promise<ParsedJobDescription | null>;
  isLoading: boolean;
  error: string | null;
  reset: () => void;
}

export const useAiParse = (): UseAiParseReturn => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const generation = useRef(0);
  const parse = async (jobDescription: string): Promise<ParsedJobDescription | null> => {
    const current = ++generation.current;
    setIsLoading(true);
    setError(null);
    try {
      const res = await axiosInstance.post<ParsedJobDescription>('/ai/parse', { jobDescription });
      return current === generation.current ? res.data : null;
    } catch (err: unknown) {
      let message = 'Failed to parse job description. Please try again.';
      if (err instanceof AxiosError && err.response?.data?.message) {
        message = err.response.data.message;
      }
      if (current === generation.current) setError(message);
      return null;
    } finally {
      if (current === generation.current) setIsLoading(false);
    }
  };

  const reset = () => { ++generation.current; setError(null); setIsLoading(false); };

  return { parse, isLoading, error, reset };
};
