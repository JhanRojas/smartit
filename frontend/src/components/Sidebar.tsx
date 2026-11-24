import {
  LayoutDashboard,
  Ticket,
  PlusCircle,
  BrainCircuit,
  Users,
  Settings,
  Headset,
} from "lucide-react";

import { NavLink } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

export default function Sidebar() {
  const { user } = useAuth();
  const role = user?.role;

  const menuItems = [
    { title: "Dashboard", path: "/", icon: LayoutDashboard },
    { title: "Incidencias", path: "/incidents", icon: Ticket },
    { title: "Nueva incidencia", path: "/incidents/new", icon: PlusCircle },
    ...(role === "ADMIN" || role === "TECH"
      ? [{ title: "Análisis IA", path: "/ai-analysis", icon: BrainCircuit }]
      : []),
  ];

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="brand-icon">
          <Headset size={25} />
        </div>
        <div>
          <h2>SmartIT</h2>
          <span>IT Service Management</span>
        </div>
      </div>

      <div className="sidebar-section">
        <span className="sidebar-label">MENÚ PRINCIPAL</span>

        <nav className="sidebar-nav">
          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === "/"}
                className={({ isActive }) =>
                  `nav-item ${isActive ? "active" : ""}`
                }
              >
                <Icon size={19} />
                <span>{item.title}</span>
              </NavLink>
            );
          })}
        </nav>
      </div>

      {role === "ADMIN" && (
        <div className="sidebar-section">
          <span className="sidebar-label">ADMINISTRACIÓN</span>

          <nav className="sidebar-nav">
            <NavLink to="/users" className="nav-item">
              <Users size={19} />
              <span>Usuarios</span>
            </NavLink>

            <NavLink to="/settings" className="nav-item">
              <Settings size={19} />
              <span>Configuración</span>
            </NavLink>
          </nav>
        </div>
      )}

      <div className="sidebar-bottom">
        <div className="sidebar-help">
          <div className="help-icon">
            <Headset size={20} />
          </div>
          <div>
            <strong>¿Necesitas ayuda?</strong>
            <span>Centro de soporte</span>
          </div>
        </div>

        <div className="sidebar-version">
          SmartIT v1.0.0
        </div>
      </div>
    </aside>
  );
}