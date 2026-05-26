import React, { useState } from 'react';
import API from '../services/api';

const Login = ({ alIniciarSesion }) => {
  const [esRegistro, setEsRegistro] = useState(false);
  const [correo, setCorreo] = useState('');
  const [password, setPassword] = useState('');
  const [nombre, setNombre] = useState('');
  const [rol, setRol] = useState('personal de venta');
  const [imagen, setImagen] = useState(null);
  const [mensaje, setMensaje] = useState({ texto: '', tipo: '' });

  const manejarEnvio = async (e) => {
    e.preventDefault();
    setMensaje({ texto: '', tipo: '' });

    try {
      if (esRegistro) {
        // REGISTRAR USUARIO (Usa FormData por la imagen)
        const formData = new FormData();
        formData.append('nombre', nombre);
        formData.append('correo', correo);
        formData.append('password', password);
        formData.append('rol', rol);
        if (imagen) formData.append('imagen', imagen);

        const res = await API.post('/usuarios/registrar', formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        
        setMensaje({ texto: '¡Usuario registrado! Ahora puedes iniciar sesión.', tipo: 'exito' });
        setEsRegistro(false);
      } else {
        // INICIAR SESIÓN (LOGIN)
        const res = await API.post('/login', { correo, password });
        
        if (res.data.success) {
          // Guardamos los datos del usuario en el navegador
          localStorage.setItem('usuario_sesion', JSON.stringify(res.data.usuario));
          // Avisamos a la App principal que el usuario ingresó
          alIniciarSesion(res.data.usuario);
        }
      }
    } catch (error) {
      const errorMsg = error.response?.data?.mensaje || error.response?.data || 'Ocurrió un error en el servidor';
      setMensaje({ texto: errorMsg, tipo: 'error' });
    }
  };

  return (
    <div style={{ maxWidth: '400px', margin: '80px auto', padding: '30px', backgroundColor: '#fff', borderRadius: '8px', boxShadow: '0 4px 12px rgba(0,0,0,0.1)', fontFamily: 'Arial' }}>
      <div style={{ textAlign: 'center', marginBottom: '20px' }}>
        <h2 style={{ color: '#002b5c', margin: 0 }}>➕ Nova Salud</h2>
        <p style={{ color: '#666' }}>{esRegistro ? 'Crear una nueva cuenta de trabajador' : 'Control de Accesos al Sistema'}</p>
      </div>

      {mensaje.texto && (
        <div style={{ padding: '10px', marginBottom: '15px', borderRadius: '4px', textAlign: 'center', backgroundColor: mensaje.tipo === 'exito' ? '#e6f4ea' : '#fce8e6', color: mensaje.tipo === 'exito' ? '#137333' : '#c5221f', fontWeight: 'bold' }}>
          {mensaje.texto}
        </div>
      )}

      <form onSubmit={manejarEnvio}>
        {esRegistro && (
          <div style={{ marginBottom: '15px' }}>
            <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Nombre Completo:</label>
            <input type="text" style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #ccc' }} value={nombre} onChange={(e) => setNombre(e.target.value)} required />
          </div>
        )}

        <div style={{ marginBottom: '15px' }}>
          <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Correo Electrónico:</label>
          <input type="email" style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #ccc' }} value={correo} onChange={(e) => setCorreo(e.target.value)} required />
        </div>

        <div style={{ marginBottom: '15px' }}>
          <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Contraseña:</label>
          <input type="password" style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #ccc' }} value={password} onChange={(e) => setPassword(e.target.value)} required />
        </div>

        {esRegistro && (
          <>
            <div style={{ marginBottom: '15px' }}>
              <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Rol asignado:</label>
              <select style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #ccc' }} value={rol} onChange={(e) => setRol(e.target.value)}>
                <option value="personal de venta">Personal de Venta</option>
                <option value="administrador">Administrador</option>
              </select>
            </div>

            <div style={{ marginBottom: '20px' }}>
              <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Foto de Perfil:</label>
              <input type="file" accept="image/*" onChange={(e) => setImagen(e.target.files[0])} />
            </div>
          </>
        )}

        <button type="submit" style={{ width: '100%', padding: '10px', backgroundColor: '#002b5c', color: '#white', fontWeight: 'bold', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
          {esRegistro ? 'Registrar Trabajador' : 'Ingresar al Sistema'}
        </button>
      </form>

      <div style={{ textAlign: 'center', marginTop: '20px' }}>
        <button onClick={() => setEsRegistro(!esRegistro)} style={{ background: 'none', border: 'none', color: '#004aad', cursor: 'pointer', textDecoration: 'underline' }}>
          {esRegistro ? '¿Ya tienes cuenta? Inicia Sesión' : '¿Trabajador nuevo? Registrate aquí'}
        </button>
      </div>
    </div>
  );
};

export default Login;