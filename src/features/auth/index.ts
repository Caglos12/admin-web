// API pública de la feature: lo único que otras capas (app) pueden importar.
export { LoginPage } from './ui/LoginPage'
export { SidebarNav } from './ui/SidebarNav'
export { UserMenu } from './ui/UserMenu'
export { useMenu, useProfileSync } from './application/auth.queries'
export type { MenuItem } from './domain/auth.types'
