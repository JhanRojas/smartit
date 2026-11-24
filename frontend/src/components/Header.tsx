import { Bell, Search, LogOut } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

export default function Header() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const fullName = user
    ? `${user.firstName} ${user.lastName}`
    : "Usuario";

  const roleLabels: Record<string, string> = {
    ADMIN: "Administrador",
    TECH: "Técnico TI",
    USER: "Usuario",
  };

  const initials = user
    ? `${user.firstName.charAt(0)}${user.lastName.charAt(0)}`.toUpperCase()
    : "U";

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <header className="header">
      <div className="header-search">
        <Search size={19} />
        <input
          type="text"
          placeholder="Buscar incidencias..."
        />
        <span className="search-shortcut">Ctrl + K</span>
      </div>

      <div className="header-actions">
        <button className="notification-button" aria-label="Notificaciones">
          <Bell size={20} />
          <span className="notification-dot" />
        </button>

        <div className="header-divider" />

        <div className="user-profile">
          <div className="user-avatar">{initials}</div>

          <div className="user-info">
            <strong>{fullName}</strong>
            <span>{roleLabels[user?.role ?? "USER"]}</span>
          </div>

          <button
            type="button"
            className="header-logout"
            onClick={handleLogout}
            title="Cerrar sesión"
            aria-label="Cerrar sesión"
          >
            <LogOut size={18} />
          </button>
        </div>
      </div>
    </header>
  );
}