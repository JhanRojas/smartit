import { useState } from "react";
import {
  BrainCircuit,
  Sparkles,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Server,
  ShieldAlert,
  ArrowRight,
  Activity,
  Lightbulb,
  Monitor,
} from "lucide-react";

type AnalysisResult = {
  category: string;
  priority: string;
  impact: string;
  urgency: string;
  confidence: number;
  justification: string;
  recommendation: string[];
};

type PendingIncident = {
  id: string;
  title: string;
  description: string;
  reporter: string;
  date: string;
};

const pendingIncidents: PendingIncident[] = [
  {
    id: "INC-1024",
    title: "Error de conexión con servidor IBM WAS",
    description:
      "El servidor de aplicaciones presenta errores de conexión y los usuarios no pueden acceder al sistema corporativo. Se reportan errores HTTP 503.",
    reporter: "soporte@empresa.com",
    date: "22/11/2026",
  },
  {
    id: "INC-1023",
    title: "Problemas de acceso al sistema",
    description:
      "Los usuarios no pueden ingresar al aplicativo corporativo. El sistema devuelve un mensaje de autenticación fallida.",
    reporter: "maria@empresa.com",
    date: "22/11/2026",
  },
  {
    id: "INC-1021",
    title: "Lentitud en la red corporativa",
    description:
      "Se presenta lentitud en la red corporativa y dificultades para acceder a los recursos compartidos.",
    reporter: "soporte@empresa.com",
    date: "21/11/2026",
  },
];

const demoResults: Record<string, AnalysisResult> = {
  "INC-1024": {
    category: "Infraestructura",
    priority: "CRITICAL",
    impact: "Alto",
    urgency: "Alta",
    confidence: 96,
    justification:
      "La indisponibilidad del servidor de aplicaciones y los errores HTTP 503 pueden afectar el acceso de múltiples usuarios a los servicios corporativos. Se requiere atención prioritaria.",
    recommendation: [
      "Verificar el estado de los servidores IBM WebSphere Application Server.",
      "Revisar los logs SystemOut.log y SystemErr.log para identificar errores.",
      "Validar la conectividad entre el balanceador y los servidores de aplicaciones.",
      "Comprobar el estado de los servicios y recursos de infraestructura.",
    ],
  },

  "INC-1023": {
    category: "Aplicaciones",
    priority: "HIGH",
    impact: "Medio",
    urgency: "Alta",
    confidence: 91,
    justification:
      "Los errores de autenticación impiden que los usuarios accedan al aplicativo. Es necesario verificar los mecanismos de autenticación y los servicios asociados.",
    recommendation: [
      "Revisar los registros de autenticación del aplicativo.",
      "Verificar la disponibilidad del servicio de identidad.",
      "Comprobar la configuración de sesiones y credenciales.",
    ],
  },

  "INC-1021": {
    category: "Redes",
    priority: "MEDIUM",
    impact: "Medio",
    urgency: "Media",
    confidence: 88,
    justification:
      "La lentitud reportada puede estar relacionada con problemas de conectividad, saturación de recursos o latencia en la infraestructura de red.",
    recommendation: [
      "Verificar la utilización de ancho de banda.",
      "Medir latencia y pérdida de paquetes.",
      "Revisar los equipos de red y sus registros.",
    ],
  },
};

const priorityLabels: Record<string, string> = {
  CRITICAL: "Crítica",
  HIGH: "Alta",
  MEDIUM: "Media",
  LOW: "Baja",
};

const priorityColors: Record<string, string> = {
  CRITICAL: "critical",
  HIGH: "high",
  MEDIUM: "medium",
  LOW: "low",
};

