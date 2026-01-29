import { useEffect, useMemo, useState } from "react";
import api from "../api/api";

export default function Dashboard() {
  const [products, setProducts] = useState([]);
  const [stock, setStock] = useState([]);
  const [moves, setMoves] = useState([]);
  const [loading, setLoading] = useState(true);

  const lowStock = useMemo(() => {
    return (stock || []).filter((s) => Number(s.stock_current) <= Number(s.stock_min));
  }, [stock]);

  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        const [p, s, m] = await Promise.all([
          api.get("/products"),
          api.get("/stock"),
          api.get("/stock/moves", { params: { limit: 10 } }),
        ]);

        setProducts(p.data || []);
        setStock(s.data || []);
        setMoves(m.data || []);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  return (
    <div>
      <h2 style={{ marginTop: 0 }}>Dashboard</h2>
      <p className="p">Resumen rápido del inventario y actividad reciente</p>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
          gap: 12,
          marginTop: 14,
        }}
      >
        <Card
          title="Productos activos"
          value={loading ? "..." : products.length}
          subtitle="Productos habilitados en el sistema"
        />

        <Card
          title="Stock bajo"
          value={loading ? "..." : lowStock.length}
          subtitle="Productos en mínimo o por debajo"
          tone={lowStock.length > 0 ? "warn" : "ok"}
        />

        <Card
          title="Movimientos (últimos 10)"
          value={loading ? "..." : moves.length}
          subtitle="Entradas y salidas recientes"
        />
      </div>

      <div style={{ marginTop: 14 }}>
        <div style={{ display: "grid", gridTemplateColumns: "1.2fr 0.8fr", gap: 12 }}>
          <div className="card" style={{ padding: 0 }}>
            <div style={{ padding: 14, borderBottom: "1px solid rgba(255,255,255,.08)" }}>
              <div style={{ fontWeight: 800 }}>Últimos movimientos</div>
              <div className="p" style={{ fontSize: 12 }}>
                {moves.length ? "Actividad reciente" : "Todavía no hay movimientos"}
              </div>
            </div>

            <div style={{ overflowX: "auto" }}>
              <table style={tableStyle}>
                <thead>
                  <tr>
                    <th style={th}>Fecha</th>
                    <th style={th}>Tipo</th>
                    <th style={th}>Producto</th>
                    <th style={thRight}>Cant</th>
                    <th style={th}>Sector</th>
                    <th style={th}>Solicitante</th>
                  </tr>
                </thead>
                <tbody>
                  {moves.map((m) => (
                    <tr key={m.id}>
                      <td style={td}>
                        {m.occurred_at ? new Date(m.occurred_at).toLocaleString() : "-"}
                      </td>
                      <td style={td}>
                        <span style={pill(m.move_type === "OUT" ? "out" : "in")}>
                          {m.move_type}
                        </span>
                      </td>
                      <td style={td}>{m.product}</td>
                      <td style={tdRight}>{m.qty}</td>
                      <td style={td}>{m.sector}</td>
                      <td style={td}>{m.requester}</td>
                    </tr>
                  ))}

                  {!moves.length && (
                    <tr>
                      <td style={{ ...td, padding: 14 }} colSpan={6}>
                        Sin datos todavía. Probá registrar un IN/OUT en “Movimientos”.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="card" style={{ padding: 0 }}>
            <div style={{ padding: 14, borderBottom: "1px solid rgba(255,255,255,.08)" }}>
              <div style={{ fontWeight: 800 }}>Stock bajo</div>
              <div className="p" style={{ fontSize: 12 }}>
                {lowStock.length ? "Revisar reposición" : "Todo OK por ahora"}
              </div>
            </div>

            <div style={{ padding: 14 }}>
              {lowStock.slice(0, 8).map((s) => (
                <div
                  key={s.id}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    gap: 10,
                    padding: "10px 0",
                    borderBottom: "1px solid rgba(255,255,255,.06)",
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 700 }}>{s.name}</div>
                    <div className="p" style={{ fontSize: 12 }}>
                      Mínimo: {s.stock_min} {s.unit}
                    </div>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <div style={{ fontWeight: 800 }}>{s.stock_current}</div>
                    <div className="p" style={{ fontSize: 12 }}>{s.unit}</div>
                  </div>
                </div>
              ))}

              {!lowStock.length && (
                <div className="p" style={{ paddingTop: 8 }}>
                  No hay productos en mínimo.
                </div>
              )}

              {lowStock.length > 8 && (
                <div className="p" style={{ paddingTop: 10 }}>
                  +{lowStock.length - 8} más…
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Card({ title, value, subtitle, tone }) {
  const border =
    tone === "warn"
      ? "1px solid rgba(245,158,11,.35)"
      : tone === "ok"
      ? "1px solid rgba(34,197,94,.25)"
      : "1px solid rgba(255,255,255,.08)";

  const bg =
    tone === "warn"
      ? "rgba(245,158,11,.08)"
      : tone === "ok"
      ? "rgba(34,197,94,.06)"
      : "rgba(255,255,255,.04)";

  return (
    <div
      style={{
        border,
        background: bg,
        borderRadius: 18,
        padding: 14,
      }}
    >
      <div className="p" style={{ fontSize: 12 }}>{title}</div>
      <div style={{ fontSize: 26, fontWeight: 900, marginTop: 4 }}>{value}</div>
      <div className="p" style={{ fontSize: 12, marginTop: 2 }}>{subtitle}</div>
    </div>
  );
}

const tableStyle = {
  width: "100%",
  borderCollapse: "collapse",
};

const th = {
  textAlign: "left",
  fontSize: 12,
  color: "rgba(167,176,192,1)",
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

function pill(kind) {
  const isOut = kind === "out";
  return {
    display: "inline-block",
    padding: "4px 10px",
    borderRadius: 999,
    fontSize: 12,
    fontWeight: 800,
    border: isOut ? "1px solid rgba(239,68,68,.35)" : "1px solid rgba(34,197,94,.30)",
    background: isOut ? "rgba(239,68,68,.10)" : "rgba(34,197,94,.08)",
  };
}
