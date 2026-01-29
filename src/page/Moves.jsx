import { useEffect, useState } from "react";
import api from "../api/api";

export default function Moves() {
  const [products, setProducts] = useState([]);
  const [history, setHistory] = useState([]);

  const [productId, setProductId] = useState("");
  const [moveType, setMoveType] = useState("IN");
  const [qty, setQty] = useState(1);
  const [sectorId, setSectorId] = useState(""); // por ahora a mano
  const [requesterId, setRequesterId] = useState(""); // por ahora a mano
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");

  const load = async () => {
    const p = await api.get("/products");
    setProducts(p.data);
    const h = await api.get("/stock/moves");
    setHistory(h.data);
  };

  useEffect(() => { load(); }, []);

  const createMove = async () => {
    setError("");
    try {
      await api.post("/stock/moves", {
        product_id: Number(productId),
        move_type: moveType,
        qty: Number(qty),
        sector_id: sectorId ? Number(sectorId) : null,
        requester_id: requesterId ? Number(requesterId) : null,
        notes,
      });
      setNotes("");
      await load();
    } catch (e) {
      setError(e?.response?.data?.error || "Error creando movimiento");
    }
  };

  return (
    <div>
      <h2>Movimientos</h2>

      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 12 }}>
        <select value={productId} onChange={(e) => setProductId(e.target.value)}>
          <option value="">Producto...</option>
          {products.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
        </select>

        <select value={moveType} onChange={(e) => setMoveType(e.target.value)}>
          <option value="IN">IN (Entrada)</option>
          <option value="OUT">OUT (Salida)</option>
        </select>

        <input type="number" value={qty} onChange={(e) => setQty(e.target.value)} />

        <input placeholder="sector_id (por ahora)" value={sectorId} onChange={(e) => setSectorId(e.target.value)} />
        <input placeholder="requester_id (por ahora)" value={requesterId} onChange={(e) => setRequesterId(e.target.value)} />

        <input placeholder="Notas" value={notes} onChange={(e) => setNotes(e.target.value)} style={{ minWidth: 220 }} />

        <button onClick={createMove}>Guardar</button>
      </div>

      {error && <div style={{ color: "crimson", marginBottom: 10 }}>{error}</div>}

      <h3>Historial</h3>
      <table border="1" cellPadding="6">
        <thead>
          <tr><th>Fecha</th><th>Tipo</th><th>Producto</th><th>Cant</th><th>Sector</th><th>Solicitante</th><th>Usuario</th><th>Notas</th></tr>
        </thead>
        <tbody>
          {history.map(m => (
            <tr key={m.id}>
              <td>{new Date(m.occurred_at).toLocaleString()}</td>
              <td>{m.move_type}</td>
              <td>{m.product}</td>
              <td>{m.qty}</td>
              <td>{m.sector}</td>
              <td>{m.requester}</td>
              <td>{m.registered_by}</td>
              <td>{m.notes}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
