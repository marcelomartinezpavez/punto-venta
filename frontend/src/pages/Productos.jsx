import { useState, useEffect, useRef } from 'react';
import {
  getProductos, createProducto, updateProducto, deleteProducto,
  getProveedores, getImageUrl,
} from '../api/api';
import BarcodeScanner from '../components/BarcodeScanner';

const emptyForm = {
  nombre: '', descripcion: '', stock: 0, precioCompra: '', precioVenta: '',
  codigo: '', proveedorId: '', imagen: null,
};

const formatPeso = (v) =>
  v != null ? new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP' }).format(v) : '-';

export default function Productos() {
  const [productos, setProductos] = useState([]);
  const [proveedores, setProveedores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editando, setEditando] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [preview, setPreview] = useState(null);
  const [error, setError] = useState('');
  const [showScanner, setShowScanner] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [busqueda, setBusqueda] = useState('');
  const fileRef = useRef();

  const cargar = async () => {
    try {
      const [p, prov] = await Promise.all([getProductos(), getProveedores()]);
      setProductos(p.data);
      setProveedores(prov.data);
    } catch {
      setError('Error al cargar datos');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { cargar(); }, []);

  const abrirNuevo = () => {
    setForm(emptyForm);
    setPreview(null);
    setEditando(null);
    setError('');
    setShowModal(true);
  };

  const abrirEditar = (p) => {
    setForm({
      nombre: p.nombre,
      descripcion: p.descripcion || '',
      stock: p.stock,
      precioCompra: p.precioCompra || '',
      precioVenta: p.precioVenta,
      codigo: p.codigo || '',
      proveedorId: p.proveedor?.id || '',
      imagen: null,
    });
    setPreview(p.imagen ? getImageUrl(p.imagen) : null);
    setEditando(p.id);
    setError('');
    setShowModal(true);
  };

  const handleImagen = (e) => {
    const file = e.target.files[0];
    if (file) {
      setForm({ ...form, imagen: file });
      setPreview(URL.createObjectURL(file));
    }
  };

  const handleGuardar = async (e) => {
    e.preventDefault();
    if (!form.nombre.trim()) { setError('El nombre es requerido'); return; }
    if (!form.precioVenta) { setError('El precio de venta es requerido'); return; }

    const fd = new FormData();
    fd.append('nombre', form.nombre);
    if (form.descripcion) fd.append('descripcion', form.descripcion);
    fd.append('stock', form.stock);
    if (form.precioCompra) fd.append('precioCompra', form.precioCompra);
    fd.append('precioVenta', form.precioVenta);
    if (form.codigo) fd.append('codigo', form.codigo);
    if (form.proveedorId) fd.append('proveedorId', form.proveedorId);
    if (form.imagen) fd.append('imagen', form.imagen);

    try {
      if (editando) {
        await updateProducto(editando, fd);
      } else {
        await createProducto(fd);
      }
      setShowModal(false);
      setError('');
      cargar();
    } catch (err) {
      setError(err.response?.data?.message || 'Error al guardar el producto');
    }
  };

  const handleEliminar = async (id) => {
    try {
      await deleteProducto(id);
      setConfirmDelete(null);
      cargar();
    } catch {
      setError('Error al eliminar el producto');
    }
  };

  const filtrados = productos.filter(
    (p) =>
      p.nombre.toLowerCase().includes(busqueda.toLowerCase()) ||
      (p.codigo || '').toLowerCase().includes(busqueda.toLowerCase())
  );

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Productos</h1>
          <p className="text-gray-500 text-sm mt-1">{productos.length} productos registrados</p>
        </div>
        <button onClick={abrirNuevo} className="btn-primary flex items-center gap-2">
          <span>+</span> Nuevo Producto
        </button>
      </div>

      {error && !showModal && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4 flex justify-between">
          <span>{error}</span>
          <button onClick={() => setError('')}>×</button>
        </div>
      )}

      <div className="mb-4">
        <input
          className="input-field max-w-sm"
          placeholder="Buscar por nombre o código..."
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
        />
      </div>

      <div className="card overflow-hidden p-0">
        {loading ? (
          <div className="text-center py-12 text-gray-500">Cargando...</div>
        ) : filtrados.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-5xl mb-3">📦</div>
            <p className="text-gray-500">No hay productos registrados</p>
            <button onClick={abrirNuevo} className="btn-primary mt-4">Agregar el primero</button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="table-header text-left">Imagen</th>
                  <th className="table-header text-left">Nombre</th>
                  <th className="table-header text-left">Código</th>
                  <th className="table-header text-right">Stock</th>
                  <th className="table-header text-right">P. Compra</th>
                  <th className="table-header text-right">P. Venta</th>
                  <th className="table-header text-left">Proveedor</th>
                  <th className="table-header text-center">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {filtrados.map((p) => (
                  <tr key={p.id} className="border-b hover:bg-gray-50 transition-colors">
                    <td className="table-cell">
                      {p.imagen ? (
                        <img
                          src={getImageUrl(p.imagen)}
                          alt={p.nombre}
                          className="w-10 h-10 object-cover rounded-lg border"
                        />
                      ) : (
                        <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center text-gray-400 text-xs">
                          📦
                        </div>
                      )}
                    </td>
                    <td className="table-cell font-medium">
                      <div>{p.nombre}</div>
                      {p.descripcion && (
                        <div className="text-xs text-gray-400 truncate max-w-xs">{p.descripcion}</div>
                      )}
                    </td>
                    <td className="table-cell">
                      {p.codigo ? (
                        <span className="font-mono text-xs bg-gray-100 px-2 py-1 rounded">{p.codigo}</span>
                      ) : '-'}
                    </td>
                    <td className="table-cell text-right">
                      <span className={`font-semibold ${p.stock <= 5 ? 'text-red-600' : p.stock <= 10 ? 'text-yellow-600' : 'text-green-600'}`}>
                        {p.stock}
                      </span>
                    </td>
                    <td className="table-cell text-right text-gray-500">{formatPeso(p.precioCompra)}</td>
                    <td className="table-cell text-right font-semibold">{formatPeso(p.precioVenta)}</td>
                    <td className="table-cell text-gray-500">{p.proveedor?.nombre || '-'}</td>
                    <td className="table-cell text-center">
                      <div className="flex items-center justify-center gap-2">
                        <button onClick={() => abrirEditar(p)} className="text-blue-600 hover:text-blue-800 font-medium text-sm">
                          Editar
                        </button>
                        <button onClick={() => setConfirmDelete(p)} className="text-red-600 hover:text-red-800 font-medium text-sm">
                          Eliminar
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal Formulario */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between px-6 py-4 border-b sticky top-0 bg-white">
              <h2 className="text-lg font-bold">{editando ? 'Editar Producto' : 'Nuevo Producto'}</h2>
              <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600 text-2xl">×</button>
            </div>
            <form onSubmit={handleGuardar} className="p-6 space-y-4">
              {/* Imagen */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Imagen del producto</label>
                <div className="flex items-center gap-4">
                  {preview ? (
                    <img src={preview} alt="preview" className="w-20 h-20 object-cover rounded-xl border" />
                  ) : (
                    <div className="w-20 h-20 bg-gray-100 rounded-xl flex items-center justify-center text-gray-400">📦</div>
                  )}
                  <div>
                    <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleImagen} />
                    <button type="button" onClick={() => fileRef.current.click()} className="btn-secondary text-sm">
                      Seleccionar imagen
                    </button>
                    {preview && (
                      <button
                        type="button"
                        className="ml-2 text-sm text-red-500 hover:text-red-700"
                        onClick={() => { setPreview(null); setForm({ ...form, imagen: null }); }}
                      >
                        Quitar
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nombre *</label>
                <input className="input-field" value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })} placeholder="Nombre del producto" />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Descripción</label>
                <textarea className="input-field h-20 resize-none" value={form.descripcion} onChange={(e) => setForm({ ...form, descripcion: e.target.value })} placeholder="Descripción opcional..." />
              </div>

              {/* Código de barras */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Código de barras</label>
                <div className="flex gap-2">
                  <input
                    className="input-field"
                    value={form.codigo}
                    onChange={(e) => setForm({ ...form, codigo: e.target.value })}
                    placeholder="Código (manual o escaneado)"
                  />
                  <button
                    type="button"
                    onClick={() => setShowScanner(true)}
                    className="btn-secondary whitespace-nowrap flex items-center gap-1"
                    title="Escanear con cámara"
                  >
                    📷 Escanear
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Stock *</label>
                  <input type="number" min="0" className="input-field" value={form.stock} onChange={(e) => setForm({ ...form, stock: parseInt(e.target.value) || 0 })} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Precio Compra</label>
                  <input type="number" min="0" step="1" className="input-field" value={form.precioCompra} onChange={(e) => setForm({ ...form, precioCompra: e.target.value })} placeholder="0" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Precio Venta *</label>
                  <input type="number" min="0" step="1" className="input-field" value={form.precioVenta} onChange={(e) => setForm({ ...form, precioVenta: e.target.value })} placeholder="0" />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Proveedor (opcional)</label>
                <select className="input-field" value={form.proveedorId} onChange={(e) => setForm({ ...form, proveedorId: e.target.value })}>
                  <option value="">Sin proveedor</option>
                  {proveedores.map((p) => (
                    <option key={p.id} value={p.id}>{p.nombre}</option>
                  ))}
                </select>
              </div>

              {error && <p className="text-red-600 text-sm bg-red-50 px-3 py-2 rounded-lg">{error}</p>}

              <div className="flex gap-3 pt-2">
                <button type="submit" className="btn-primary flex-1">{editando ? 'Guardar Cambios' : 'Crear Producto'}</button>
                <button type="button" onClick={() => setShowModal(false)} className="btn-secondary flex-1">Cancelar</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Scanner Modal */}
      {showScanner && (
        <BarcodeScanner
          onScan={(codigo) => {
            setForm({ ...form, codigo });
            setShowScanner(false);
          }}
          onClose={() => setShowScanner(false)}
        />
      )}

      {/* Confirmar Eliminación */}
      {confirmDelete && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl shadow-2xl p-6 max-w-sm mx-4">
            <h3 className="text-lg font-bold mb-2">Confirmar eliminación</h3>
            <p className="text-gray-600 mb-6">¿Desea eliminar <strong>{confirmDelete.nombre}</strong>?</p>
            <div className="flex gap-3">
              <button onClick={() => handleEliminar(confirmDelete.id)} className="btn-danger flex-1">Eliminar</button>
              <button onClick={() => setConfirmDelete(null)} className="btn-secondary flex-1">Cancelar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
