import { useMemo, useState, type FormEvent } from "react";
import {
  Users,
  UserPlus,
  Search,
  ShieldCheck,
  Headset,
  User,
  Mail,
  MoreVertical,
  X,
  CheckCircle2,
  UserCheck,
  UserX,
  Filter,
} from "lucide-react";

type UserRole = "ADMIN" | "TECHNICIAN" | "REPORTER";

type UserStatus = "ACTIVE" | "INACTIVE";

type SystemUser = {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  department: string;
  initials: string;
};

const initialUsers: SystemUser[] = [
  {
    id: 1,
    name: "Juan Pérez",
    email: "juan@empresa.com",
    role: "ADMIN",
    status: "ACTIVE",
    department: "Administración TI",
    initials: "JP",
  },
  {
    id: 2,
    name: "Carlos Mendoza",
    email: "carlos@empresa.com",
    role: "TECHNICIAN",
    status: "ACTIVE",
    department: "Infraestructura",
    initials: "CM",
  },
  {
    id: 3,
    name: "Luis Torres",
    email: "luis@empresa.com",
    role: "TECHNICIAN",
    status: "ACTIVE",
    department: "Soporte técnico",
    initials: "LT",
  },
  {
    id: 4,
    name: "Ana García",
    email: "ana@empresa.com",
    role: "TECHNICIAN",
    status: "ACTIVE",
    department: "Aplicaciones",
    initials: "AG",
  },
  {
    id: 5,
    name: "María López",
    email: "maria@empresa.com",
    role: "REPORTER",
    status: "ACTIVE",
    department: "Administración",
    initials: "ML",
  },
  {
    id: 6,
    name: "Pedro Ramírez",
    email: "pedro@empresa.com",
    role: "REPORTER",
    status: "INACTIVE",
    department: "Contabilidad",
    initials: "PR",
  },
  {
    id: 7,
    name: "Sofía Castro",
    email: "sofia@empresa.com",
    role: "REPORTER",
    status: "ACTIVE",
    department: "Recursos Humanos",
    initials: "SC",
  },
];

const roleLabels: Record<UserRole, string> = {
  ADMIN: "Administrador",
  TECHNICIAN: "Técnico",
  REPORTER: "Reportante",
};

