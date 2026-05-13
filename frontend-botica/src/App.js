import React, { useState, useEffect } from 'react';
import axios from 'axios';

function App() {
  // --- ESTADOS ORIGINALES ---
  const [usuario, setUsuario] = useState(null); 
  const [rolSeleccionado, setRolSeleccionado] = useState('');
  const [vistaActual, setVistaActual] = useState('inicio');
  const [productos, setProductos] = useState([]);
  const [busqueda, setBusqueda] = useState('');
  const [categoriaActiva, setCategoriaActiva] = useState('Todas');
  const [indexBanner, setIndexBanner] = useState(0);
  const [fase, setFase] = useState(1);
  
  const [editando, setEditando] = useState(false);
  const [idEditar, setIdEditar] = useState(null);
  const [archivoFoto, setArchivoFoto] = useState(null);

  const [nuevoProd, setNuevoProd] = useState({
    nombre: '', precio: '', stock_actual: '', stock_minimo: '', categoria: 'Botiquín'
  });

  // --- NUEVOS ESTADOS PARA EL CARRITO Y PAGO ---
  const [carrito, setCarrito] = useState([]);
  const [mostrarCarrito, setMostrarCarrito] = useState(false);
  const [mostrarPago, setMostrarPago] = useState(false);

  // --- ESTADO PARA EL FOOTER ---
  const [emailSuscripcion, setEmailSuscripcion] = useState('');

  const categorias = ['Todas', 'Cuidado Personal', 'Botiquín', 'Mamá y Bebé', 'Nutrición', 'Dermocosmética'];
  const banners = [
    { id: 1, color: '#00c6ff', texto: "Mes dedicado a MAMÁ - 30% OFF", sub: "Cuidando a quienes más amamos" },
    { id: 2, color: '#27ae60', texto: "¡Nuevas Vitaminas en Stock!", sub: "Refuerza tus defensas con Nova Salud" },
    { id: 3, color: '#004aad', texto: "Envíos Gratis en Huánuco", sub: "Por compras mayores a S/ 65.00" }
  ];

  // --- EFECTOS ---
  useEffect(() => {
    const intervalo = setInterval(() => {
      setIndexBanner((prev) => (prev + 1) % banners.length);
    }, 4000);
    return () => clearInterval(intervalo);
  }, [banners.length]);

  useEffect(() => {
    if (usuario) cargarProductos();
  }, [usuario]);

  // --- FUNCIONES LÓGICAS DE PRODUCTOS ---
  const cargarProductos = async () => {
    try {
      const res = await axios.get('http://localhost:3001/productos');
      setProductos(res.data);
    } catch (e) { console.error("Error al cargar productos:", e); }
  };

  const manejarCambio = (e) => {
    setNuevoProd({ ...nuevoProd, [e.target.name]: e.target.value });
  };

  const prepararEdicion = (p) => {
    setNuevoProd({
      nombre: p.nombre,
      precio: p.precio,
      stock_actual: p.stock_actual,
      stock_minimo: p.stock_minimo,
      categoria: p.categoria
    });
    setIdEditar(p.id);
    setEditando(true);
    setVistaActual('inventario');
    setFase(1);
  };

  const guardarProducto = async () => {
    const formData = new FormData();
    formData.append('nombre', nuevoProd.nombre);
    formData.append('precio', nuevoProd.precio);
    formData.append('stock_actual', nuevoProd.stock_actual);
    formData.append('stock_minimo', nuevoProd.stock_minimo);
    formData.append('categoria', nuevoProd.categoria);
    if (archivoFoto) {
      formData.append('imagen', archivoFoto);
    }

    try {
      if (editando) {
        await axios.put(`http://localhost:3001/productos/editar/${idEditar}`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        alert("¡Producto actualizado correctamente!");
      } else {
        await axios.post('http://localhost:3001/productos/agregar', formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        alert("¡Producto registrado en Nova Salud!");
      }
      
      setNuevoProd({ nombre: '', precio: '', stock_actual: '', stock_minimo: '', categoria: 'Botiquín' });
      setArchivoFoto(null);
      setEditando(false);
      setIdEditar(null);
      setFase(1);
      cargarProductos();
    } catch (e) { alert("Error al procesar la solicitud"); }
  };

  const eliminarProducto = async (id) => {
    if (window.confirm("¿Estás seguro de eliminar este producto?")) {
      try {
        await axios.delete(`http://localhost:3001/productos/eliminar/${id}`);
        alert("Producto eliminado exitosamente");
        cargarProductos();
      } catch (e) { alert("Error al eliminar"); }
    }
  };

  // --- LÓGICA DEL CARRITO ---
  const agregarAlCarrito = (producto) => {
    const itemExistente = carrito.find(item => item.id === producto.id);
    if (itemExistente) {
      setCarrito(carrito.map(item => 
        item.id === producto.id ? { ...item, cantidad: item.cantidad + 1 } : item
      ));
    } else {
      setCarrito([...carrito, { ...producto, cantidad: 1 }]);
    }
  };

  const eliminarDelCarrito = (id) => {
    setCarrito(carrito.filter(item => item.id !== id));
  };

  const totalCarrito = carrito.reduce((acc, item) => acc + (item.precio * item.cantidad), 0);
  const totalItems = carrito.reduce((acc, item) => acc + item.cantidad, 0);

  const manejarLogin = (e) => {
    e.preventDefault();
    if (rolSeleccionado) {
      setUsuario({ nombre: "Usuario Nova Salud", rol: rolSeleccionado });
      setVistaActual('inicio');
    }
  };

  const manejarSuscripcion = (e) => {
    e.preventDefault();
    alert(`¡Gracias! Hemos registrado el correo ${emailSuscripcion} para enviarte nuestras ofertas reales.`);
    setEmailSuscripcion('');
  };

  const productosFiltrados = productos.filter(p => {
    const coincideNombre = p.nombre.toLowerCase().includes(busqueda.toLowerCase());
    const coincideCategoria = categoriaActiva === 'Todas' || p.categoria === categoriaActiva;
    return coincideNombre && coincideCategoria;
  });

  // --- VISTAS ---
  if (!usuario) {
    return (
      <div style={loginBg}>
        <div style={loginCard}>
          <h1 style={{ color: '#004aad' }}>Nova Salud</h1>
          <form onSubmit={manejarLogin}>
            <p>Seleccione su Cargo:</p>
            <select value={rolSeleccionado} onChange={(e) => setRolSeleccionado(e.target.value)} style={inputStyle} required>
              <option value="">-- Seleccionar --</option>
              <option value="admin">Administrador</option>
              <option value="ventas">Personal de Ventas</option>
            </select>
            <button type="submit" style={btnPrimary}>Entrar</button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', minHeight: '100vh', flexDirection: 'column', backgroundColor: '#fdfdfd' }}>
      <div style={{ display: 'flex', flex: 1 }}>
        {/* SIDEBAR */}
        <div style={sidebarStyle}>
          <div style={logoContainer}>
            <div style={logoIcon}>NS</div>
            <h2 style={{ fontSize: '1.2rem', margin: 0 }}>Nova Salud</h2>
          </div>
          <nav style={{ marginTop: '30px', flex: 1 }}>
            <div onClick={() => {setVistaActual('inicio'); setEditando(false);}} style={vistaActual === 'inicio' ? navActive : navItem}>🏠 Inicio</div>
            {usuario.rol === 'admin' && (
              <div onClick={() => setVistaActual('inventario')} style={vistaActual === 'inventario' ? navActive : navItem}>📦 Registro Productos</div>
            )}
            <div onClick={() => setVistaActual('perfil')} style={vistaActual === 'perfil' ? navActive : navItem}>👤 Perfil</div>
            <div onClick={() => setUsuario(null)} style={navLogout}>🚪 Cerrar Sesión</div>
          </nav>
        </div>

        <div style={{ flex: 1, overflowY: 'auto' }}>
          <div style={topInfoBar}>🚚 Envío gratis en Huánuco por compras mayores a S/ 65.00</div>
          
          <header style={headerStyle}>
            <div style={brandArea}>
              <span style={brandName}>NS</span> <span style={{color: '#004aad', fontWeight: '900'}}>Nova Salud</span>
            </div>
            <div style={searchWrapper}>
              <input type="text" placeholder="Busca una marca o producto..." style={searchBar} value={busqueda} onChange={(e) => setBusqueda(e.target.value)} />
              <button style={searchIconBtn}>🔍</button>
            </div>
            <div style={headerIcons}>
              <div style={iconItem}>📍 Huánuco</div>
              <div style={iconItem}>👤 {usuario.rol}</div>
              <div style={cartIcon} onClick={() => setMostrarCarrito(true)}>
                🛒 <span style={cartBadge}>{totalItems}</span>
              </div>
            </div>
          </header>

          <div style={categoryBar}>
            {categorias.map(cat => (
              <span key={cat} onClick={() => setCategoriaActiva(cat)} style={{ ...catItem, color: categoriaActiva === cat ? '#004aad' : '#555', fontWeight: categoriaActiva === cat ? 'bold' : 'normal', borderBottom: categoriaActiva === cat ? '3px solid #004aad' : '3px solid transparent' }}>
                {cat}
              </span>
            ))}
          </div>

          <div style={{ padding: '0 40px' }}>
            {vistaActual === 'inicio' && (
              <>
                <div style={{ ...bannerStyle, backgroundColor: banners[indexBanner].color }}>
                  <div style={bannerContent}>
                    <h1 style={{ fontSize: '2.5rem' }}>{banners[indexBanner].texto}</h1>
                    <p>{banners[indexBanner].sub}</p>
                    <button style={btnComprar}>VER OFERTAS</button>
                  </div>
                </div>

                <h3>{categoriaActiva === 'Todas' ? 'Productos Disponibles' : `Resultados en ${categoriaActiva}`}</h3>
                <div style={productGrid}>
                  {productosFiltrados.map(p => (
                    <div key={p.id} style={productCard}>
                      <div style={imgContainer}>
                        {p.imagen_url ? (
                          <img src={`http://localhost:3001/uploads/${p.imagen_url}`} alt={p.nombre} style={productImg} />
                        ) : (
                          <span style={{fontSize: '30px'}}>💊</span>
                        )}
                      </div>
                      <h4 style={{margin: '10px 0 5px 0'}}>{p.nombre}</h4>
                      <p style={{fontSize: '12px', color: '#777', marginBottom: '10px'}}>{p.categoria}</p>
                      <p style={priceText}>S/ {p.precio}</p>
                      <button onClick={() => agregarAlCarrito(p)} style={btnAddCart}>Añadir</button>
                      {usuario.rol === 'admin' && (
                        <div style={{display: 'flex', gap: '5px', marginTop: '10px'}}>
                          <button onClick={() => prepararEdicion(p)} style={btnEdit}>✏️</button>
                          <button onClick={() => eliminarProducto(p.id)} style={btnDelete}>🗑️</button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </>
            )}

            {vistaActual === 'inventario' && (
              <div style={{ marginTop: '30px', paddingBottom: '40px' }}>
                <div style={cardForm}>
                  <h2 style={{color: '#004aad'}}>
                     {editando ? "📝 Editar Producto" : (fase === 1 ? "📦 Paso 1: Datos" : "📊 Paso 2: Inventario")}
                  </h2>
                  <hr />
                  {fase === 1 ? (
                    <div style={{marginTop: '20px'}}>
                      <label style={labelStyle}>Nombre Comercial</label>
                      <input name="nombre" value={nuevoProd.nombre} onChange={manejarCambio} style={inputStyle} />
                      <label style={labelStyle}>Categoría</label>
                      <select name="categoria" value={nuevoProd.categoria} onChange={manejarCambio} style={inputStyle}>
                        {categorias.filter(c => c !== 'Todas').map(c => <option key={c} value={c}>{c}</option>)}
                      </select>
                      <label style={labelStyle}>Precio de Venta (S/)</label>
                      <input name="precio" type="number" value={nuevoProd.precio} onChange={manejarCambio} style={inputStyle} />
                      <label style={labelStyle}>Imagen del Producto {editando && "(Dejar vacío para mantener actual)"}</label>
                      <input type="file" onChange={(e) => setArchivoFoto(e.target.files[0])} style={inputStyle} accept="image/*" />
                      <button onClick={() => setFase(2)} style={btnPrimary}>Siguiente Paso</button>
                      {editando && <button onClick={() => {setEditando(false); setVistaActual('inicio');}} style={{...btnSecondary, width: '100%', marginTop: '10px'}}>Cancelar</button>}
                    </div>
                  ) : (
                    <div style={{marginTop: '20px'}}>
                      <label style={labelStyle}>Stock Actual</label>
                      <input name="stock_actual" type="number" value={nuevoProd.stock_actual} onChange={manejarCambio} style={inputStyle} />
                      <label style={labelStyle}>Stock Mínimo (Alerta)</label>
                      <input name="stock_minimo" type="number" value={nuevoProd.stock_minimo} onChange={manejarCambio} style={inputStyle} />
                      <div style={{display: 'flex', gap: '10px'}}>
                        <button onClick={() => setFase(1)} style={btnSecondary}>Atrás</button>
                        <button onClick={guardarProducto} style={btnSuccess}>{editando ? "Actualizar" : "Guardar"}</button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* --- FOOTER INTEGRADO --- */}
      <footer style={footerMain}>
        <div style={footerNewsletter}>
          <div style={{maxWidth: '1200px', margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '20px'}}>
            <h3 style={{margin: 0, color: '#004aad'}}>Recibe ofertas exclusivas en Huánuco</h3>
            <form onSubmit={manejarSuscripcion} style={{display: 'flex', gap: '10px', flex: 1, justifyContent: 'flex-end'}}>
              <input 
                type="email" 
                placeholder="Ingresa tu correo real" 
                style={newsInput} 
                required 
                value={emailSuscripcion}
                onChange={(e) => setEmailSuscripcion(e.target.value)}
              />
              <button type="submit" style={btnNews}>SUSCRIBIRME</button>
            </form>
          </div>
        </div>

        <div style={footerLinksContainer}>
          <div style={footerColumn}>
            <div style={{display:'flex', alignItems:'center', gap:'10px', marginBottom:'15px'}}>
               <div style={{...logoIcon, fontSize:'14px'}}>NS</div>
               <h3 style={{margin:0}}>Nova Salud</h3>
            </div>
            <p style={footerP}>Cuidando tu salud y la de tu familia en la ciudad de Huánuco. Calidad y confianza en cada producto.</p>
          </div>

          <div style={footerColumn}>
            <h4 style={{marginBottom: '15px'}}>Atención al Cliente</h4>
            <p style={footerP}>📍 Jr. Dos de Mayo #123, Huánuco</p>
            <p style={footerP}>📞 (062) 512345</p>
            <p style={footerP}>📧 contacto@novasalud.pe</p>
            <p style={footerP}>⏰ Lun - Sáb: 8:00 AM - 10:00 PM</p>
          </div>

          <div style={footerColumn}>
            <h4 style={{marginBottom: '15px'}}>Síguenos</h4>
            <div style={{display: 'flex', gap: '12px'}}>
              <a href="https://facebook.com" target="_blank" rel="noreferrer" style={socialIcon}>FB</a>
              <a href="https://instagram.com" target="_blank" rel="noreferrer" style={socialIcon}>IG</a>
              <a href="https://tiktok.com" target="_blank" rel="noreferrer" style={socialIcon}>TK</a>
              <a href="https://wa.me/51999999999" target="_blank" rel="noreferrer" style={socialIcon}>WA</a>
            </div>
          </div>
        </div>
        <div style={footerBottom}>
          © 2026 Nova Salud Boticas - Todos los derechos reservados.
        </div>
      </footer>

      {/* --- MODALES --- */}
      {mostrarCarrito && (
        <div style={modalOverlay}>
          <div style={cartModal}>
            <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
              <h2 style={{margin: 0, color: '#004aad'}}>🛒 Tu Pedido</h2>
              <button onClick={() => setMostrarCarrito(false)} style={btnClose}>✕</button>
            </div>
            <hr style={{margin: '15px 0'}} />
            <div style={{maxHeight: '350px', overflowY: 'auto'}}>
              {carrito.length === 0 ? (
                <p style={{textAlign: 'center', color: '#777'}}>Tu carrito está vacío.</p>
              ) : (
                carrito.map(item => (
                  <div key={item.id} style={cartItem}>
                    <div style={{flex: 1}}>
                      <strong style={{fontSize: '14px'}}>{item.nombre}</strong>
                      <div style={{fontSize: '12px', color: '#666'}}>Cantidad: {item.cantidad}</div>
                    </div>
                    <div style={{fontWeight: 'bold', marginRight: '10px'}}>S/ {(item.precio * item.cantidad).toFixed(2)}</div>
                    <button onClick={() => eliminarDelCarrito(item.id)} style={btnRemove}>🗑️</button>
                  </div>
                ))
              )}
            </div>
            {carrito.length > 0 && (
              <div style={{marginTop: '20px', borderTop: '2px solid #eee', paddingTop: '15px'}}>
                <div style={{display: 'flex', justifyContent: 'space-between', fontSize: '18px', fontWeight: 'bold', marginBottom: '15px'}}>
                  <span>Total:</span>
                  <span style={{color: '#004aad'}}>S/ {totalCarrito.toFixed(2)}</span>
                </div>
                <button onClick={() => {setMostrarCarrito(false); setMostrarPago(true);}} style={btnSuccessFull}>IR A PAGAR</button>
              </div>
            )}
          </div>
        </div>
      )}

      {mostrarPago && (
        <div style={modalOverlay}>
          <div style={paymentModal}>
            <h2 style={{color: '#004aad', textAlign: 'center'}}>Finalizar Compra</h2>
            <p style={{textAlign: 'center', marginBottom: '20px'}}>Monto a pagar: <strong>S/ {totalCarrito.toFixed(2)}</strong></p>
            <div style={{display: 'flex', flexDirection: 'column', gap: '10px'}}>
              <button onClick={() => {alert("Pago con Tarjeta exitoso"); setCarrito([]); setMostrarPago(false);}} style={payOptionBtn}>💳 Tarjeta de Crédito/Débito</button>
              <button onClick={() => {alert("Transferencia Yape/Plin recibida"); setCarrito([]); setMostrarPago(false);}} style={payOptionBtn}>📱 Yape / Plin</button>
              <button onClick={() => {alert("Pedido registrado para pago en tienda"); setCarrito([]); setMostrarPago(false);}} style={payOptionBtn}>💵 Pago en Efectivo (Huánuco)</button>
            </div>
            <button onClick={() => setMostrarPago(false)} style={{...btnSecondary, width: '100%', marginTop: '15px'}}>Cancelar</button>
          </div>
        </div>
      )}
    </div>
  );
}

// --- ESTILOS ---
const loginBg = { height: '100vh', display: 'flex', justifyContent: 'center', alignItems: 'center', backgroundColor: '#004aad' };
const loginCard = { background: 'white', padding: '40px', borderRadius: '15px', textAlign: 'center', width: '300px' };
const sidebarStyle = { width: '240px', backgroundColor: '#002b5c', color: 'white', display: 'flex', flexDirection: 'column', height: '100vh', position: 'sticky', top: 0 };
const logoContainer = { padding: '30px 20px', display: 'flex', alignItems: 'center', gap: '10px', background: '#001f42' };
const logoIcon = { background: '#ffcc00', color: '#002b5c', padding: '5px 10px', borderRadius: '8px', fontWeight: 'bold' };
const navItem = { padding: '15px 25px', cursor: 'pointer', transition: '0.3s' };
const navActive = { ...navItem, backgroundColor: '#004aad', borderLeft: '5px solid #ffcc00' };
const navLogout = { ...navItem, color: '#ff7675', marginTop: 'auto' };
const topInfoBar = { backgroundColor: '#004aad', color: 'white', textAlign: 'center', padding: '8px', fontSize: '12px' };
const headerStyle = { display: 'flex', alignItems: 'center', padding: '20px 40px', gap: '30px', backgroundColor: 'white', borderBottom: '1px solid #eee' };
const brandArea = { fontSize: '24px', whiteSpace: 'nowrap' };
const brandName = { backgroundColor: '#004aad', color: 'white', padding: '2px 8px', borderRadius: '5px', fontWeight: 'bold' };
const searchWrapper = { flex: 1, display: 'flex' };
const searchBar = { flex: 1, padding: '12px 20px', borderRadius: '25px 0 0 25px', border: '1px solid #ddd', outline: 'none' };
const searchIconBtn = { background: '#f8f9fa', border: '1px solid #ddd', borderLeft: 'none', padding: '0 20px', borderRadius: '0 25px 25px 0' };
const headerIcons = { display: 'flex', gap: '20px', fontSize: '13px', alignItems: 'center' };
const iconItem = { whiteSpace: 'nowrap' };
const cartIcon = { position: 'relative', fontSize: '24px', cursor: 'pointer', display: 'flex', alignItems: 'center' };
const cartBadge = { position: 'absolute', top: '-8px', right: '-10px', background: '#ffcc00', color: '#002b5c', fontSize: '10px', padding: '2px 6px', borderRadius: '50%', fontWeight: 'bold' };
const modalOverlay = { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.6)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 };
const cartModal = { backgroundColor: 'white', padding: '25px', borderRadius: '15px', width: '400px', boxShadow: '0 10px 30px rgba(0,0,0,0.3)' };
const paymentModal = { ...cartModal, width: '350px' };
const btnClose = { background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer', color: '#999' };
const cartItem = { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid #eee' };
const btnRemove = { background: 'none', border: 'none', cursor: 'pointer', fontSize: '16px' };
const payOptionBtn = { padding: '15px', borderRadius: '10px', border: '1px solid #ddd', background: '#f9f9f9', cursor: 'pointer', textAlign: 'left', fontSize: '14px', fontWeight: 'bold', transition: '0.2s' };
const categoryBar = { display: 'flex', justifyContent: 'center', gap: '20px', padding: '10px', background: '#fdfdfd', borderBottom: '1px solid #eee' };
const catItem = { padding: '10px 15px', cursor: 'pointer', fontSize: '14px', transition: '0.3s' };
const bannerStyle = { height: '300px', borderRadius: '20px', margin: '20px 0', display: 'flex', alignItems: 'center', color: 'white', transition: '0.5s' };
const bannerContent = { padding: '0 60px' };
const btnComprar = { marginTop: '15px', padding: '10px 25px', borderRadius: '20px', border: 'none', background: 'white', color: '#004aad', fontWeight: 'bold' };
const productGrid = { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '20px', marginTop: '20px', paddingBottom: '40px' };
const productCard = { border: '1px solid #eee', padding: '15px', borderRadius: '15px', textAlign: 'center', backgroundColor: 'white', transition: '0.3s' };
const imgContainer = { height: '120px', background: '#f8f9fa', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '10px', overflow: 'hidden' };
const productImg = { width: '100%', height: '100%', objectFit: 'contain' };
const priceText = { fontSize: '18px', fontWeight: 'bold', color: '#004aad' };
const btnAddCart = { width: '100%', padding: '8px', borderRadius: '8px', border: 'none', background: '#ffcc00', fontWeight: 'bold', marginTop: '10px', cursor: 'pointer' };
const cardForm = { background: 'white', padding: '30px', borderRadius: '15px', boxShadow: '0 4px 10px rgba(0,0,0,0.05)' };
const labelStyle = { display: 'block', marginBottom: '5px', fontWeight: 'bold' };
const inputStyle = { width: '100%', padding: '12px', marginBottom: '15px', borderRadius: '8px', border: '1px solid #ccc', boxSizing: 'border-box' };
const btnPrimary = { width: '100%', padding: '12px', background: '#004aad', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer' };
const btnSecondary = { ...btnPrimary, background: '#95a5a6', width: 'auto' };
const btnSuccess = { ...btnPrimary, background: '#27ae60', width: 'auto' };
const btnSuccessFull = { ...btnPrimary, background: '#27ae60' };
const btnEdit = { flex: 1, padding: '8px', background: '#3498db', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer' };
const btnDelete = { flex: 1, padding: '8px', background: '#e74c3c', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer' };

// ESTILOS NUEVOS FOOTER
const footerMain = { backgroundColor: '#002b5c', color: 'white' };
const footerNewsletter = { backgroundColor: '#ffcc001a', padding: '40px 0', borderTop: '4px solid #ffcc00' };
const newsInput = { padding: '12px 20px', borderRadius: '25px', border: '1px solid #ddd', width: '280px', outline: 'none' };
const btnNews = { padding: '12px 25px', borderRadius: '25px', border: 'none', backgroundColor: '#004aad', color: 'white', cursor: 'pointer', fontWeight: 'bold' };
const footerLinksContainer = { display: 'flex', justifyContent: 'space-between', padding: '60px 40px', flexWrap: 'wrap', gap: '40px', maxWidth: '1200px', margin: '0 auto' };
const footerColumn = { flex: 1, minWidth: '250px' };
const footerP = { fontSize: '14px', color: '#bdc3c7', margin: '8px 0', lineHeight: '1.6' };
const socialIcon = { color: 'white', textDecoration: 'none', background: '#004aad', padding: '10px', borderRadius: '50%', fontSize: '12px', width: '38px', height: '38px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', transition: '0.3s' };
const footerBottom = { textAlign: 'center', padding: '25px', fontSize: '13px', borderTop: '1px solid #ffffff1a', backgroundColor: '#001f42' };

export default App;