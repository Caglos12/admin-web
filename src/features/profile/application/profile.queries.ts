import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useSessionStore } from "@/shared/auth/session.store";
import { profileApi } from "../data/profile.api";

export const profileKeys = {
  all: ["profile"] as const,
};

export function useProfile() {
  return useQuery({ queryKey: profileKeys.all, queryFn: profileApi.get });
}

export function useUpdateProfile() {
  const queryClient = useQueryClient();
  const user = useSessionStore((s) => s.user);
  const setUser = useSessionStore((s) => s.setUser);

  return useMutation({
    mutationFn: profileApi.update,
    onSuccess: (profile) => {
      queryClient.setQueryData(profileKeys.all, profile);
      // El nombre y el correo también se ven en el menú de usuario: se actualiza la sesión
      if (user) setUser({ ...user, name: profile.name, email: profile.email });
      toast.success("Perfil actualizado");
    },
  });
}

export function useChangePassword() {
  return useMutation({
    mutationFn: profileApi.changePassword,
    onSuccess: (message) => toast.success(message),
  });
}
