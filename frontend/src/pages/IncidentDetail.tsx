import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  CalendarDays,
  User,
  Mail,
  Tag,
  AlertTriangle,
  Clock,
  CheckCircle2,
  BrainCircuit,
  Lightbulb,
  ClipboardList,
  UserCheck,
  MessageSquare,
  History,
  Save,
  Server,
} from "lucide-react";

type IncidentDetailData = {
  id: string;
  title: string;
  description: string;
  reporter: string;
  email: string;
  category: string;
  priority: string;
  impact: string;
  urgency: string;
  status: string;
  assignedTo: string;
  date: string;
  confidence: number;
  justification: string;
  recommendations: string[];
};

const incidentData: Record<string, IncidentDetailData> = {
  "INC-1024": {
    id: "INC-1024",
    title: "Error de conexión con servidor IBM WAS",
    description:
      "El servidor de aplicaciones presenta errores de conexión y los usuarios no pueden acceder al sistema corporativo. Se reportan errores HTTP 503. El problema afecta la disponibilidad de los servicios principales.",
    reporter: "Juan Pérez",
    email: "soporte@empresa.com",
    category: "Infraestructura",
    priority: "CRITICAL",
    impact: "Alto",
    urgency: "Alta",
    status: "OPEN",
    assignedTo: "Carlos Mendoza",
    date: "22/11/2026 10:45",
    confidence: 96,
    justification:
      "La indisponibilidad del servidor de aplicaciones y los errores HTTP 503 pueden afectar el acceso de múltiples usuarios a los servicios corporativos. Se requiere atención prioritaria.",
    recommendations: [
      "Verificar el estado de los servidores IBM WebSphere Application Server.",
      "Revisar los logs SystemOut.log y SystemErr.log.",
      "Validar la conectividad entre el balanceador y los servidores de aplicaciones.",
      "Comprobar el estado de los servicios y recursos de infraestructura.",
    ],
  },
  "INC-1023": {
    id: "INC-1023",
    title: "Problemas de acceso al sistema",
    description:
      "Los usuarios no pueden ingresar al aplicativo corporativo. El sistema devuelve un mensaje de autenticación fallida.",
    reporter: "María López",
    email: "maria@empresa.com",
    category: "Aplicaciones",
    priority: "HIGH",
    impact: "Medio",
    urgency: "Alta",
    status: "IN_PROGRESS",
    assignedTo: "Luis Torres",
    date: "22/11/2026 09:30",
    confidence: 91,
    justification:
      "Los errores de autenticación impiden que los usuarios accedan al aplicativo. Es necesario verificar los mecanismos de autenticación y los servicios asociados.",
    recommendations: [
      "Revisar los registros de autenticación.",
      "Verificar la disponibilidad del servicio de identidad.",
      "Comprobar la configuración de sesiones y credenciales.",
    ],
  },
  "INC-1022": {
    id: "INC-1022",
    title: "Solicitud de instalación de software",
    description:
      "Se solicita la instalación de software corporativo en una estación de trabajo del área administrativa.",
    reporter: "Pedro Ramírez",
    email: "pedro@empresa.com",
    category: "Software",
    priority: "MEDIUM",
    impact: "Bajo",
    urgency: "Baja",
    status: "RESOLVED",
    assignedTo: "Ana García",
    date: "21/11/2026 16:20",
    confidence: 89,
    justification:
      "La solicitud corresponde a una necesidad individual de software y no representa una interrupción general del servicio.",
    recommendations: [
      "Validar la autorización de instalación.",
      "Comprobar los requisitos del software.",
      "Coordinar la instalación con el usuario.",
    ],
  },
  "INC-1021": {
    id: "INC-1021",
    title: "Lentitud en la red corporativa",
    description:
      "Se presenta lentitud en la red corporativa y dificultades para acceder a los recursos compartidos.",
    reporter: "Soporte TI",
    email: "soporte@empresa.com",
    category: "Redes",
    priority: "HIGH",
    impact: "Medio",
    urgency: "Media",
    status: "IN_PROGRESS",
    assignedTo: "Carlos Mendoza",
    date: "21/11/2026 14:10",
    confidence: 88,
    justification:
      "La lentitud reportada puede estar relacionada con problemas de conectividad, saturación de recursos o latencia en la infraestructura de red.",
    recommendations: [
      "Verificar la utilización de ancho de banda.",
      "Medir latencia y pérdida de paquetes.",
      "Revisar los equipos de red y sus registros.",
    ],
  },
  "INC-1020": {
    id: "INC-1020",
    title: "Error al imprimir documentos",
    description:
      "La impresora del área administrativa no responde a las solicitudes de impresión.",
    reporter: "Ana García",
    email: "ana@empresa.com",
    category: "Hardware",
    priority: "LOW",
    impact: "Bajo",
    urgency: "Baja",
    status: "CLOSED",
    assignedTo: "Luis Torres",
    date: "20/11/2026 11:20",
    confidence: 90,
    justification:
      "El problema afecta a un recurso específico y no compromete la disponibilidad general de los servicios TI.",
    recommendations: [
      "Verificar la conexión de la impresora.",
      "Revisar la cola de impresión.",
      "Validar los controladores del dispositivo.",
    ],
  },
  "INC-1019": {
    id: "INC-1019",
    title: "Falla en correo electrónico",
    description:
      "No se pueden enviar correos electrónicos desde Outlook. Se requiere revisar la conectividad con el servidor de correo.",
    reporter: "Soporte TI",
    email: "soporte@empresa.com",
    category: "Aplicaciones",
    priority: "CRITICAL",
    impact: "Alto",
    urgency: "Alta",
    status: "OPEN",
    assignedTo: "Sin asignar",
    date: "20/11/2026 09:15",
    confidence: 94,
    justification:
      "La indisponibilidad del servicio de correo puede afectar las comunicaciones de diferentes áreas de la organización.",
    recommendations: [
      "Verificar la disponibilidad del servidor de correo.",
      "Revisar los registros del servicio.",
      "Validar la conectividad de los clientes Outlook.",
    ],
  },
};

