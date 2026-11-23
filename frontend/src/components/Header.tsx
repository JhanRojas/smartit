import { Bell, Search, ChevronDown } from "lucide-react";

export default function Header() {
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
          <div className="user-avatar">JR</div>
          <div className="user-info">
            <strong>Administrador</strong>
            <span>Administrador TI</span>
          </div>
          <ChevronDown size={17} />
        </div>
      </div>
    </header>
  );
}