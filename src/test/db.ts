/** "Base de datos" en memoria para las pruebas; se reinicia después de cada test. */

export interface DbUser {
  id: number;
  name: string;
  email: string;
  is_active: boolean;
  last_login_at: string | null;
  role: { id: number; name: string; display_name: string } | null;
  created_at: string;
  updated_at: string;
}

export interface DbRole {
  id: number;
  name: string;
  display_name: string;
  description: string | null;
  is_active: boolean;
  is_protected: boolean;
  users_count: number;
  created_at: string;
  updated_at: string;
}

export interface DbModule {
  id: number;
  parent_id: number | null;
  key: string;
  name: string;
  description: string | null;
  icon: string | null;
  route: string | null;
  order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface DbEmployee {
  id: number;
  first_name: string;
  last_name: string;
  full_name: string;
  curp: string;
  rfc: string;
  birth_date: string;
  age: number;
  position: string;
  address: string;
  personal_email: string | null;
  institutional_email: string;
  phone: string;
  emergency_contact_name: string;
  emergency_contact_phone: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

const NOW = "2026-11-30T12:00:00-06:00";

const seed = () => ({
  roles: [
    {
      id: 1,
      name: "super-admin",
      display_name: "Super Administrador",
      description: "Acceso total",
      is_active: true,
      is_protected: true,
      users_count: 1,
      created_at: NOW,
      updated_at: NOW,
    },
    {
      id: 2,
      name: "admin",
      display_name: "Administrador",
      description: null,
      is_active: true,
      is_protected: false,
      users_count: 1,
      created_at: NOW,
      updated_at: NOW,
    },
    {
      id: 3,
      name: "viewer",
      display_name: "Consulta",
      description: "Solo lectura",
      is_active: true,
      is_protected: false,
      users_count: 0,
      created_at: NOW,
      updated_at: NOW,
    },
  ] as DbRole[],
  users: [
    {
      id: 1,
      name: "Super Administrador",
      email: "admin@admin.com",
      is_active: true,
      last_login_at: NOW,
      role: { id: 1, name: "super-admin", display_name: "Super Administrador" },
      created_at: NOW,
      updated_at: NOW,
    },
    {
      id: 2,
      name: "Ana López",
      email: "ana@example.com",
      is_active: true,
      last_login_at: null,
      role: { id: 2, name: "admin", display_name: "Administrador" },
      created_at: NOW,
      updated_at: NOW,
    },
  ] as DbUser[],
  modules: [
    {
      id: 1,
      parent_id: null,
      key: "security",
      name: "Seguridad",
      description: null,
      icon: "pi pi-shield",
      route: null,
      order: 1,
      is_active: true,
      created_at: NOW,
      updated_at: NOW,
    },
    {
      id: 2,
      parent_id: 1,
      key: "users",
      name: "Usuarios",
      description: null,
      icon: "pi pi-users",
      route: "/seguridad/usuarios",
      order: 1,
      is_active: true,
      created_at: NOW,
      updated_at: NOW,
    },
    {
      id: 3,
      parent_id: 1,
      key: "roles",
      name: "Perfiles",
      description: null,
      icon: "pi pi-id-card",
      route: "/seguridad/perfiles",
      order: 2,
      is_active: true,
      created_at: NOW,
      updated_at: NOW,
    },
    {
      id: 4,
      parent_id: null,
      key: "audit",
      name: "Auditoría",
      description: null,
      icon: "pi pi-history",
      route: "/auditoria",
      order: 2,
      is_active: true,
      created_at: NOW,
      updated_at: NOW,
    },
    {
      id: 5,
      parent_id: null,
      key: "employees",
      name: "Empleados",
      description: null,
      icon: "pi pi-briefcase",
      route: "/empleados",
      order: 3,
      is_active: true,
      created_at: NOW,
      updated_at: NOW,
    },
  ] as DbModule[],
  employees: [
    {
      id: 1,
      first_name: "Carlos",
      last_name: "Gómez Martínez",
      full_name: "Carlos Gómez Martínez",
      curp: "GOMC900115HDFRRL01",
      rfc: "GOMC900115RL9",
      birth_date: "1990-01-15",
      age: 36,
      position: "Analista",
      address: "Av. Reforma 123, CDMX",
      personal_email: null,
      institutional_email: "carlos.gomez@empresa.com",
      phone: "5512345678",
      emergency_contact_name: "María Gómez",
      emergency_contact_phone: "5587654321",
      is_active: true,
      created_at: NOW,
      updated_at: NOW,
    },
    {
      id: 2,
      first_name: "Ana",
      last_name: "López Pérez",
      full_name: "Ana López Pérez",
      curp: "LOPA050320MJCPRNA1",
      rfc: "LOPA050320AB1",
      birth_date: "2005-03-20",
      age: 21,
      position: "Recursos Humanos",
      address: "Calle Juárez 45, Guadalajara",
      personal_email: "ana@gmail.com",
      institutional_email: "ana.lopez@empresa.com",
      phone: "3311112222",
      emergency_contact_name: "Luis López",
      emergency_contact_phone: "3333334444",
      is_active: false,
      created_at: NOW,
      updated_at: NOW,
    },
  ] as DbEmployee[],
  /** permisos del perfil por id: módulo → acciones */
  rolePermissions: {
    2: { 2: ["list", "view", "create", "update"], 4: ["list"] },
  } as Record<number, Record<number, string[]>>,
  nextId: 100,
});

export let db = seed();

export function resetDb(): void {
  db = seed();
}

export function nextId(): number {
  db.nextId += 1;
  return db.nextId;
}
