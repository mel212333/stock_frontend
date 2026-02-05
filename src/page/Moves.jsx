import { useEffect, useMemo, useRef, useState } from "react";
import api from "../api/api";

/* =========================================================
   Buscador simple (sin librerías) para elegir producto
========================================================= */
function ProductSearchSelect({ products, value, onChange }) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const wrapRef = useRef(null);

  const selected = useMemo(() => {
    return products.find((p) => String(p.id) === String(value)) || null;
  }, [products, value]);

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    if (!query) return products.slice(0, 20);
    return products
      .filter((p) => String(p.name || "").toLowerCase().includes(query))
      .slice(0, 20);
  }, [products, q]);

  // cerrar si clickeás afuera
  useEffect(() => {
    const onDoc = (e) => {
      if (!wrapRef.current) return;
      if (!wrapRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  // si cambia el value desde afuera, sincroniza el input
  useEffect(() => {
    if (selected) setQ(selected.name);
    else setQ("");
  }, [selected?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div ref={wrapRef} style={{ position: "relative", minWidth: 260 }}>
      <div style={{ position: "relative" }}>
        {/* lupita */}
        <span
          style={{
            position: "absolute",
            left: 12,
            top: "50%",
            transform: "translateY(-50%)",
            opacity: 0.7,
            fontSize: 14,
            pointerEvents: "none",
          }}
        >
          🔎
        </span>

        <input
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          placeholder="Buscar producto…"
          style={{ width: "100%", paddingLeft: 34 }}
        />
      </div>

      {open && (
        <div
          style={{
            position: "absolute",
            top: "calc(100% + 8px)",
            left: 0,
            right: 0,
            zIndex: 30,
            background: "rgba(10,10,14,.98)",
            border: "1px solid rgba(255,255,255,.12)",
            borderRadius: 12,
            overflow: "hidden",
            boxShadow: "0 18px 50px rgba(0,0,0,.55)",
          }}
        >
          <div
            style={{
              maxHeight: 260,
              overflowY: "auto",
            }}
          >
            {!filtered.length ? (
              <div style={{ padding: 12, color: "rgba(255,255,255,.75)" }}>
                No hay resultados.
              </div>
            ) : (
              filtered.map((p) => {
                const active = String(p.id) === String(value);
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      onChange(String(p.id));
                      setOpen(false);
                    }}
                    style={{
                      width: "100%",
                      textAlign: "left",
                      padding: "10px 12px",
                      border: "0",
                      background: active ? "rgba(255,43,43,.18)" : "transparent",
                      color: "rgba(255,255,255,.92)",
                      cursor: "pointer",
                      borderBottom: "1px solid rgba(255,255,255,.06)",
                    }}
                  >
                    <div style={{ fontWeight: 800 }}>{p.name}</div>
                    <div style={{ fontSize: 12, opacity: 0.7 }}>
                      ID: {p.id} • Mínimo: {p.stock_min}
                      {p.unit ? ` • Unidad: ${p.unit}` : ""}
                    </div>
                  </button>
                );
              })
            )}
          </div>

          <div
            style={{
              padding: 10,
              display: "flex",
              justifyContent: "space-between",
              gap: 10,
              borderTop: "1px solid rgba(255,255,255,.08)",
              background: "rgba(255,255,255,.03)",
            }}
          >
            <button
              type="button"
              onClick={() => setOpen(false)}
              style={{
                padding: "8px 10px",
                borderRadius: 10,
                border: "1px solid rgba(255,255,255,.10)",
                background: "rgba(255,255,255,.06)",
                color: "rgba(255,255,255,.90)",
                cursor: "pointer",
              }}
            >
              Cerrar
            </button>

            <div style={{ fontSize: 12, opacity: 0.75, paddingTop: 6 }}>
              Mostrando {filtered.length} (máx 20)
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* =========================================================
   Página Movimientos
========================================================= */
export default function Moves() {
  const [products, setProducts] = useState([]);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  const [productId, setProductId] = useState("");
  const [moveType, setMoveType] = useState("IN");
  const [qty, setQty] = useState(1);
  const [notes, setNotes] = useState("");

  const [error, setError] = useState("");

  const load = async () => {
    try {
      setLoading(true);
      setError("");

      const p = await api.get("/products");
      const list = Array.isArray(p.data) ? p.data : [];
      setProducts(list);

      // historial
      const h = await api.get("/stock/moves", { params: { limit: 200 } });
      setHistory(Array.isArray(h.data) ? h.data : []);
    } catch (e) {
      console.error(e);
      setError(e?.response?.data?.error || "No pude cargar productos / historial");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const createMove = async () => {
    setError("");

    if (!productId) return setError("Elegí un producto");
    const qtyNum = Number(qty);
    if (!Number.isFinite(qtyNum) || qtyNum <= 0) return setError("Cantidad inválida");

    try {
      await api.post("/stock/moves", {
        product_id: Number(productId),
        move_type: moveType, // IN | OUT
        qty: qtyNum,
        notes: notes ? String(notes) : null,
      });

      setQty(1);
      setNotes("");
      await load();
    } catch (e) {
      setError(e?.response?.data?.error || "Error creando movimiento");
    }
  };

  return (
    <div className="card">
      <h2 style={{ marginTop: 0 }}>Movimientos</h2>
      <p className="p">Registrar entradas (IN) y salidas (OUT) del depósito</p>

      <div
        style={{
          display: "flex",
          gap: 12,
          flexWrap: "wrap",
          marginTop: 14,
          alignItems: "center",
        }}
      >
        {/* ✅ Buscador de producto */}
        <ProductSearchSelect products={products} value={productId} onChange={setProductId} />

        {/* TIPO */}
        <select value={moveType} onChange={(e) => setMoveType(e.target.value)} style={{ minWidth: 140 }}>
          <option value="IN">Entrada</option>
          <option value="OUT">Salida</option>
        </select>

        {/* CANTIDAD */}
        <input
          type="number"
          value={qty}
          onChange={(e) => setQty(e.target.value)}
          min="1"
          step="1"
          style={{ width: 90 }}
        />

        {/* NOTAS */}
        <input
          placeholder="Notas"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          style={{ minWidth: 260 }}
        />

        <button className="btn" style={{ width: 160 }} onClick={createMove} disabled={loading}>
          Guardar
        </button>
      </div>

      {error && <div style={{ color: "crimson", marginTop: 10 }}>{error}</div>}

      <h3 style={{ marginTop: 18 }}>Historial</h3>
      <div style={{ overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr>
              <th style={th}>Fecha</th>
              <th style={th}>Tipo</th>
              <th style={th}>Producto</th>
              <th style={thRight}>Cant</th>
              <th style={th}>Usuario</th>
              <th style={th}>Notas</th>
            </tr>
          </thead>
          <tbody>
            {history.map((m) => (
              <tr key={m.id}>
                <td style={td}>{m.occurred_at ? new Date(m.occurred_at).toLocaleString() : "-"}</td>
                <td style={td}>{m.move_type === "IN" ? "Entrada" : "Salida"}</td>
                <td style={td}>{m.product}</td>
                <td style={tdRight}>{m.qty}</td>
                <td style={td}>{m.registered_by || "-"}</td>
                <td style={td}>{m.notes || "-"}</td>
              </tr>
            ))}

            {!history.length && (
              <tr>
                <td style={td} colSpan={6}>
                  Sin movimientos todavía.
                </td>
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
  color: "rgba(255,255,255,.70)",
  padding: "10px 12px",
  borderBottom: "1px solid rgba(255,255,255,.08)",
  whiteSpace: "nowrap",
};

const thRight = { ...th, textAlign: "right" };

const td = {
  padding: "10px 12px",
  borderBottom: "1px solid rgba(255,255,255,.06)",
  fontSize: 13,
  whiteSpace: "nowrap",
};

const tdRight = { ...td, textAlign: "right" };
