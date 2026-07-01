import { useState, useEffect } from 'react';
import { getProveedores, createProveedor, updateProveedor, deleteProveedor } from '../api/api';

const emptyForm = { nombre: '', rut: '', telefono: '', email: '', direccion: '' };

export default function Proveedores() {
  const [proveedores, setProveedores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editando, setEditando] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(null);

  const cargar = async () => {
    try {
      const res = await getProveedores();
      setProveedores(res.data);
    } catch {
      setError('Error al cargar proveedores');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { cargar(); }, []);

  const abrirNuevo = () => {
    setForm(emptyForm);
    setEditando(null);
    setShowModal(true);
  };

  const abrirEditar = (p) => {
    setForm({ nombre: p.nombre, rut: p.rut || '', telefono: p.telefono || '', email: p.email || '', direccion: p.direccion || '' });
    setEditando(p.id);
    setShowModal(true);
  };

  const handleGuardar = async (e) => {
    e.preventDefault();
    if (!form.nombre.trim()) { setError('El nombre es requerido'); return; }
    try {
      if (editando) {
        await updateProveedor(editando, form);
      } else {
        await createProveedor(form);
      }
      setShowModal(false);
      setError('');
      cargar();
    } catch {
      setError('Error al guardar el proveedor');
    }
  };

  const handleEliminar = async (id) => {
    try {
      await deleteProveedor(id);
      setConfirmDelete(null);
      cargar();
    } catch {
      setError('Error al eliminar el proveedor');
    }
  };

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Proveedores</h1>
          <p className="text-gray-500 text-sm mt-1">Gestión de proveedores registrados</p>
        </div>
        <button onClick={abrirNuevo} className="btn-primary flex items-center gap-2">
          <span>+</span> Nuevo Proveedor
        </button>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4 flex justify-between">
          <span>{error}</span>
          <button onClick={() => setError('')}>×</button>
        </div>
      )}

      <div className="card overflow-hidden p-0">
        {loading ? (
          <div className="text-center py-12 text-gray-500">Cargando...</div>
        ) : proveedores.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-5xl mb-3">🏭</div>
            <p className="text-gray-500">No hay proveedores registrados</p>
            <button onClick={abrirNuevo} className="btn-primary mt-4">Agregar el primero</button>
          </div>
        ) : (
          <table className="w-full">
            <thead>
              <tr className="border-b">
                <th className="table-header text-left">Nombre</th>
                <th className="table-header text-left">RUT</th>
                <th className="table-header text-left">Teléfono</th>
                <th className="table-header text-left">Email</th>
                <th className="table-header text-left">Dirección</th>
                <th className="table-header text-center">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {proveedores.map((p) => (
                <tr key={p.id} className="border-b hover:bg-gray-50 transition-colors">
                  <td className="table-cell font-medium">{p.nombre}</td>
                  <td className="table-cell text-gray-500">{p.rut || '-'}</td>
                  <td className="table-cell text-gray-500">{p.telefono || '-'}</td>
                  <td className="table-cell text-gray-500">{p.email || '-'}</td>
                  <td className="table-cell text-gray-500">{p.direccion || '-'}</td>
                  <td className="table-cell text-center">
                    <div className="flex items-center justify-center gap-2">
                      <button
                        onClick={() => abrirEditar(p)}
                        className="text-blue-600 hover:text-blue-800 font-medium text-sm"
                      >
                        Editar
                      </button>
                      <button
                        onClick={() => setConfirmDelete(p)}
                        className="text-red-600 hover:text-red-800 font-medium text-sm"
                      >
                        Eliminar
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Modal Formulario */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg mx-4">
            <div className="flex items-center justify-between px-6 py-4 border-b">
              <h2 className="text-lg font-bold">{editando ? 'Editar Proveedor' : 'Nuevo Proveedor'}</h2>
              <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600 text-2xl">×</button>
            </div>
            <form onSubmit={handleGuardar} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nombre *</label>
                <input
                  className="input-field"
                  value={form.nombre}
                  onChange={(e) => setForm({ ...form, nombre: e.target.value })}
                  placeholder="Nombre del proveedor"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">RUT</label>
                  <input
                    className="input-field"
                    value={form.rut}
                    onChange={(e) => setForm({ ...form, rut: e.target.value })}
                    placeholder="12.345.678-9"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Teléfono</label>
                  <input
                    className="input-field"
                    value={form.telefono}
                    onChange={(e) => setForm({ ...form, telefono: e.target.value })}
                    placeholder="+56 9 1234 5678"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                <input
                  type="email"
                  className="input-field"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="correo@empresa.cl"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Dirección</label>
                <input
                  className="input-field"
                  value={form.direccion}
                  onChange={(e) => setForm({ ...form, direccion: e.target.value })}
                  placeholder="Calle 123, Ciudad"
                />
              </div>
              {error && <p className="text-red-600 text-sm">{error}</p>}
              <div className="flex gap-3 pt-2">
                <button type="submit" className="btn-primary flex-1">
                  {editando ? 'Guardar Cambios' : 'Crear Proveedor'}
                </button>
                <button type="button" onClick={() => setShowModal(false)} className="btn-secondary flex-1">
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Confirmar Eliminación */}
      {confirmDelete && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl shadow-2xl p-6 max-w-sm mx-4">
            <h3 className="text-lg font-bold mb-2">Confirmar eliminación</h3>
            <p className="text-gray-600 mb-6">
              ¿Desea eliminar a <strong>{confirmDelete.nombre}</strong>? Esta acción no se puede deshacer.
            </p>
            <div className="flex gap-3">
              <button onClick={() => handleEliminar(confirmDelete.id)} className="btn-danger flex-1">
                Eliminar
              </button>
              <button onClick={() => setConfirmDelete(null)} className="btn-secondary flex-1">
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
