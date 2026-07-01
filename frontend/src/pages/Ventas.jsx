import { useState, useEffect } from 'react';
import { getVentas, getVentasByRango } from '../api/api';

const formatPeso = (v) =>
  new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP' }).format(v || 0);

const formatFecha = (f) =>
  new Date(f).toLocaleString('es-CL', { dateStyle: 'short', timeStyle: 'short' });

export default function Ventas() {
  const [ventas, setVentas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [expandida, setExpandida] = useState(null);
  const [filtroActivo, setFiltroActivo] = useState('todas');

  const hoy = new Date();
  const inicioHoy = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate());
  const [fechaInicio, setFechaInicio] = useState(inicioHoy.toISOString().slice(0, 10));
  const [fechaFin, setFechaFin] = useState(hoy.toISOString().slice(0, 10));

  const cargarTodas = async () => {
    setLoading(true);
    try {
      const res = await getVentas();
      setVentas(res.data);
    } catch {
      setError('Error al cargar ventas');
    } finally {
      setLoading(false);
    }
  };

  const cargarPorRango = async () => {
    if (!fechaInicio || !fechaFin) return;
    setLoading(true);
    try {
      const inicio = new Date(fechaInicio + 'T00:00:00').toISOString();
      const fin = new Date(fechaFin + 'T23:59:59').toISOString();
      const res = await getVentasByRango(inicio, fin);
      setVentas(res.data);
    } catch {
      setError('Error al filtrar ventas');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { cargarTodas(); }, []);

  const handleFiltro = (tipo) => {
    setFiltroActivo(tipo);
    if (tipo === 'todas') {
      cargarTodas();
    } else if (tipo === 'hoy') {
      const inicio = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate());
      const fin = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate(), 23, 59, 59);
      setFechaInicio(inicio.toISOString().slice(0, 10));
      setFechaFin(fin.toISOString().slice(0, 10));
      getVentasByRango(inicio.toISOString(), fin.toISOString())
        .then((r) => setVentas(r.data))
        .catch(() => setError('Error al filtrar'))
        .finally(() => setLoading(false));
    } else if (tipo === 'semana') {
      const inicio = new Date(hoy);
      inicio.setDate(hoy.getDate() - 7);
      inicio.setHours(0, 0, 0, 0);
      setFechaInicio(inicio.toISOString().slice(0, 10));
      setFechaFin(hoy.toISOString().slice(0, 10));
      getVentasByRango(inicio.toISOString(), hoy.toISOString())
        .then((r) => setVentas(r.data))
        .catch(() => setError('Error al filtrar'))
        .finally(() => setLoading(false));
    } else if (tipo === 'mes') {
      const inicio = new Date(hoy.getFullYear(), hoy.getMonth(), 1);
      setFechaInicio(inicio.toISOString().slice(0, 10));
      setFechaFin(hoy.toISOString().slice(0, 10));
      getVentasByRango(inicio.toISOString(), hoy.toISOString())
        .then((r) => setVentas(r.data))
        .catch(() => setError('Error al filtrar'))
        .finally(() => setLoading(false));
    }
  };

  const totalVentas = ventas.reduce((s, v) => s + Number(v.total), 0);
  const totalItems = ventas.reduce((s, v) => s + (v.detalles?.length || 0), 0);

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Historial de Ventas</h1>
        <p className="text-gray-500 text-sm mt-1">Detalle de todas las ventas realizadas</p>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4 flex justify-between text-sm">
          <span>{error}</span>
          <button onClick={() => setError('')}>×</button>
        </div>
      )}

      {/* Resumen */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="card text-center">
          <div className="text-3xl font-bold text-blue-600">{ventas.length}</div>
          <div className="text-sm text-gray-500 mt-1">Ventas</div>
        </div>
        <div className="card text-center">
          <div className="text-3xl font-bold text-purple-600">{totalItems}</div>
          <div className="text-sm text-gray-500 mt-1">Items vendidos</div>
        </div>
        <div className="card text-center">
          <div className="text-2xl font-bold text-green-600">{formatPeso(totalVentas)}</div>
          <div className="text-sm text-gray-500 mt-1">Total recaudado</div>
        </div>
      </div>

      {/* Filtros rápidos */}
      <div className="flex flex-wrap items-end gap-3 mb-4">
        <div className="flex gap-2">
          {[
            { key: 'hoy', label: 'Hoy' },
            { key: 'semana', label: 'Última semana' },
            { key: 'mes', label: 'Este mes' },
            { key: 'todas', label: 'Todas' },
          ].map((f) => (
            <button
              key={f.key}
              onClick={() => handleFiltro(f.key)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                filtroActivo === f.key
                  ? 'bg-blue-600 text-white'
                  : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
        <div className="flex items-end gap-2 ml-4">
          <div>
            <label className="block text-xs text-gray-500 mb-1">Desde</label>
            <input
              type="date"
              className="input-field py-1.5 text-sm"
              value={fechaInicio}
              onChange={(e) => setFechaInicio(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs text-gray-500 mb-1">Hasta</label>
            <input
              type="date"
              className="input-field py-1.5 text-sm"
              value={fechaFin}
              onChange={(e) => setFechaFin(e.target.value)}
            />
          </div>
          <button
            onClick={() => { setFiltroActivo('rango'); cargarPorRango(); }}
            className="btn-primary py-1.5 text-sm"
          >
            Filtrar
          </button>
        </div>
      </div>

      {/* Tabla de ventas */}
      <div className="card overflow-hidden p-0">
        {loading ? (
          <div className="text-center py-12 text-gray-500">Cargando ventas...</div>
        ) : ventas.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-5xl mb-3">📋</div>
            <p className="text-gray-500">No hay ventas en este período</p>
          </div>
        ) : (
          <table className="w-full">
            <thead>
              <tr className="border-b">
                <th className="table-header text-left">N° Venta</th>
                <th className="table-header text-left">Fecha y Hora</th>
                <th className="table-header text-center">Productos</th>
                <th className="table-header text-right">Total</th>
                <th className="table-header text-center">Detalle</th>
              </tr>
            </thead>
            <tbody>
              {ventas.map((v) => (
                <>
                  <tr
                    key={v.id}
                    className={`border-b transition-colors ${expandida === v.id ? 'bg-blue-50' : 'hover:bg-gray-50'}`}
                  >
                    <td className="table-cell font-mono font-medium">#{String(v.id).padStart(6, '0')}</td>
                    <td className="table-cell">{formatFecha(v.fecha)}</td>
                    <td className="table-cell text-center">
                      <span className="bg-gray-100 text-gray-700 px-2 py-1 rounded-full text-xs font-medium">
                        {v.detalles?.length || 0} item(s)
                      </span>
                    </td>
                    <td className="table-cell text-right font-semibold text-green-600 font-mono">
                      {formatPeso(v.total)}
                    </td>
                    <td className="table-cell text-center">
                      <button
                        onClick={() => setExpandida(expandida === v.id ? null : v.id)}
                        className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                      >
                        {expandida === v.id ? '▲ Ocultar' : '▼ Ver detalle'}
                      </button>
                    </td>
                  </tr>
                  {expandida === v.id && v.detalles && (
                    <tr key={`detail-${v.id}`} className="bg-blue-50">
                      <td colSpan={5} className="px-6 pb-4">
                        <div className="mt-2 border rounded-xl overflow-hidden bg-white shadow-sm">
                          <table className="w-full">
                            <thead>
                              <tr className="bg-gray-50 border-b">
                                <th className="px-4 py-2 text-left text-xs font-semibold text-gray-500">Producto</th>
                                <th className="px-4 py-2 text-center text-xs font-semibold text-gray-500">Cantidad</th>
                                <th className="px-4 py-2 text-right text-xs font-semibold text-gray-500">P. Unitario</th>
                                <th className="px-4 py-2 text-right text-xs font-semibold text-gray-500">Subtotal</th>
                              </tr>
                            </thead>
                            <tbody>
                              {v.detalles.map((d, i) => (
                                <tr key={i} className={i < v.detalles.length - 1 ? 'border-b' : ''}>
                                  <td className="px-4 py-2 text-sm font-medium">{d.producto?.nombre}</td>
                                  <td className="px-4 py-2 text-sm text-center">{d.cantidad}</td>
                                  <td className="px-4 py-2 text-sm text-right font-mono">{formatPeso(d.precioUnitario)}</td>
                                  <td className="px-4 py-2 text-sm text-right font-mono font-semibold text-green-600">
                                    {formatPeso(d.subtotal)}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                            <tfoot>
                              <tr className="border-t-2 border-gray-200 bg-gray-50">
                                <td colSpan={3} className="px-4 py-2 text-right text-sm font-semibold text-gray-600">Total:</td>
                                <td className="px-4 py-2 text-right font-bold text-green-600 font-mono">{formatPeso(v.total)}</td>
                              </tr>
                            </tfoot>
                          </table>
                        </div>
                      </td>
                    </tr>
                  )}
                </>
              ))}
            </tbody>
            <tfoot>
              <tr className="bg-gray-50 border-t-2 border-gray-200">
                <td colSpan={3} className="px-4 py-3 text-sm font-semibold text-gray-600 text-right">
                  Total período ({ventas.length} ventas):
                </td>
                <td className="px-4 py-3 text-right font-bold text-green-600 font-mono">
                  {formatPeso(totalVentas)}
                </td>
                <td />
              </tr>
            </tfoot>
          </table>
        )}
      </div>
    </div>
  );
}
