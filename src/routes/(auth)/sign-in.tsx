import { createFileRoute, redirect } from '@tanstack/react-router'
import { SignIn } from '@/features/auth/sign-in'
import { useAuthStore } from '@/stores/auth-store'

export const Route = createFileRoute('/(auth)/sign-in')({
  beforeLoad: () => {
    const { isHydrated, adminIsAuthenticated } = useAuthStore.getState()
    // Only redirect if we know for sure the user is already authenticated
    // (after zustand persist has rehydrated from localStorage)
    if (isHydrated && adminIsAuthenticated) {
      throw redirect({ to: '/' })
    }
  },
  component: SignIn,
})
