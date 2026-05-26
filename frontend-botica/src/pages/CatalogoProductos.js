import React, { useEffect, useState } from 'react';
import API from '../services/api';
import categorias from '../data/categorias';

const CatalogoProductos = () => {
  const [productos, setProductos] = useState([]);
  const [catFiltro, setCatFiltro] = useState('Todas');

  // URL base de tu servidor Node.js
  const BACKEND_URL = 'http://localhost:3001';

  const cargarProductos = async () => {
    try {
      const res = await API.get('/productos');
      setProductos(res.data || []);
    } catch (error) {
      console.error("Error al traer productos:", error);
    }
  };

  useEffect(() => {
    cargarProductos();
  }, []);

  const eliminarProducto = async (id) => {
    if (window.confirm("¿Seguro que deseas eliminar este producto del sistema?")) {
      try {
        await API.delete(`/productos/eliminar/${id}`);
        cargarProductos();
      } catch (error) {
        alert("Error al eliminar.");
      }
    }
  };

  // Función técnica para reconstruir la URL real de la imagen hacia el Backend
  const obtenerRutaImagen = (rutaOriginal) => {
    if (!rutaOriginal) return "https://cdn-icons-png.flaticon.com/512/3135/3135715.png";
    
    // Si ya es un enlace absoluto de internet, lo deja igual
    if (rutaOriginal.startsWith('http://') || rutaOriginal.startsWith('https://')) {
      return rutaOriginal;
    }
    
    // Si la base de datos ya viene con el prefijo "uploads/"
    if (rutaOriginal.startsWith('uploads/')) {
      return `${BACKEND_URL}/${rutaOriginal}`;
    }
    
    // Si solo viene el nombre plano del archivo (ej. "1715638291.jpg")
    return `${BACKEND_URL}/uploads/${rutaOriginal}`;
  };

  const productosFiltrados = productos.filter(p => catFiltro === 'Todas' || p.categoria === catFiltro);

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h2>💊 Catálogo de Productos - Nova Salud</h2>
          <p style={{ color: '#666' }}>Lista comercial y visual de existencias en vitrina.</p>
        </div>
        
        {/* Selector de categorías */}
        <div>
          <select value={catFiltro} onChange={(e) => setCatFiltro(e.target.value)} style={{ padding: '10px', borderRadius: '6px', border: '1px solid #002b5c', fontWeight: 'bold' }}>
            {categorias.map((cat, i) => (
              <option key={i} value={cat}>{cat}</option>
            ))}
          </select>
        </div>
      </div>
      <hr />

      {/* DISEÑO EN VISUAL GRID (TARJETAS) */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '20px', marginTop: '20px' }}>
        {productosFiltrados.map((p) => {
          const esCritico = p.stock_actual <= p.stock_minimo;
          return (
            <div key={p.id} style={{ backgroundColor: '#fff', border: esCritico ? '2px solid #d9534f' : '1px solid #dee2e6', borderRadius: '8px', padding: '15px', display: 'flex', flexDirection: 'column', boxShadow: '0 2px 6px rgba(0,0,0,0.02)', position: 'relative' }}>
              
              {esCritico && (
                <span style={{ position: 'absolute', top: '10px', right: '10px', backgroundColor: '#d9534f', color: 'white', padding: '2px 6px', borderRadius: '4px', fontSize: '11px', fontWeight: 'bold' }}>
                  STOCK BAJO ⚠️
                </span>
              )}

              {/* Contenedor optimizado e imagen con ruta corregida */}
              <div style={{ width: '100%', height: '140px', display: 'flex', justifyContent: 'center', alignItems: 'center', backgroundColor: '#f8f9fa', borderRadius: '4px', marginBottom: '10px', overflow: 'hidden' }}>
                <img 
                  src={obtenerRutaImagen(p.imagen_url)} 
                  alt={p.nombre} 
                  style={{ width: '100%', height: '100%', objectFit: 'contain' }} 
                  onError={(e) => {
                    // Si la imagen falla o no se encuentra en el disco del backend, coloca un placeholder limpio
                    e.target.src = "https://via.placeholder.com/150?text=Medicamento";
                  }}
                />
              </div>
              
              <span style={{ fontSize: '11px', textTransform: 'uppercase', color: '#888', fontWeight: 'bold' }}>{p.categoria}</span>
              <h4 style={{ margin: '5px 0', fontSize: '16px', color: '#002b5c' }}>{p.nombre}</h4>
              
              <div style={{ marginTop: 'auto' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                  <span style={{ fontSize: '18px', fontWeight: 'bold', color: '#28a745' }}>S/. {parseFloat(p.precio).toFixed(2)}</span>
                  <span style={{ fontSize: '13px', color: esCritico ? 'red' : '#333', fontWeight: 'bold' }}>Stock: {p.stock_actual} u.</span>
                </div>

                <button onClick={() => eliminarProducto(p.id)} style={{ width: '100%', backgroundColor: '#fff', border: '1px solid #d9534f', color: '#d9534f', padding: '6px', borderRadius: '4px', cursor: 'pointer', transition: '0.2s' }} onMouseOver={(e) => e.target.style.backgroundColor = '#fff5f5'} onMouseOut={(e) => e.target.style.backgroundColor = '#fff'}>
                  Quitar del Catálogo
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default CatalogoProductos;