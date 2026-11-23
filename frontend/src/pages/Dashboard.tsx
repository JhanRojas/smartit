import {
  Ticket,
  Clock,
  CheckCircle2,
  AlertTriangle,
  ArrowUpRight,
  ArrowRight,
} from "lucide-react";

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from "recharts";

import { Link } from "react-router-dom";

const statistics = [
  {
    title: "Total de incidencias",
    value: "248",
    change: "+12.5%",
    description: "vs. mes anterior",
    icon: Ticket,
    color: "blue",
    trend: "up",
  },
  {
    title: "Pendientes",
    value: "42",
    change: "16.9%",
    description: "del total",
    icon: Clock,
    color: "orange",
  },
  {
    title: "Resueltas",
    value: "186",
    change: "+8.2%",
    description: "vs. mes anterior",
    icon: CheckCircle2,
    color: "green",
    trend: "up",
  },
  {
    title: "Alta prioridad",
    value: "20",
    change: "8.1%",
    description: "requieren atención",
    icon: AlertTriangle,
    color: "red",
  },
];

const incidentTrend = [
  { day: "Lun", created: 18, resolved: 12 },
  { day: "Mar", created: 24, resolved: 19 },
  { day: "Mié", created: 16, resolved: 21 },
  { day: "Jue", created: 30, resolved: 22 },
  { day: "Vie", created: 22, resolved: 25 },
  { day: "Sáb", created: 14, resolved: 17 },
  { day: "Dom", created: 10, resolved: 13 },
];

const priorities = [
  { name: "Crítica", value: 8, color: "#ef4444" },
  { name: "Alta", value: 12, color: "#f97316" },
  { name: "Media", value: 28, color: "#eab308" },
  { name: "Baja", value: 52, color: "#22c55e" },
];

const recentIncidents = [
  {
    id: "INC-1024",
    title: "Error de conexión con servidor",
    category: "Infraestructura",
    priority: "Crítica",
    status: "Abierta",
    date: "22 Nov, 10:45",
  },
  {
    id: "INC-1023",
    title: "Problemas de acceso al sistema",
    category: "Aplicaciones",
    priority: "Alta",
    status: "En proceso",
    date: "22 Nov, 09:30",
  },
  {
    id: "INC-1022",
    title: "Solicitud de instalación de software",
    category: "Software",
    priority: "Media",
    status: "Resuelta",
    date: "21 Nov, 16:20",
  },
  {
    id: "INC-1021",
    title: "Lentitud en la red corporativa",
    category: "Redes",
    priority: "Alta",
    status: "En proceso",
    date: "21 Nov, 14:10",
  },
];

export default function Dashboard() {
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

                {stat.trend && (
                  <span className="stat-trend">
                    <ArrowUpRight size={14} />
                    {stat.change}
                  </span>
                )}
              </div>

              <h2>{stat.value}</h2>
              <p className="stat-title">{stat.title}</p>
              <span className="stat-description">
                {stat.change} {stat.description}
              </span>
            </div>
          );
        })}
      </section>

      {/* Gráficos */}
      <section className="charts-grid">
        <div className="content-card">
          <div className="card-heading">
            <div>
              <h3>Actividad de incidencias</h3>
              <p>Incidencias registradas y resueltas esta semana</p>
            </div>
            <span className="chart-period">Últimos 7 días</span>
          </div>

          <div className="chart-container">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={incidentTrend}>
                <defs>
                  <linearGradient id="createdGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563eb" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="resolvedGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                </defs>

                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e9edf3" />

                <XAxis dataKey="day" axisLine={false} tickLine={false} />
                <YAxis axisLine={false} tickLine={false} />

                <Tooltip />

                <Area
                  type="monotone"
                  dataKey="created"
                  name="Registradas"
                  stroke="#2563eb"
                  fill="url(#createdGradient)"
                  strokeWidth={2.5}
                />

                <Area
                  type="monotone"
                  dataKey="resolved"
                  name="Resueltas"
                  stroke="#10b981"
                  fill="url(#resolvedGradient)"
                  strokeWidth={2.5}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className="chart-legend">
            <span><i className="legend-blue" /> Registradas</span>
            <span><i className="legend-green" /> Resueltas</span>
          </div>
        </div>

        <div className="content-card">
          <div className="card-heading">
            <div>
              <h3>Incidencias por prioridad</h3>
              <p>Distribución según nivel de prioridad</p>
            </div>
          </div>

          <div className="priority-chart">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={priorities}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={65}
                  outerRadius={90}
                  paddingAngle={4}
                  stroke="none"
                >
                  {priorities.map((item) => (
                    <Cell key={item.name} fill={item.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="priority-center">
              <strong>100</strong>
              <span>Incidencias</span>
            </div>
          </div>

          <div className="priority-legend">
            {priorities.map((item) => (
              <div key={item.name}>
                <span>
                  <i style={{ background: item.color }} />
                  {item.name}
                </span>
                <strong>{item.value}%</strong>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Tabla de incidencias */}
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
                <th>Categoría</th>
                <th>Prioridad</th>
                <th>Estado</th>
                <th>Fecha</th>
              </tr>
            </thead>

            <tbody>
              {recentIncidents.map((incident) => (
                <tr key={incident.id}>
                  <td className="incident-id">{incident.id}</td>
                  <td className="incident-title">{incident.title}</td>
                  <td>{incident.category}</td>
                  <td>
                    <span className={`priority-badge ${incident.priority.toLowerCase()}`}>
                      {incident.priority}
                    </span>
                  </td>
                  <td>
                    <span className={`status-badge ${incident.status === "Abierta" ? "open" : incident.status === "Resuelta" ? "resolved" : "progress"}`}>
                      {incident.status}
                    </span>
                  </td>
                  <td className="date-cell">{incident.date}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <div className="dashboard-note">
        <AlertTriangle size={16} />
        Los datos mostrados son de demostración. Se conectarán al backend de SmartIT posteriormente.
      </div>
    </div>
  );
}