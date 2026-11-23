import { useState } from "react";
import {
  Settings,
  Building2,
  Bell,
  BrainCircuit,
  Server,
  Save,
  CheckCircle2,
  Info,
  Mail,
  MessageSquare,
  Clock,
  ShieldCheck,
  Activity,
  Sparkles,
  RotateCcw,
} from "lucide-react";

type Tab = "general" | "notifications" | "ai" | "system";

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState<Tab>("general");
  const [saved, setSaved] = useState(false);

  const [general, setGeneral] = useState({
    systemName: "SmartIT",
    description: "Sistema inteligente de gestión de incidencias TI",
    organization: "Empresa Demo",
    timezone: "America/Lima",
    language: "es",
  });

  const [notifications, setNotifications] = useState({
    email: true,
    newIncident: true,
    statusChange: true,
    assignment: true,
    aiAnalysis: true,
    reminders: false,
  });

  const [aiSettings, setAiSettings] = useState({
    enabled: true,
    autoClassification: true,
    recommendations: true,
    confidenceThreshold: "80",
    model: "ML Classification",
  });

  const handleSave = () => {
    setSaved(true);
    window.setTimeout(() => setSaved(false), 3500);
  };

  const tabs = [
    {
      id: "general" as Tab,
      label: "General",
      icon: Building2,
    },
    {
      id: "notifications" as Tab,
      label: "Notificaciones",
      icon: Bell,
    },
    {
      id: "ai" as Tab,
      label: "Inteligencia artificial",
      icon: BrainCircuit,
    },
    {
      id: "system" as Tab,
      label: "Sistema",
      icon: Server,
    },
  ];

  const toggleNotification = (
    key: keyof typeof notifications
  ) => {
    setNotifications((previous) => ({
      ...previous,
      [key]: !previous[key],
    }));
    setSaved(false);
  };

  return (
    <div className="settings-page">

      {/* ENCABEZADO */}

      <div className="page-heading">
        <div>
          <h1>Configuración</h1>
          <p>
            Administra las preferencias y parámetros generales de SmartIT.
          </p>
        </div>
      </div>

      <div className="settings-layout">

        {/* MENÚ DE CONFIGURACIÓN */}

        <aside className="settings-navigation content-card">

          <div className="settings-nav-heading">
            <Settings size={18} />
            <strong>Configuración</strong>
          </div>

          <nav>
            {tabs.map((tab) => {
              const Icon = tab.icon;

              return (
                <button
                  key={tab.id}
                  className={`settings-nav-item ${
                    activeTab === tab.id ? "active" : ""
                  }`}
                  onClick={() => {
                    setActiveTab(tab.id);
                    setSaved(false);
                  }}
                >
                  <Icon size={18} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="settings-nav-footer">
            <ShieldCheck size={17} />
            <span>Panel de administración</span>
          </div>

        </aside>

        {/* CONTENIDO */}

        <main className="settings-content content-card">

          {activeTab === "general" && (
            <>

              <div className="settings-section-heading">
                <Building2 size={21} />
                <div>
                  <h2>Configuración general</h2>
                  <p>Información básica de la plataforma.</p>
                </div>
              </div>

              <div className="settings-form">

                <div className="settings-field">
                  <label htmlFor="system-name">
                    Nombre del sistema
                  </label>
                  <input
                    id="system-name"
                    value={general.systemName}
                    onChange={(event) =>
                      setGeneral({
                        ...general,
                        systemName: event.target.value,
                      })
                    }
                  />
                  <small>Nombre que identifica la aplicación.</small>
                </div>

                <div className="settings-field">
                  <label htmlFor="organization">
                    Organización
                  </label>
                  <input
                    id="organization"
                    value={general.organization}
                    onChange={(event) =>
                      setGeneral({
                        ...general,
                        organization: event.target.value,
                      })
                    }
                  />
                </div>

                <div className="settings-field">
                  <label htmlFor="system-description">
                    Descripción
                  </label>
                  <textarea
                    id="system-description"
                    rows={3}
                    value={general.description}
                    onChange={(event) =>
                      setGeneral({
                        ...general,
                        description: event.target.value,
                      })
                    }
                  />
                </div>

                <div className="settings-two-columns">

                  <div className="settings-field">
                    <label htmlFor="timezone">
                      Zona horaria
                    </label>
                    <select
                      id="timezone"
                      value={general.timezone}
                      onChange={(event) =>
                        setGeneral({
                          ...general,
                          timezone: event.target.value,
                        })
                      }
                    >
                      <option value="America/Lima">Lima (UTC-5)</option>
                      <option value="America/Bogota">Bogotá (UTC-5)</option>
                      <option value="America/Santiago">Santiago</option>
                      <option value="America/Mexico_City">Ciudad de México</option>
                      <option value="Europe/Madrid">Madrid</option>
                    </select>
                  </div>

                  <div className="settings-field">
                    <label htmlFor="language">
                      Idioma
                    </label>
                    <select
                      id="language"
                      value={general.language}
                      onChange={(event) =>
                        setGeneral({
                          ...general,
                          language: event.target.value,
                        })
                      }
                    >
                      <option value="es">Español</option>
                      <option value="en">English</option>
                    </select>
                  </div>

                </div>

              </div>

            </>
          )}

          {activeTab === "notifications" && (
            <>

              <div className="settings-section-heading">
                <Bell size={21} />
                <div>
                  <h2>Notificaciones</h2>
                  <p>Configura las alertas que deseas recibir.</p>
                </div>
              </div>

              <div className="settings-option">
                <div className="settings-option-icon">
                  <Mail size={19} />
                </div>
                <div className="settings-option-info">
                  <strong>Notificaciones por correo</strong>
                  <span>Habilitar el canal de notificaciones por email.</span>
                </div>
                <label className="switch">
                  <input
                    type="checkbox"
                    checked={notifications.email}
                    onChange={() => toggleNotification("email")}
                  />
                  <span className="switch-slider" />
                </label>
              </div>

              <div className="settings-option">
                <div className="settings-option-icon">
                  <MessageSquare size={19} />
                </div>
                <div className="settings-option-info">
                  <strong>Nuevas incidencias</strong>
                  <span>Notificar cuando se registre una incidencia.</span>
                </div>
                <label className="switch">
                  <input
                    type="checkbox"
                    checked={notifications.newIncident}
                    onChange={() => toggleNotification("newIncident")}
                  />
                  <span className="switch-slider" />
                </label>
              </div>

              <div className="settings-option">
                <div className="settings-option-icon">
                  <Activity size={19} />
                </div>
                <div className="settings-option-info">
                  <strong>Cambios de estado</strong>
                  <span>Informar cuando una incidencia cambie de estado.</span>
                </div>
                <label className="switch">
                  <input
                    type="checkbox"
                    checked={notifications.statusChange}
                    onChange={() => toggleNotification("statusChange")}
                  />
                  <span className="switch-slider" />
                </label>
              </div>

              <div className="settings-option">
                <div className="settings-option-icon">
                  <ShieldCheck size={19} />
                </div>
                <div className="settings-option-info">
                  <strong>Asignación de incidencias</strong>
                  <span>Notificar cuando se asigne un responsable.</span>
                </div>
                <label className="switch">
                  <input
                    type="checkbox"
                    checked={notifications.assignment}
                    onChange={() => toggleNotification("assignment")}
                  />
                  <span className="switch-slider" />
                </label>
              </div>

              <div className="settings-option">
                <div className="settings-option-icon">
                  <BrainCircuit size={19} />
                </div>
                <div className="settings-option-info">
                  <strong>Resultados de IA</strong>
                  <span>Notificar cuando termine el análisis inteligente.</span>
                </div>
                <label className="switch">
                  <input
                    type="checkbox"
                    checked={notifications.aiAnalysis}
                    onChange={() => toggleNotification("aiAnalysis")}
                  />
                  <span className="switch-slider" />
                </label>
              </div>

              <div className="settings-option">
                <div className="settings-option-icon">
                  <Clock size={19} />
                </div>
                <div className="settings-option-info">
                  <strong>Recordatorios</strong>
                  <span>Recibir recordatorios de incidencias pendientes.</span>
                </div>
                <label className="switch">
                  <input
                    type="checkbox"
                    checked={notifications.reminders}
                    onChange={() => toggleNotification("reminders")}
                  />
                  <span className="switch-slider" />
                </label>
              </div>

            </>
          )}

          {activeTab === "ai" && (
            <>

              <div className="settings-section-heading">
                <BrainCircuit size={21} />
                <div>
                  <h2>Inteligencia artificial</h2>
                  <p>Parámetros de clasificación y análisis de incidencias.</p>
                </div>
              </div>

              <div className="ai-settings-banner">
                <div>
                  <Sparkles size={23} />
                </div>
                <section>
                  <strong>Motor de análisis inteligente</strong>
                  <p>
                    SmartIT utiliza un servicio de análisis para
                    clasificar incidencias y generar recomendaciones.
                  </p>
                </section>
                <span className="demo-engine-badge">DEMO</span>
              </div>

              <div className="settings-option">
                <div className="settings-option-icon">
                  <BrainCircuit size={19} />
                </div>
                <div className="settings-option-info">
                  <strong>Habilitar análisis IA</strong>
                  <span>Permitir el procesamiento inteligente de incidencias.</span>
                </div>
                <label className="switch">
                  <input
                    type="checkbox"
                    checked={aiSettings.enabled}
                    onChange={() => {
                      setAiSettings({
                        ...aiSettings,
                        enabled: !aiSettings.enabled,
                      });
                      setSaved(false);
                    }}
                  />
                  <span className="switch-slider" />
                </label>
              </div>

              <div className="settings-option">
                <div className="settings-option-icon">
                  <Activity size={19} />
                </div>
                <div className="settings-option-info">
                  <strong>Clasificación automática</strong>
                  <span>Identificar automáticamente la categoría y prioridad.</span>
                </div>
                <label className="switch">
                  <input
                    type="checkbox"
                    checked={aiSettings.autoClassification}
                    disabled={!aiSettings.enabled}
                    onChange={() => {
                      setAiSettings({
                        ...aiSettings,
                        autoClassification: !aiSettings.autoClassification,
                      });
                      setSaved(false);
                    }}
                  />
                  <span className="switch-slider" />
                </label>
              </div>

              <div className="settings-option">
                <div className="settings-option-icon">
                  <Sparkles size={19} />
                </div>
                <div className="settings-option-info">
                  <strong>Generar recomendaciones</strong>
                  <span>Proponer acciones técnicas para resolver incidencias.</span>
                </div>
                <label className="switch">
                  <input
                    type="checkbox"
                    checked={aiSettings.recommendations}
                    disabled={!aiSettings.enabled}
                    onChange={() => {
                      setAiSettings({
                        ...aiSettings,
                        recommendations: !aiSettings.recommendations,
                      });
                      setSaved(false);
                    }}
                  />
                  <span className="switch-slider" />
                </label>
              </div>

              <div className="settings-form settings-ai-form">

                <div className="settings-field">
                  <label htmlFor="ai-model">Modelo de clasificación</label>
                  <select
                    id="ai-model"
                    value={aiSettings.model}
                    onChange={(event) => {
                      setAiSettings({
                        ...aiSettings,
                        model: event.target.value,
                      });
                      setSaved(false);
                    }}
                  >
                    <option value="ML Classification">ML Classification</option>
                    <option value="External AI Service">External AI Service</option>
                  </select>
                  <small>Modelo ilustrativo. El modelo real se configurará en el backend.</small>
                </div>

                <div className="settings-field">
                  <label htmlFor="confidence">
                    Umbral mínimo de confianza
                  </label>
                  <select
                    id="confidence"
                    value={aiSettings.confidenceThreshold}
                    onChange={(event) => {
                      setAiSettings({
                        ...aiSettings,
                        confidenceThreshold: event.target.value,
                      });
                      setSaved(false);
                    }}
                  >
                    <option value="60">60%</option>
                    <option value="70">70%</option>
                    <option value="80">80%</option>
                    <option value="90">90%</option>
                    <option value="95">95%</option>
                  </select>
                  <small>
                    Valor de configuración de demostración.
                  </small>
                </div>

              </div>

              <div className="settings-info">
                <Info size={17} />
                <span>
                  Los parámetros de esta pantalla no modifican todavía
                  el modelo de Machine Learning. La configuración real
                  será gestionada por el backend.
                </span>
              </div>

            </>
          )}

          {activeTab === "system" && (
            <>

              <div className="settings-section-heading">
                <Server size={21} />
                <div>
                  <h2>Información del sistema</h2>
                  <p>Estado y componentes de la plataforma.</p>
                </div>
              </div>

              <div className="system-status-banner">
                <div className="system-status-indicator">
                  <CheckCircle2 size={22} />
                </div>
                <div>
                  <strong>Frontend operativo</strong>
                  <span>La interfaz de SmartIT está funcionando.</span>
                </div>
                <span className="system-online">EN LÍNEA</span>
              </div>

              <div className="system-information">

                <div className="system-info-row">
                  <span>Aplicación</span>
                  <strong>SmartIT</strong>
                </div>

                <div className="system-info-row">
                  <span>Versión</span>
                  <strong>1.0.0</strong>
                </div>

                <div className="system-info-row">
                  <span>Frontend</span>
                  <strong>React + TypeScript + Vite</strong>
                </div>

                <div className="system-info-row">
                  <span>Servidor de desarrollo</span>
                  <strong>Vite</strong>
                </div>

                <div className="system-info-row">
                  <span>Backend</span>
                  <span className="system-pending">Pendiente de integración</span>
                </div>

                <div className="system-info-row">
                  <span>Base de datos</span>
                  <span className="system-pending">Pendiente de integración</span>
                </div>

                <div className="system-info-row">
                  <span>Motor IA</span>
                  <span className="system-pending">Modo demostración</span>
                </div>

              </div>

              <div className="settings-info">
                <Info size={17} />
                <span>
                  El estado mostrado corresponde al frontend y no representa
                  una comprobación real de disponibilidad de los servicios
                  externos.
                </span>
              </div>

            </>
          )}

          {/* ACCIONES */}

          <div className="settings-footer">

            <div>
              {saved && (
                <span className="settings-save-success">
                  <CheckCircle2 size={16} />
                  Cambios guardados en la demostración.
                </span>
              )}
            </div>

            <button
              className="primary-button"
              onClick={handleSave}
            >
              <Save size={16} />
              Guardar cambios
            </button>

          </div>

        </main>

      </div>

      <div className="dashboard-note">
        <Info size={16} />
        Los cambios se mantienen en memoria durante la sesión y no se persisten en el backend.
      </div>

    </div>
  );
}