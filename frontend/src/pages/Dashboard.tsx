import { useEffect, useState } from "react";
import {
  Ticket,
  Clock,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  RefreshCw,
  Users,
} from "lucide-react";

import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
} from "recharts";

import { Link } from "react-router-dom";
import { dashboardService } from "../services/dashboardService";
import type { DashboardResponse } from "../services/dashboardService";
import { useAuth } from "../contexts/AuthContext";

const chartColors = [
  "#2563eb",
  "#10b981",
  "#f59e0b",
  "#ef4444",
  "#8b5cf6",
  "#06b6d4",
  "#64748b",
];

const formatDate = (date: string) => {
  return new Intl.DateTimeFormat("es-PE", {
    dateStyle: "short",
    timeStyle: "short",
  }).format(new Date(date));
};

const getStatusClass = (status: string) => {
  const value = status.toLowerCase();

  if (value.includes("open") || value.includes("abiert")) {
    return "open";
  }

  if (value.includes("resolved") || value.includes("resuelt")) {
    return "resolved";
  }

  if (value.includes("closed") || value.includes("cerrad")) {
    return "resolved";
  }

  return "progress";
};

const getPriorityClass = (priority: string) => {
  return priority
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+/g, "-");
};

export default function Dashboard() {
  const { user } = useAuth();

  const [dashboard, setDashboard] = useState<DashboardResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadDashboard = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await dashboardService.getDashboard();
      setDashboard(data);
    } catch (err) {
      console.error("Error al cargar el Dashboard:", err);
      setError(
        "No se pudo obtener la información del Dashboard. Verifica que el backend esté disponible."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadDashboard();
  }, []);

  const highPriorityTickets =
    dashboard?.ticketsByPriority
      .filter((item) => {
        const name = item.name.toLowerCase();
        return name.includes("alta") || name.includes("crític") || name.includes("critic");
      })
      .reduce((total, item) => total + item.total, 0) ?? 0;

  const statistics = [
    {
      title: "Total de incidencias",
      value: dashboard?.totalTickets ?? 0,
      description: "registradas",
      icon: Ticket,
      color: "blue",
    },
    {
      title: "Pendientes",
      value: dashboard?.pendingTickets ?? 0,
      description: "por atender",
      icon: Clock,
      color: "orange",
    },
    {
      title: "Resueltas",
      value: dashboard?.resolvedTickets ?? 0,
      description: "incidencias resueltas",
      icon: CheckCircle2,
      color: "green",
    },
    {
      title: "Alta prioridad",
      value: highPriorityTickets,
      description: "requieren atención",
      icon: AlertTriangle,
      color: "red",
    },
  ];

  if (loading) {
    return (
      <div className="dashboard">
        <div className="content-card" style={{ padding: 40, textAlign: "center" }}>
          <RefreshCw size={25} />
          <p>Cargando información del Dashboard...</p>
        </div>
      </div>
    );
  }

  if (error || !dashboard) {
    return (
      <div className="dashboard">
        <div className="page-heading">
          <div>
            <h1>Dashboard</h1>
            <p>Resumen general de la gestión de incidencias TI.</p>
          </div>
        </div>

        <div className="content-card" style={{ padding: 30 }}>
          <AlertTriangle size={25} color="#dc2626" />
          <p>{error || "No hay información disponible."}</p>

          <button className="primary-button" onClick={loadDashboard}>
            <RefreshCw size={16} />
            Reintentar
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard">
      <div className="page-heading">
        <div>
          <h1>Dashboard</h1>
          <p>Resumen general de la gestión de incidencias TI.</p>
        </div>

        <Link to="/incidents/new" className="primary-button">
          <Ticket size={17} />
          Nueva incidencia
        </Link>
      </div>

      {/* Indicadores principales */}
      <section className="stats-grid">
        {statistics.map((stat) => {
          const Icon = stat.icon;

          return (
            <div className="stat-card" key={stat.title}>
              <div className="stat-top">
                <div className={`stat-icon ${stat.color}`}>
                  <Icon size={21} />
                </div>
              </div>

              <h2>{stat.value}</h2>
              <p className="stat-title">{stat.title}</p>
              <span className="stat-description">
                {stat.description}
              </span>
            </div>
          );
        })}
      </section>

      {/* Distribución de incidencias */}
      <section className="charts-grid">
        <div className="content-card">
          <div className="card-heading">
            <div>
              <h3>Incidencias por prioridad</h3>
              <p>Distribución según nivel de prioridad</p>
            </div>
          </div>

          <div className="priority-chart">
            {dashboard.ticketsByPriority.length > 0 ? (
              <>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={dashboard.ticketsByPriority}
                      dataKey="total"
                      nameKey="name"
                      innerRadius={65}
                      outerRadius={90}
                      paddingAngle={4}
                      stroke="none"
                    >
                      {dashboard.ticketsByPriority.map((item, index) => (
                        <Cell
                          key={item.name}
                          fill={chartColors[index % chartColors.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>

                <div className="priority-center">
                  <strong>{dashboard.totalTickets}</strong>
                  <span>Incidencias</span>
                </div>
              </>
            ) : (
              <p>No hay información de prioridades.</p>
            )}
          </div>

          <div className="priority-legend">
            {dashboard.ticketsByPriority.map((item, index) => (
              <div key={item.name}>
                <span>
                  <i
                    style={{
                      background: chartColors[index % chartColors.length],
                    }}
                  />
                  {item.name}
                </span>
                <strong>{item.total}</strong>
              </div>
            ))}
          </div>
        </div>

        <div className="content-card">
          <div className="card-heading">
            <div>
              <h3>Incidencias por categoría</h3>
              <p>Distribución según categoría registrada</p>
            </div>
          </div>

          <div className="priority-chart">
            {dashboard.ticketsByCategory.length > 0 ? (
              <>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={dashboard.ticketsByCategory}
                      dataKey="total"
                      nameKey="name"
                      innerRadius={65}
                      outerRadius={90}
                      paddingAngle={4}
                      stroke="none"
                    >
                      {dashboard.ticketsByCategory.map((item, index) => (
                        <Cell
                          key={item.name}
                          fill={chartColors[index % chartColors.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>

                <div className="priority-center">
                  <strong>
                    {dashboard.ticketsByCategory.reduce(
                      (total, item) => total + item.total,
                      0
                    )}
                  </strong>
                  <span>Clasificadas</span>
                </div>
              </>
            ) : (
              <p>No hay información de categorías.</p>
            )}
          </div>

          <div className="priority-legend">
            {dashboard.ticketsByCategory.map((item, index) => (
              <div key={item.name}>
                <span>
                  <i
                    style={{
                      background: chartColors[index % chartColors.length],
                    }}
                  />
                  {item.name}
                </span>
                <strong>{item.total}</strong>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Rendimiento de técnicos: solo administrador */}
      {user?.role === "ADMIN" && (
        <section className="content-card recent-card">
          <div className="card-heading">
            <div>
              <h3>Rendimiento de técnicos</h3>
              <p>Distribución de incidencias asignadas actualmente</p>
            </div>
            <Users size={20} />
          </div>

          <div className="table-wrapper">
            <table className="incidents-table">
              <thead>
                <tr>
                  <th>Técnico</th>
                  <th>Asignadas</th>
                  <th>Abiertas</th>
                  <th>En proceso</th>
                  <th>Pendientes</th>
                  <th>Resueltas</th>
                  <th>Cerradas</th>
                </tr>
              </thead>

              <tbody>
                {dashboard.technicianPerformance.length > 0 ? (
                  dashboard.technicianPerformance.map((technician) => (
                    <tr key={technician.technicianId}>
                      <td className="incident-title">
                        {technician.technicianName}
                      </td>
                      <td>{technician.totalAssigned}</td>
                      <td>{technician.openTickets}</td>
                      <td>{technician.inProgressTickets}</td>
                      <td>{technician.pendingTickets}</td>
                      <td>{technician.resolvedTickets}</td>
                      <td>{technician.closedTickets}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={7}>No hay información de técnicos.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Incidencias recientes */}
      <section className="content-card recent-card">
        <div className="card-heading">
          <div>
            <h3>Incidencias recientes</h3>
            <p>Últimas incidencias registradas en el sistema</p>
          </div>

          <Link to="/incidents" className="text-button">
            Ver todas <ArrowRight size={16} />
          </Link>
        </div>

        <div className="table-wrapper">
          <table className="incidents-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Incidencia</th>
                <th>Reportante</th>
                <th>Prioridad</th>
                <th>Estado</th>
                <th>Fecha</th>
              </tr>
            </thead>

            <tbody>
              {dashboard.recentTickets.length > 0 ? (
                dashboard.recentTickets.map((incident) => (
                  <tr key={incident.id}>
                    <td className="incident-id">
                      {incident.ticketNumber}
                    </td>

                    <td className="incident-title">
                      <Link to={`/incidents/${incident.id}`}>
                        {incident.title}
                      </Link>
                    </td>

                    <td>{incident.reporterName}</td>

                    <td>
                      <span
                        className={`priority-badge ${getPriorityClass(
                          incident.priority
                        )}`}
                      >
                        {incident.priority}
                      </span>
                    </td>

                    <td>
                      <span
                        className={`status-badge ${getStatusClass(
                          incident.status
                        )}`}
                      >
                        {incident.status}
                      </span>
                    </td>

                    <td className="date-cell">
                      {formatDate(incident.createdAt)}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6}>
                    No hay incidencias registradas.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <div className="dashboard-note">
        <CheckCircle2 size={16} />
        Información obtenida del backend de SmartIT.
      </div>
    </div>
  );
}