import { useState, useEffect, useRef, useCallback } from 'react';
import { getProductoByCodigo, searchProductos, createVenta, getImageUrl } from '../api/api';
import BarcodeScanner from '../components/BarcodeScanner';

const formatPeso = (v) =>
  new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP' }).format(v || 0);

export default function PuntoDeVenta() {
  const [carrito, setCarrito] = useState([]);
  const [busqueda, setBusqueda] = useState('');
  const [resultados, setResultados] = useState([]);
  const [showScanner, setShowScanner] = useState(false);
  const [error, setError] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [procesando, setProcesando] = useState(false);
  const [ventaFinalizada, setVentaFinalizada] = useState(null);
  const [fechaHora, setFechaHora] = useState(new Date());
  const searchTimeout = useRef(null);
  const inputRef = useRef(null);
  const printRef = useRef(null);

  useEffect(() => {
    const timer = setInterval(() => setFechaHora(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const mostrarMensaje = (msg, tipo = 'ok') => {
    if (tipo === 'ok') setMensaje(msg);
    else setError(msg);
    setTimeout(() => { setMensaje(''); setError(''); }, 3000);
  };

  const buscarPorNombre = useCallback(async (texto) => {
    if (!texto.trim()) { setResultados([]); return; }
    try {
      const res = await searchProductos(texto);
      setResultados(res.data.slice(0, 8));
    } catch {
      setResultados([]);
    }
  }, []);

  const handleBusquedaChange = (e) => {
    const val = e.target.value;
    setBusqueda(val);
    clearTimeout(searchTimeout.current);
    searchTimeout.current = setTimeout(() => buscarPorNombre(val), 300);
  };

  const handleBusquedaKeyDown = async (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      const texto = busqueda.trim();
      if (!texto) return;
      try {
        const res = await getProductoByCodigo(texto);
        if (res.data) {
          agregarProducto(res.data);
          setBusqueda('');
          setResultados([]);
          return;
        }
      } catch {}
      const res = await searchProductos(texto);
      if (res.data.length === 1) {
        agregarProducto(res.data[0]);
        setBusqueda('');
        setResultados([]);
      }
    }
  };

  const handleScanResult = async (codigo) => {
    setShowScanner(false);
    try {
      const res = await getProductoByCodigo(codigo);
      if (res.data) {
        agregarProducto(res.data);
        mostrarMensaje(`✓ ${res.data.nombre} agregado`);
      } else {
        mostrarMensaje('Producto no encontrado para el código: ' + codigo, 'error');
      }
    } catch {
      mostrarMensaje('Producto no encontrado para el código: ' + codigo, 'error');
    }
  };

  const agregarProducto = (producto) => {
    setCarrito((prev) => {
      const idx = prev.findIndex((i) => i.producto.id === producto.id);
      if (idx >= 0) {
        const items = [...prev];
        const nuevaCantidad = items[idx].cantidad + 1;
        if (nuevaCantidad > producto.stock) {
          mostrarMensaje(`Stock insuficiente. Disponible: ${producto.stock}`, 'error');
          return prev;
        }
        items[idx] = {
          ...items[idx],
          cantidad: nuevaCantidad,
          subtotal: producto.precioVenta * nuevaCantidad,
        };
        return items;
      }
      if (producto.stock <= 0) {
        mostrarMensaje(`Sin stock disponible para: ${producto.nombre}`, 'error');
        return prev;
      }
      return [
        ...prev,
        {
          producto,
          cantidad: 1,
          precioUnitario: producto.precioVenta,
          subtotal: producto.precioVenta,
        },
      ];
    });
    setBusqueda('');
    setResultados([]);
    inputRef.current?.focus();
  };

  const actualizarCantidad = (idx, nuevaCantidad) => {
    const cantidad = parseInt(nuevaCantidad);
    if (isNaN(cantidad) || cantidad < 1) return;
    const item = carrito[idx];
    if (cantidad > item.producto.stock) {
      mostrarMensaje(`Stock máximo disponible: ${item.producto.stock}`, 'error');
      return;
    }
    setCarrito((prev) => {
      const items = [...prev];
      items[idx] = {
        ...items[idx],
        cantidad,
        subtotal: item.precioUnitario * cantidad,
      };
      return items;
    });
  };

  const eliminarItem = (idx) => {
    setCarrito((prev) => prev.filter((_, i) => i !== idx));
  };

  const limpiarCarrito = () => {
    if (carrito.length === 0) return;
    setCarrito([]);
    setVentaFinalizada(null);
    inputRef.current?.focus();
  };

  const total = carrito.reduce((sum, item) => sum + Number(item.subtotal), 0);

  const procesarVenta = async () => {
    if (carrito.length === 0) {
      mostrarMensaje('El carrito está vacío', 'error');
      return;
    }
    setProcesando(true);
    try {
      const payload = {
        detalles: carrito.map((item) => ({
          productoId: item.producto.id,
          cantidad: item.cantidad,
        })),
      };
      const res = await createVenta(payload);
      setVentaFinalizada(res.data);
      setCarrito([]);
      mostrarMensaje('✓ Venta realizada exitosamente');
    } catch (err) {
      const msg = err.response?.data?.error || 'Error al procesar la venta';
      mostrarMensaje(msg, 'error');
    } finally {
      setProcesando(false);
    }
  };

  const handleImprimir = () => {
    window.print();
  };

  const ahora = fechaHora.toLocaleString('es-CL', {
    dateStyle: 'full', timeStyle: 'short',
  });

  return (
    <div className="min-h-screen bg-gray-900 text-white flex flex-col no-print">
      {/* Header */}
      <header className="bg-gray-800 border-b border-gray-700 px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <a href="/" className="text-gray-400 hover:text-white transition-colors text-sm">
            ← Volver
          </a>
          <div className="h-5 w-px bg-gray-600" />
          <h1 className="text-lg font-bold">🛒 Punto de Venta</h1>
        </div>
        <div className="text-sm text-gray-400">{ahora}</div>
      </header>

      {/* Alertas */}
      {(error || mensaje) && (
        <div className={`px-6 py-2 text-sm font-medium ${error ? 'bg-red-600' : 'bg-green-600'}`}>
          {error || mensaje}
        </div>
      )}

      <div className="flex flex-1 overflow-hidden">
        {/* Panel izquierdo: Carrito */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Tabla carrito */}
          <div className="flex-1 overflow-y-auto">
            {carrito.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-gray-500">
                <div className="text-6xl mb-4">🛒</div>
                <p className="text-xl font-medium">Carrito vacío</p>
                <p className="text-sm mt-2">Busca o escanea un producto para agregar</p>
              </div>
            ) : (
              <table className="w-full">
                <thead className="sticky top-0 bg-gray-800 z-10">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-400 uppercase">#</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-400 uppercase">Producto</th>
                    <th className="px-4 py-3 text-center text-xs font-semibold text-gray-400 uppercase">Cantidad</th>
                    <th className="px-4 py-3 text-right text-xs font-semibold text-gray-400 uppercase">P. Unitario</th>
                    <th className="px-4 py-3 text-right text-xs font-semibold text-gray-400 uppercase">Subtotal</th>
                    <th className="px-4 py-3 text-center text-xs font-semibold text-gray-400 uppercase"></th>
                  </tr>
                </thead>
                <tbody>
                  {carrito.map((item, idx) => (
                    <tr key={item.producto.id} className="border-t border-gray-700 hover:bg-gray-800 transition-colors">
                      <td className="px-4 py-4 text-gray-400 text-sm">{idx + 1}</td>
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-3">
                          {item.producto.imagen ? (
                            <img
                              src={getImageUrl(item.producto.imagen)}
                              alt={item.producto.nombre}
                              className="w-10 h-10 object-cover rounded-lg"
                            />
                          ) : (
                            <div className="w-10 h-10 bg-gray-700 rounded-lg flex items-center justify-center text-lg">📦</div>
                          )}
                          <div>
                            <div className="font-medium">{item.producto.nombre}</div>
                            {item.producto.codigo && (
                              <div className="text-xs text-gray-400 font-mono">{item.producto.codigo}</div>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4 text-center">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            onClick={() => actualizarCantidad(idx, item.cantidad - 1)}
                            disabled={item.cantidad <= 1}
                            className="w-7 h-7 bg-gray-700 hover:bg-gray-600 rounded-lg disabled:opacity-30 text-sm font-bold"
                          >
                            −
                          </button>
                          <input
                            type="number"
                            min="1"
                            max={item.producto.stock}
                            value={item.cantidad}
                            onChange={(e) => actualizarCantidad(idx, e.target.value)}
                            className="w-14 text-center bg-gray-700 border border-gray-600 rounded-lg py-1 text-sm"
                          />
                          <button
                            onClick={() => actualizarCantidad(idx, item.cantidad + 1)}
                            disabled={item.cantidad >= item.producto.stock}
                            className="w-7 h-7 bg-gray-700 hover:bg-gray-600 rounded-lg disabled:opacity-30 text-sm font-bold"
                          >
                            +
                          </button>
                        </div>
                        <div className="text-xs text-gray-500 mt-1">Stock: {item.producto.stock}</div>
                      </td>
                      <td className="px-4 py-4 text-right font-mono">{formatPeso(item.precioUnitario)}</td>
                      <td className="px-4 py-4 text-right font-mono font-semibold text-green-400">
                        {formatPeso(item.subtotal)}
                      </td>
                      <td className="px-4 py-4 text-center">
                        <button
                          onClick={() => eliminarItem(idx)}
                          className="text-red-400 hover:text-red-300 transition-colors text-lg leading-none"
                          title="Eliminar"
                        >
                          ×
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          {/* Pie del carrito: total */}
          <div className="bg-gray-800 border-t border-gray-700 px-6 py-4 flex items-center justify-between">
            <div className="text-gray-400 text-sm">{carrito.length} producto(s)</div>
            <div className="text-right">
              <div className="text-sm text-gray-400">TOTAL</div>
              <div className="text-3xl font-bold text-green-400 font-mono">{formatPeso(total)}</div>
            </div>
          </div>
        </div>

        {/* Panel derecho: búsqueda y acciones */}
        <div className="w-80 bg-gray-800 border-l border-gray-700 flex flex-col">
          {/* Búsqueda */}
          <div className="p-4 border-b border-gray-700">
            <label className="block text-xs font-semibold text-gray-400 uppercase mb-2">
              Buscar Producto
            </label>
            <div className="flex gap-2 mb-2">
              <input
                ref={inputRef}
                value={busqueda}
                onChange={handleBusquedaChange}
                onKeyDown={handleBusquedaKeyDown}
                placeholder="Nombre o código..."
                className="flex-1 bg-gray-700 border border-gray-600 text-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 placeholder-gray-400"
              />
              <button
                onClick={() => setShowScanner(true)}
                className="bg-blue-600 hover:bg-blue-700 px-3 py-2 rounded-lg transition-colors"
                title="Escanear código de barras"
              >
                📷
              </button>
            </div>
            <p className="text-xs text-gray-500">Enter para buscar por código exacto</p>
          </div>

          {/* Resultados de búsqueda */}
          {resultados.length > 0 && (
            <div className="border-b border-gray-700 overflow-y-auto max-h-64">
              <div className="px-4 py-2 text-xs font-semibold text-gray-400 uppercase">Resultados</div>
              {resultados.map((p) => (
                <button
                  key={p.id}
                  onClick={() => agregarProducto(p)}
                  className="w-full flex items-center gap-3 px-4 py-3 hover:bg-gray-700 transition-colors text-left"
                >
                  {p.imagen ? (
                    <img src={getImageUrl(p.imagen)} alt={p.nombre} className="w-10 h-10 object-cover rounded-lg flex-shrink-0" />
                  ) : (
                    <div className="w-10 h-10 bg-gray-600 rounded-lg flex items-center justify-center text-lg flex-shrink-0">📦</div>
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium truncate">{p.nombre}</div>
                    <div className="text-xs text-green-400 font-mono">{formatPeso(p.precioVenta)}</div>
                    <div className={`text-xs ${p.stock <= 5 ? 'text-red-400' : 'text-gray-400'}`}>
                      Stock: {p.stock}
                    </div>
                  </div>
                  <span className="text-blue-400 text-xl flex-shrink-0">+</span>
                </button>
              ))}
            </div>
          )}

          {/* Espaciador */}
          <div className="flex-1" />

          {/* Acciones */}
          <div className="p-4 space-y-3 border-t border-gray-700">
            <button
              onClick={procesarVenta}
              disabled={carrito.length === 0 || procesando}
              className="w-full bg-green-600 hover:bg-green-700 disabled:opacity-40 disabled:cursor-not-allowed text-white font-bold py-4 rounded-xl text-lg transition-colors flex items-center justify-center gap-2"
            >
              {procesando ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Procesando...
                </>
              ) : (
                <>💰 Cobrar {formatPeso(total)}</>
              )}
            </button>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={handleImprimir}
                disabled={!ventaFinalizada}
                className="bg-gray-600 hover:bg-gray-500 disabled:opacity-40 disabled:cursor-not-allowed text-white font-medium py-2 rounded-lg transition-colors text-sm flex items-center justify-center gap-1"
              >
                🖨️ Imprimir
              </button>
              <button
                onClick={limpiarCarrito}
                disabled={carrito.length === 0 && !ventaFinalizada}
                className="bg-red-700 hover:bg-red-600 disabled:opacity-40 disabled:cursor-not-allowed text-white font-medium py-2 rounded-lg transition-colors text-sm"
              >
                🗑️ Limpiar
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Scanner */}
      {showScanner && (
        <BarcodeScanner onScan={handleScanResult} onClose={() => setShowScanner(false)} />
      )}

      {/* Recibo de impresión */}
      {ventaFinalizada && (
        <div ref={printRef} className="print-area">
          <div style={{ width: '300px', fontFamily: 'monospace', padding: '16px' }}>
            <div style={{ textAlign: 'center', borderBottom: '1px dashed #000', paddingBottom: '8px', marginBottom: '8px' }}>
              <div style={{ fontSize: '18px', fontWeight: 'bold' }}>PUNTO DE VENTA</div>
              <div style={{ fontSize: '12px' }}>Boleta de Venta</div>
              <div style={{ fontSize: '11px', marginTop: '4px' }}>
                {new Date(ventaFinalizada.fecha).toLocaleString('es-CL')}
              </div>
              <div style={{ fontSize: '11px' }}>N° {ventaFinalizada.id}</div>
            </div>
            <table style={{ width: '100%', fontSize: '12px', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid #000' }}>
                  <th style={{ textAlign: 'left', paddingBottom: '4px' }}>Producto</th>
                  <th style={{ textAlign: 'center' }}>Cant</th>
                  <th style={{ textAlign: 'right' }}>Total</th>
                </tr>
              </thead>
              <tbody>
                {ventaFinalizada.detalles.map((d, i) => (
                  <tr key={i} style={{ borderBottom: '1px dotted #ccc' }}>
                    <td style={{ padding: '4px 0' }}>
                      <div>{d.producto.nombre}</div>
                      <div style={{ color: '#666' }}>{formatPeso(d.precioUnitario)} c/u</div>
                    </td>
                    <td style={{ textAlign: 'center' }}>{d.cantidad}</td>
                    <td style={{ textAlign: 'right' }}>{formatPeso(d.subtotal)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div style={{ borderTop: '2px solid #000', marginTop: '8px', paddingTop: '8px', textAlign: 'right' }}>
              <div style={{ fontSize: '16px', fontWeight: 'bold' }}>TOTAL: {formatPeso(ventaFinalizada.total)}</div>
            </div>
            <div style={{ textAlign: 'center', marginTop: '12px', fontSize: '11px', color: '#666' }}>
              Gracias por su compra
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
