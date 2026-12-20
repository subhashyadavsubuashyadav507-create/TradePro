
import { useQuery, useQueryClient } from '@tanstack/react-query';

const ML_API_URL = (
  process.env.NEXT_PUBLIC_ML_API_URL || ''
).replace(/\/+$/, '');

function getSymbol(symbol: string): string {
  return encodeURIComponent(symbol.trim().toUpperCase());
}

async function mlFetch<T>(path: string): Promise<T> {
  if (!ML_API_URL) {
    throw new Error('ML Backend URL is not configured.');
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);

  try {
    const response = await fetch(`${ML_API_URL}${path}`, {
      method: 'GET',
      headers: {
        Accept: 'application/json',
      },
      signal: controller.signal,
      cache: 'no-store',
    });

    if (!response.ok) {
      throw new Error(`ML API Error: ${response.status}`);
    }

    return await response.json() as T;
  } catch (error) {
    if (error instanceof Error && error.name === 'AbortError') {
      throw new Error('ML Backend request timed out.');
    }

    throw error;
  } finally {
    clearTimeout(timeout);
  }
}

function checkResponse<T>(response: any): T {
  if (response?.status !== 'success') {
    throw new Error(
      response?.message || 'ML API request failed.'
    );
  }

  return response.data as T;
}

const canFetch = (symbol: string) =>
  Boolean(symbol?.trim() && ML_API_URL);

export const mlKeys = {
  prediction: (symbol: string) => ['ml', 'predict', symbol] as const,
  history: (symbol: string, period: string) =>
    ['ml', 'history', symbol, period] as const,
  profile: (symbol: string) => ['ml', 'profile', symbol] as const,
  predictMulti: (symbol: string) =>
    ['ml', 'predict-multi', symbol] as const,
  news: (symbol: string) => ['ml', 'news', symbol] as const,
  sentiment: (symbol: string) => ['ml', 'sentiment', symbol] as const,
  analyze: (symbol: string) => ['ml', 'analyze', symbol] as const,
  currentPrice: (symbol: string) =>
    ['ml', 'price', symbol] as const,
};

export interface HistoryPoint {
  date: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface PredictionResult {
  symbol: string;
  current_price: number;
  predicted_price: number;
  predicted_change: number;
  horizon_days: number;
  confidence: number;
  recommendation: string;
  timestamp: string;
  technicals?: {
    rsi: number;
    macd: number;
    macd_signal: number;
    volatility_7d: number;
    bb_position: number;
    ma_7: number;
    ma_30: number;
  };
  top_factors?: {
    feature: string;
    importance: number;
  }[];
  [key: string]: any;
}

export function usePrediction(symbol: string) {
  return useQuery({
    queryKey: mlKeys.prediction(symbol),
    queryFn: async () => {
      const response = await mlFetch<any>(
        `/agent/predict/${getSymbol(symbol)}`
      );

      return checkResponse<PredictionResult>(response);
    },
    enabled: canFetch(symbol),
    staleTime: 60 * 1000,
    retry: 1,
  });
}

export function useHistory(symbol: string, period = '1y') {
  return useQuery({
    queryKey: mlKeys.history(symbol, period),
    queryFn: async () => {
      const response = await mlFetch<any>(
        `/agent/history?symbol=${getSymbol(symbol)}&period=${encodeURIComponent(period)}`
      );

      return checkResponse<HistoryPoint[]>(response) || [];
    },
    enabled: canFetch(symbol),
    staleTime: 5 * 60 * 1000,
    retry: 1,
  });
}

export function useProfile(symbol: string) {
  return useQuery({
    queryKey: mlKeys.profile(symbol),
    queryFn: async () => {
      const response = await mlFetch<any>(
        `/agent/profile/${getSymbol(symbol)}`
      );

      return checkResponse<any>(response);
    },
    enabled: canFetch(symbol),
    staleTime: 30 * 60 * 1000,
    retry: 1,
  });
}

export function usePredictMulti(symbol: string) {
  return useQuery({
    queryKey: mlKeys.predictMulti(symbol),
    queryFn: async () => {
      const response = await mlFetch<any>(
        `/agent/predict-multi/${getSymbol(symbol)}`
      );

      return checkResponse<any>(response);
    },
    enabled: canFetch(symbol),
    staleTime: 60 * 1000,
    retry: 1,
  });
}

export function useNews(symbol: string) {
  return useQuery({
    queryKey: mlKeys.news(symbol),
    queryFn: async () => {
      const response = await mlFetch<any>(
        `/agent/news?symbol=${getSymbol(symbol)}&max_items=5`
      );

      if (response?.status !== 'success') {
        throw new Error(
          response?.message || 'News request failed.'
        );
      }

      return {
        articles: response.articles || response.data?.articles || [],
        aggregate_sentiment:
          response.aggregate_sentiment ||
          response.data?.aggregate_sentiment ||
          null,
      };
    },
    enabled: canFetch(symbol),
    staleTime: 3 * 60 * 1000,
    retry: 1,
  });
}

export function useSentiment(symbol: string) {
  return useQuery({
    queryKey: mlKeys.sentiment(symbol),
    queryFn: async () => {
      const response = await mlFetch<any>(
        `/agent/sentiment/${getSymbol(symbol)}`
      );

      return checkResponse<any>(response);
    },
    enabled: canFetch(symbol),
    staleTime: 3 * 60 * 1000,
    retry: 1,
  });
}

export function useAnalysis(symbol: string) {
  return useQuery({
    queryKey: mlKeys.analyze(symbol),
    queryFn: async () => {
      const response = await mlFetch<any>(
        `/agent/analyze/${getSymbol(symbol)}`
      );

      return checkResponse<any>(response);
    },
    enabled: canFetch(symbol),
    staleTime: 5 * 60 * 1000,
    retry: 1,
  });
}

export function useCurrentPrice(symbol: string) {
  return useQuery({
    queryKey: mlKeys.currentPrice(symbol),
    queryFn: async () => {
      const response = await mlFetch<any>(
        `/agent/current-price?symbol=${getSymbol(symbol)}`
      );

      return response?.status === 'success'
        ? response.data
        : response;
    },
    enabled: canFetch(symbol),
    staleTime: 30 * 1000,
    retry: 1,
  });
}

export function usePrefetchSymbol() {
  const queryClient = useQueryClient();

  return (symbol: string) => {
    if (!canFetch(symbol)) return;

    queryClient.prefetchQuery({
      queryKey: mlKeys.prediction(symbol),
      queryFn: async () => {
        const response = await mlFetch<any>(
          `/agent/predict/${getSymbol(symbol)}`
        );

        return checkResponse<PredictionResult>(response);
      },
      staleTime: 60 * 1000,
    });

    queryClient.prefetchQuery({
      queryKey: mlKeys.history(symbol, '1y'),
      queryFn: async () => {
        const response = await mlFetch<any>(
          `/agent/history?symbol=${getSymbol(symbol)}&period=1y`
        );

        return checkResponse<HistoryPoint[]>(response);
      },
      staleTime: 5 * 60 * 1000,
    });
  };
}
