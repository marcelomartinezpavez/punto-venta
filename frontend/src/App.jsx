import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Proveedores from './pages/Proveedores';
import Productos from './pages/Productos';
import PuntoDeVenta from './pages/PuntoDeVenta';
import Inventario from './pages/Inventario';
import Ventas from './pages/Ventas';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/pos" element={<PuntoDeVenta />} />
        <Route
          path="/*"
          element={
            <div className="flex h-screen bg-gray-50">
              <Navbar />
              <main className="flex-1 overflow-auto">
                <Routes>
                  <Route path="/" element={<Navigate to="/productos" replace />} />
                  <Route path="/proveedores" element={<Proveedores />} />
                  <Route path="/productos" element={<Productos />} />
                  <Route path="/inventario" element={<Inventario />} />
                  <Route path="/ventas" element={<Ventas />} />
                </Routes>
              </main>
            </div>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}