export default function AIAnalysis() {
  const [selectedId, setSelectedId] = useState("INC-1024");
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [analyzedId, setAnalyzedId] = useState("");

  const selectedIncident = pendingIncidents.find(
    (incident) => incident.id === selectedId
  );

  const handleAnalysis = () => {
    if (!selectedIncident) return;

    const analysis = demoResults[selectedIncident.id];

    if (!analysis) {
      console.error(
        "No existe un resultado de análisis para:",
        selectedIncident.id
      );
      return;
    }

    setResult(analysis);
    setAnalyzedId(selectedIncident.id);
  };

  const handleSelection = (id: string) => {
    setSelectedId(id);
    setResult(null);
    setAnalyzedId("");
  };

  return (
    <div className="ai-analysis-page">

      <div className="page-heading">
        <div>
          <h1>Análisis inteligente con IA</h1>
          <p>
            Clasificación automática y recomendaciones para la gestión
            de incidencias TI.
          </p>
        </div>

        <div className="ai-status">
          <span className="ai-status-dot" />
          Motor IA: Modo demostración
        </div>
      </div>

      {/* INDICADORES */}

      <section className="ai-summary">

        <div className="ai-summary-card">
          <div className="ai-summary-icon blue">
            <BrainCircuit size={21} />
          </div>
          <div>
            <span>Incidencias disponibles</span>
            <strong>{pendingIncidents.length}</strong>
          </div>
        </div>

        <div className="ai-summary-card">
          <div className="ai-summary-icon orange">
            <Clock size={21} />
          </div>
          <div>
            <span>Seleccionada</span>
            <strong>{selectedId}</strong>
          </div>
        </div>

        <div className="ai-summary-card">
          <div className="ai-summary-icon green">
            <Activity size={21} />
          </div>
          <div>
            <span>Estado del análisis</span>
            <strong className="analysis-state">
              {result && analyzedId === selectedId ? "Completado" : "Pendiente"}
            </strong>
          </div>
        </div>

      </section>

      <div className="ai-workspace">

        {/* LISTADO DE INCIDENCIAS */}

        <section className="content-card ai-incidents-panel">

          <div className="ai-panel-heading">
            <div>
              <h3>Incidencias por analizar</h3>
              <p>Selecciona una incidencia para comenzar.</p>
            </div>
            <BrainCircuit size={21} />
          </div>

          <div className="ai-incident-list">

            {pendingIncidents.map((incident) => (
              <button
                key={incident.id}
                className={`ai-incident-item ${selectedId === incident.id ? "selected" : ""
                  }`}
                onClick={() => handleSelection(incident.id)}
              >
                <div className="ai-incident-item-top">
                  <span>{incident.id}</span>
                  {selectedId === incident.id && (
                    <span className="selected-indicator">Seleccionada</span>
                  )}
                </div>

                <strong>{incident.title}</strong>

                <span className="ai-incident-date">
                  {incident.date}
                </span>
              </button>
            ))}

          </div>

          <div className="ai-analysis-action">

            <div className="ai-action-info">
              <Sparkles size={19} />
              <span>Clasificación automática mediante IA</span>
            </div>

            <button
              className="ai-run-button"
              onClick={handleAnalysis}
              disabled={!selectedIncident}
            >
              <BrainCircuit size={18} />
              {result && analyzedId === selectedId
                ? "Volver a analizar"
                : "Analizar incidencia"}
            </button>

          </div>

        </section>

        {/* PANEL DE RESULTADOS */}

        <section className="content-card ai-results-panel">

          <div className="ai-panel-heading">
            <div>
              <h3>Resultado del análisis</h3>
              <p>Clasificación y recomendaciones generadas.</p>
            </div>

            <Sparkles size={21} />
          </div>

          {!result || analyzedId !== selectedId ? (

            <div className="ai-empty-state">
              <div className="ai-empty-icon">
                <BrainCircuit size={42} />
              </div>

              <h3>Esperando análisis</h3>

              <p>
                Selecciona una incidencia y presiona
                "Analizar incidencia" para visualizar
                la clasificación y las recomendaciones.
              </p>

              <div className="ai-empty-steps">
                <span><CheckCircle2 size={16} /> Identificación del problema</span>
                <span><CheckCircle2 size={16} /> Clasificación de categoría</span>
                <span><CheckCircle2 size={16} /> Evaluación de prioridad</span>
                <span><CheckCircle2 size={16} /> Generación de recomendaciones</span>
              </div>
            </div>

          ) : (

            <div className="ai-result-content">

              <div className="ai-result-success">
                <CheckCircle2 size={18} />
                Análisis de demostración completado
              </div>

              <div className="ai-classification-grid">

                <div className="ai-result-box">
                  <span>Categoría</span>
                  <div>
                    <Server size={18} />
                    <strong>{result.category}</strong>
                  </div>
                </div>

                <div className="ai-result-box">
                  <span>Prioridad asignada</span>
                  <div>
                    <AlertTriangle size={18} />
                    <strong className={`priority-text ${priorityColors[result.priority]}`}>
                      {priorityLabels[result.priority]}
                    </strong>
                  </div>
                </div>

                <div className="ai-result-box">
                  <span>Impacto</span>
                  <div>
                    <ShieldAlert size={18} />
                    <strong>{result.impact}</strong>
                  </div>
                </div>

                <div className="ai-result-box">
                  <span>Urgencia</span>
                  <div>
                    <Clock size={18} />
                    <strong>{result.urgency}</strong>
                  </div>
                </div>

              </div>

              <div className="ai-confidence">

                <div className="ai-confidence-heading">
                  <span>Confianza ilustrativa de clasificación</span>
                  <strong>{result.confidence}%</strong>
                </div>

                <div className="ai-confidence-track">
                  <div
                    className="ai-confidence-fill"
                    style={{ width: `${result.confidence}%` }}
                  />
                </div>

                <small>
                  Valor de demostración, no calculado por un modelo real.
                </small>

              </div>

              <div className="ai-explanation">

                <div className="ai-section-title">
                  <AlertTriangle size={18} />
                  Justificación del análisis
                </div>

                <p>{result.justification}</p>

              </div>

              <div className="ai-recommendations">

                <div className="ai-section-title">
                  <Lightbulb size={19} />
                  Recomendaciones técnicas
                </div>

                {result.recommendation.map((recommendation, index) => (
                  <div className="ai-recommendation-item" key={index}>
                    <span>{index + 1}</span>
                    <p>{recommendation}</p>
                  </div>
                ))}

              </div>

              <div className="ai-result-footer">
                <span>
                  <Monitor size={15} />
                  Incidencia: {selectedId}
                </span>

                <span>
                  <CheckCircle2 size={15} />
                  Resultado ilustrativo
                </span>
              </div>

            </div>

          )}

        </section>

      </div>

      {/* INFORMACIÓN DEL PROCESO */}

      <div className="ai-process-info">
        <div>
          <Sparkles size={20} />
        </div>

        <section>
          <strong>¿Cómo funcionará el análisis inteligente?</strong>
          <p>
            El backend recibirá la descripción de la incidencia,
            ejecutará el modelo de Machine Learning o servicio de IA,
            y devolverá la categoría, prioridad, justificación y
            recomendaciones para su almacenamiento y consulta.
          </p>
        </section>

        <ArrowRight size={20} />
      </div>

    </div>
  );
}