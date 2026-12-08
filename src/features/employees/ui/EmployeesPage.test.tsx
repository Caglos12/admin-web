import { screen, waitFor, within } from "@testing-library/react";
import { db } from "@/test/db";
import { renderRoutes } from "@/test/render";
import { employeesRoutes } from "../index";

const renderAt = (route: string, user = {}) =>
  renderRoutes(employeesRoutes, { route, user });

/** Captura un empleado válido (CURP/RFC coherentes con la fecha). */
async function fillValidEmployee(user: ReturnType<typeof renderAt>["user"]) {
  await user.type(await screen.findByLabelText("Nombre(s)"), "Laura");
  await user.type(screen.getByLabelText("Apellidos"), "Hernández García");
  await user.type(screen.getByLabelText("CURP"), "hegg560427mvzrrl04");
  await user.type(screen.getByLabelText("RFC"), "hegg560427ab1");
  await user.type(screen.getByLabelText("Dirección"), "Av. Juárez 1, Xalapa");
  await user.type(screen.getByLabelText("Puesto"), "Contadora");
  await user.type(
    screen.getByLabelText("Correo institucional"),
    "laura@empresa.com",
  );
  await user.type(screen.getByLabelText("Número telefónico"), "228 123 4567");
  await user.type(
    screen.getByLabelText("Nombre del contacto"),
    "Pedro Hernández",
  );
  await user.type(screen.getByLabelText("Teléfono del contacto"), "2289876543");
}

describe("Empleados", () => {
  it("lista empleados con su puesto y estado", async () => {
    renderAt("/empleados");

    expect(
      await screen.findByText("Carlos Gómez Martínez"),
    ).toBeInTheDocument();
    expect(screen.getByText("Analista")).toBeInTheDocument();
    expect(
      screen.getByRole("switch", { name: "Activar Ana López Pérez" }),
    ).not.toBeChecked();
  });

  it("oculta acciones sin permiso", async () => {
    renderAt("/empleados", {
      isSuperAdmin: false,
      permissions: ["employees.list"],
    });
    await screen.findByText("Carlos Gómez Martínez");

    expect(
      screen.queryByRole("link", { name: /nuevo empleado/i }),
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole("switch", { name: "Desactivar Carlos Gómez Martínez" }),
    ).toBeDisabled();
  });

  it("registra un empleado: propone la fecha desde la CURP y normaliza los datos", async () => {
    const { user, router } = renderAt("/empleados/nuevo");
    await fillValidEmployee(user);

    // La fecha se llenó sola a partir de la CURP
    expect(screen.getByLabelText("Fecha de nacimiento")).toHaveValue(
      "1956-04-27",
    );

    await user.click(
      screen.getByRole("button", { name: "Registrar empleado" }),
    );

    expect(
      await screen.findByRole("heading", { name: "Laura Hernández García" }),
    ).toBeInTheDocument();
    expect(router.state.location.pathname).toMatch(/^\/empleados\/\d+$/);
    expect(db.employees.at(-1)).toMatchObject({
      curp: "HEGG560427MVZRRL04",
      rfc: "HEGG560427AB1",
      phone: "2281234567",
      personal_email: "",
    });
  });

  it("valida la CURP y su coherencia con la fecha antes de enviar", async () => {
    const { user } = renderAt("/empleados/nuevo");

    await user.type(await screen.findByLabelText("CURP"), "GOMC900115HDFRRL02");
    await user.tab();
    expect(
      await screen.findByText(
        "La CURP no es válida. Revisa los 18 caracteres.",
      ),
    ).toBeInTheDocument();

    await user.clear(screen.getByLabelText("CURP"));
    await user.type(screen.getByLabelText("CURP"), "GOMC900115HDFRRL01");
    await user.clear(screen.getByLabelText("Fecha de nacimiento"));
    await user.type(screen.getByLabelText("Fecha de nacimiento"), "1991-01-15");
    await user.click(
      screen.getByRole("button", { name: "Registrar empleado" }),
    );

    expect(
      await screen.findByText(
        "La fecha de nacimiento no coincide con la CURP.",
      ),
    ).toBeInTheDocument();
  });

  it("muestra en su campo la CURP duplicada que rechaza el backend", async () => {
    const { user } = renderAt("/empleados/nuevo");
    await fillValidEmployee(user);
    await user.clear(screen.getByLabelText("CURP"));
    await user.type(screen.getByLabelText("CURP"), "GOMC900115HDFRRL01");
    await user.clear(screen.getByLabelText("RFC"));
    await user.type(screen.getByLabelText("RFC"), "GOMC900115RL9");
    await user.clear(screen.getByLabelText("Fecha de nacimiento"));
    await user.type(screen.getByLabelText("Fecha de nacimiento"), "1990-01-15");
    await user.click(
      screen.getByRole("button", { name: "Registrar empleado" }),
    );

    expect(
      await screen.findByText("El valor del campo CURP ya está en uso."),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Los datos proporcionados no son válidos."),
    ).toBeInTheDocument();
  });

  it("muestra el detalle con sus secciones y vuelve al listado", async () => {
    const { user, router } = renderAt("/empleados/1");

    expect(
      await screen.findByRole("heading", { name: "Carlos Gómez Martínez" }),
    ).toBeInTheDocument();
    expect(screen.getByText("GOMC900115HDFRRL01")).toBeInTheDocument();
    expect(screen.getByText("55 8765 4321")).toBeInTheDocument();

    await user.click(screen.getByRole("link", { name: "Volver al listado" }));
    await waitFor(() =>
      expect(router.state.location.pathname).toBe("/empleados"),
    );
  });

  it("edita un empleado existente", async () => {
    const { user } = renderAt("/empleados/1/editar");

    const position = await screen.findByLabelText("Puesto");
    expect(position).toHaveValue("Analista");
    await user.clear(position);
    await user.type(position, "Gerente");
    await user.click(screen.getByRole("button", { name: "Guardar cambios" }));

    expect(await screen.findByText("Empleado actualizado")).toBeInTheDocument();
    expect(db.employees[0]?.position).toBe("Gerente");
  });

  it("elimina con confirmación", async () => {
    const { user } = renderAt("/empleados");
    await screen.findByText("Carlos Gómez Martínez");

    await user.click(
      screen.getByRole("button", { name: "Acciones de Carlos Gómez Martínez" }),
    );
    await user.click(await screen.findByRole("menuitem", { name: "Eliminar" }));
    await user.click(
      within(await screen.findByRole("alertdialog")).getByRole("button", {
        name: "Eliminar",
      }),
    );

    await waitFor(() =>
      expect(
        screen.queryByText("Carlos Gómez Martínez"),
      ).not.toBeInTheDocument(),
    );
    expect(db.employees).toHaveLength(1);
  });
});
