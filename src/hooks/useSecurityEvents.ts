import { useQuery } from '@tanstack/react-query';
import { toast } from 'sonner';

export interface SecurityEvent {
  id: string;
  timestamp: string;
  user?: string;
  action: string;
  success: boolean;
  ip: string;
}

export function useSecurityEvents() {
  return useQuery({
    queryKey: ['security', 'events'],
    queryFn: async (): Promise<SecurityEvent[]> => {
      const res = await fetch('/api/security/events', {
        credentials: 'include',
      });
      
      if (!res.ok) {
        toast.error('Erreur lors de la récupération des événements de sécurité');
        throw new Error('Failed to fetch security events');
      }
      
      return res.json();
    },
    staleTime: 1000 * 60 * 1, // 1 minute
    enabled: true,
  });
}