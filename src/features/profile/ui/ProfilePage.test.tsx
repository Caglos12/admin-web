import { screen, waitFor, within } from "@testing-library/react";
import { http as mswHttp } from "msw/http";
import { useSessionStore } from "@/shared/auth/session.store";
import { fail } from "@/test/handlers";
import { renderRoutes } from "@/test/render";
import { server } from "@/test/server";
import { profileRoutes } from "../index";

const renderProfile = () => renderRoutes(profileRoutes, { route: "/perfil" });
const accountForm = () =>
  screen.getByRole("form", { name: "Datos de la cuenta" });
const passwordForm = () =>
  screen.getByRole("form", { name: "Cambiar contraseña" });

describe("Mi perfil", () => {
  it("muestra los datos de mi cuenta", async () => {
    renderProfile();

    expect(
      await screen.findByRole("heading", { name: "Mi perfil" }),
    ).toBeInTheDocument();
    expect(within(accountForm()).getByLabelText("Nombre")).toHaveValue(
      "Super Administrador",
    );
    expect(screen.getByText("Acceso total")).toBeInTheDocument();
    // Sin cambios no se puede guardar
    expect(
      within(accountForm()).getByRole("button", { name: "Guardar cambios" }),
    ).toBeDisabled();
  });

  it("actualiza nombre y correo y los refleja en la sesión", async () => {
    const { user } = renderProfile();
    const name = await screen.findByLabelText("Nombre");

    await user.clear(name);
    await user.type(name, "Carlos Juárez");
    await user.click(
      within(accountForm()).getByRole("button", { name: "Guardar cambios" }),
    );

    expect(await screen.findByText("Perfil actualizado")).toBeInTheDocument();
    expect(useSessionStore.getState().user?.name).toBe("Carlos Juárez");
  });

  it("muestra en el campo el correo duplicado que rechaza el backend", async () => {
    const { user } = renderProfile();
    const email = await screen.findByLabelText("Correo electrónico");

    await user.clear(email);
    await user.type(email, "ana@example.com");
    await user.click(
      within(accountForm()).getByRole("button", { name: "Guardar cambios" }),
    );

    expect(
      await screen.findByText(
        "El valor del campo correo electrónico ya está en uso.",
      ),
    ).toBeInTheDocument();
    expect(email).toHaveAttribute("aria-invalid", "true");
  });

  describe("cambio de contraseña", () => {
    it("valida en el cliente que coincidan y sean distintas", async () => {
      const { user } = renderProfile();
      await screen.findByRole("heading", { name: "Mi perfil" });

      await user.type(screen.getByLabelText("Contraseña actual"), "password");
      await user.type(
        screen.getByLabelText("Nueva contraseña"),
        "NuevaClave123",
      );
      await user.type(
        screen.getByLabelText("Confirmar nueva contraseña"),
        "OtraClave123",
      );
      await user.click(
        within(passwordForm()).getByRole("button", {
          name: "Cambiar contraseña",
        }),
      );

      expect(
        await screen.findByText("Las contraseñas no coinciden"),
      ).toBeInTheDocument();
    });

    it("pinta en el campo la contraseña actual incorrecta", async () => {
      const { user } = renderProfile();
      await screen.findByRole("heading", { name: "Mi perfil" });

      await user.type(screen.getByLabelText("Contraseña actual"), "incorrecta");
      await user.type(
        screen.getByLabelText("Nueva contraseña"),
        "NuevaClave123",
      );
      await user.type(
        screen.getByLabelText("Confirmar nueva contraseña"),
        "NuevaClave123",
      );
      await user.click(
        within(passwordForm()).getByRole("button", {
          name: "Cambiar contraseña",
        }),
      );

      expect(
        await screen.findByText("La contraseña actual es incorrecta."),
      ).toBeInTheDocument();
      expect(screen.getByLabelText("Contraseña actual")).toHaveAttribute(
        "aria-invalid",
        "true",
      );
    });

    it("la cambia, avisa con el mensaje del backend y limpia los campos", async () => {
      const { user } = renderProfile();
      await screen.findByRole("heading", { name: "Mi perfil" });

      await user.type(screen.getByLabelText("Contraseña actual"), "password");
      await user.type(
        screen.getByLabelText("Nueva contraseña"),
        "NuevaClave123",
      );
      await user.type(
        screen.getByLabelText("Confirmar nueva contraseña"),
        "NuevaClave123",
      );
      // Los tres campos tienen el botón para mostrar/ocultar
      expect(
        within(passwordForm()).getAllByRole("button", {
          name: "Mostrar contraseña",
        }),
      ).toHaveLength(3);
      await user.click(
        within(passwordForm()).getByRole("button", {
          name: "Cambiar contraseña",
        }),
      );

      expect(
        await screen.findByText(
          "Contraseña actualizada. Se cerraron tus otras sesiones.",
        ),
      ).toBeInTheDocument();
      await waitFor(() =>
        expect(screen.getByLabelText("Contraseña actual")).toHaveValue(""),
      );
    });
  });

  it("muestra el error del servidor si no puede cargar el perfil", async () => {
    server.use(
      mswHttp.get("*/api/v1/profile", () =>
        fail(500, "SERVER_ERROR", "Error interno del servidor."),
      ),
    );
    renderProfile();

    expect(
      await screen.findByText("Error interno del servidor."),
    ).toBeInTheDocument();
  });
});
