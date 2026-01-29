import { useEffect, useState } from "react";
import api from "../api/api";

export default function Stock() {
  const [rows, setRows] = useState([]);

  useEffect(() => {
    api.get("/stock").then(res => setRows(res.data));
  }, []);

  return (
    <div>
      <h2>Stock actual</h2>
      <table border="1" cellPadding="6">
        <thead>
          <tr><th>Producto</th><th>Unidad</th><th>Stock</th><th>Mínimo</th></tr>
        </thead>
        <tbody>
          {rows.map(r => (
            <tr key={r.id}>
              <td>{r.name}</td>
              <td>{r.unit}</td>
              <td>{r.stock_current}</td>
              <td>{r.stock_min}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
