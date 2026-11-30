import { useQuery } from '@tanstack/react-query'
import { dashboardService } from '@/lib/services'

export const queryKeys = {
  dashboardStats: ['dashboardStats'] as const,
}

export const useDashboardStats = () => {
  return useQuery({
    queryKey: queryKeys.dashboardStats,
    queryFn: () => dashboardService.getStats(),
    // No polling: every refresh re-reads the projects, certificates and messages tables, which spent the
    // Convex plan's database bandwidth while the dashboard sat open. It refreshes when the tab regains focus.
    staleTime: 30 * 1000,
    gcTime: 2 * 60 * 1000,
  })
}

