import React from 'react';

function Sidebar({
  usuario,
  vistaActual,
  setVistaActual,
  setEditando,
  setUsuario
}) {

  // URL Base del backend para cargar las imágenes que sube Multer
  const URL_BACKEND = 'http://localhost:5000/';

  const sidebarStyle = {
    width: '240px',
    backgroundColor: '#002b5c',
    color: 'white',
    display: 'flex',
    flexDirection: 'column',
    height: '100vh',
    position: 'sticky',
    top: 0
  };

  const logoContainer = {
    padding: '20px',
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    background: '#001f42'
  };

  const logoIcon = {
    background: '#ffcc00',
    color: '#002b5c',
    padding: '5px 10px',
    borderRadius: '8px',
    fontWeight: 'bold'
  };

  const navItem = {
    padding: '15px 25px',
    cursor: 'pointer',
    transition: '0.3s'
  };

  const navActive = {
    ...navItem,
    backgroundColor: '#004aad',
    borderLeft: '5px solid #ffcc00'
  };

  const navLogout = {
    ...navItem,
    color: '#ff7675',
    marginTop: 'auto'
  };

  // Función para cerrar sesión limpiando memorias
  const manejarCerrarSesion = () => {
    localStorage.removeItem('usuario_sesion'); // Limpia la persistencia
    setUsuario(null); // Devuelve la app al estado de login
  };

  return (
    <div style={sidebarStyle}>

      {/* PERFIL DINÁMICO */}
      <div style={{
        padding: '20px',
        background: '#001f42',
        borderBottom: '1px solid rgba(255,255,255,0.1)',
        textAlign: 'center'
      }}>
        <img
          src={
            usuario?.imagen_url 
              ? `${URL_BACKEND}${usuario.imagen_url}` 
              : "https://cdn-icons-png.flaticon.com/512/3135/3135715.png"
          } 
          alt="perfil"
          style={{
            width: '70px',
            height: '70px',
            borderRadius: '50%',
            marginBottom: '10px',
            border: '3px solid #ffcc00',
            objectFit: 'cover'
          }}
        />

        <h3 style={{ margin: '0', fontSize: '16px' }}>
          {usuario?.nombre || "Invitado"}
        </h3>

        <p style={{ margin: '5px 0 0 0', fontSize: '13px', color: '#ccc', textTransform: 'capitalize' }}>
          {usuario?.rol || "Sin rol"}
        </p>
      </div>

      {/* LOGO */}
      <div style={logoContainer}>
        <div style={logoIcon}>NS</div>
        <h2 style={{ fontSize: '1.2rem', margin: 0 }}>
          Nova Salud
        </h2>
      </div>

      {/* MENU DE NAVEGACIÓN */}
      <nav style={{ marginTop: '20px', flex: 1, display: 'flex', flexDirection: 'column' }}>

        <div
          onClick={() => {
            setVistaActual('inicio');
            if (setEditando) setEditando(false);
          }}
          style={vistaActual === 'inicio' ? navActive : navItem}
        >
          {"🏠 Inicio"}
        </div>

        <div
          onClick={() => {
            setVistaActual('catalogo');
            if (setEditando) setEditando(false);
          }}
          style={vistaActual === 'catalogo' ? navActive : navItem}
        >
          {"💊 Catálogo Productos"}
        </div>

        {/* CORRECCIÓN: Compara contra 'administrador' de manera exacta */}
        {usuario?.rol === 'administrador' && (
          <div
            onClick={() => {
              setVistaActual('inventario');
              if (setEditando) setEditando(false);
            }}
            style={vistaActual === 'inventario' ? navActive : navItem}
          >
            {"📦 Registro Productos"}
          </div>
        )}

        <div
          onClick={() => {
            setVistaActual('ventas');
            if (setEditando) setEditando(false);
          }}
          style={vistaActual === 'ventas' ? navActive : navItem}
        >
          {"💰 Historial Ventas"}
        </div>

        <div
          onClick={() => {
            setVistaActual('ingresos');
            if (setEditando) setEditando(false);
          }}
          style={vistaActual === 'ingresos' ? navActive : navItem}
        >
          {"📥 Ingresos Productos"}
        </div>

        <div
          onClick={() => {
            setVistaActual('perfil');
            if (setEditando) setEditando(false);
          }}
          style={vistaActual === 'perfil' ? navActive : navItem}
        >
          {"👤 Perfil"}
        </div>

        <div
          onClick={manejarCerrarSesion}
          style={navLogout}
        >
          {"🚪 Cerrar Sesión"}
        </div>

      </nav>
    </div>
  );
}

export default Sidebar;