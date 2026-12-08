import { http } from "@/shared/api/http";
import type { ApiResponse } from "@/shared/api/types";
import type {
  PasswordFormValues,
  Profile,
  ProfileFormValues,
} from "../domain/profile.types";

export const profileApi = {
  async get(): Promise<Profile> {
    const { data } = await http.get<ApiResponse<Profile>>("/profile");
    return data.data;
  },

  async update(payload: ProfileFormValues): Promise<Profile> {
    const { data } = await http.put<ApiResponse<Profile>>("/profile", payload);
    return data.data;
  },

  /** Devuelve el mensaje del backend ("Se cerraron tus otras sesiones"). */
  async changePassword(payload: PasswordFormValues): Promise<string> {
    const { data } = await http.put<ApiResponse<null>>(
      "/profile/password",
      payload,
    );
    return data.message;
  },
};
