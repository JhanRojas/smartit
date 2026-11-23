import { useMemo, useState } from "react";
import {
  Search,
  Plus,
  Eye,
  Filter,
  RefreshCw,
  AlertCircle,
  Clock,
  CheckCircle2,
  XCircle,
} from "lucide-react";
import { Link } from "react-router-dom";

type Incident = {
  id: string;
  title: string;
  description: string;
  reporterEmail: string;
  category: string;
  priority: string;
  status: string;
  assignedTo: string;
  date: string;
};

const initialIncidents: Incident[] = [
  {
    id: "INC-1024",
    title: "Error de conexión con servidor",
    description: "El servidor principal presenta errores de conexión.",
    reporterEmail: "juan@empresa.com",
    category: "Infraestructura",
    priority: "CRITICAL",
    status: "OPEN",
    assignedTo: "Carlos Mendoza",
    date: "22/11/2026",
  },
  {
    id: "INC-1023",
    title: "Problemas de acceso al sistema",
    description: "Los usuarios no pueden ingresar al aplicativo.",
    reporterEmail: "maria@empresa.com",
    category: "Aplicaciones",
    priority: "HIGH",
    status: "IN_PROGRESS",
    assignedTo: "Luis Torres",
    date: "22/11/2026",
  },
  {
    id: "INC-1022",
    title: "Instalación de software",
    description: "Solicitud de instalación de software corporativo.",
    reporterEmail: "pedro@empresa.com",
    category: "Software",
    priority: "MEDIUM",
    status: "RESOLVED",
    assignedTo: "Ana García",
    date: "21/11/2026",
  },
  {
    id: "INC-1021",
    title: "Lentitud en la red corporativa",
    description: "Se presenta lentitud en diferentes áreas.",
    reporterEmail: "soporte@empresa.com",
    category: "Redes",
    priority: "HIGH",
    status: "IN_PROGRESS",
    assignedTo: "Carlos Mendoza",
    date: "21/11/2026",
  },
  {
    id: "INC-1020",
    title: "Error al imprimir documentos",
    description: "La impresora del área administrativa no responde.",
    reporterEmail: "ana@empresa.com",
    category: "Hardware",
    priority: "LOW",
    status: "CLOSED",
    assignedTo: "Luis Torres",
    date: "20/11/2026",
  },
  {
    id: "INC-1019",
    title: "Falla en correo electrónico",
    description: "No se pueden enviar correos desde Outlook.",
    reporterEmail: "soporte@empresa.com",
    category: "Aplicaciones",
    priority: "CRITICAL",
    status: "OPEN",
    assignedTo: "Sin asignar",
    date: "20/11/2026",
  },
];

const priorityLabels: Record<string, string> = {
  CRITICAL: "Crítica",
  HIGH: "Alta",
  MEDIUM: "Media",
  LOW: "Baja",
};

const statusLabels: Record<string, string> = {
  OPEN: "Abierta",
  IN_PROGRESS: "En proceso",
  RESOLVED: "Resuelta",
  CLOSED: "Cerrada",
};

