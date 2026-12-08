import { ShieldCheck } from 'lucide-react'
import { Link, Outlet, useLocation } from 'react-router'
import { SidebarNav, UserMenu, useProfileSync } from '@/features/auth'
import { OnboardingTour, useOnboardingStore } from '@/features/onboarding'
import { PageTransition } from '@/shared/components/PageTransition'
import { Separator } from '@/shared/ui/separator'
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarRail,
  SidebarTrigger,
} from '@/shared/ui/sidebar'
import { useRouteTitle } from '../route-handle'

const APP_NAME = import.meta.env.VITE_APP_NAME ?? 'API Core'

export function AppLayout() {
  useProfileSync()
  const location = useLocation()
  const title = useRouteTitle()
  const startTour = useOnboardingStore((s) => s.start)

  return (
    <SidebarProvider>
      <Sidebar collapsible="icon">
        <SidebarHeader>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton size="lg" asChild>
                <Link to="/">
                  <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
                    <ShieldCheck className="size-4" />
                  </div>
                  <span className="truncate font-semibold">{APP_NAME}</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarHeader>
        <SidebarContent>
          <SidebarNav />
        </SidebarContent>
        <SidebarRail />
      </Sidebar>

      <SidebarInset>
        <header className="sticky top-0 z-20 flex h-14 items-center gap-2 border-b bg-background/80 px-4 backdrop-blur">
          <span className="pointer-events-none absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-primary via-chart-6 to-chart-5" aria-hidden />
          <SidebarTrigger className="-ml-1" data-tour="sidebar-toggle" />
          <Separator orientation="vertical" className="mr-2 data-[orientation=vertical]:h-4" />
          <span className="text-sm font-medium text-primary">{title ?? 'Inicio'}</span>
          <div className="ml-auto">
            <UserMenu onStartTour={startTour} />
          </div>
        </header>

        <main className="flex-1 p-4 md:p-6">
          <PageTransition id={location.pathname}>
            <Outlet />
          </PageTransition>
        </main>
      </SidebarInset>

      <OnboardingTour />
    </SidebarProvider>
  )
}
