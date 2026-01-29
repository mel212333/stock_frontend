import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

export default function Nav() {
  const { user, logout } = useAuth();
  const nav = useNavigate();

  return (
    <div className="sidebar">
      <div className="brand">Stock Control</div>

      <div className="userBox">
        <div style={{ fontWeight: 700 }}>{user?.full_name}</div>
        <div className="badge">{user?.role}</div>
      </div>

      <div className="nav">
        <NavLink to="/" end>Dashboard</NavLink>
        <NavLink to="/products">Productos</NavLink>
        <NavLink to="/stock">Stock</NavLink>
        <NavLink to="/moves">Movimientos</NavLink>
      </div>

      <button
        className="btn"
        style={{ marginTop: 16 }}
        onClick={() => {
          logout();
          nav("/login");
        }}
      >
        Salir
      </button>
    </div>
  );
}
