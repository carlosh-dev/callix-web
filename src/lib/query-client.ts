import { QueryClient } from '@tanstack/react-query';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // A API já guarda os dados em cache por 10 min; evita refazer a busca a todo momento
      staleTime: 60_000,
      retry: 1,
    },
  },
});
