import React from 'react';

const Perfil = ({ usuario }) => {
  const URL_BACKEND = 'http://localhost:5000/';

  return (
    <div style={{ maxWidth: '600px', margin: '0 auto', padding: '20px', fontFamily: 'Arial' }}>
      <h2 style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        👤 Perfil de Usuario - Sistema Nova Salud
      </h2>
      <p style={{ color: '#666' }}>Información de la cuenta activa y privilegios asignados en la botica.</p>
      <hr style={{ border: '0', borderTop: '1px solid #dee2e6', marginBottom: '30px' }} />

      <div style={{ 
        display: 'flex', 
        gap: '30px', 
        backgroundColor: '#fff', 
        padding: '25px', 
        borderRadius: '8px', 
        boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
        border: '1px solid #dee2e6', 
        alignItems: 'center' 
      }}>
        
        {/* Foto de Perfil Dinámica */}
        <div>
          <img 
            src={
              usuario?.imagen_url 
                ? `${URL_BACKEND}${usuario.imagen_url}` 
                : "https://cdn-icons-png.flaticon.com/512/3135/3135715.png"
            } 
            alt="Avatar" 
            style={{ width: '120px', height: '120px', borderRadius: '50%', objectFit: 'cover', border: '3px solid #002b5c' }}
          />
        </div>

        {/* Detalles del Trabajador */}
        <div style={{ flex: 1 }}>
          <h3 style={{ margin: '0 0 5px 0', color: '#002b5c', fontSize: '22px' }}>
            {usuario?.nombre || 'Administrador Nova'}
          </h3>
          
          <span style={{ 
            backgroundColor: '#e06666', 
            color: 'white', 
            padding: '4px 12px', 
            borderRadius: '20px', 
            fontSize: '12px', 
            fontWeight: 'bold',
            display: 'inline-block',
            marginBottom: '15px',
            textTransform: 'uppercase'
          }}>
            {usuario?.rol || 'administrador'}
          </span>

          <div style={{ fontSize: '15px', color: '#333' }}>
            <p style={{ margin: '6px 0' }}><strong>Código de Empleado:</strong> # {usuario?.id || '1'}</p>
            <p style={{ margin: '6px 0' }}><strong>Correo Electrónico:</strong> {usuario?.correo || 'correo@novasalud.com'}</p>
          </div>
        </div>
      </div>

      {/* Panel de Permisos */}
      <div style={{ marginTop: '25px', backgroundColor: '#fff', padding: '20px', borderRadius: '8px', border: '1px solid #dee2e6', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>
        <h4 style={{ marginTop: 0, color: '#002b5c' }}>Nivel de Accesos en Sistema:</h4>
        <ul style={{ margin: 0, paddingLeft: '20px', color: '#333', lineHeight: '1.6' }}>
          <li>Acceso completo al módulo de <strong>Registro de Productos</strong>.</li>
          <li>Monitoreo técnico del <strong>Control de Ingresos de Almacén</strong>.</li>
          <li>Gestión y altas de nuevas cuentas de personal.</li>
        </ul>
      </div>
    </div>
  );
};

export default Perfil;