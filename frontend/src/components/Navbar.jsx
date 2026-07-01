import { NavLink } from 'react-router-dom';

const navItems = [
  { to: '/pos', label: 'Punto de Venta', icon: '🛒', external: true },
  { to: '/productos', label: 'Productos', icon: '📦' },
  { to: '/proveedores', label: 'Proveedores', icon: '🏭' },
  { to: '/inventario', label: 'Inventario', icon: '📊' },
  { to: '/ventas', label: 'Ventas', icon: '📋' },
];

export default function Navbar() {
  return (
    <aside className="w-64 bg-gray-900 text-white flex flex-col shadow-xl">
      <div className="px-6 py-5 border-b border-gray-700">
        <h1 className="text-xl font-bold text-white">Punto de Venta</h1>
        <p className="text-xs text-gray-400 mt-1">Sistema de gestión</p>
      </div>
      <nav className="flex-1 px-3 py-4 space-y-1">
        {navItems.map((item) =>
          item.external ? (
            <a
              key={item.to}
              href={item.to}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 px-4 py-3 rounded-lg text-gray-300 hover:bg-blue-600 hover:text-white transition-colors font-medium"
            >
              <span className="text-lg">{item.icon}</span>
              <span>{item.label}</span>
              <span className="ml-auto text-xs bg-blue-500 text-white px-2 py-0.5 rounded-full">POS</span>
            </a>
          ) : (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-lg transition-colors font-medium ${
                  isActive
                    ? 'bg-blue-600 text-white'
                    : 'text-gray-300 hover:bg-gray-800 hover:text-white'
                }`
              }
            >
              <span className="text-lg">{item.icon}</span>
              <span>{item.label}</span>
            </NavLink>
          )
        )}
      </nav>
      <div className="px-6 py-4 border-t border-gray-700">
        <p className="text-xs text-gray-500">v1.0.0</p>
      </div>
    </aside>
  );
}
