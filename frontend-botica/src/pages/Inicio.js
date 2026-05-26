import React, { useState, useEffect } from 'react';
import ventaService from '../services/ventaService'; 
import banners from '../data/banners';
import categorias from '../data/categorias';

const Inicio = () => {
  const [productos, setProductos] = useState([]);
  const [filtrados, setFiltrados] = useState([]);
  const [busqueda, setBusqueda] = useState('');
  const [categoriaActiva, setCategoriaActiva] = useState('Todas');
  const [carrito, setCarrito] = useState([]);
  const [mostrarCarrito, setMostrarCarrito] = useState(false);
  const [carruselIndex, setCarruselIndex] = useState(0);

  const usuarioSesion = JSON.parse(localStorage.getItem('usuario_sesion')) || { id: 1 };
  const URL_BACKEND = 'http://localhost:3001/';

  useEffect(() => {
    if (!banners || banners.length === 0) return;
    const timer = setInterval(() => {
      setCarruselIndex((prevIndex) => (prevIndex + 1) % banners.length);
    }, 4000);
    return () => clearInterval(timer);
  }, []);

  // CARGA DE DATOS
  useEffect(() => {
    fetch('http://localhost:3001/productos')
      .then(res => {
        if (!res.ok) throw new Error(`Error en servidor: ${res.status}`);
        return res.json();
      })
      .then(data => {
        setProductos(data);
        setFiltrados(data);
      })
      .catch(err => console.error("Error al conectar con el backend:", err));
  }, []);

  // FILTRADO
  useEffect(() => {
    let resultado = productos;

    if (categoriaActiva !== 'Todas') {
      resultado = resultado.filter(p => {
        if (!p.categoria) return false;
        return p.categoria.trim().toLowerCase() === categoriaActiva.trim().toLowerCase();
      });
    }

    if (busqueda.trim() !== '') {
      resultado = resultado.filter(p => {
        if (!p.nombre) return false;
        return p.nombre.toLowerCase().includes(busqueda.toLowerCase());
      });
    }

    setFiltrados(resultado);
  }, [busqueda, categoriaActiva, productos]);

  const agregarAlCarrito = (producto) => {
    if (producto.stock_actual <= 0) {
      alert("⚠️ No queda stock disponible de este medicamento.");
      return;
    }
    const existe = carrito.find(item => item.id === producto.id);
    if (existe) {
      if (existe.cantidad < producto.stock_actual) {
        setCarrito(carrito.map(item => 
          item.id === producto.id ? { ...item, cantidad: item.cantidad + 1 } : item
        ));
      } else {
        alert(`Límite de stock: Solo quedan ${producto.stock_actual} unidades.`);
      }
    } else {
      setCarrito([...carrito, { ...producto, cantidad: 1 }]);
    }
  };

  const eliminarDelCarrito = (id) => {
    setCarrito(carrito.filter(item => item.id !== id));
  };

  const calcularTotal = () => {
    return carrito.reduce((sum, item) => sum + (item.precio * item.cantidad), 0).toFixed(2);
  };

  const totalItems = carrito.reduce((sum, item) => sum + item.cantidad, 0);

  // ACCIÓN DE FINALIZAR COMPRA COMPROBANDO PARÁMETROS
  const finalizarCompra = async () => {
    if (carrito.length === 0) return;

    try {
      for (const item of carrito) {
        // Estructura limpia para tu backend
        const datosVenta = {
          id_producto: item.id,
          cantidad: item.cantidad,
          precio_unitario: Number(item.precio),
          total: Number((item.precio * item.cantidad).toFixed(2)),
          id_usuario: usuarioSesion.id || 1, 
          metodo_pago: 'Efectivo'
        };

        // Esto te mostrará en la consola del navegador F12 exactamente qué estás enviando antes de que falle
        console.log("Enviando este objeto al backend:", datosVenta);

        await ventaService.registrarVenta(datosVenta);
      }
      
      alert("🛒 ¡Venta registrada correctamente y stock actualizado!");
      setCarrito([]);
      setMostrarCarrito(false);
      
      // Recargar stock
      const res = await fetch('http://localhost:3001/productos');
      const data = await res.json();
      setProductos(data);

    } catch (error) {
      alert(`❌ Error al procesar el despacho: ${error.message}`);
    }
  };

  return (
    <div style={{ fontFamily: 'Arial, sans-serif', padding: '10px' }}>
      
      {/* Barra Superior */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#fff', padding: '15px 25px', borderRadius: '8px', boxShadow: '0 2px 5px rgba(0,0,0,0.05)', marginBottom: '25px' }}>
        <div>
          <span style={{ fontSize: '14px', color: '#004aad', fontWeight: 'bold' }}>💊 Botica Nova Salud — Módulo de Despacho</span>
        </div>
        
        <div style={{ flex: 1, maxWidth: '450px', margin: '0 20px' }}>
          <input 
            type="text" 
            placeholder="Buscar medicamento..." 
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            style={{ width: '100%', padding: '10px 18px', borderRadius: '20px', border: '1px solid #ddd', outline: 'none' }}
          />
        </div>

        <div style={{ position: 'relative' }}>
          <button 
            onClick={() => setMostrarCarrito(!mostrarCarrito)}
            style={{ backgroundColor: '#004aad', color: 'white', border: 'none', padding: '10px 22px', borderRadius: '20px', cursor: 'pointer', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '8px' }}
          >
            🛒 Carrito 
            <span style={{ backgroundColor: '#f1c40f', color: '#004aad', borderRadius: '50%', padding: '2px 8px', fontSize: '12px', fontWeight: 'bold' }}>
              {totalItems}
            </span>
          </button>

          {mostrarCarrito && (
            <div style={{ position: 'absolute', right: 0, top: '45px', width: '330px', backgroundColor: '#fff', borderRadius: '8px', boxShadow: '0 4px 15px rgba(0,0,0,0.15)', padding: '15px', zIndex: 100, border: '1px solid #eee' }}>
              <h4 style={{ margin: '0 0 10px 0', borderBottom: '1px solid #eee', paddingBottom: '6px', color: '#004aad' }}>Despacho Actual</h4>
              {carrito.length === 0 ? (
                <p style={{ color: '#888', fontSize: '13px', textAlign: 'center', padding: '10px 0' }}>No hay ítems agregados</p>
              ) : (
                <>
                  <div style={{ maxHeight: '180px', overflowY: 'auto', marginBottom: '10px' }}>
                    {carrito.map(item => (
                      <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px', fontSize: '13px' }}>
                        <span><strong>{item.cantidad}x</strong> {item.nombre}</span>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <span>S/. {(item.precio * item.cantidad).toFixed(2)}</span>
                          <button onClick={() => eliminarDelCarrito(item.id)} style={{ border: 'none', background: 'transparent', color: '#e74c3c', cursor: 'pointer' }}>✕</button>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 'bold', borderTop: '1px solid #eee', paddingTop: '10px', marginBottom: '15px' }}>
                    <span>Total:</span>
                    <span>S/. {calcularTotal()}</span>
                  </div>
                  <button onClick={finalizarCompra} style={{ width: '100%', padding: '11px', backgroundColor: '#27ae60', color: 'white', border: 'none', borderRadius: '5px', fontWeight: 'bold', cursor: 'pointer' }}>
                    Confirmar Venta
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Banner */}
      {banners && banners.length > 0 && (
        <div style={{ backgroundColor: banners[carruselIndex].color, color: 'white', padding: '40px 45px', borderRadius: '12px', marginBottom: '30px' }}>
          <h2 style={{ margin: '0 0 8px 0', fontSize: '28px' }}>{banners[carruselIndex].texto}</h2> 
          <p style={{ margin: 0, fontSize: '16px', opacity: 0.95 }}>{banners[carruselIndex].sub}</p> 
        </div>
      )}

      {/* Categorías */}
      <div style={{ display: 'flex', gap: '15px', marginBottom: '30px', borderBottom: '2px solid #eee', paddingBottom: '5px', flexWrap: 'wrap' }}>
        {categorias.map(cat => (
          <button
            key={cat}
            onClick={() => setCategoriaActiva(cat)}
            style={{
              padding: '10px 10px',
              border: 'none',
              background: 'transparent',
              fontSize: '14px',
              fontWeight: 'bold',
              cursor: 'pointer',
              color: categoriaActiva === cat ? '#004aad' : '#7f8c8d',
              borderBottom: categoriaActiva === cat ? '3px solid #004aad' : '3px solid transparent'
            }}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Grid de Productos */}
      <div style={{ marginBottom: '40px' }}>
        <h3 style={{ marginBottom: '20px', color: '#004aad' }}>Medicamentos ({categoriaActiva})</h3>
        {filtrados.length === 0 ? (
          <p style={{ color: '#95a5a6', fontStyle: 'italic' }}>No hay ítems registrados en esta sección.</p>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '20px' }}>
            {filtrados.map(prod => (
              <div key={prod.id} style={{ backgroundColor: '#fff', border: '1px solid #eef2f3', borderRadius: '8px', padding: '15px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', boxShadow: '0 2px 5px rgba(0,0,0,0.02)' }}>
                <div style={{ textAlign: 'center', marginBottom: '12px' }}>
                  <img 
                    src={
                      prod.imagen_url 
                        ? (prod.imagen_url.startsWith('http') 
                            ? prod.imagen_url 
                            : prod.imagen_url.startsWith('uploads/') 
                              ? `${URL_BACKEND}${prod.imagen_url}` 
                              : `${URL_BACKEND}uploads/${prod.imagen_url}`)
                        : "https://cdn-icons-png.flaticon.com/512/883/883360.png"
                    } 
                    alt={prod.nombre} 
                    style={{ height: '110px', objectFit: 'contain', maxWidth: '100%' }}
                  />
                </div>
                <div>
                  <h4 style={{ margin: '0 0 4px 0', fontSize: '14px', color: '#2c3e50' }}>{prod.nombre}</h4>
                  <p style={{ margin: '0 0 10px 0', fontSize: '11px', color: '#95a5a6' }}>{prod.categoria || 'Sin Categoría'}</p>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                    <span style={{ fontSize: '16px', fontWeight: 'bold', color: '#004aad' }}>S/. {Number(prod.precio || 0).toFixed(2)}</span>
                    <span style={{ fontSize: '11px', color: (prod.stock_actual || 0) <= 5 ? '#e74c3c' : '#2ecc71', fontWeight: 'bold' }}>
                      {prod.stock_actual || 0} und.
                    </span>
                  </div>
                </div>
                <button 
                  onClick={() => agregarAlCarrito(prod)}
                  disabled={(prod.stock_actual || 0) <= 0}
                  style={{ 
                    width: '100%', padding: '9px 0', 
                    backgroundColor: (prod.stock_actual || 0) <= 0 ? '#bdc3c7' : '#004aad', 
                    color: 'white', border: 'none', borderRadius: '5px', fontWeight: 'bold', 
                    cursor: (prod.stock_actual || 0) <= 0 ? 'not-allowed' : 'pointer', fontSize: '12px'
                  }}
                >
                  {(prod.stock_actual || 0) <= 0 ? "🚫 Sin Stock" : "➕ Registrar Item"}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
};

export default Inicio;