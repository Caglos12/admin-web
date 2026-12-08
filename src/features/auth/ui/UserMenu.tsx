import {
  Compass,
  LogOut,
  Monitor,
  Moon,
  MonitorSmartphone,
  Sun,
  UserRound,
} from "lucide-react";
import { Link, useNavigate } from "react-router";
import { useSessionStore } from "@/shared/auth/session.store";
import { initials } from "@/shared/lib/format";
import { useThemeStore, type Theme } from "@/shared/lib/theme.store";
import { Avatar, AvatarFallback } from "@/shared/ui/avatar";
import { Button } from "@/shared/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/shared/ui/dropdown-menu";
import { useLogout } from "../application/auth.queries";

interface UserMenuProps {
  /** Lo inyecta la capa app (onboarding) para no acoplar features entre sí. */
  onStartTour?: () => void;
}

export function UserMenu({ onStartTour }: UserMenuProps) {
  const user = useSessionStore((s) => s.user);
  const { theme, setTheme } = useThemeStore();
  const logout = useLogout();
  const navigate = useNavigate();

  if (!user) return null;

  const signOut = (everywhere: boolean) =>
    logout.mutate(everywhere, {
      onSettled: () => navigate("/login", { replace: true }),
    });

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          className="h-auto gap-2 px-2 py-1.5"
          data-tour="user-menu"
          aria-label="Menú de usuario"
        >
          <Avatar className="size-8">
            <AvatarFallback>{initials(user.name)}</AvatarFallback>
          </Avatar>
          <div className="hidden text-left text-sm leading-tight sm:block">
            <p className="font-medium">{user.name}</p>
            <p className="text-xs text-muted-foreground">
              {user.roleName ?? "Sin perfil"}
            </p>
          </div>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-60">
        <DropdownMenuLabel className="font-normal">
          <p className="font-medium">{user.name}</p>
          <p className="truncate text-xs text-muted-foreground">{user.email}</p>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link to="/perfil">
            <UserRound /> Mi perfil
          </Link>
        </DropdownMenuItem>
        <DropdownMenuSub>
          <DropdownMenuSubTrigger>
            <MonitorSmartphone /> Tema
          </DropdownMenuSubTrigger>
          <DropdownMenuSubContent>
            <DropdownMenuRadioGroup
              value={theme}
              onValueChange={(v) => setTheme(v as Theme)}
            >
              <DropdownMenuRadioItem value="light">
                <Sun /> Claro
              </DropdownMenuRadioItem>
              <DropdownMenuRadioItem value="dark">
                <Moon /> Oscuro
              </DropdownMenuRadioItem>
              <DropdownMenuRadioItem value="system">
                <Monitor /> Sistema
              </DropdownMenuRadioItem>
            </DropdownMenuRadioGroup>
          </DropdownMenuSubContent>
        </DropdownMenuSub>
        {onStartTour && (
          <DropdownMenuItem onSelect={onStartTour}>
            <Compass /> Ver recorrido guiado
          </DropdownMenuItem>
        )}
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={() => signOut(false)}>
          <LogOut /> Cerrar sesión
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => signOut(true)} variant="destructive">
          <LogOut /> Cerrar todas las sesiones
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
