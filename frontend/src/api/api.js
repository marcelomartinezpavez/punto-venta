import axios from 'axios';

const apiClient = axios.create({
  baseURL: '/api',
});

export const getImageUrl = (path) => {
  if (!path) return null;
  if (path.startsWith('http')) return path;
  return path;
};

// Proveedores
export const getProveedores = () => apiClient.get('/proveedores');
export const createProveedor = (data) => apiClient.post('/proveedores', data);
export const updateProveedor = (id, data) => apiClient.put(`/proveedores/${id}`, data);
export const deleteProveedor = (id) => apiClient.delete(`/proveedores/${id}`);

// Productos
export const getProductos = () => apiClient.get('/productos');
export const getProductoByCodigo = (codigo) => apiClient.get(`/productos/codigo/${encodeURIComponent(codigo)}`);
export const searchProductos = (nombre) => apiClient.get(`/productos/search?nombre=${encodeURIComponent(nombre)}`);
export const getStockBajo = (minimo = 5) => apiClient.get(`/productos/stock-bajo?minimo=${minimo}`);

export const createProducto = (formData) =>
  apiClient.post('/productos', formData, { headers: { 'Content-Type': 'multipart/form-data' } });

export const updateProducto = (id, formData) =>
  apiClient.put(`/productos/${id}`, formData, { headers: { 'Content-Type': 'multipart/form-data' } });

export const ajustarStock = (id, stock) =>
  apiClient.patch(`/productos/${id}/stock`, { stock });

export const deleteProducto = (id) => apiClient.delete(`/productos/${id}`);

// Ventas
export const getVentas = () => apiClient.get('/ventas');
export const getVentaById = (id) => apiClient.get(`/ventas/${id}`);
export const getVentasByRango = (inicio, fin) =>
  apiClient.get(`/ventas/rango?inicio=${encodeURIComponent(inicio)}&fin=${encodeURIComponent(fin)}`);
export const createVenta = (data) => apiClient.post('/ventas', data);