const statusLabels: Record<string, string> = {
  OPEN: "Abierta",
  IN_PROGRESS: "En proceso",
  RESOLVED: "Resuelta",
  CLOSED: "Cerrada",
};

const priorityLabels: Record<string, string> = {
  CRITICAL: "Crítica",
  HIGH: "Alta",
  MEDIUM: "Media",
  LOW: "Baja",
};

export default function IncidentDetail() {
  const { id } = useParams<{ id: string }>();

  const incident = id ? incidentData[id] : undefined;

  const [status, setStatus] = useState(incident?.status ?? "OPEN");
  const [assignedTo, setAssignedTo] = useState(
    incident?.assignedTo ?? "Sin asignar"
  );
  const [saved, setSaved] = useState(false);

  if (!incident) {
    return (
      <div className="content-card incident-not-found">
        <AlertTriangle size={35} />
        <h2>Incidencia no encontrada</h2>
        <p>No existe información para el código solicitado.</p>
        <Link to="/incidents" className="primary-button">
          Volver al listado
        </Link>
      </div>
    );
  }

  const handleSave = () => {
    setSaved(true);
  };

  return (
    <div className="incident-detail-page">

      {/* ENCABEZADO */}

      <div className="detail-topbar">
        <Link to="/incidents" className="back-button">
          <ArrowLeft size={17} />
          Volver a incidencias
        </Link>

        <span className="detail-code">{incident.id}</span>
      </div>

      <div className="detail-heading">
        <div>
          <div className="detail-heading-label">
            <ClipboardList size={17} />
            DETALLE DE INCIDENCIA
          </div>

          <h1>{incident.title}</h1>

          <p>
            Registrada el {incident.date}
          </p>
        </div>

        <span className={`status-badge ${status.toLowerCase()}`}>
          {statusLabels[status]}
        </span>
      </div>

      <div className="detail-layout">

        {/* COLUMNA PRINCIPAL */}

        <div className="detail-main">

          <section className="content-card detail-card">

            <div className="detail-section-heading">
              <FileTextIcon />
              <h3>Descripción del problema</h3>
            </div>

            <p className="detail-description">
              {incident.description}
            </p>

            <div className="detail-meta-grid">

              <div className="detail-meta-item">
                <CalendarDays size={17} />
                <div>
                  <span>Fecha de registro</span>
                  <strong>{incident.date}</strong>
                </div>
              </div>

              <div className="detail-meta-item">
                <Tag size={17} />
                <div>
                  <span>Categoría</span>
                  <strong>{incident.category}</strong>
                </div>
              </div>

              <div className="detail-meta-item">
                <AlertTriangle size={17} />
                <div>
                  <span>Impacto</span>
                  <strong>{incident.impact}</strong>
                </div>
              </div>

              <div className="detail-meta-item">
                <Clock size={17} />
                <div>
                  <span>Urgencia</span>
                  <strong>{incident.urgency}</strong>
                </div>
              </div>

            </div>

          </section>

          {/* ANÁLISIS IA */}

          <section className="content-card detail-card">

            <div className="detail-section-heading">
              <BrainCircuit />
              <h3>Análisis inteligente mediante IA</h3>
              <span className="detail-ai-tag">
                <CheckCircle2 size={13} /> Demo
              </span>
            </div>

            <div className="detail-ai-grid">

              <div className="detail-ai-box">
                <span>Categoría identificada</span>
                <strong>{incident.category}</strong>
              </div>

              <div className="detail-ai-box">
                <span>Prioridad asignada</span>
                <strong className={`priority-text ${incident.priority.toLowerCase()}`}>
                  {priorityLabels[incident.priority]}
                </strong>
              </div>

              <div className="detail-ai-box">
                <span>Confianza ilustrativa</span>
                <strong>{incident.confidence}%</strong>
              </div>

            </div>

            <div className="detail-justification">
              <strong>
                <AlertTriangle size={16} />
                Justificación
              </strong>

              <p>{incident.justification}</p>
            </div>

            <div className="detail-recommendations">

              <strong>
                <Lightbulb size={17} />
                Recomendaciones técnicas
              </strong>

              {incident.recommendations.map((recommendation, index) => (
                <div className="detail-recommendation" key={index}>
                  <CheckCircle2 size={16} />
                  <span>{recommendation}</span>
                </div>
              ))}

            </div>

          </section>

          {/* HISTORIAL */}

          <section className="content-card detail-card">

            <div className="detail-section-heading">
              <History size={20} />
              <h3>Historial de atención</h3>
            </div>

            <div className="incident-timeline">

              <div className="timeline-item">
                <div className="timeline-marker blue" />
                <div>
                  <strong>Incidencia registrada</strong>
                  <p>El usuario reportó el problema.</p>
                  <span>{incident.date}</span>
                </div>
              </div>

              <div className="timeline-item">
                <div className="timeline-marker purple" />
                <div>
                  <strong>Análisis de IA ejecutado</strong>
                  <p>
                    Se generó una clasificación y recomendaciones
                    de demostración.
                  </p>
                  <span>Evento de demostración</span>
                </div>
              </div>

              <div className="timeline-item">
                <div className="timeline-marker green" />
                <div>
                  <strong>Seguimiento de atención</strong>
                  <p>
                    El seguimiento real se registrará al conectar
                    el backend.
                  </p>
                  <span>Pendiente de integración</span>
                </div>
              </div>

            </div>

          </section>

        </div>

        {/* COLUMNA LATERAL */}

        <aside className="detail-sidebar">

          <section className="content-card detail-card">

            <div className="detail-section-heading">
              <UserCheck size={19} />
              <h3>Gestión de atención</h3>
            </div>

            <div className="detail-field">
              <label htmlFor="detail-status">Estado de la incidencia</label>

              <select
                id="detail-status"
                value={status}
                onChange={(event) => {
                  setStatus(event.target.value);
                  setSaved(false);
                }}
              >
                <option value="OPEN">Abierta</option>
                <option value="IN_PROGRESS">En proceso</option>
                <option value="RESOLVED">Resuelta</option>
                <option value="CLOSED">Cerrada</option>
              </select>
            </div>

            <div className="detail-field">
              <label htmlFor="detail-assignee">Responsable asignado</label>

              <select
                id="detail-assignee"
                value={assignedTo}
                onChange={(event) => {
                  setAssignedTo(event.target.value);
                  setSaved(false);
                }}
              >
                <option value="Sin asignar">Sin asignar</option>
                <option value="Carlos Mendoza">Carlos Mendoza</option>
                <option value="Luis Torres">Luis Torres</option>
                <option value="Ana García">Ana García</option>
              </select>
            </div>

            <button
              className="primary-button detail-save-button"
              onClick={handleSave}
            >
              <Save size={17} />
              Guardar cambios
            </button>

            {saved && (
              <div className="detail-save-success">
                <CheckCircle2 size={16} />
                Cambios actualizados en la demostración.
              </div>
            )}

            <p className="detail-demo-note">
              Los cambios son temporales y no se guardan en la base de datos.
            </p>

          </section>

          <section className="content-card detail-card">

            <div className="detail-section-heading">
              <User size={19} />
              <h3>Reportante</h3>
            </div>

            <div className="reporter-profile">
              <div className="reporter-avatar">
                {incident.reporter.split(" ").map((part) => part[0]).join("").slice(0, 2)}
              </div>

              <div>
                <strong>{incident.reporter}</strong>
                <span>Usuario reportante</span>
              </div>
            </div>

            <div className="reporter-email">
              <Mail size={16} />
              <span>{incident.email}</span>
            </div>

          </section>

          <section className="detail-priority-card">

            <div>
              <AlertTriangle size={20} />
              <span>Nivel de prioridad</span>
            </div>

            <strong>{priorityLabels[incident.priority]}</strong>

            <p>
              Determinado en el análisis de demostración de IA.
            </p>

          </section>

        </aside>

      </div>

    </div>
  );
}

function FileTextIcon() {
  return <MessageSquare size={20} />;
}