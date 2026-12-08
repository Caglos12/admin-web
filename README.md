# API Core · Panel de administración

Frontend en React + TypeScript para la API Laravel (`api-core`): login con refresh token, usuarios, perfiles, módulos (menú dinámico), permisos por módulo/usuario y auditoría.

| Área | Librería |
|---|---|
| Build / dev server | Vite 8 |
| UI | React 19, Tailwind CSS 4, shadcn/ui (Radix), lucide-react |
| Rutas | React Router 8 (data router, rutas diferidas por feature) |
| Datos del servidor | TanStack Query 5 + Axios |
| Estado global ligero | Zustand (sesión, tema, onboarding) |
| Tablas | TanStack Table 9 (orden/paginación del lado del servidor) |
| Formularios | React Hook Form + Zod |
| Animaciones | Motion (antes Framer Motion: mismo equipo, paquete `motion`) |
| Onboarding | React Joyride 3 |
| Pruebas | Vitest + React Testing Library + MSW |
| Lint | Oxlint (incluye reglas de fronteras entre features) |

## Puesta en marcha

```bash
cp .env.example .env     # VITE_API_PROXY_TARGET = URL de Laravel (http://localhost:8000)
npm install
npm run dev              # http://localhost:5173
```

En desarrollo Vite redirige `/api/*` a Laravel (sin CORS). Inicia sesión con el admin del seeder (`admin@admin.com` / `Admin123*`).

| Script | Qué hace |
|---|---|
| `npm run dev` | Servidor de desarrollo |
| `npm run build` | Typecheck + build de producción en `dist/` |
| `npm run test` / `test:watch` | Pruebas (Vitest) |
| `npm run lint` | Oxlint + reglas de arquitectura |
| `npm run check` | typecheck + lint + test (úsalo antes de cada commit / en CI) |

## Arquitectura: features + clean architecture

```
src/
├── app/                    Composición: providers, router, guards, layout, páginas globales
├── features/               Una carpeta por funcionalidad de negocio
│   ├── auth/               login, sesión, menú, menú de usuario
│   ├── users/  roles/  modules/  audit/  onboarding/
│   │   ├── domain/         tipos, esquemas Zod, reglas puras        (no conoce React)
│   │   ├── data/           llamadas HTTP de la feature               (no conoce React)
│   │   ├── application/    hooks: queries/mutations, estado de página, formularios
│   │   ├── ui/             componentes: solo pintan lo que les da application
│   │   └── index.ts        API pública (rutas y lo que app necesita)
├── shared/                 Base reutilizable, sin lógica de negocio de una feature
│   ├── api/                cliente HTTP (refresh token), errores, tipos de respuesta
│   ├── auth/               store de sesión, can(), <Can>
│   ├── domain/             conceptos comunes (acciones de permiso, matriz)
│   ├── components/         DataTable, PermissionMatrix, ConfirmDialog, FormInput…
│   ├── hooks/  lib/        useListParams (estado en la URL), utilidades
│   └── ui/                 componentes de shadcn/ui (generados, no se editan a mano)
└── test/                   setup de Vitest, servidor MSW, "BD" en memoria, render helper
```

Dirección de dependencias: `app → features → shared`. Dentro de una feature: `ui → application → data → domain`.

### Reglas para mantener el orden

1. **Co-location**: todo lo de una feature vive en su carpeta, y cada prueba junto al archivo que prueba (`UsersPage.tsx` + `UsersPage.test.tsx`).
2. **Sin importaciones cruzadas entre features**: lo verifica `npm run lint` (`.oxlintrc.json`). Si dos features necesitan lo mismo, va a `shared/`. Si una feature necesita datos de otra (p. ej. `users` necesita la lista de perfiles), pide esos datos en **su propia** capa `data/`.
3. **`app` solo importa la API pública** de cada feature (`@/features/users`), nunca sus archivos internos. **`shared` no importa features ni app.** Ambas reglas también las valida el linter.
4. **UI separada de la lógica**: los componentes de `ui/` no llaman a la API ni tienen reglas de negocio; usan hooks de `application/` (`useUsersPage`, `useUserForm`…).
5. **Profundidad máxima**: `src/features/<feature>/<capa>/<archivo>`. Si una carpeta necesita otro nivel, probablemente sea otra feature o algo para `shared/`.
6. **Al agregar una feature**: crea `src/features/<nombre>/{domain,data,application,ui}` + `index.ts`, regístrala en `app/router.tsx` y agrégala a la lista de features de `.oxlintrc.json`.

## Cómo encaja con la API

- **Tokens**: el access token va en cada request; si está por expirar (o llega un 401) el cliente usa el refresh token **una sola vez** aunque haya varias peticiones en paralelo, y reintenta. Si el refresh falla, cierra la sesión.
- **Permisos**: la sesión guarda los permisos efectivos (`/auth/me`, se re-sincroniza al volver a la pestaña). Las rutas declaran `handle.permission` y los botones usan `<Can permission="users.create">`. El super admin pasa todo.
- **Menú**: `/auth/menu` arma el sidebar. El campo `route` de cada módulo debe coincidir con una ruta de React Router (ej. `/seguridad/usuarios`). Al crear un módulo nuevo en la API, agrega su feature y su ruta aquí.
- **Iconos de módulos**: se guardan como texto (`pi pi-users` o `users`) y se traducen en `shared/lib/icons.ts`.
- **Listados**: página, orden y filtros viven en la URL (`?search=ana&sort=-created_at&page=2`) y se envían como `filter[x]` (spatie/laravel-query-builder).
- **Errores 422**: los mensajes de Laravel aparecen en su campo del formulario (`applyServerErrors`).

## Producción

```bash
VITE_API_URL=https://api.tu-dominio.com/api/v1 npm run build
```

Si el frontend y la API están en dominios distintos, en Laravel (`config/cors.php`) permite el origen del frontend y expón la cabecera `Content-Disposition` (`exposed_headers`) para que las descargas tengan su nombre de archivo. Configura el servidor web para devolver `index.html` en cualquier ruta (SPA).

## Pruebas

```bash
npm run test
```

- La API se simula con MSW (`src/test/handlers.ts`) sobre una "BD" en memoria que se reinicia en cada prueba.
- `renderWithProviders(ui, { route, user })` monta React Query, router en memoria, tooltips y toasts como en la app real; `user: { permissions: [...] }` simula un perfil sin super admin.
- Vitest usa la misma API que Jest (`describe`, `it`, `expect`, `vi.fn()`), así que no hace falta instalar Jest.
