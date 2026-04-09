import { Outlet, useNavigate } from '@tanstack/react-router'
import { useEffect } from 'react'
import { getCookie } from '@/lib/cookies'
import { cn } from '@/lib/utils'
import { LayoutProvider } from '@/context/layout-provider'
import { SearchProvider } from '@/context/search-provider'
import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar'
import { AppSidebar } from '@/components/layout/app-sidebar'
import { SkipToMain } from '@/components/skip-to-main'
import { useAuthStore } from '@/stores/auth-store'
import { useRouterStore } from '@/stores/router-store'
import { getSelectedRouter } from '@/api/router'
import { Loader2 } from 'lucide-react'

type AuthenticatedLayoutProps = {
  children?: React.ReactNode
}

export function AuthenticatedLayout({ children }: AuthenticatedLayoutProps) {
  const defaultOpen = getCookie('sidebar_state') !== 'false'
  const { isHydrated, adminIsAuthenticated } = useAuthStore()
  const routerIsHydrated = useRouterStore((s) => s.isHydrated)
  const navigate = useNavigate()

  // Wait for zustand persist to hydrate from localStorage, then check auth
  useEffect(() => {
    if (isHydrated && !adminIsAuthenticated) {
      navigate({ to: '/sign-in' })
    }
  }, [isHydrated, adminIsAuthenticated, navigate])

  // Restore selected router from backend on app startup.
  // This syncs the frontend store with the backend (Redis) selection,
  // ensuring consistency even if localStorage was cleared.
  useEffect(() => {
    if (!isHydrated || !adminIsAuthenticated || !routerIsHydrated) return

    const localId = useRouterStore.getState().selectedRouterId
    if (localId) return // Already have a router selected locally

    getSelectedRouter()
      .then((router) => {
        if (router) {
          useRouterStore.getState().setSelectedRouter(router.id, router.name)
        }
      })
      .catch(() => {
        // No router selected on backend — ignore
      })
  }, [isHydrated, adminIsAuthenticated, routerIsHydrated])

  // Show loading spinner while zustand rehydrates from localStorage
  if (!isHydrated) {
    return (
      <div className='flex h-svh items-center justify-center'>
        <Loader2 className='size-8 animate-spin text-muted-foreground' />
      </div>
    )
  }

  // If hydrated but not authenticated, render nothing (redirect is in progress)
  if (!adminIsAuthenticated) {
    return null
  }

  return (
    <SearchProvider>
      <LayoutProvider>
        <SidebarProvider defaultOpen={defaultOpen}>
          <SkipToMain />
          <AppSidebar />
          <SidebarInset
            className={cn(
              // Set content container, so we can use container queries
              '@container/content',

              // If layout is fixed, set the height
              // to 100svh to prevent overflow
              'has-data-[layout=fixed]:h-svh',

              // If layout is fixed and sidebar is inset,
              // set the height to 100svh - spacing (total margins) to prevent overflow
              'peer-data-[variant=inset]:has-data-[layout=fixed]:h-[calc(100svh-(var(--spacing)*4))]'
            )}
          >
            {children ?? <Outlet />}
          </SidebarInset>
        </SidebarProvider>
      </LayoutProvider>
    </SearchProvider>
  )
}