export default function Incidents() {
  const [incidents] = useState(initialIncidents);
  const [search, setSearch] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [categoryFilter, setCategoryFilter] = useState("ALL");

  const filteredIncidents = useMemo(() => {
    return incidents.filter((incident) => {
      const searchMatch =
        incident.id.toLowerCase().includes(search.toLowerCase()) ||
        incident.title.toLowerCase().includes(search.toLowerCase()) ||
        incident.reporterEmail.toLowerCase().includes(search.toLowerCase());

      const priorityMatch =
        priorityFilter === "ALL" ||
        incident.priority === priorityFilter;

      const statusMatch =
        statusFilter === "ALL" ||
        incident.status === statusFilter;

      const categoryMatch =
        categoryFilter === "ALL" ||
        incident.category === categoryFilter;

      return searchMatch && priorityMatch && statusMatch && categoryMatch;
    });
  }, [incidents, search, priorityFilter, statusFilter, categoryFilter]);

  const countOpen = incidents.filter(
    (item) => item.status === "OPEN"
  ).length;

  const countProgress = incidents.filter(
    (item) => item.status === "IN_PROGRESS"
  ).length;

  const countResolved = incidents.filter(
    (item) => item.status === "RESOLVED"
  ).length;

  const countCritical = incidents.filter(
    (item) => item.priority === "CRITICAL"
  ).length;

  function resetFilters() {
    setSearch("");
    setPriorityFilter("ALL");
    setStatusFilter("ALL");
    setCategoryFilter("ALL");
  }

  return (
    <div className="incidents-page">

      <div className="page-heading">
        <div>
          <h1>Gestión de incidencias</h1>
          <p>Administra, consulta y realiza seguimiento de las incidencias TI.</p>
        </div>

        <Link to="/incidents/new" className="primary-button">
          <Plus size={18} />
          Nueva incidencia
        </Link>
      </div>

      {/* RESUMEN */}

      <section className="incident-summary">

        <div className="summary-card">
          <div className="summary-icon blue">
            <AlertCircle size={21} />
          </div>
          <div>
            <span>Total registradas</span>
            <strong>{incidents.length}</strong>
          </div>
        </div>

        <div className="summary-card">
          <div className="summary-icon orange">
            <Clock size={21} />
          </div>
          <div>
            <span>Abiertas</span>
            <strong>{countOpen}</strong>
          </div>
        </div>

        <div className="summary-card">
          <div className="summary-icon purple">
            <RefreshCw size={21} />
          </div>
          <div>
            <span>En proceso</span>
            <strong>{countProgress}</strong>
          </div>
        </div>

        <div className="summary-card">
          <div className="summary-icon green">
            <CheckCircle2 size={21} />
          </div>
          <div>
            <span>Resueltas</span>
            <strong>{countResolved}</strong>
          </div>
        </div>

        <div className="summary-card">
          <div className="summary-icon red">
            <AlertCircle size={21} />
          </div>
          <div>
            <span>Prioridad crítica</span>
            <strong>{countCritical}</strong>
          </div>
        </div>

      </section>

      {/* FILTROS */}

      <section className="content-card incidents-list-card">

        <div className="incident-list-heading">
          <div>
            <h3>Listado de incidencias</h3>
            <p>Consulta y filtra las incidencias registradas.</p>
          </div>

          <span className="incident-total">
            {filteredIncidents.length} resultados
          </span>
        </div>

        <div className="incident-filters">

          <div className="incident-search">
            <Search size={18} />
            <input
              type="text"
              placeholder="Buscar por código, título o reportante..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
          >
            <option value="ALL">Todas las prioridades</option>
            <option value="CRITICAL">Crítica</option>
            <option value="HIGH">Alta</option>
            <option value="MEDIUM">Media</option>
            <option value="LOW">Baja</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="ALL">Todos los estados</option>
            <option value="OPEN">Abierta</option>
            <option value="IN_PROGRESS">En proceso</option>
            <option value="RESOLVED">Resuelta</option>
            <option value="CLOSED">Cerrada</option>
          </select>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
          >
            <option value="ALL">Todas las categorías</option>
            <option value="Infraestructura">Infraestructura</option>
            <option value="Aplicaciones">Aplicaciones</option>
            <option value="Software">Software</option>
            <option value="Redes">Redes</option>
            <option value="Hardware">Hardware</option>
          </select>

          <button
            className="filter-reset"
            onClick={resetFilters}
            title="Limpiar filtros"
          >
            <Filter size={17} />
            Limpiar
          </button>

        </div>

        {/* TABLA */}

        <div className="table-wrapper">
          <table className="incidents-table management-table">

            <thead>
              <tr>
                <th>CÓDIGO</th>
                <th>INCIDENCIA</th>
                <th>CATEGORÍA</th>
                <th>PRIORIDAD</th>
                <th>ESTADO</th>
                <th>RESPONSABLE</th>
                <th>FECHA</th>
                <th>ACCIÓN</th>
              </tr>
            </thead>

            <tbody>
              {filteredIncidents.map((incident) => (
                <tr key={incident.id}>

                  <td className="incident-id">
                    {incident.id}
                  </td>

                  <td>
                    <div className="management-title">
                      <strong>{incident.title}</strong>
                      <span>{incident.reporterEmail}</span>
                    </div>
                  </td>

                  <td>{incident.category}</td>

                  <td>
                    <span className={`priority-badge ${incident.priority.toLowerCase()}`}>
                      {priorityLabels[incident.priority]}
                    </span>
                  </td>

                  <td>
                    <span className={`status-badge ${incident.status.toLowerCase()}`}>
                      {statusLabels[incident.status]}
                    </span>
                  </td>

                  <td>{incident.assignedTo}</td>

                  <td className="date-cell">{incident.date}</td>

                  <td>
                    <Link
                      to={`/incidents/${incident.id}`}
                      className="view-button"
                      title="Consultar incidencia"
                      aria-label={`Consultar ${incident.id}`}
                    >
                      <Eye size={17} />
                    </Link>
                  </td>

                </tr>
              ))}
            </tbody>

          </table>

          {filteredIncidents.length === 0 && (
            <div className="empty-incidents">
              <XCircle size={30} />
              <strong>No se encontraron incidencias</strong>
              <span>Prueba modificando los filtros de búsqueda.</span>
            </div>
          )}
        </div>

      </section>

      <div className="dashboard-note">
        <AlertCircle size={16} />
        Información de demostración. La información real se obtendrá del backend.
      </div>

    </div>
  );
}