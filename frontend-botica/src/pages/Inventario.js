import React, { useEffect, useState } from 'react';
import API from '../services/api'; 
import categorias from '../data/categorias'; 

const Inventario = () => {
  const [productos, setProductos] = useState([]);
  
  // Estados para el formulario de registro / edición
  const [nombre, setNombre] = useState('');
  const [precio, setPrecio] = useState('');
  const [stockActual, setStockActual] = useState('');
  const [stockMinimo, setStockMinimo] = useState('');
  const [categoria, setCategoria] = useState('');
  const [imagen, setImagen] = useState(null); 

  // ESTADOS PARA LA EDICIÓN
  const [editandoId, setEditandoId] = useState(null); 

  const BACKEND_URL = 'http://localhost:3001';

  // Si tienes el usuario guardado en el localStorage tras el Login, puedes jalarlo así:
  // const usuarioLogueado = JSON.parse(localStorage.getItem('usuario')) || { id: 1 };
  const idUsuarioActual = 1; // ID por defecto mientras integras el sistema de sesiones global

  const cargarProductos = async () => {
    try {
      const res = await API.get('/productos');
      setProductos(res.data || []);
    } catch (error) {
      console.error("Error al cargar productos:", error);
    }
  };

  useEffect(() => {
    cargarProductos();
  }, []);

  const handleImagenChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setImagen(e.target.files[0]);
    }
  };

  // FUNCIÓN PARA CARGAR LOS DATOS DEL PRODUCTO EN EL FORMULARIO
  const iniciarEdicion = (producto) => {
    setEditandoId(producto.id);
    setNombre(producto.nombre);
    setPrecio(producto.precio);
    setStockActual(producto.stock_actual);
    setStockMinimo(producto.stock_minimo);
    setCategoria(producto.categoria);
    setImagen(null); 
    
    const inputImg = document.getElementById('input-imagen');
    if (inputImg) inputImg.value = ''; 
  };

  // FUNCIÓN PARA CANCELAR LA EDICIÓN Y LIMPIAR EL FORMULARIO
  const cancelarEdicion = () => {
    setEditandoId(null);
    setNombre('');
    setPrecio('');
    setStockActual('');
    setStockMinimo('');
    setCategoria('');
    setImagen(null);
    const inputImg = document.getElementById('input-imagen');
    if (inputImg) inputImg.value = '';
  };

  const guardarProducto = async (e) => {
    e.preventDefault();

    if (!nombre || !precio || !stockActual || !stockMinimo || !categoria) {
      alert('Por favor, completa todos los campos obligatorios.');
      return;
    }

    try {
      const formData = new FormData();
      formData.append('nombre', nombre);
      formData.append('precio', parseFloat(precio));
      formData.append('stock_actual', parseInt(stockActual));
      formData.append('stock_minimo', parseInt(stockMinimo));
      formData.append('categoria', categoria);
      
      // Enviamos el id_usuario para que el backend sepa quién es el responsable del movimiento
      formData.append('id_usuario', idUsuarioActual); 

      if (imagen) {
        formData.append('imagen', imagen);
      }

      if (editandoId) {
        // --- MODO EDICIÓN ---
        await API.put(`/productos/editar/${editandoId}`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        alert('¡Medicamento actualizado con éxito!');
      } else {
        // --- MODO REGISTRO (Ahora crea el producto Y el registro de ingreso en automático) ---
        await API.post('/productos/agregar', formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        alert('¡Medicamento registrado con éxito e historial de ingreso actualizado!');
      }

      cancelarEdicion(); 
      cargarProductos();
    } catch (error) {
      console.error(error);
      alert('Error al procesar la solicitud en el servidor.');
    }
  };

  const eliminarProducto = async (id) => {
    if (window.confirm("¿Estás seguro de que deseas eliminar este medicamento de la base de datos?")) {
      try {
        await API.delete(`/productos/eliminar/${id}`);
        alert('Producto eliminado correctamente.');
        if (editandoId === id) cancelarEdicion(); 
        cargarProductos();
      } catch (error) {
        console.error(error);
        alert('Error al eliminar.');
      }
    }
  };

  const obtenerRutaImagen = (rutaOriginal) => {
    if (!rutaOriginal) return "https://cdn-icons-png.flaticon.com/512/3135/3135715.png";
    if (rutaOriginal.startsWith('http://') || rutaOriginal.startsWith('https://')) return rutaOriginal;
    if (rutaOriginal.startsWith('uploads/')) return `${BACKEND_URL}/${rutaOriginal}`;
    return `${BACKEND_URL}/uploads/${rutaOriginal}`;
  };

  const productosCriticos = productos.filter(p => p.stock_actual <= p.stock_minimo);

  return (
    <div>
      <h2>📦 Gestión de Inventario y Registro - Nova Salud</h2>
      <p style={{ color: '#666' }}>Módulo administrativo para el control de existencias de medicamentos.</p>
      <hr />

      {/* SECCIÓN DE ALERTAS */}
      <div style={{ margin: '20px 0', padding: '15px', border: '1px solid #ffcccb', backgroundColor: '#fff3f3', borderRadius: '6px' }}>
        <h3 style={{ color: '#d9534f', margin: '0 0 10px 0' }}>⚠️ Alertas de Reposición (Stock Bajo o Crítico)</h3>
        {productosCriticos.length === 0 ? (
          <p style={{ color: 'green', margin: 0 }}>✅ Todos los medicamentos cuentan con stock óptimo.</p>
        ) : (
          <ul style={{ margin: 0, paddingLeft: '20px', color: '#b94a48' }}>
            {productosCriticos.map(p => (
              <li key={p.id} style={{ marginBottom: '5px' }}>
                <strong>{p.nombre}</strong> ({p.categoria}) — Quedan solo <span style={{ fontWeight: 'bold' }}>{p.stock_actual}</span> unidades (Mínimo configurado: {p.stock_minimo} u.)
              </li>
            ))}
          </ul>
        )}
      </div>

      <div style={{ display: 'flex', gap: '30px', marginTop: '20px' }}>
        
        {/* FORMULARIO ADAPTABLE (REGISTRO / EDICIÓN) */}
        <div style={{ width: '350px', backgroundColor: editandoId ? '#f1f7fc' : '#f8f9fa', padding: '20px', borderRadius: '8px', border: editandoId ? '1px solid #002b5c' : '1px solid #dee2e6', height: 'fit-content', transition: '0.3s' }}>
          <h3 style={{ marginTop: 0, color: editandoId ? '#002b5c' : '#333' }}>
            {editandoId ? `✏️ Editar Producto #${editandoId}` : 'Añadir Producto'}
          </h3>
          <form onSubmit={guardarProducto}>
            <div style={{ marginBottom: '12px' }}>
              <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', fontSize: '14px' }}>Nombre comercial:</label>
              <input type="text" value={nombre} onChange={(e) => setNombre(e.target.value)} style={{ width: '100%', padding: '8px', boxSizing: 'border-box' }} placeholder="Ej. Paracetamol 500mg" required />
            </div>

            <div style={{ marginBottom: '12px' }}>
              <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', fontSize: '14px' }}>Precio Unitario (S/):</label>
              <input type="number" step="0.01" value={precio} onChange={(e) => setPrecio(e.target.value)} style={{ width: '100%', padding: '8px', boxSizing: 'border-box' }} placeholder="0.00" required />
            </div>

            <div style={{ marginBottom: '12px' }}>
              <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', fontSize: '14px' }}>Stock Actual:</label>
              <input type="number" value={stockActual} onChange={(e) => setStockActual(e.target.value)} style={{ width: '100%', padding: '8px', boxSizing: 'border-box' }} placeholder="Cantidad total" required />
            </div>

            <div style={{ marginBottom: '12px' }}>
              <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', fontSize: '14px' }}>Stock Mínimo permitido:</label>
              <input type="number" value={stockMinimo} onChange={(e) => setStockMinimo(e.target.value)} style={{ width: '100%', padding: '8px', boxSizing: 'border-box' }} placeholder="Alerta al llegar a..." required />
            </div>

            <div style={{ marginBottom: '12px' }}>
              <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', fontSize: '14px' }}>Categoría:</label>
              <select value={categoria} onChange={(e) => setCategoria(e.target.value)} style={{ width: '100%', padding: '8px', boxSizing: 'border-box' }} required>
                <option value="">-- Selecciona --</option>
                {categorias.filter(cat => cat !== 'Todas').map((cat, idx) => (
                  <option key={idx} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            <div style={{ marginBottom: '20px' }}>
              <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', fontSize: '14px' }}>
                {editandoId ? 'Cambiar imagen (Opcional):' : 'Imagen del medicamento:'}
              </label>
              <input id="input-imagen" type="file" accept="image/*" onChange={handleImagenChange} style={{ width: '100%' }} />
            </div>

            <button type="submit" style={{ width: '100%', padding: '10px', backgroundColor: editandoId ? '#28a745' : '#002b5c', color: 'white', border: 'none', borderRadius: '4px', fontWeight: 'bold', cursor: 'pointer', marginBottom: editandoId ? '10px' : '0' }}>
              {editandoId ? 'Actualizar en Base de Datos' : 'Guardar en Base de Datos'}
            </button>

            {editandoId && (
              <button type="button" onClick={cancelarEdicion} style={{ width: '100%', padding: '8px', backgroundColor: '#6c757d', color: 'white', border: 'none', borderRadius: '4px', fontWeight: 'bold', cursor: 'pointer' }}>
                Cancelar Edición
              </button>
            )}
          </form>
        </div>

        {/* TABLA PRINCIPAL DE REGISTROS */}
        <div style={{ flex: 1 }}>
          <h3>📋 Catálogo General</h3>
          <table border="1" cellPadding="10" style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead style={{ backgroundColor: '#f2f2f2' }}>
              <tr>
                <th>ID</th>
                <th>Foto</th>
                <th>Medicamento</th>
                <th>Categoría</th>
                <th>Precio</th>
                <th>Stock</th>
                <th>Mínimo</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {productos.map((p) => {
                const esCritico = p.stock_actual <= p.stock_minimo;
                const esElQueSeEdita = editandoId === p.id;
                return (
                  <tr key={p.id} style={{ backgroundColor: esElQueSeEdita ? '#e2effa' : esCritico ? '#fffaf9' : 'transparent', border: esElQueSeEdita ? '2px solid #002b5c' : '1px solid #dee2e6' }}>
                    <td>{p.id}</td>
                    <td>
                      <img 
                        src={obtenerRutaImagen(p.imagen_url)} 
                        alt={p.nombre} 
                        style={{ width: '45px', height: '45px', objectFit: 'contain', backgroundColor: '#f8f9fa', borderRadius: '4px', display: 'block' }}
                        onError={(e) => { e.target.src = "https://cdn-icons-png.flaticon.com/512/3135/3135715.png"; }}
                      />
                    </td>
                    <td><strong>{p.nombre}</strong></td>
                    <td>{p.categoria}</td>
                    <td>S/. {parseFloat(p.precio).toFixed(2)}</td>
                    <td style={{ color: esCritico ? 'red' : 'black', fontWeight: esCritico ? 'bold' : 'normal' }}>
                      {p.stock_actual} u. {esCritico && '⚠️'}
                    </td>
                    <td>{p.stock_minimo} u.</td>
                    <td>
                      <div style={{ display: 'flex', gap: '6px' }}>
                        <button onClick={() => iniciarEdicion(p)} style={{ backgroundColor: '#002b5c', color: 'white', border: 'none', padding: '5px 10px', borderRadius: '3px', cursor: 'pointer', fontWeight: 'bold' }}>
                          Editar
                        </button>
                        <button onClick={() => eliminarProducto(p.id)} style={{ backgroundColor: '#d9534f', color: 'white', border: 'none', padding: '5px 10px', borderRadius: '3px', cursor: 'pointer' }}>
                          Eliminar
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

      </div>
    </div>
  );
};

export default Inventario;