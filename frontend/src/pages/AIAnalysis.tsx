import { useCallback, useEffect, useState } from "react";
import {
  BrainCircuit,
  Sparkles,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Server,
  Activity,
  Monitor,
  Lightbulb,
  Loader2,
  XCircle,
} from "lucide-react";

import { ticketService, type Ticket } from "../services/ticketService";
import {
  aiAnalysisService,
  type AiAnalysis,
} from "../services/aiAnalysisService";

const priorityLabels: Record<string, string> = {
  CRITICAL: "Crítica",
  CRITICA: "Crítica",
  CRITICAL_PRIORITY: "Crítica",
  HIGH: "Alta",
  ALTA: "Alta",
  MEDIUM: "Media",
  MEDIA: "Media",
  LOW: "Baja",
  BAJA: "Baja",
};

const priorityColors: Record<string, string> = {
  CRITICAL: "critical",
  CRITICA: "critical",
  HIGH: "high",
  ALTA: "high",
  MEDIUM: "medium",
  MEDIA: "medium",
  LOW: "low",
  BAJA: "low",
};

function formatDate(value: string) {
  return new Date(value).toLocaleString("es-PE", {
    dateStyle: "short",
    timeStyle: "short",
  });
}

function getErrorMessage(error: unknown) {
  const message = (
    error as { response?: { data?: { message?: string } } }
  )?.response?.data?.message;

  return message || "No se pudo completar la operación. Inténtalo nuevamente.";
}

