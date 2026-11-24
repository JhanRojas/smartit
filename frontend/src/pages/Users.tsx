import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import {
  Users,
  UserPlus,
  Search,
  ShieldCheck,
  Headset,
  User,
  MoreVertical,
  X,
  CheckCircle2,
  UserCheck,
  UserX,
  Filter,
  Loader2,
  AlertCircle,
} from "lucide-react";

import {
  userService,
  type SmartITUser,
  type CreateUserRequest,
} from "../services/userService";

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

const roleLabels: Record<UserRole, string> = {
  ADMIN: "Administrador",
  TECHNICIAN: "Técnico",
  REPORTER: "Reportante",
};

const mapBackendUser = (user: SmartITUser): SystemUser => ({
  id: user.id,
  name: `${user.firstName} ${user.lastName}`,
  email: user.email,
  role:
    user.role === "ADMIN"
      ? "ADMIN"
      : user.role === "TECH"
        ? "TECHNICIAN"
        : "REPORTER",
  status: user.active ? "ACTIVE" : "INACTIVE",
  department: "",
  initials: `${user.firstName[0] ?? ""}${user.lastName[0] ?? ""}`.toUpperCase(),
});

function getErrorMessage(error: unknown): string {
  const message = (
    error as {
      response?: {
        data?: {
          message?: string;
        };
      };
    }
  )?.response?.data?.message;

  return message || "Ocurrió un error al procesar la solicitud.";
}

export default function UsersPage() {
  const [users, setUsers] = useState<SystemUser[]>([]);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const [showModal, setShowModal] = useState(false);
  const [menuUserId, setMenuUserId] = useState<number | null>(null);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [processingUserId, setProcessingUserId] = useState<number | null>(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    role: "USER" as "TECH" | "USER",
  });

  const loadUsers = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const data = await userService.getUsers();

      setUsers(data.map(mapBackendUser));
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const filteredUsers = useMemo(() => {
    return users.filter((user) => {
      const searchMatch =
        user.name.toLowerCase().includes(search.toLowerCase()) ||
        user.email.toLowerCase().includes(search.toLowerCase());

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

  const resetForm = () => {
    setForm({
      firstName: "",
      lastName: "",
      email: "",
      password: "",
      role: "USER",
    });
  };

  const handleCreateUser = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    try {
      setSubmitting(true);
      setError("");
      setSuccess("");

      const request: CreateUserRequest = {
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        email: form.email.trim(),
        password: form.password,
        roleCode: form.role,
      };

      await userService.createUser(request);

      await loadUsers();

      resetForm();
      setShowModal(false);
      setSuccess("Usuario registrado correctamente.");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const toggleUserStatus = async (user: SystemUser) => {
    try {
      setProcessingUserId(user.id);
      setError("");
      setSuccess("");
      setMenuUserId(null);

      if (user.status === "ACTIVE") {
        await userService.deactivateUser(user.id);
        setSuccess(`Se desactivó el usuario ${user.name}.`);
      } else {
        await userService.activateUser(user.id);
        setSuccess(`Se activó el usuario ${user.name}.`);
      }

      await loadUsers();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setProcessingUserId(null);
    }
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
          onClick={() => {
            resetForm();
            setError("");
            setShowModal(true);
          }}
        >
          <UserPlus size={17} />
          Nuevo usuario
        </button>
      </div>

      {/* MENSAJES */}

      {error && (
        <div className="dashboard-note" role="alert">
          <AlertCircle size={17} />
          {error}
        </div>
      )}

      {success && (
        <div className="dashboard-note">
          <CheckCircle2 size={17} />
          {success}
        </div>
      )}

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
              placeholder="Buscar por nombre o correo..."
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
              {!loading && !error && filteredUsers.map((user) => (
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
                        disabled={processingUserId === user.id}
                        onClick={() =>
                          setMenuUserId(
                            menuUserId === user.id ? null : user.id
                          )
                        }
                      >
                        {processingUserId === user.id ? (
                          <Loader2 size={18} className="spin" />
                        ) : (
                          <MoreVertical size={18} />
                        )}
                      </button>

                      {menuUserId === user.id && (
                        <div className="user-action-menu">
                          <button
                            onClick={() => toggleUserStatus(user)}
                            disabled={processingUserId !== null}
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

          {loading && (
            <div className="empty-incidents">
              <Loader2 size={30} className="spin" />
              <strong>Cargando usuarios...</strong>
            </div>
          )}

          {!loading && !error && filteredUsers.length === 0 && (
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
        Información de usuarios obtenida desde el backend de SmartIT.
      </div>

      {/* MODAL NUEVO USUARIO */}

      {showModal && (
        <div
          className="user-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !submitting) {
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
                disabled={submitting}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleCreateUser}>

              <div className="form-group">
                <label htmlFor="user-first-name">
                  Nombres <span>*</span>
                </label>
                <input
                  id="user-first-name"
                  type="text"
                  placeholder="Ej. Juan"
                  value={form.firstName}
                  onChange={(event) =>
                    setForm({ ...form, firstName: event.target.value })
                  }
                  maxLength={100}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="user-last-name">
                  Apellidos <span>*</span>
                </label>
                <input
                  id="user-last-name"
                  type="text"
                  placeholder="Ej. Pérez García"
                  value={form.lastName}
                  onChange={(event) =>
                    setForm({ ...form, lastName: event.target.value })
                  }
                  maxLength={100}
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
                  maxLength={150}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="user-password">
                  Contraseña <span>*</span>
                </label>
                <input
                  id="user-password"
                  type="password"
                  placeholder="Mínimo 8 caracteres"
                  value={form.password}
                  onChange={(event) =>
                    setForm({ ...form, password: event.target.value })
                  }
                  minLength={8}
                  maxLength={72}
                  autoComplete="new-password"
                  required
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
                      role: event.target.value as "TECH" | "USER",
                    })
                  }
                >
                  <option value="USER">Reportante</option>
                  <option value="TECH">Técnico</option>
                </select>
              </div>

              {error && (
                <div className="dashboard-note" role="alert">
                  <AlertCircle size={16} />
                  {error}
                </div>
              )}

              <div className="user-modal-actions">
                <button
                  type="button"
                  className="secondary-button"
                  onClick={() => {
                    setShowModal(false);
                    setError("");
                  }}
                  disabled={submitting}
                >
                  Cancelar
                </button>

                <button
                  type="submit"
                  className="primary-button"
                  disabled={submitting}
                >
                  {submitting ? (
                    <Loader2 size={16} className="spin" />
                  ) : (
                    <UserPlus size={16} />
                  )}
                  {submitting ? "Registrando..." : "Registrar usuario"}
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
}