export default function UsersPage() {
  const [users, setUsers] = useState<SystemUser[]>(initialUsers);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [showModal, setShowModal] = useState(false);
  const [menuUserId, setMenuUserId] = useState<number | null>(null);

  const [form, setForm] = useState({
    name: "",
    email: "",
    role: "REPORTER" as UserRole,
    department: "",
  });

  const filteredUsers = useMemo(() => {
    return users.filter((user) => {
      const searchMatch =
        user.name.toLowerCase().includes(search.toLowerCase()) ||
        user.email.toLowerCase().includes(search.toLowerCase()) ||
        user.department.toLowerCase().includes(search.toLowerCase());

      const roleMatch =
        roleFilter === "ALL" || user.role === roleFilter;

      const statusMatch =
        statusFilter === "ALL" || user.status === statusFilter;

      return searchMatch && roleMatch && statusMatch;
    });
  }, [users, search, roleFilter, statusFilter]);

  const activeCount = users.filter(
    (user) => user.status === "ACTIVE"
  ).length;

  const adminCount = users.filter(
    (user) => user.role === "ADMIN"
  ).length;

  const technicianCount = users.filter(
    (user) => user.role === "TECHNICIAN"
  ).length;

  const reporterCount = users.filter(
    (user) => user.role === "REPORTER"
  ).length;

  const handleCreateUser = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const newUser: SystemUser = {
      id: Math.max(0, ...users.map((user) => user.id)) + 1,
      name: form.name.trim(),
      email: form.email.trim(),
      role: form.role,
      status: "ACTIVE",
      department: form.department.trim(),
      initials: form.name
        .trim()
        .split(/\s+/)
        .map((part) => part[0])
        .join("")
        .slice(0, 2)
        .toUpperCase(),
    };

    setUsers((previous) => [...previous, newUser]);
    setForm({
      name: "",
      email: "",
      role: "REPORTER",
      department: "",
    });
    setShowModal(false);
  };

  const toggleUserStatus = (id: number) => {
    setUsers((previous) =>
      previous.map((user) =>
        user.id === id
          ? {
              ...user,
              status: user.status === "ACTIVE" ? "INACTIVE" : "ACTIVE",
            }
          : user
      )
    );

    setMenuUserId(null);
  };

  const resetFilters = () => {
    setSearch("");
    setRoleFilter("ALL");
    setStatusFilter("ALL");
  };

  return (
    <div className="users-page">

      {/* ENCABEZADO */}

      <div className="page-heading">
        <div>
          <h1>Gestión de usuarios</h1>
          <p>
            Administra los usuarios, roles y accesos de SmartIT.
          </p>
        </div>

        <button
          className="primary-button"
          onClick={() => setShowModal(true)}
        >
          <UserPlus size={17} />
          Nuevo usuario
        </button>
      </div>

      {/* INDICADORES */}

      <section className="users-summary">

        <div className="user-stat-card">
          <div className="user-stat-icon blue">
            <Users size={21} />
          </div>
          <div>
            <span>Total de usuarios</span>
            <strong>{users.length}</strong>
          </div>
        </div>

        <div className="user-stat-card">
          <div className="user-stat-icon green">
            <UserCheck size={21} />
          </div>
          <div>
            <span>Usuarios activos</span>
            <strong>{activeCount}</strong>
          </div>
        </div>

        <div className="user-stat-card">
          <div className="user-stat-icon purple">
            <ShieldCheck size={21} />
          </div>
          <div>
            <span>Administradores</span>
            <strong>{adminCount}</strong>
          </div>
        </div>

        <div className="user-stat-card">
          <div className="user-stat-icon orange">
            <Headset size={21} />
          </div>
          <div>
            <span>Técnicos</span>
            <strong>{technicianCount}</strong>
          </div>
        </div>

        <div className="user-stat-card">
          <div className="user-stat-icon cyan">
            <User size={21} />
          </div>
          <div>
            <span>Reportantes</span>
            <strong>{reporterCount}</strong>
          </div>
        </div>

      </section>

      {/* LISTADO */}

      <section className="content-card users-list-card">

        <div className="users-list-heading">
          <div>
            <h3>Directorio de usuarios</h3>
            <p>Consulta y administra las cuentas registradas.</p>
          </div>

          <span className="users-results">
            {filteredUsers.length} resultados
          </span>
        </div>

        {/* FILTROS */}

        <div className="users-filters">

          <div className="users-search">
            <Search size={18} />
            <input
              type="text"
              placeholder="Buscar por nombre, correo o departamento..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          <select
            value={roleFilter}
            onChange={(event) => setRoleFilter(event.target.value)}
          >
            <option value="ALL">Todos los roles</option>
            <option value="ADMIN">Administrador</option>
            <option value="TECHNICIAN">Técnico</option>
            <option value="REPORTER">Reportante</option>
          </select>

          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
          >
            <option value="ALL">Todos los estados</option>
            <option value="ACTIVE">Activo</option>
            <option value="INACTIVE">Inactivo</option>
          </select>

          <button className="filter-reset" onClick={resetFilters}>
            <Filter size={16} />
            Limpiar
          </button>

        </div>

        {/* TABLA */}

        <div className="table-wrapper">
          <table className="incidents-table users-table">

            <thead>
              <tr>
                <th>USUARIO</th>
                <th>DEPARTAMENTO</th>
                <th>ROL</th>
                <th>ESTADO</th>
                <th>ACCIÓN</th>
              </tr>
            </thead>

            <tbody>
              {filteredUsers.map((user) => (
                <tr key={user.id}>

                  <td>
                    <div className="user-table-profile">
                      <div className={`user-table-avatar avatar-${user.id % 5}`}>
                        {user.initials}
                      </div>
                      <div>
                        <strong>{user.name}</strong>
                        <span>{user.email}</span>
                      </div>
                    </div>
                  </td>

                  <td>{user.department || "No especificado"}</td>

                  <td>
                    <span className={`role-badge ${user.role.toLowerCase()}`}>
                      {roleLabels[user.role]}
                    </span>
                  </td>

                  <td>
                    <span className={`user-status-badge ${user.status.toLowerCase()}`}>
                      <i />
                      {user.status === "ACTIVE" ? "Activo" : "Inactivo"}
                    </span>
                  </td>

                  <td>
                    <div className="user-action-container">

                      <button
                        className="user-menu-button"
                        title="Opciones"
                        aria-label={`Opciones de ${user.name}`}
                        aria-expanded={menuUserId === user.id}
                        onClick={() =>
                          setMenuUserId(
                            menuUserId === user.id ? null : user.id
                          )
                        }
                      >
                        <MoreVertical size={18} />
                      </button>

                      {menuUserId === user.id && (
                        <div className="user-action-menu">
                          <button
                            onClick={() => toggleUserStatus(user.id)}
                          >
                            {user.status === "ACTIVE" ? (
                              <>
                                <UserX size={15} />
                                Desactivar usuario
                              </>
                            ) : (
                              <>
                                <UserCheck size={15} />
                                Activar usuario
                              </>
                            )}
                          </button>
                        </div>
                      )}

                    </div>
                  </td>

                </tr>
              ))}
            </tbody>

          </table>

          {filteredUsers.length === 0 && (
            <div className="empty-incidents">
              <Users size={30} />
              <strong>No se encontraron usuarios</strong>
              <span>Modifica los filtros para ver otros resultados.</span>
            </div>
          )}
        </div>

      </section>

      <div className="dashboard-note">
        <CheckCircle2 size={16} />
        Los usuarios se gestionan temporalmente en memoria. La persistencia se implementará con Spring Boot y PostgreSQL.
      </div>

      {/* MODAL NUEVO USUARIO */}

      {showModal && (
        <div
          className="user-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setShowModal(false);
            }
          }}
        >
          <div
            className="user-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="new-user-title"
          >

            <div className="user-modal-heading">
              <div>
                <h2 id="new-user-title">Registrar nuevo usuario</h2>
                <p>Completa la información de la nueva cuenta.</p>
              </div>

              <button
                className="modal-close"
                onClick={() => setShowModal(false)}
                aria-label="Cerrar"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleCreateUser}>

              <div className="form-group">
                <label htmlFor="user-name">
                  Nombre completo <span>*</span>
                </label>
                <input
                  id="user-name"
                  type="text"
                  placeholder="Ej. Juan Pérez"
                  value={form.name}
                  onChange={(event) =>
                    setForm({ ...form, name: event.target.value })
                  }
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="user-email">
                  Correo electrónico <span>*</span>
                </label>
                <input
                  id="user-email"
                  type="email"
                  placeholder="usuario@empresa.com"
                  value={form.email}
                  onChange={(event) =>
                    setForm({ ...form, email: event.target.value })
                  }
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="user-department">
                  Departamento
                </label>
                <input
                  id="user-department"
                  type="text"
                  placeholder="Ej. Infraestructura"
                  value={form.department}
                  onChange={(event) =>
                    setForm({ ...form, department: event.target.value })
                  }
                />
              </div>

              <div className="form-group">
                <label htmlFor="user-role">
                  Rol del usuario <span>*</span>
                </label>
                <select
                  id="user-role"
                  value={form.role}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      role: event.target.value as UserRole,
                    })
                  }
                >
                  <option value="ADMIN">Administrador</option>
                  <option value="TECHNICIAN">Técnico</option>
                  <option value="REPORTER">Reportante</option>
                </select>
              </div>

              <div className="user-modal-actions">
                <button
                  type="button"
                  className="secondary-button"
                  onClick={() => setShowModal(false)}
                >
                  Cancelar
                </button>

                <button type="submit" className="primary-button">
                  <UserPlus size={16} />
                  Registrar usuario
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
}