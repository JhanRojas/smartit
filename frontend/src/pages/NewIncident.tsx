import { useEffect, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  Send,
  Sparkles,
  FileText,
  AlertCircle,
  CheckCircle2,
  ClipboardList,
} from "lucide-react";

import { catalogService, type Category, type Priority } from "../services/catalogService";
import { ticketService } from "../services/ticketService";

type IncidentForm = {
  title: string;
  description: string;
  categoryId: string;
  priorityId: string;
};

const initialForm: IncidentForm = {
  title: "",
  description: "",
  categoryId: "",
  priorityId: "",
};

export default function NewIncident() {
  const [form, setForm] = useState<IncidentForm>(initialForm);

  const [categories, setCategories] = useState<Category[]>([]);
  const [priorities, setPriorities] = useState<Priority[]>([]);

  const [loadingCatalogs, setLoadingCatalogs] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const [submitted, setSubmitted] = useState(false);
  const [ticketId, setTicketId] = useState("");

  useEffect(() => {
    const loadCatalogs = async () => {
      try {
        setLoadingCatalogs(true);
        setError("");

        const [categoriesData, prioritiesData] = await Promise.all([
          catalogService.getCategories(),
          catalogService.getPriorities(),
        ]);

        setCategories(categoriesData);
        setPriorities(prioritiesData);
      } catch (err) {
        const apiError = err as {
          response?: { data?: { message?: string } };
        };

        setError(
          apiError.response?.data?.message ||
          "No se pudieron cargar las categorías y prioridades."
        );
      } finally {
        setLoadingCatalogs(false);
      }
    };

    loadCatalogs();
  }, []);

  const handleChange = (
    field: keyof IncidentForm,
    value: string
  ) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!form.priorityId) {
      setError("Debes seleccionar una prioridad.");
      return;
    }

    try {
      setSubmitting(true);
      setError("");

      const createdTicket = await ticketService.createTicket({
        title: form.title.trim(),
        description: form.description.trim(),
        categoryId: form.categoryId
          ? Number(form.categoryId)
          : null,
        priorityId: Number(form.priorityId),
      });

      setTicketId(createdTicket.ticketNumber);
      setSubmitted(true);
    } catch (err) {
      const apiError = err as {
        response?: { data?: { message?: string } };
      };

      setError(
        apiError.response?.data?.message ||
        "No se pudo registrar la incidencia. Inténtalo nuevamente."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    setForm(initialForm);
    setSubmitted(false);
    setTicketId("");
    setError("");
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
            El equipo de TI podrá analizarla y atenderla.
          </p>

          <div className="success-ticket">
            <span>Código de incidencia</span>
            <strong>{ticketId}</strong>
          </div>

          <div className="success-info">
            <Sparkles size={19} />
            <span>
              Puedes solicitar el análisis inteligente de esta
              incidencia desde el módulo de inteligencia artificial.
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
                <div className="form-section-icon orange">
                  <AlertCircle size={20} />
                </div>

                <div>
                  <h3>Clasificación de la incidencia</h3>
                  <p>
                    Selecciona la categoría y prioridad del problema.
                  </p>
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="categoryId">
                  Categoría
                </label>

                <select
                  id="categoryId"
                  value={form.categoryId}
                  onChange={(e) =>
                    handleChange("categoryId", e.target.value)
                  }
                  disabled={loadingCatalogs}
                >
                  <option value="">
                    {loadingCatalogs
                      ? "Cargando categorías..."
                      : "Seleccionar categoría"}
                  </option>

                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>

                <small>
                  Si no estás seguro, puedes dejar este campo sin seleccionar.
                </small>
              </div>

              <div className="form-group">
                <label htmlFor="priorityId">
                  Prioridad <span>*</span>
                </label>

                <select
                  id="priorityId"
                  value={form.priorityId}
                  onChange={(e) =>
                    handleChange("priorityId", e.target.value)
                  }
                  disabled={loadingCatalogs}
                  required
                >
                  <option value="">
                    {loadingCatalogs
                      ? "Cargando prioridades..."
                      : "Seleccionar prioridad"}
                  </option>

                  {priorities.map((priority) => (
                    <option key={priority.id} value={priority.id}>
                      {priority.name}
                    </option>
                  ))}
                </select>

                <small>
                  Selecciona la prioridad que consideres adecuada.
                </small>
              </div>

            </section>

            {error && (
              <div className="form-error" role="alert">
                <AlertCircle size={18} />
                <span>{error}</span>
              </div>
            )}

            <div className="form-actions">
              <Link to="/incidents" className="secondary-button">
                Cancelar
              </Link>

              <button
                type="submit"
                className="primary-button"
                disabled={submitting || loadingCatalogs}
              >
                <Send size={17} />
                {submitting
                  ? "Registrando..."
                  : "Registrar incidencia"}
              </button>
            </div>

          </div>

          <aside className="form-sidebar">

            <div className="ai-information-card">

              <div className="ai-information-icon">
                <Sparkles size={24} />
              </div>

              <h3>Análisis inteligente con IA</h3>

              <p>
                SmartIT utiliza inteligencia artificial para
                analizar la información proporcionada.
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
                <span>Evaluación de la incidencia</span>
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