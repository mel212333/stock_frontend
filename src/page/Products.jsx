import { useEffect, useState } from "react";
import api from "../api/api";

export default function Products() {
  const [rows, setRows] = useState([]);
  const [name, setName] = useState("");
  const [unit, setUnit] = useState("unidad");
  const [stockMin, setStockMin] = useState(0);
  const [error, setError] = useState("");

  const load = async () => {
    const res = await api.get("/products");
    setRows(res.data || []);
  };

  useEffect(() => {
    load();
  }, []);

  const create = async (e) => {
    e.preventDefault();
    setError("");

    const n = name.trim();
    const u = unit.trim();

    if (!n) return setError("El nombre del producto es obligatorio.");
    if (!u) return setError("La unidad es obligatoria (ej: unidad, par, resma).");

    try {
      await api.post("/products", {
        name: n,
        unit: u,
        stock_min: Number(stockMin) || 0,
      });

      setName("");
      setUnit("unidad");
      setStockMin(0);
      await load();
    } catch (e2) {
      setError(e2?.response?.data?.error || "Error creando producto");
    }
  };

  return (
    <div>
      <h2 style={{ marginTop: 0 }}>Productos</h2>
      <p className="p">
        Acá cargás el <b>catálogo</b>. El stock real se actualiza con <b>Movimientos (IN/OUT)</b>.
      </p>

      <form onSubmit={create} style={{ marginTop: 14 }}>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "2fr 1fr 1fr 140px",
            gap: 10,
            alignItems: "start",
          }}
        >
          <div>
            <label style={label}>Nombre del producto</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ej: Botas, Resma A4, Cartucho HP 123"
              style={input}
            />
            <div className="p" style={hint}>No pongas cantidad acá.</div>
          </div>

          <div>
            <label style={label}>Unidad</label>
            <input
              value={unit}
              onChange={(e) => setUnit(e.target.value)}
              placeholder="unidad / par / caja"
              style={input}
            />
            <div className="p" style={hint}>Ej: “par” para botas, cajas.</div>
          </div>

          <div>
            <label style={label}>Stock mínimo</label>
            <input
              type="number"
              min="0"
              step="1"
              value={stockMin}
              onChange={(e) => setStockMin(e.target.value)}
              placeholder="0"
              style={input}
            />
            <div className="p" style={hint}>Alerta cuando el stock baja.</div>
          </div>

          {/* ✅ Botón alineado */}
          <div>
            <label style={{ ...label, opacity: 0 }}>Acción</label>
            <button type="submit" className="btn" style={{ width: "100%", height: 42 }}>
              Crear
            </button>
            <div className="p" style={{ ...hint, opacity: 0 }}>.</div>
          </div>
        </div>

        {error && <div style={{ color: "crimson", marginTop: 10 }}>{error}</div>}
      </form>

      <div style={{ marginTop: 14, overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr>
              <th style={th}>ID</th>
              <th style={th}>Nombre</th>
              <th style={th}>Unidad</th>
              <th style={th}>Stock mínimo</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}>
                <td style={td}>{r.id}</td>
                <td style={td}>{r.name}</td>
                <td style={td}>{r.unit}</td>
                <td style={td}>{r.stock_min}</td>
              </tr>
            ))}

            {!rows.length && (
              <tr>
                <td style={td} colSpan={4}>
                  Todavía no hay productos. Creá el primero arriba 👆
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

const label = { fontSize: 12, fontWeight: 800, color: "rgba(229,231,235,.9)" };
const hint = { fontSize: 12, marginTop: 6, opacity: 0.85 };

const input = {
  width: "100%",
  padding: "10px 12px",
  borderRadius: 12,
  border: "1px solid rgba(255,255,255,.10)",
  background: "rgba(255,255,255,.06)",
  color: "rgba(229,231,235,1)",
  outline: "none",
};

const th = {
  textAlign: "left",
  fontSize: 12,
  color: "rgba(167,176,192,1)",
  padding: "10px 12px",
  borderBottom: "1px solid rgba(255,255,255,.08)",
  whiteSpace: "nowrap",
};

const td = {
  padding: "10px 12px",
  borderBottom: "1px solid rgba(255,255,255,.06)",
  fontSize: 13,
  whiteSpace: "nowrap",
};
