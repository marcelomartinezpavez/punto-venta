import { useState, useEffect } from 'react';
import { getProductos, ajustarStock, getImageUrl } from '../api/api';

const formatPeso = (v) =>
  v != null ? new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP' }).format(v) : '-';

export default function Inventario() {
  const [productos, setProductos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filtro, setFiltro] = useState('todos');
  const [busqueda, setBusqueda] = useState('');
  const [ajustando, setAjustando] = useState(null);
  const [nuevoStock, setNuevoStock] = useState('');
  const [error, setError] = useState('');
  const [mensaje, setMensaje] = useState('');

  const cargar = async () => {
    try {
      const res = await getProductos();
      setProductos(res.data);
    } catch {
      setError('Error al cargar inventario');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { cargar(); }, []);

  const mostrarMensaje = (msg) => {
    setMensaje(msg);
    setTimeout(() => setMensaje(''), 3000);
  };

  const handleAjustar = async () => {
    const stock = parseInt(nuevoStock);
    if (isNaN(stock) || stock < 0) {
      setError('Ingrese un stock válido');
      return;
    }
    try {
      await ajustarStock(ajustando.id, stock);
      setAjustando(null);
      setNuevoStock('');
      mostrarMensaje(`✓ Stock de "${ajustando.nombre}" actualizado a ${stock}`);
      cargar();
    } catch {
      setError('Error al ajustar el stock');
    }
  };

  const filtrados = productos.filter((p) => {
    const matchBusqueda =
      p.nombre.toLowerCase().includes(busqueda.toLowerCase()) ||
      (p.codigo || '').toLowerCase().includes(busqueda.toLowerCase());
    if (!matchBusqueda) return false;
    if (filtro === 'critico') return p.stock <= 3;
    if (filtro === 'bajo') return p.stock > 3 && p.stock <= 10;
    if (filtro === 'normal') return p.stock > 10;
    return true;
  });

  const totalProductos = productos.length;
  const stockCritico = productos.filter((p) => p.stock <= 3).length;
  const stockBajo = productos.filter((p) => p.stock > 3 && p.stock <= 10).length;
  const valorInventario = productos.reduce((sum, p) => sum + (p.precioVenta || 0) * p.stock, 0);

  const getStockColor = (stock) => {
    if (stock <= 3) return 'text-red-600 bg-red-50';
    if (stock <= 10) return 'text-yellow-600 bg-yellow-50';
    return 'text-green-600 bg-green-50';
  };

  const getStockLabel = (stock) => {
    if (stock <= 3) return 'Crítico';
    if (stock <= 10) return 'Bajo';
    return 'Normal';
  };

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Inventario</h1>
        <p className="text-gray-500 text-sm mt-1">Control de stock y cuadratura</p>
      </div>

      {/* Tarjetas resumen */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="card text-center">
          <div className="text-3xl font-bold text-blue-600">{totalProductos}</div>
          <div className="text-sm text-gray-500 mt-1">Total Productos</div>
        </div>
        <div className="card text-center">
          <div className="text-3xl font-bold text-red-600">{stockCritico}</div>
          <div className="text-sm text-gray-500 mt-1">Stock Crítico (≤3)</div>
        </div>
        <div className="card text-center">
          <div className="text-3xl font-bold text-yellow-600">{stockBajo}</div>
          <div className="text-sm text-gray-500 mt-1">Stock Bajo (≤10)</div>
        </div>
        <div className="card text-center">
          <div className="text-2xl font-bold text-green-600">{formatPeso(valorInventario)}</div>
          <div className="text-sm text-gray-500 mt-1">Valor Inventario</div>
        </div>
      </div>

      {(error || mensaje) && (
        <div className={`px-4 py-3 rounded-lg mb-4 flex justify-between text-sm font-medium ${
          error ? 'bg-red-50 border border-red-200 text-red-700' : 'bg-green-50 border border-green-200 text-green-700'
        }`}>
          <span>{error || mensaje}</span>
          <button onClick={() => { setError(''); setMensaje(''); }}>×</button>
        </div>
      )}

      {/* Filtros */}
      <div className="flex flex-wrap items-center gap-3 mb-4">
        <input
          className="input-field max-w-xs"
          placeholder="Buscar producto o código..."
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
        />
        <div className="flex gap-2">
          {[
            { key: 'todos', label: 'Todos' },
            { key: 'critico', label: '🔴 Crítico' },
            { key: 'bajo', label: '🟡 Bajo' },
            { key: 'normal', label: '🟢 Normal' },
          ].map((f) => (
            <button
              key={f.key}
              onClick={() => setFiltro(f.key)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                filtro === f.key
                  ? 'bg-blue-600 text-white'
                  : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <div className="card overflow-hidden p-0">
        {loading ? (
          <div className="text-center py-12 text-gray-500">Cargando inventario...</div>
        ) : filtrados.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-5xl mb-3">📊</div>
            <p className="text-gray-500">No se encontraron productos</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="table-header text-left">Producto</th>
                  <th className="table-header text-left">Código</th>
                  <th className="table-header text-left">Proveedor</th>
                  <th className="table-header text-right">P. Compra</th>
                  <th className="table-header text-right">P. Venta</th>
                  <th className="table-header text-center">Stock</th>
                  <th className="table-header text-right">Valor Total</th>
                  <th className="table-header text-center">Ajustar</th>
                </tr>
              </thead>
              <tbody>
                {filtrados.map((p) => (
                  <tr key={p.id} className="border-b hover:bg-gray-50 transition-colors">
                    <td className="table-cell">
                      <div className="flex items-center gap-3">
                        {p.imagen ? (
                          <img src={getImageUrl(p.imagen)} alt={p.nombre} className="w-9 h-9 object-cover rounded-lg border" />
                        ) : (
                          <div className="w-9 h-9 bg-gray-100 rounded-lg flex items-center justify-center text-sm">📦</div>
                        )}
                        <div>
                          <div className="font-medium text-sm">{p.nombre}</div>
                          {p.descripcion && <div className="text-xs text-gray-400 truncate max-w-xs">{p.descripcion}</div>}
                        </div>
                      </div>
                    </td>
                    <td className="table-cell">
                      {p.codigo ? (
                        <span className="font-mono text-xs bg-gray-100 px-2 py-1 rounded">{p.codigo}</span>
                      ) : <span className="text-gray-300">-</span>}
                    </td>
                    <td className="table-cell text-gray-500 text-sm">{p.proveedor?.nombre || '-'}</td>
                    <td className="table-cell text-right text-gray-500 text-sm">{formatPeso(p.precioCompra)}</td>
                    <td className="table-cell text-right font-semibold text-sm">{formatPeso(p.precioVenta)}</td>
                    <td className="table-cell text-center">
                      <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-sm font-semibold ${getStockColor(p.stock)}`}>
                        {p.stock}
                        <span className="text-xs font-normal">({getStockLabel(p.stock)})</span>
                      </span>
                    </td>
                    <td className="table-cell text-right font-semibold text-sm">{formatPeso((p.precioVenta || 0) * p.stock)}</td>
                    <td className="table-cell text-center">
                      <button
                        onClick={() => { setAjustando(p); setNuevoStock(String(p.stock)); }}
                        className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                      >
                        Ajustar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="bg-gray-50 border-t-2 border-gray-200">
                  <td colSpan={6} className="px-4 py-3 text-sm font-semibold text-gray-600 text-right">
                    Valor total inventario:
                  </td>
                  <td className="px-4 py-3 text-right font-bold text-gray-900">
                    {formatPeso(filtrados.reduce((s, p) => s + (p.precioVenta || 0) * p.stock, 0))}
                  </td>
                  <td />
                </tr>
              </tfoot>
            </table>
          </div>
        )}
      </div>

      {/* Modal ajuste stock */}
      {ajustando && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl shadow-2xl p-6 max-w-sm mx-4 w-full">
            <h3 className="text-lg font-bold mb-1">Ajustar Stock</h3>
            <p className="text-gray-500 text-sm mb-4">{ajustando.nombre}</p>

            <div className="bg-gray-50 rounded-lg p-3 mb-4">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Stock actual:</span>
                <span className="font-bold">{ajustando.stock}</span>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Nuevo stock</label>
              <input
                type="number"
                min="0"
                className="input-field"
                value={nuevoStock}
                onChange={(e) => setNuevoStock(e.target.value)}
                autoFocus
              />
            </div>

            <div className="flex gap-3 mt-4">
              <button onClick={handleAjustar} className="btn-primary flex-1">Confirmar</button>
              <button onClick={() => setAjustando(null)} className="btn-secondary flex-1">Cancelar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
