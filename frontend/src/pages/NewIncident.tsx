import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  Send,
  Sparkles,
  FileText,
  User,
  AlertCircle,
  CheckCircle2,
  ClipboardList,
} from "lucide-react";

type IncidentForm = {
  title: string;
  description: string;
  reporterEmail: string;
  impact: string;
  urgency: string;
};

const initialForm: IncidentForm = {
  title: "",
  description: "",
  reporterEmail: "",
  impact: "",
  urgency: "",
};

export default function NewIncident() {
  const [form, setForm] = useState<IncidentForm>(initialForm);
  const [submitted, setSubmitted] = useState(false);
  const [ticketId, setTicketId] = useState("");

  const handleChange = (
    field: keyof IncidentForm,
    value: string
  ) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    // Simulación temporal del registro.
    // Posteriormente se reemplazará por una petición Axios al backend.
    const newId = "INC-1025";

    setTicketId(newId);
    setSubmitted(true);
  };

  const handleReset = () => {
    setForm(initialForm);
    setSubmitted(false);
    setTicketId("");
  };

  if (submitted) {
    return (
      <div className="success-page">
        <div className="success-card">
          <div className="success-icon">
            <CheckCircle2 size={42} />
          </div>

          <h1>¡Incidencia registrada!</h1>

          <p>
            Tu solicitud se ha registrado correctamente.
            El sistema está preparado para realizar el análisis
            y clasificación automática mediante IA.
          </p>

          <div className="success-ticket">
            <span>Código de incidencia</span>
            <strong>{ticketId}</strong>
          </div>

          <div className="success-info">
            <Sparkles size={19} />
            <span>
              La clasificación, prioridad y recomendaciones
              serán generadas por el servicio de inteligencia
              artificial cuando se conecte el backend.
            </span>
          </div>

          <div className="success-actions">
            <Link to="/incidents" className="primary-button">
              Ver incidencias
            </Link>

            <button
              className="secondary-button"
              onClick={handleReset}
            >
              Registrar otra incidencia
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="new-incident-page">

      <div className="page-heading">
        <div>
          <h1>Nueva incidencia</h1>
          <p>
            Registra un problema para que el equipo de TI
            pueda analizarlo y atenderlo.
          </p>
        </div>

        <Link to="/incidents" className="back-button">
          <ArrowLeft size={17} />
          Volver
        </Link>
      </div>

      <form onSubmit={handleSubmit}>

        <div className="form-layout">

          {/* FORMULARIO PRINCIPAL */}

          <div className="form-main">

            <section className="content-card form-card">

              <div className="form-section-heading">
                <div className="form-section-icon blue">
                  <FileText size={20} />
                </div>

                <div>
                  <h3>Información de la incidencia</h3>
                  <p>Describe el problema que estás experimentando.</p>
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="title">
                  Título de la incidencia <span>*</span>
                </label>

                <input
                  id="title"
                  type="text"
                  placeholder="Ej. Error de conexión con el servidor principal"
                  value={form.title}
                  onChange={(e) =>
                    handleChange("title", e.target.value)
                  }
                  maxLength={120}
                  required
                />

                <small>
                  Escribe un título breve y descriptivo.
                </small>
              </div>

              <div className="form-group">
                <label htmlFor="description">
                  Descripción del problema <span>*</span>
                </label>

                <textarea
                  id="description"
                  placeholder="Describe detalladamente el problema, cuándo comenzó, qué sistema está afectado y qué comportamiento observaste..."
                  value={form.description}
                  onChange={(e) =>
                    handleChange("description", e.target.value)
                  }
                  minLength={20}
                  maxLength={2000}
                  rows={7}
                  required
                />

                <div className="character-count">
                  {form.description.length}/2000 caracteres
                </div>
              </div>

            </section>

            <section className="content-card form-card">

              <div className="form-section-heading">
                <div className="form-section-icon purple">
                  <User size={20} />
                </div>

                <div>
                  <h3>Datos del reportante</h3>
                  <p>Información de contacto de quien registra el problema.</p>
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="reporterEmail">
                  Correo electrónico <span>*</span>
                </label>

                <input
                  id="reporterEmail"
                  type="email"
                  placeholder="usuario@empresa.com"
                  value={form.reporterEmail}
                  onChange={(e) =>
                    handleChange("reporterEmail", e.target.value)
                  }
                  required
                />
              </div>

            </section>

            <section className="content-card form-card">

              <div className="form-section-heading">
                <div className="form-section-icon orange">
                  <AlertCircle size={20} />
                </div>

                <div>
                  <h3>Impacto y urgencia</h3>
                  <p>
                    Ayuda a identificar el alcance y la necesidad
                    de atención del problema.
                  </p>
                </div>
              </div>

              <div className="form-two-columns">

                <div className="form-group">
                  <label htmlFor="impact">
                    Impacto <span>*</span>
                  </label>

                  <select
                    id="impact"
                    value={form.impact}
                    onChange={(e) =>
                      handleChange("impact", e.target.value)
                    }
                    required
                  >
                    <option value="">Seleccionar impacto</option>
                    <option value="HIGH">
                      Alto - Afecta a toda la organización
                    </option>
                    <option value="MEDIUM">
                      Medio - Afecta a un área o grupo
                    </option>
                    <option value="LOW">
                      Bajo - Afecta a un usuario
                    </option>
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="urgency">
                    Urgencia <span>*</span>
                  </label>

                  <select
                    id="urgency"
                    value={form.urgency}
                    onChange={(e) =>
                      handleChange("urgency", e.target.value)
                    }
                    required
                  >
                    <option value="">Seleccionar urgencia</option>
                    <option value="HIGH">
                      Alta - Requiere atención inmediata
                    </option>
                    <option value="MEDIUM">
                      Media - Puede esperar algunas horas
                    </option>
                    <option value="LOW">
                      Baja - Puede programarse
                    </option>
                  </select>
                </div>

              </div>
            </section>

            <div className="form-actions">
              <Link to="/incidents" className="secondary-button">
                Cancelar
              </Link>

              <button type="submit" className="primary-button">
                <Send size={17} />
                Registrar incidencia
              </button>
            </div>

          </div>

          {/* PANEL INFORMATIVO */}

          <aside className="form-sidebar">

            <div className="ai-information-card">

              <div className="ai-information-icon">
                <Sparkles size={24} />
              </div>

              <h3>Análisis inteligente con IA</h3>

              <p>
                SmartIT utilizará inteligencia artificial para
                analizar automáticamente la información
                proporcionada.
              </p>

              <div className="ai-feature">
                <CheckCircle2 size={17} />
                <span>Clasificación automática</span>
              </div>

              <div className="ai-feature">
                <CheckCircle2 size={17} />
                <span>Determinación de prioridad</span>
              </div>

              <div className="ai-feature">
                <CheckCircle2 size={17} />
                <span>Evaluación de impacto y urgencia</span>
              </div>

              <div className="ai-feature">
                <CheckCircle2 size={17} />
                <span>Recomendaciones de solución</span>
              </div>

            </div>

            <div className="form-tip-card">
              <div className="form-tip-heading">
                <ClipboardList size={19} />
                Consejos para reportar
              </div>

              <ul>
                <li>Describe claramente el problema.</li>
                <li>Indica qué sistema o servicio está afectado.</li>
                <li>Incluye los mensajes de error que aparecen.</li>
                <li>Explica cuándo comenzó el problema.</li>
              </ul>
            </div>

            <div className="form-required-note">
              <span>*</span> Campos obligatorios
            </div>

          </aside>

        </div>

      </form>
    </div>
  );
}