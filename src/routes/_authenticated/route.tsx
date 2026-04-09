import { createFileRoute, redirect } from '@tanstack/react-router'
import { useAuthStore } from '@/stores/auth-store'
import { AuthenticatedLayout } from '@/components/layout/authenticated-layout'

export const Route = createFileRoute('/_authenticated')({
  beforeLoad: () => {
    const { isHydrated, adminIsAuthenticated } = useAuthStore.getState()
    // Only redirect if we know for sure the user is not authenticated
    // (after zustand persist has rehydrated from localStorage)
    if (isHydrated && !adminIsAuthenticated) {
      throw redirect({ to: '/sign-in' })
    }
  },
  component: AuthenticatedLayout,
})
