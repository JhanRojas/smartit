import { useCallback, useEffect, useMemo, useState } from "react";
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
  Loader2,
} from "lucide-react";
import { Link } from "react-router-dom";
import { ticketService, type Ticket } from "../services/ticketService";

const priorityLabels: Record<string, string> = {
  CRITICAL: "Crítica",
  HIGH: "Alta",
  MEDIUM: "Media",
  LOW: "Baja",
};

const statusLabels: Record<string, string> = {
  OPEN: "Abierta",
  IN_PROGRESS: "En proceso",
  PENDING: "Pendiente",
  RESOLVED: "Resuelta",
  CLOSED: "Cerrada",
};

function formatDate(value: string) {
  if (!value) return "—";

  return new Intl.DateTimeFormat("es-PE", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(new Date(value));
}

export default function Incidents() {
  const [incidents, setIncidents] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [categoryFilter, setCategoryFilter] = useState("ALL");

  const loadIncidents = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const data = await ticketService.getTickets();
      setIncidents(data);
    } catch (err) {
      console.error("Error al cargar incidencias:", err);
      setError(
        "No fue posible cargar las incidencias. Verifica la conexión con el servidor."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadIncidents();
  }, [loadIncidents]);

  const filteredIncidents = useMemo(() => {
    return incidents.filter((incident) => {
      const searchMatch =
        incident.ticketNumber.toLowerCase().includes(search.toLowerCase()) ||
        incident.title.toLowerCase().includes(search.toLowerCase()) ||
        incident.reporterName.toLowerCase().includes(search.toLowerCase());

      const priorityMatch =
        priorityFilter === "ALL" ||
        incident.priorityCode === priorityFilter;

      const statusMatch =
        statusFilter === "ALL" ||
        incident.statusCode === statusFilter;

      const categoryMatch =
        categoryFilter === "ALL" ||
        (incident.categoryName ?? "Sin categoría") === categoryFilter;

      return searchMatch && priorityMatch && statusMatch && categoryMatch;
    });
  }, [incidents, search, priorityFilter, statusFilter, categoryFilter]);

  const countOpen = incidents.filter(
    (item) => item.statusCode === "OPEN"
  ).length;

  const countProgress = incidents.filter(
    (item) => item.statusCode === "IN_PROGRESS"
  ).length;

  const countResolved = incidents.filter(
    (item) => item.statusCode === "RESOLVED"
  ).length;

  const countCritical = incidents.filter(
    (item) => item.priorityCode === "CRITICAL"
  ).length;

  const categories = Array.from(
    new Set(incidents.map((item) => item.categoryName ?? "Sin categoría"))
  );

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
          <p>
            Administra, consulta y realiza seguimiento de las incidencias TI.
          </p>
        </div>

        <Link to="/incidents/new" className="primary-button">
          <Plus size={18} />
          Nueva incidencia
        </Link>
      </div>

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
            <option value="PENDING">Pendiente</option>
            <option value="RESOLVED">Resuelta</option>
            <option value="CLOSED">Cerrada</option>
          </select>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
          >
            <option value="ALL">Todas las categorías</option>
            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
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
              {!loading &&
                !error &&
                filteredIncidents.map((incident) => (
                  <tr key={incident.id}>
                    <td className="incident-id">
                      {incident.ticketNumber}
                    </td>

                    <td>
                      <div className="management-title">
                        <strong>{incident.title}</strong>
                        <span>{incident.reporterName}</span>
                      </div>
                    </td>

                    <td>{incident.categoryName ?? "Sin categoría"}</td>

                    <td>
                      <span
                        className={`priority-badge ${incident.priorityCode.toLowerCase()}`}
                      >
                        {priorityLabels[incident.priorityCode] ??
                          incident.priorityName}
                      </span>
                    </td>

                    <td>
                      <span
                        className={`status-badge ${incident.statusCode.toLowerCase()}`}
                      >
                        {statusLabels[incident.statusCode] ??
                          incident.statusName}
                      </span>
                    </td>

                    <td>
                      {incident.assignedTechnicianName ?? "Sin asignar"}
                    </td>

                    <td className="date-cell">
                      {formatDate(incident.createdAt)}
                    </td>

                    <td>
                      <Link
                        to={`/incidents/${incident.id}`}
                        className="view-button"
                        title="Consultar incidencia"
                        aria-label={`Consultar ${incident.ticketNumber}`}
                      >
                        <Eye size={17} />
                      </Link>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>

          {loading && (
            <div className="empty-incidents">
              <Loader2 size={30} className="spin" />
              <strong>Cargando incidencias...</strong>
            </div>
          )}

          {error && (
            <div className="empty-incidents">
              <XCircle size={30} />
              <strong>{error}</strong>
              <button className="filter-reset" onClick={loadIncidents}>
                <RefreshCw size={16} />
                Reintentar
              </button>
            </div>
          )}

          {!loading && !error && filteredIncidents.length === 0 && (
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
        Información obtenida desde el backend de SmartIT.
      </div>
    </div>
  );
}