export default function AIAnalysis() {
  const [incidents, setIncidents] = useState<Ticket[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [result, setResult] = useState<AiAnalysis | null>(null);

  const [loadingIncidents, setLoadingIncidents] = useState(true);
  const [loadingAnalysis, setLoadingAnalysis] = useState(false);
  const [reviewing, setReviewing] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const selectedIncident = incidents.find(
    (incident) => incident.id === selectedId
  );

  const loadIncidents = useCallback(async () => {
    try {
      setError("");
      const data = await ticketService.getTickets();

      setIncidents(data);

      if (data.length > 0) {
        setSelectedId((current) =>
          current && data.some((ticket) => ticket.id === current)
            ? current
            : data[0].id
        );
      } else {
        setSelectedId(null);
      }
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoadingIncidents(false);
    }
  }, []);

  const loadAnalysis = useCallback(async (ticketId: number) => {
    try {
      setLoadingAnalysis(true);
      setError("");
      setResult(null);

      const analyses = await aiAnalysisService.getAnalyses(ticketId);

      // El backend devuelve los análisis ordenados del más reciente al más antiguo.
      setResult(analyses.length > 0 ? analyses[0] : null);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoadingAnalysis(false);
    }
  }, []);

  useEffect(() => {
    loadIncidents();
  }, [loadIncidents]);

  useEffect(() => {
    if (selectedId !== null) {
      loadAnalysis(selectedId);
    } else {
      setResult(null);
    }
  }, [selectedId, loadAnalysis]);

  const handleSelection = (id: number) => {
    setSelectedId(id);
    setSuccess("");
    setError("");
  };

  const handleAnalysis = async () => {
    if (!selectedIncident) return;

    try {
      setLoadingAnalysis(true);
      setError("");
      setSuccess("");
      setResult(null);

      const analysis = await aiAnalysisService.createAnalysis(
        selectedIncident.id
      );

      setResult(analysis);
      setSuccess("Análisis generado correctamente mediante IA.");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoadingAnalysis(false);
    }
  };

  const handleReview = async (accepted: boolean) => {
    if (!result) return;

    try {
      setReviewing(true);
      setError("");
      setSuccess("");

      const updated = await aiAnalysisService.reviewAnalysis(
        result.id,
        accepted
      );

      setResult(updated);

      if (accepted) {
        setSuccess(
          "Análisis aceptado. Las recomendaciones aplicables se actualizaron en la incidencia."
        );
      } else {
        setSuccess("Análisis rechazado correctamente.");
      }

      // Actualiza los datos de la incidencia por si cambió su categoría o prioridad.
      const updatedTickets = await ticketService.getTickets();
      setIncidents(updatedTickets);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setReviewing(false);
    }
  };

  const confidence = result
    ? Math.round(Number(result.confidence) * 100)
    : 0;

  const reviewed = result?.accepted !== null && result?.accepted !== undefined;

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
          Motor IA: Groq
        </div>
      </div>

      <section className="ai-summary">
        <div className="ai-summary-card">
          <div className="ai-summary-icon blue">
            <BrainCircuit size={21} />
          </div>
          <div>
            <span>Incidencias disponibles</span>
            <strong>{incidents.length}</strong>
          </div>
        </div>

        <div className="ai-summary-card">
          <div className="ai-summary-icon orange">
            <Clock size={21} />
          </div>
          <div>
            <span>Seleccionada</span>
            <strong>
              {selectedIncident?.ticketNumber || "Ninguna"}
            </strong>
          </div>
        </div>

        <div className="ai-summary-card">
          <div className="ai-summary-icon green">
            <Activity size={21} />
          </div>
          <div>
            <span>Estado del análisis</span>
            <strong className="analysis-state">
              {loadingAnalysis
                ? "Procesando"
                : result
                  ? reviewed
                    ? result.accepted
                      ? "Aceptado"
                      : "Rechazado"
                    : "Completado"
                  : "Pendiente"}
            </strong>
          </div>
        </div>
      </section>

      {error && (
        <div className="ai-result-success" role="alert">
          <XCircle size={18} />
          {error}
        </div>
      )}

      {success && (
        <div className="ai-result-success">
          <CheckCircle2 size={18} />
          {success}
        </div>
      )}

      <div className="ai-workspace">
        <section className="content-card ai-incidents-panel">
          <div className="ai-panel-heading">
            <div>
              <h3>Incidencias por analizar</h3>
              <p>Selecciona una incidencia para comenzar.</p>
            </div>
            <BrainCircuit size={21} />
          </div>

          <div className="ai-incident-list">
            {loadingIncidents ? (
              <p>Cargando incidencias...</p>
            ) : incidents.length === 0 ? (
              <p>No hay incidencias disponibles.</p>
            ) : (
              incidents.map((incident) => (
                <button
                  key={incident.id}
                  className={`ai-incident-item ${
                    selectedId === incident.id ? "selected" : ""
                  }`}
                  onClick={() => handleSelection(incident.id)}
                >
                  <div className="ai-incident-item-top">
                    <span>{incident.ticketNumber}</span>
                    {selectedId === incident.id && (
                      <span className="selected-indicator">
                        Seleccionada
                      </span>
                    )}
                  </div>

                  <strong>{incident.title}</strong>

                  <span className="ai-incident-date">
                    {formatDate(incident.createdAt)}
                  </span>
                </button>
              ))
            )}
          </div>

          <div className="ai-analysis-action">
            <div className="ai-action-info">
              <Sparkles size={19} />
              <span>Clasificación automática mediante IA</span>
            </div>

            <button
              className="ai-run-button"
              onClick={handleAnalysis}
              disabled={
                !selectedIncident || loadingAnalysis || loadingIncidents
              }
            >
              {loadingAnalysis ? (
                <Loader2 size={18} className="spin" />
              ) : (
                <BrainCircuit size={18} />
              )}
              {loadingAnalysis ? "Analizando..." : "Analizar incidencia"}
            </button>
          </div>
        </section>

        <section className="content-card ai-results-panel">
          <div className="ai-panel-heading">
            <div>
              <h3>Resultado del análisis</h3>
              <p>Clasificación y recomendaciones generadas.</p>
            </div>
            <Sparkles size={21} />
          </div>

          {loadingAnalysis ? (
            <div className="ai-empty-state">
              <Loader2 size={38} className="spin" />
              <h3>Analizando incidencia</h3>
              <p>El servicio de IA está procesando la información.</p>
            </div>
          ) : !result ? (
            <div className="ai-empty-state">
              <div className="ai-empty-icon">
                <BrainCircuit size={42} />
              </div>

              <h3>Esperando análisis</h3>
              <p>
                Selecciona una incidencia y presiona "Analizar
                incidencia" para generar un diagnóstico con IA.
              </p>

              <div className="ai-empty-steps">
                <span><CheckCircle2 size={16} /> Identificación del problema</span>
                <span><CheckCircle2 size={16} /> Clasificación de categoría</span>
                <span><CheckCircle2 size={16} /> Evaluación de prioridad</span>
                <span><CheckCircle2 size={16} /> Generación de explicación</span>
              </div>
            </div>
          ) : (
            <div className="ai-result-content">
              <div className="ai-result-success">
                <CheckCircle2 size={18} />
                Análisis generado mediante {result.modelName}
              </div>

              <div className="ai-classification-grid">
                <div className="ai-result-box">
                  <span>Categoría sugerida</span>
                  <div>
                    <Server size={18} />
                    <strong>
                      {result.suggestedCategory || "No determinada"}
                    </strong>
                  </div>
                </div>

                <div className="ai-result-box">
                  <span>Prioridad sugerida</span>
                  <div>
                    <AlertTriangle size={18} />
                    <strong
                      className={`priority-text ${
                        priorityColors[result.suggestedPriority || ""] || ""
                      }`}
                    >
                      {priorityLabels[result.suggestedPriority || ""] ||
                        result.suggestedPriority ||
                        "No determinada"}
                    </strong>
                  </div>
                </div>

                <div className="ai-result-box">
                  <span>Modelo utilizado</span>
                  <div>
                    <BrainCircuit size={18} />
                    <strong>{result.modelName}</strong>
                  </div>
                </div>

                <div className="ai-result-box">
                  <span>Estado de revisión</span>
                  <div>
                    {reviewed ? (
                      result.accepted ? (
                        <CheckCircle2 size={18} />
                      ) : (
                        <XCircle size={18} />
                      )
                    ) : (
                      <Clock size={18} />
                    )}
                    <strong>
                      {reviewed
                        ? result.accepted
                          ? "Aceptado"
                          : "Rechazado"
                        : "Pendiente"}
                    </strong>
                  </div>
                </div>
              </div>

              <div className="ai-confidence">
                <div className="ai-confidence-heading">
                  <span>Confianza reportada por el modelo</span>
                  <strong>{confidence}%</strong>
                </div>

                <div className="ai-confidence-track">
                  <div
                    className="ai-confidence-fill"
                    style={{
                      width: `${Math.min(100, Math.max(0, confidence))}%`,
                    }}
                  />
                </div>

                <small>
                  Valor proporcionado por el servicio de IA; no representa
                  una garantía de exactitud.
                </small>
              </div>

              <div className="ai-explanation">
                <div className="ai-section-title">
                  <Lightbulb size={18} />
                  Explicación del análisis
                </div>
                <p>{result.explanation || "Sin explicación disponible."}</p>
              </div>

              {!reviewed && (
                <div className="ai-analysis-action">
                  <button
                    className="ai-run-button"
                    onClick={() => handleReview(true)}
                    disabled={reviewing}
                  >
                    {reviewing ? <Loader2 size={18} /> : <CheckCircle2 size={18} />}
                    Aceptar recomendaciones
                  </button>

                  <button
                    className="ai-run-button"
                    onClick={() => handleReview(false)}
                    disabled={reviewing}
                  >
                    <XCircle size={18} />
                    Rechazar
                  </button>
                </div>
              )}

              <div className="ai-result-footer">
                <span>
                  <Monitor size={15} />
                  Incidencia: {selectedIncident?.ticketNumber}
                </span>

                <span>
                  <Clock size={15} />
                  {formatDate(result.createdAt)}
                </span>
              </div>
            </div>
          )}
        </section>
      </div>

      <div className="ai-process-info">
        <div>
          <Sparkles size={20} />
        </div>

        <section>
          <strong>¿Cómo funciona el análisis inteligente?</strong>
          <p>
            SmartIT envía la información de la incidencia al backend
            Spring Boot. Este ejecuta el análisis mediante Groq,
            almacena el resultado y permite que un administrador o
            técnico acepte o rechace las recomendaciones.
          </p>
        </section>

        <Activity size={20} />
      </div>
    </div>
  );
}