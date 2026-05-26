import React, { useState } from 'react';
import Sidebar from './components/Sidebar';
import Login from './components/Login'; 
import Footer from './components/Footer'; // Tu componente Footer nativo
import Inicio from './pages/Inicio';
import CatalogoProductos from './pages/CatalogoProductos'; 
import Inventario from './pages/Inventario';
import HistorialVentas from './pages/HistorialVentas';
import HistorialIngresos from './pages/HistorialIngresos';
import Perfil from './pages/Perfil';

function App() {
  const [usuario, setUsuario] = useState(() => {
    const sesionGuardada = localStorage.getItem('usuario_sesion');
    return sesionGuardada ? JSON.parse(sesionGuardada) : { 
      id: 1, 
      nombre: "Deyssi Laurencio Aquino", 
      correo: "deyssiaquino502@gmail.com",
      rol: "administrador", 
      imagen_url: "uploads/1779149068422.jpeg" 
    };
  });
  
  const [vistaActual, setVistaActual] = useState('inicio');
  const [editando, setEditando] = useState(false);
  
  // Estado para el formulario del Newsletter de tu Footer
  const [emailSuscripcion, setEmailSuscripcion] = useState('');

  const manejarSuscripcion = (e) => {
    e.preventDefault();
    alert(`🎉 ¡Gracias por suscribirte con: ${emailSuscripcion}! Recibirás ofertas exclusivas de Huánuco.`);
    setEmailSuscripcion('');
  };

  if (!usuario) {
    return (
      <Login 
        alIniciarSesion={(usuarioLogueado) => {
          localStorage.setItem('usuario_sesion', JSON.stringify(usuarioLogueado));
          setUsuario(usuarioLogueado);
        }} 
      />
    );
  }

  const renderVista = () => {
    switch (vistaActual) {
      case 'inicio': return <Inicio />;
      case 'catalogo': return <CatalogoProductos />;
      case 'inventario':
        if (usuario.rol !== 'administrador') {
          return <p style={{ padding: '20px', color: 'red', fontWeight: 'bold' }}>⚠️ Módulo restringido.</p>;
        }
        return <Inventario />;
      case 'ventas': return <HistorialVentas />;
      case 'ingresos': return <HistorialIngresos />;
      case 'perfil': return <Perfil usuario={usuario} setUsuario={setUsuario} />;
      default: return <Inicio />;
    }
  };

  // OBJETO DE ESTILOS PROFESIONALES PARA PASARLE A TU COMPONENTE FOOTER
  const estilosFooter = {
    footerMain: { backgroundColor: '#ffffff', borderTop: '1px solid #eef2f3', marginTop: 'auto', width: '100%' },
    footerNewsletter: { backgroundColor: '#f4f9ff', padding: '20px 40px', borderBottom: '1px solid #e2eeff' },
    newsInput: { padding: '10px 15px', borderRadius: '5px', border: '1px solid #b3d4fc', width: '260px', outline: 'none' },
    btnNews: { padding: '10px 20px', backgroundColor: '#004aad', color: 'white', border: 'none', borderRadius: '5px', fontWeight: 'bold', cursor: 'pointer' },
    footerLinksContainer: { display: 'flex', justifyContent: 'space-between', padding: '40px', flexWrap: 'wrap', gap: '30px', maxWidth: '1200px', margin: '0 auto' },
    footerColumn: { flex: '1', minWidth: '250px' },
    footerP: { color: '#666', fontSize: '14px', margin: '6px 0', lineHeight: '1.5' },
    socialIcon: { display: 'inline-block', backgroundColor: '#004aad', color: 'white', width: '32px', height: '32px', borderRadius: '50%', textDecoration: 'none', textAlign: 'center', lineHeight: '32px', fontSize: '12px', fontWeight: 'bold' },
    footerBottom: { backgroundColor: '#001b3a', color: '#a0b2c6', textAlign: 'center', padding: '15px', fontSize: '13px' },
    logoIcon: { backgroundColor: '#004aad', color: 'white', padding: '6px 8px', borderRadius: '4px', fontWeight: 'bold' }
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: '#f4f6f9', fontFamily: 'Arial, sans-serif' }}>
      
      <Sidebar 
        usuario={usuario} 
        vistaActual={vistaActual} 
        setVistaActual={setVistaActual} 
        setEditando={setEditando}
        setUsuario={setUsuario}
      />
      
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
        
        <div style={{ flex: 1, padding: '30px', overflowY: 'auto' }}>
          {renderVista()}
        </div>

        {/* PASAMOS TUS PROPS COMPLETAS AL FOOTER */}
        <Footer 
          manejarSuscripcion={manejarSuscripcion}
          emailSuscripcion={emailSuscripcion}
          setEmailSuscripcion={setEmailSuscripcion}
          {...estilosFooter}
        />
        
      </div>
    </div>
  );
}

export default App;