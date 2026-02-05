import { useEffect, useState } from "react";
import api from "../api/api";

export default function Products() {
  const [rows, setRows] = useState([]);
  const [name, setName] = useState("");
  const [unit, setUnit] = useState("unidad");
  const [stockMin, setStockMin] = useState(0);
  const [error, setError] = useState("");

  // ✅ edición
  const [editingId, setEditingId] = useState(null);
  const [edit, setEdit] = useState({ name: "", unit: "", stock_min: 0 });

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

  // ✅ editar
  const startEdit = (p) => {
    setEditingId(p.id);
    setEdit({
      name: p.name || "",
      unit: p.unit || "unidad",
      stock_min: Number(p.stock_min || 0),
    });
    setError("");
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEdit({ name: "", unit: "", stock_min: 0 });
  };

  const saveEdit = async (id) => {
    setError("");

    const n = String(edit.name || "").trim();
    const u = String(edit.unit || "").trim();

    if (!n) return setError("El nombre no puede estar vacío.");
    if (!u) return setError("La unidad no puede estar vacía.");

    try {
      await api.put(`/products/${id}`, {
        name: n,
        unit: u,
        stock_min: Number(edit.stock_min) || 0,
      });
      cancelEdit();
      await load();
    } catch (e2) {
      setError(e2?.response?.data?.error || "Error guardando cambios");
    }
  };

  // ✅ eliminar / desactivar (según tu backend)
  const remove = async (id) => {
    setError("");
    if (!confirm("¿Eliminar / desactivar este producto?")) return;

    try {
      await api.delete(`/products/${id}`);
      await load();
    } catch (e2) {
      setError(e2?.response?.data?.error || "Error eliminando producto");
    }
  };

  return (
    <div>
      <h2 style={{ marginTop: 0 }}>Productos</h2>
      <p className="p">
        Acá cargás el <b>catálogo</b>. El stock real se actualiza con{" "}
        <b>Movimientos (IN/OUT)</b>.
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
              placeholder="Ej: Pala, Enchufe, coso del cosito"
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
              <th style={{ ...th, textAlign: "right" }}>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => {
              const isEditing = editingId === r.id;

              return (
                <tr key={r.id}>
                  <td style={td}>{r.id}</td>

                  <td style={td}>
                    {isEditing ? (
                      <input
                        value={edit.name}
                        onChange={(e) => setEdit((x) => ({ ...x, name: e.target.value }))}
                        style={inputInline}
                      />
                    ) : (
                      r.name
                    )}
                  </td>

                  <td style={td}>
                    {isEditing ? (
                      <input
                        value={edit.unit}
                        onChange={(e) => setEdit((x) => ({ ...x, unit: e.target.value }))}
                        style={inputInline}
                      />
                    ) : (
                      r.unit
                    )}
                  </td>

                  <td style={td}>
                    {isEditing ? (
                      <input
                        type="number"
                        min="0"
                        step="1"
                        value={edit.stock_min}
                        onChange={(e) => setEdit((x) => ({ ...x, stock_min: e.target.value }))}
                        style={{ ...inputInline, width: 130 }}
                      />
                    ) : (
                      Number(r.stock_min || 0).toFixed(2)
                    )}
                  </td>

                  <td style={{ ...td, textAlign: "right" }}>
                    {isEditing ? (
                      <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
                        <button
                          type="button"
                          className="btn"
                          style={{ width: 120, height: 38 }}
                          onClick={() => saveEdit(r.id)}
                        >
                          Guardar
                        </button>
                        <button
                          type="button"
                          style={ghostBtn}
                          onClick={cancelEdit}
                        >
                          Cancelar
                        </button>
                      </div>
                    ) : (
                      <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
                        <button
                          type="button"
                          style={ghostBtn}
                          onClick={() => startEdit(r)}
                        >
                          Editar
                        </button>
                        <button
                          type="button"
                          style={dangerBtn}
                          onClick={() => remove(r.id)}
                        >
                          Eliminar
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              );
            })}

            {!rows.length && (
              <tr>
                <td style={td} colSpan={5}>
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

const inputInline = {
  padding: "8px 10px",
  borderRadius: 10,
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

const ghostBtn = {
  padding: "9px 12px",
  borderRadius: 12,
  border: "1px solid rgba(255,255,255,.10)",
  background: "rgba(255,255,255,.06)",
  color: "rgba(255,255,255,.92)",
  cursor: "pointer",
  height: 38,
};

const dangerBtn = {
  padding: "9px 12px",
  borderRadius: 12,
  border: "1px solid rgba(255,43,43,.30)",
  background: "rgba(255,43,43,.16)",
  color: "rgba(255,255,255,.95)",
  cursor: "pointer",
  height: 38,
};
