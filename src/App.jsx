import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./auth/AuthContext";
import ProtectedRoute from "./auth/ProtectedRoute";

import Login from "./page/Login";
import Dashboard from "./page/Dashboard";
import Products from "./page/Products";
import Stock from "./page/Stock";
import Moves from "./page/Moves";
import Nav from "./components/Nav";


function PrivateLayout({ children }) {
  return (
    <div className="appShell">
      <Nav />
      <div className="main">
        <div className="card">{children}</div>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />

          <Route
            path="/"
            element={
              <ProtectedRoute>
                <PrivateLayout>
                  <Dashboard />
                </PrivateLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/products"
            element={
              <ProtectedRoute>
                <PrivateLayout>
                  <Products />
                </PrivateLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/stock"
            element={
              <ProtectedRoute>
                <PrivateLayout>
                  <Stock />
                </PrivateLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/moves"
            element={
              <ProtectedRoute>
                <PrivateLayout>
                  <Moves />
                </PrivateLayout>
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
