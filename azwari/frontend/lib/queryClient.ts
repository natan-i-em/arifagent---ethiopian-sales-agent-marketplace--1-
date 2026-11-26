import { QueryClient } from '@tanstack/react-query';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 5, // 5 seconds data stays fresh
      refetchInterval: 10000, // Background active polling every 10 seconds for real-time sync across devices
      refetchIntervalInBackground: false, // Avoid excessive battery drain when tab is minimized
      gcTime: 1000 * 60 * 60, // 1 hour memory persistence
      refetchOnWindowFocus: true, // Auto-sync immediately when returning to tab
      retry: 1,
      placeholderData: (previousData: any) => previousData, // Retains existing data during background refetches so dashboards never flash blank
    },
  },
});
