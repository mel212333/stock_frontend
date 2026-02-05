import { useEffect, useState } from "react";
import api from "../api/api";

export default function Stock() {
  const [rows, setRows] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try {
      setError("");
      setLoading(true);
      const res = await api.get("/stock");
      setRows(Array.isArray(res.data) ? res.data : []);
    } catch (e) {
      console.error(e);
      setError(e?.response?.data?.error || "Error obteniendo stock");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <div>
      <h2 style={{ marginTop: 0 }}>Stock actual</h2>
      <p className="p">Se calcula con movimientos: IN suma, OUT resta.</p>

      <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 10 }}>
        <button className="btn" style={{ width: 140 }} onClick={load}>
          Actualizar
        </button>
      </div>

      {error && <div style={{ color: "crimson", marginTop: 10 }}>{error}</div>}

      <div style={{ overflowX: "auto", marginTop: 12 }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr>
              <th style={th}>Producto</th>
              <th style={th}>Unidad</th>
              <th style={th}>Stock</th>
              <th style={th}>Mínimo</th>
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr>
                <td style={td} colSpan={4}>Cargando…</td>
              </tr>
            )}

            {!loading &&
              rows.map((r) => (
                <tr key={r.id}>
                  <td style={td}>{r.name}</td>
                  <td style={td}>{r.unit}</td>
                  <td style={td}>{r.stock_current}</td>
                  <td style={td}>{r.stock_min}</td>
                </tr>
              ))}

            {!loading && !rows.length && (
              <tr>
                <td style={td} colSpan={4}>No hay productos activos.</td>
                </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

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
