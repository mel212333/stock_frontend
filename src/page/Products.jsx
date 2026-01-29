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
    setRows(res.data);
  };

  useEffect(() => { load(); }, []);

  const create = async () => {
    setError("");
    try {
      await api.post("/products", { name, unit, stock_min: Number(stockMin) });
      setName("");
      await load();
    } catch (e) {
      setError(e?.response?.data?.error || "Error creando producto");
    }
  };

  return (
    <div>
      <h2>Productos</h2>

      <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
        <input placeholder="Nombre" value={name} onChange={(e) => setName(e.target.value)} />
        <input placeholder="Unidad" value={unit} onChange={(e) => setUnit(e.target.value)} />
        <input type="number" placeholder="Stock mínimo" value={stockMin} onChange={(e) => setStockMin(e.target.value)} />
        <button onClick={create}>Crear</button>
      </div>

      {error && <div style={{ color: "crimson" }}>{error}</div>}

      <table border="1" cellPadding="6">
        <thead>
          <tr><th>ID</th><th>Nombre</th><th>Unidad</th><th>Stock mínimo</th></tr>
        </thead>
        <tbody>
          {rows.map(r => (
            <tr key={r.id}>
              <td>{r.id}</td>
              <td>{r.name}</td>
              <td>{r.unit}</td>
              <td>{r.stock_min}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
