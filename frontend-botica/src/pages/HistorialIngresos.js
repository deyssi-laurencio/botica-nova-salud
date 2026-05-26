import React, { useEffect, useState } from 'react';
import API from '../services/api';

const HistorialIngresos = () => {
  const [ingresos, setIngresos] = useState([]);
  const [cargando, setCargando] = useState(true);

  const cargarHistorial = async () => {
    try {
      setCargando(true);
      // CORRECCIÓN: Apuntamos a la ruta exacta configurada en tu backend renovado
      const res = await API.get('/ingresos/historial'); 
      setIngresos(res.data || []);
    } catch (error) {
      console.error("Error al obtener el historial de almacén:", error);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarHistorial();
  }, []);

  return (
    <div>
      <h2>📋 Control de Ingresos Recientes - Almacén</h2>
      <p style={{ color: '#666' }}>Historial técnico de reabastecimiento y entrada de nuevos lotes a la base de datos.</p>
      <hr />

      <div style={{ marginTop: '20px', backgroundColor: '#fff', padding: '20px', borderRadius: '8px', border: '1px solid #dee2e6' }}>
        
        {cargando ? (
          <p style={{ textAlign: 'center', color: '#666' }}>Consultando base de datos...</p>
        ) : ingresos.length === 0 ? (
          <p style={{ textAlign: 'center', color: '#999' }}>No se registran movimientos de entrada recientes.</p>
        ) : (
          <table border="1" cellPadding="10" style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead style={{ backgroundColor: '#002b5c', color: 'white' }}>
              <tr>
                <th>Código Ingreso</th>
                <th>Fecha de Registro</th>
                <th>Medicamento / Fármaco</th>
                <th>Categoría</th>
                <th>Cantidad Ingresada</th>
                <th>Registrado Por</th>
              </tr>
            </thead>
            <tbody>
              {ingresos.map((i) => (
                <tr key={i.id}>
                  <td># {i.id}</td>
                  <td>
                    {i.fecha_ingreso 
                      ? new Date(i.fecha_ingreso).toLocaleString('es-PE') 
                      : 'Fecha no registrada'}
                  </td>
                  {/* Ahora leemos directamente 'producto' y 'categoria' que vienen del JOIN del Backend */}
                  <td><strong>{i.producto || `Medicamento asignado (#${i.id_producto})`}</strong></td>
                  <td>
                    <span style={{ backgroundColor: '#f1f3f5', padding: '4px 8px', borderRadius: '4px', fontSize: '13px' }}>
                      {i.categoria || 'General'}
                    </span>
                  </td>
                  <td style={{ color: '#004aad', fontWeight: 'bold' }}>
                    +{i.cantidad} unidades
                  </td>
                  {/* Si el usuario de la sesión existe muestra el nombre, si no, usa el string por defecto */}
                  <td>
                    👤 {i.responsable || 'Administrador General'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default HistorialIngresos;