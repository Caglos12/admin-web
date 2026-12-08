import { ChevronRight } from 'lucide-react'
import { NavLink, useLocation } from 'react-router'
import { resolveIcon } from '@/shared/lib/icons'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/shared/ui/collapsible'
import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSkeleton,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
} from '@/shared/ui/sidebar'
import { useMenu } from '../application/auth.queries'
import type { MenuItem } from '../domain/auth.types'

function isActiveBranch(item: MenuItem, pathname: string): boolean {
  if (item.route && pathname.startsWith(item.route)) return true
  return item.children.some((child) => isActiveBranch(child, pathname))
}

/** Menú lateral construido con GET /auth/menu (solo lo que el usuario puede ver). */
export function SidebarNav() {
  const { data: menu, isLoading } = useMenu()
  const { pathname } = useLocation()

  return (
    <SidebarGroup data-tour="sidebar">
      <SidebarGroupLabel>Menú</SidebarGroupLabel>
      <SidebarMenu>
        {isLoading &&
          Array.from({ length: 4 }, (_, i) => (
            <SidebarMenuItem key={i}>
              <SidebarMenuSkeleton showIcon />
            </SidebarMenuItem>
          ))}

        {menu?.map((item) => {
          const Icon = resolveIcon(item.icon)

          if (item.children.length === 0) {
            return (
              <SidebarMenuItem key={item.id}>
                <SidebarMenuButton asChild tooltip={item.name} isActive={isActiveBranch(item, pathname)}>
                  <NavLink to={item.route ?? '#'}>
                    <Icon />
                    <span>{item.name}</span>
                  </NavLink>
                </SidebarMenuButton>
              </SidebarMenuItem>
            )
          }

          return (
            <Collapsible key={item.id} asChild defaultOpen={isActiveBranch(item, pathname)} className="group/collapsible">
              <SidebarMenuItem>
                <CollapsibleTrigger asChild>
                  <SidebarMenuButton tooltip={item.name}>
                    <Icon />
                    <span>{item.name}</span>
                    <ChevronRight className="ml-auto transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90" />
                  </SidebarMenuButton>
                </CollapsibleTrigger>
                <CollapsibleContent>
                  <SidebarMenuSub>
                    {item.children.map((child) => (
                      <SidebarMenuSubItem key={child.id}>
                        <SidebarMenuSubButton asChild isActive={isActiveBranch(child, pathname)}>
                          <NavLink to={child.route ?? '#'}>
                            <span>{child.name}</span>
                          </NavLink>
                        </SidebarMenuSubButton>
                      </SidebarMenuSubItem>
                    ))}
                  </SidebarMenuSub>
                </CollapsibleContent>
              </SidebarMenuItem>
            </Collapsible>
          )
        })}
      </SidebarMenu>
    </SidebarGroup>
  )
}
