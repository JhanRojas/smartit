import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  User,
  AlertTriangle,
  BrainCircuit,
  Lightbulb,
  ClipboardList,
  UserCheck,
  History,
  Loader2,
  XCircle,
  MessageSquare,
  Send,
  Users,
  UserPlus,
  CheckCircle2,
  Wrench
} from "lucide-react";

import { ticketService, type Ticket } from "../services/ticketService";
import { historyService, type TicketHistory } from "../services/historyService";
import { commentService, type TicketComment } from "../services/commentService";
import { useAuth } from "../contexts/AuthContext";
import { assignmentService, type TicketAssignment } from "../services/assignmentService";
import { userService, type SmartITUser } from "../services/userService";


const statusLabels: Record<string, string> = {
  OPEN: "Abierta",
  IN_PROGRESS: "En proceso",
  PENDING: "Pendiente",
  RESOLVED: "Resuelta",
  CLOSED: "Cerrada",
};

const priorityLabels: Record<string, string> = {
  CRITICAL: "Crítica",
  HIGH: "Alta",
  MEDIUM: "Media",
  LOW: "Baja",
};

function formatDate(value: string) {
  if (!value) return "—";

  return new Intl.DateTimeFormat("es-PE", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

function getEventLabel(eventType: string): string {
  const labels: Record<string, string> = {
    CREATED: "Incidencia registrada",
    ASSIGNED: "Técnico asignado",
    REASSIGNED: "Técnico reasignado",
    STATUS_CHANGED: "Estado actualizado",
    COMMENT_ADDED: "Comentario agregado",
    PRIORITY_CHANGED: "Prioridad modificada",
  };

  return labels[eventType] ?? eventType.replaceAll("_", " ");
}

function getEventDescription(event: TicketHistory): string {
  if (event.fieldName && (event.oldValue || event.newValue)) {
    return `${event.fieldName}: ${event.oldValue ?? "—"} → ${event.newValue ?? "—"}`;
  }

  if (event.newValue) {
    return event.newValue;
  }

  return "Se registró una actividad en la incidencia.";
}

export default function IncidentDetail() {
  const { id } = useParams<{ id: string }>();

  const [incident, setIncident] = useState<Ticket | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [history, setHistory] = useState<TicketHistory[]>([]);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [historyError, setHistoryError] = useState("");
  const [comments, setComments] = useState<TicketComment[]>([]);
  const [commentsLoading, setCommentsLoading] = useState(true);
  const [commentsError, setCommentsError] = useState("");
  const [newComment, setNewComment] = useState("");
  const [submittingComment, setSubmittingComment] = useState(false);

  const { user } = useAuth();
  const isAdmin = user?.role === "ADMIN";
  const isTechnician = user?.role === "TECH";
  const canResolve = isAdmin || isTechnician;
  const [assignment, setAssignment] =
    useState<TicketAssignment | null>(null);

  const [technicians, setTechnicians] = useState<SmartITUser[]>([]);
  const [selectedTechnician, setSelectedTechnician] = useState("");
  const [assignmentLoading, setAssignmentLoading] = useState(true);
  const [techniciansLoading, setTechniciansLoading] = useState(false);
  const [assigning, setAssigning] = useState(false);
  const [assignmentError, setAssignmentError] = useState("");
  const [assignmentMessage, setAssignmentMessage] = useState("");

  const [resolutionText, setResolutionText] = useState("");
  const [submittingResolution, setSubmittingResolution] = useState(false);
  const [resolutionError, setResolutionError] = useState("");
  const [resolutionMessage, setResolutionMessage] = useState("");

  const loadIncident = useCallback(async () => {
    const numericId = Number(id);

    if (!id || !Number.isInteger(numericId) || numericId <= 0) {
      setError("El identificador de la incidencia no es válido.");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError("");

      const data = await ticketService.getTicketById(numericId);
      setIncident(data);
    } catch (err) {
      console.error("Error al consultar incidencia:", err);
      setError(
        "No fue posible consultar la incidencia. Verifica tus permisos y la conexión con el servidor."
      );
      setIncident(null);
    } finally {
      setLoading(false);
    }
  }, [id]);

  const loadHistory = useCallback(async () => {
    const numericId = Number(id);

    if (!Number.isInteger(numericId) || numericId <= 0) {
      setHistoryLoading(false);
      return;
    }

    try {
      setHistoryLoading(true);
      setHistoryError("");

      const data = await historyService.getHistory(numericId);
      setHistory(data);
    } catch (err) {
      console.error("Error al consultar historial:", err);
      setHistoryError("No fue posible cargar el historial de atención.");
    } finally {
      setHistoryLoading(false);
    }
  }, [id]);

  const loadComments = useCallback(async () => {
    const numericId = Number(id);

    if (!Number.isInteger(numericId) || numericId <= 0) {
      setCommentsLoading(false);
      return;
    }

    try {
      setCommentsLoading(true);
      setCommentsError("");

      const data = await commentService.getComments(numericId);
      setComments(data);
    } catch (err) {
      console.error("Error al consultar comentarios:", err);
      setCommentsError("No fue posible cargar los comentarios.");
    } finally {
      setCommentsLoading(false);
    }
  }, [id]);

  const handleCreateComment = async () => {
    const content = newComment.trim();
    const numericId = Number(id);

    if (!content || submittingComment) return;

    if (!Number.isInteger(numericId) || numericId <= 0) return;

    try {
      setSubmittingComment(true);
      setCommentsError("");

      const created = await commentService.createComment(
        numericId,
        content
      );

      setComments((previous) => [...previous, created]);
      setNewComment("");
    } catch (err) {
      console.error("Error al registrar comentario:", err);
      setCommentsError("No fue posible publicar el comentario.");
    } finally {
      setSubmittingComment(false);
    }
  };

  const loadAssignment = useCallback(async () => {
    const numericId = Number(id);
  
    if (!Number.isInteger(numericId) || numericId <= 0) {
      setAssignmentLoading(false);
      return;
    }
  
    try {
      setAssignmentLoading(true);
      setAssignmentError("");
  
      const data = await assignmentService.getCurrentAssignment(numericId);
  
      setAssignment(data);
      setSelectedTechnician(String(data.technicianId));
    } catch (err) {
      console.error("Error al consultar asignación:", err);
      setAssignment(null);
      setSelectedTechnician("");
    } finally {
      setAssignmentLoading(false);
    }
  }, [id]);
  
  const loadTechnicians = useCallback(async () => {
    if (!isAdmin) return;
  
    try {
      setTechniciansLoading(true);
      setAssignmentError("");
  
      const data = await userService.getTechnicians();
      setTechnicians(data);
    } catch (err) {
      console.error("Error al consultar técnicos:", err);
      setAssignmentError("No fue posible cargar los técnicos disponibles.");
    } finally {
      setTechniciansLoading(false);
    }
  }, [isAdmin]);

  const handleResolveIncident = async () => {
    const numericId = Number(id);
    const resolution = resolutionText.trim();

    if (!Number.isInteger(numericId) || numericId <= 0) return;
    if (!resolution || submittingResolution) return;

    try {
      setSubmittingResolution(true);
      setResolutionError("");
      setResolutionMessage("");

      const updated = await ticketService.updateTicket(numericId, {
        statusId: 4,
        resolution,
      });

      setIncident(updated);
      setResolutionText("");
      setResolutionMessage("La incidencia se marcó como resuelta correctamente.");

      await loadHistory();
    } catch (err) {
      console.error("Error al registrar la solución:", err);
      const apiError = err as {
        response?: { data?: { message?: string } };
      };
      setResolutionError(
        apiError.response?.data?.message ||
          "No fue posible registrar la solución. Verifica que seas el técnico asignado e inténtalo nuevamente."
      );
    } finally {
      setSubmittingResolution(false);
    }
  };

  const handleAssignTechnician = async () => {
    const numericId = Number(id);
    const technicianId = Number(selectedTechnician);
  
    if (
      !Number.isInteger(numericId) ||
      numericId <= 0 ||
      !Number.isInteger(technicianId) ||
      technicianId <= 0 ||
      assigning
    ) {
      return;
    }
  
    try {
      setAssigning(true);
      setAssignmentError("");
      setAssignmentMessage("");
  
      const result = await assignmentService.assignTechnician(
        numericId,
        technicianId
      );
  
      setAssignment(result);
      setAssignmentMessage("Técnico asignado correctamente.");
  
      await loadHistory();
    } catch (err) {
      console.error("Error al asignar técnico:", err);
      setAssignmentError(
        "No fue posible asignar el técnico. Verifica los permisos y vuelve a intentarlo."
      );
    } finally {
      setAssigning(false);
    }
  };
  
  useEffect(() => {
    void loadAssignment();
  }, [loadAssignment]);
  
  useEffect(() => {
    if (isAdmin) {
      void loadTechnicians();
    }
  }, [isAdmin, loadTechnicians]);

  useEffect(() => {
    void loadComments();
  }, [loadComments]);

  useEffect(() => {
    void loadHistory();
  }, [loadHistory]);

  useEffect(() => {
    void loadIncident();
  }, [loadIncident]);

  if (loading) {
    return (
      <div className="content-card incident-not-found">
        <Loader2 size={35} className="spin" />
        <h2>Cargando incidencia...</h2>
        <p>Consultando información en SmartIT.</p>
      </div>
    );
  }

  if (error || !incident) {
    return (
      <div className="content-card incident-not-found">
        <AlertTriangle size={35} />
        <h2>Incidencia no disponible</h2>
        <p>{error || "No se encontró la incidencia solicitada."}</p>
        <div>
          <button className="filter-reset" onClick={loadIncident}>
            Reintentar
          </button>
          <Link to="/incidents" className="primary-button">
            Volver al listado
          </Link>
        </div>
      </div>
    );
  }

  const priorityClass = incident.priorityCode.toLowerCase();
  const statusClass = incident.statusCode.toLowerCase();

  return (
    <div className="incident-detail-page">
      <div className="detail-topbar">
        <Link to="/incidents" className="back-button">
          <ArrowLeft size={17} />
          Volver a incidencias
        </Link>

        <span className="detail-code">{incident.ticketNumber}</span>
      </div>

      <div className="detail-heading">
        <div>
          <div className="detail-heading-label">
            <ClipboardList size={17} />
            DETALLE DE INCIDENCIA
          </div>

          <h1>{incident.title}</h1>

          <p>Registrada el {formatDate(incident.createdAt)}</p>
        </div>

        <span className={`status-badge ${statusClass}`}>
          {statusLabels[incident.statusCode] ?? incident.statusName}
        </span>
      </div>

      <div className="detail-layout">
        <div className="detail-main">
          <section className="content-card detail-card">
            <div className="detail-section-heading">
              <UserCheck size={19} />
              <h3>Gestión de atención</h3>
            </div>
          
            <div className="detail-field">
              <label>Estado actual</label>
              <span className={`status-badge ${statusClass}`}>
                {statusLabels[incident.statusCode] ?? incident.statusName}
              </span>
            </div>
          
            <div className="assignment-current">
              <label>Técnico responsable</label>
          
              {assignmentLoading ? (
                <span className="assignment-muted">
                  <Loader2 size={15} className="spin" />
                  Consultando asignación...
                </span>
              ) : assignment ? (
                <div className="assignment-technician">
                  <div className="reporter-avatar">
                    {assignment.technicianName
                      .split(" ")
                      .map((part) => part[0])
                      .join("")
                      .slice(0, 2)
                      .toUpperCase()}
                  </div>
          
                  <div>
                    <strong>{assignment.technicianName}</strong>
                    <span>Asignado el {formatDate(assignment.assignedAt)}</span>
                  </div>
                </div>
              ) : (
                <span className="assignment-unassigned">
                  <Users size={16} />
                  Sin técnico asignado
                </span>
              )}
            </div>
          
            {isAdmin && (
              <div className="assignment-form">
                <label htmlFor="technician-select">
                  {assignment ? "Reasignar técnico" : "Seleccionar técnico"}
                </label>
          
                <select
                  id="technician-select"
                  value={selectedTechnician}
                  onChange={(event) => setSelectedTechnician(event.target.value)}
                  disabled={techniciansLoading || assigning}
                >
                  <option value="">Selecciona un técnico</option>
          
                  {technicians.map((technician) => (
                    <option key={technician.id} value={technician.id}>
                      {technician.firstName} {technician.lastName}
                    </option>
                  ))}
                </select>
          
                <button
                  className="primary-button assignment-button"
                  onClick={handleAssignTechnician}
                  disabled={!selectedTechnician || assigning || techniciansLoading}
                >
                  {assigning ? (
                    <Loader2 size={16} className="spin" />
                  ) : (
                    <UserPlus size={16} />
                  )}
          
                  {assigning
                    ? "Procesando..."
                    : assignment
                      ? "Reasignar técnico"
                      : "Asignar técnico"}
                </button>
          
                {technicians.length === 0 && !techniciansLoading && (
                  <p className="assignment-muted">
                    No hay técnicos activos disponibles.
                  </p>
                )}
              </div>
            )}
          
            {!isAdmin && (
              <p className="detail-demo-note">
                La asignación de técnicos está disponible únicamente para administradores.
              </p>
            )}
          
            {assignmentError && (
              <p className="assignment-error">{assignmentError}</p>
            )}
          
            {assignmentMessage && (
              <p className="assignment-success">{assignmentMessage}</p>
            )}
          </section>

          {(incident.resolution || (canResolve && !["RESOLVED", "CLOSED"].includes(incident.statusCode))) && (
            <section className="content-card detail-card">
              <div className="detail-section-heading">
                <Wrench size={20} />
                <h3>Solución de la incidencia</h3>
                {incident.resolution && <span className="detail-ai-tag">Registrada</span>}
              </div>

              {incident.resolution ? (
                <div className="detail-justification">
                  <strong>
                    <CheckCircle2 size={16} />
                    Solución registrada
                  </strong>
                  <p>{incident.resolution}</p>
                </div>
              ) : (
                <>
                  <p className="detail-demo-note">
                    Describe las acciones realizadas y las verificaciones efectuadas. Al guardar,
                    la incidencia cambiará al estado Resuelta.
                  </p>

                  <div className="assignment-form">
                    <label htmlFor="incident-resolution">Descripción de la solución *</label>
                    <textarea
                      id="incident-resolution"
                      value={resolutionText}
                      onChange={(event) => setResolutionText(event.target.value)}
                      placeholder="Ej. Se corrigió la configuración de red, se reinició el servicio y se verificó el acceso..."
                      rows={5}
                      maxLength={5000}
                      disabled={submittingResolution}
                    />
                    <small>{resolutionText.length}/5000 caracteres</small>

                    {resolutionError && (
                      <p className="assignment-error">{resolutionError}</p>
                    )}
                    {resolutionMessage && (
                      <p className="assignment-success">{resolutionMessage}</p>
                    )}

                    <button
                      type="button"
                      className="primary-button assignment-button"
                      onClick={handleResolveIncident}
                      disabled={!resolutionText.trim() || submittingResolution}
                    >
                      {submittingResolution ? (
                        <Loader2 size={16} className="spin" />
                      ) : (
                        <CheckCircle2 size={16} />
                      )}
                      {submittingResolution ? "Registrando solución..." : "Registrar solución y resolver"}
                    </button>
                  </div>
                </>
              )}
            </section>
          )}

          <section className="content-card detail-card">
            <div className="detail-section-heading">
              <BrainCircuit size={20} />
              <h3>Análisis inteligente mediante IA</h3>
              <span className="detail-ai-tag">Pendiente</span>
            </div>

            <div className="detail-justification">
              <strong>
                <Lightbulb size={16} />
                Análisis de la incidencia
              </strong>

              <p>
                Todavía no se ha consultado el análisis de IA para esta
                incidencia. Esta sección se conectará con el servicio de
                análisis inteligente de SmartIT.
              </p>
            </div>
          </section>
          <section className="content-card detail-card">
            <div className="detail-section-heading">
              <History size={20} />
              <h3>Historial de atención</h3>
            </div>
            <div className="incident-timeline">
              {historyLoading && (
                <div className="empty-incidents">
                  <Loader2 size={24} className="spin" />
                  <span>Cargando historial...</span>
                </div>
              )}

              {!historyLoading && historyError && (
                <div className="empty-incidents">
                  <XCircle size={24} />
                  <span>{historyError}</span>
                  <button className="filter-reset" onClick={loadHistory}>
                    Reintentar
                  </button>
                </div>
              )}

              {!historyLoading && !historyError && history.length === 0 && (
                <div className="empty-incidents">
                  <History size={24} />
                  <strong>Sin eventos registrados</strong>
                  <span>Esta incidencia todavía no tiene movimientos en su historial.</span>
                </div>
              )}

              {!historyLoading &&
                !historyError &&
                history.map((event, index) => (
                  <div className="timeline-item" key={event.id}>
                    <div
                      className={`timeline-marker ${index === 0 ? "blue" : "purple"
                        }`}
                    />

                    <div>
                      <strong>{getEventLabel(event.eventType)}</strong>

                      <p>{getEventDescription(event)}</p>

                      <span>
                        {event.userName || "Sistema"} · {formatDate(event.createdAt)}
                      </span>
                    </div>
                  </div>
                ))}
            </div>
          </section>

          <section className="content-card detail-card">
            <div className="detail-section-heading">
              <MessageSquare size={20} />
              <h3>Comentarios</h3>
              <span className="detail-ai-tag">
                {comments.length}
              </span>
            </div>

            {commentsLoading && (
              <div className="empty-incidents">
                <Loader2 size={24} className="spin" />
                <span>Cargando comentarios...</span>
              </div>
            )}

            {!commentsLoading && commentsError && (
              <div className="empty-incidents">
                <XCircle size={22} />
                <span>{commentsError}</span>
                <button className="filter-reset" onClick={loadComments}>
                  Reintentar
                </button>
              </div>
            )}

            {!commentsLoading && !commentsError && (
              <div className="detail-comments-list">
                {comments.length === 0 ? (
                  <div className="empty-incidents">
                    <MessageSquare size={24} />
                    <strong>Sin comentarios</strong>
                    <span>Sé el primero en comentar esta incidencia.</span>
                  </div>
                ) : (
                  comments.map((comment) => (
                    <div className="detail-comment-item" key={comment.id}>
                      <div className="reporter-avatar">
                        {comment.userName
                          .split(" ")
                          .map((part) => part[0])
                          .join("")
                          .slice(0, 2)
                          .toUpperCase()}
                      </div>

                      <div className="detail-comment-content">
                        <div className="detail-comment-header">
                          <strong>{comment.userName}</strong>
                          <span>{formatDate(comment.createdAt)}</span>
                        </div>

                        <p>{comment.content}</p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            <div className="detail-comment-form">
              <textarea
                value={newComment}
                onChange={(event) => setNewComment(event.target.value)}
                placeholder="Escribe un comentario sobre esta incidencia..."
                maxLength={5000}
                rows={3}
                disabled={submittingComment}
              />

              <div className="detail-comment-actions">
                <span>{newComment.length}/5000 caracteres</span>

                <button
                  className="primary-button"
                  onClick={handleCreateComment}
                  disabled={!newComment.trim() || submittingComment}
                >
                  {submittingComment ? (
                    <Loader2 size={16} className="spin" />
                  ) : (
                    <Send size={16} />
                  )}
                  {submittingComment ? "Publicando..." : "Publicar comentario"}
                </button>
              </div>
            </div>
          </section>
        </div>

        <aside className="detail-sidebar">
          <section className="content-card detail-card">
            <div className="detail-section-heading">
              <UserCheck size={19} />
              <h3>Gestión de atención</h3>
            </div>

            <div className="detail-field">
              <label>Estado actual</label>
              <span className={`status-badge ${statusClass}`}>
                {statusLabels[incident.statusCode] ?? incident.statusName}
              </span>
            </div>

            <p className="detail-demo-note">
              La actualización del estado y la asignación de técnicos se
              habilitarán al integrar sus respectivos servicios.
            </p>
          </section>

          <section className="content-card detail-card">
            <div className="detail-section-heading">
              <User size={19} />
              <h3>Reportante</h3>
            </div>

            <div className="reporter-profile">
              <div className="reporter-avatar">
                {incident.reporterName
                  .split(" ")
                  .map((part) => part[0])
                  .join("")
                  .slice(0, 2)
                  .toUpperCase()}
              </div>

              <div>
                <strong>{incident.reporterName}</strong>
                <span>Usuario reportante</span>
              </div>
            </div>

            <div className="reporter-email">
              <User size={16} />
              <span>ID de usuario: {incident.reporterId}</span>
            </div>
          </section>

          <section className="detail-priority-card">
            <div>
              <AlertTriangle size={20} />
              <span>Nivel de prioridad</span>
            </div>

            <strong className={`priority-text ${priorityClass}`}>
              {priorityLabels[incident.priorityCode] ??
                incident.priorityName}
            </strong>

            <p>Prioridad registrada en la incidencia.</p>
          </section>
        </aside>
      </div>
    </div>
  );
}