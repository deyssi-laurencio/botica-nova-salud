import React, { useEffect, useState } from 'react';
import API from '../services/api';

const HistorialVentas = () => {
  const [ventas, setVentas] = useState([]);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    const obtenerDatos = async () => {
      try {
        // Tu backend ya trae el nombre del producto listo con el JOIN, 
        // así que solo llamamos al historial de ventas.
        const resVentas = await API.get('/ventas/historial');
        setVentas(resVentas.data || []);
      } catch (error) {
        console.error("Error al cargar el historial:", error);
      } finally {
        setCargando(false);
      }
    };

    obtenerDatos();
  }, []);

  if (cargando) {
    return <p style={{ textAlign: 'center', padding: '20px' }}>⏳ Cargando historial de ventas...</p>;
  }

  return (
    <div>
      <h2>💰 Historial de Ventas - Nova Salud</h2>
      <p style={{ color: '#666' }}>Registro cronológico de todas las salidas y boletas procesadas en el sistema.</p>
      <hr />

      <div style={{ marginTop: '20px', backgroundColor: '#ffffff', padding: '20px', borderRadius: '8px', border: '1px solid #dee2e6' }}>
        <h3>📋 Registro de Operaciones</h3>
        
        {ventas.length === 0 ? (
          <p style={{ color: '#888', textAlign: 'center', padding: '20px' }}>No hay ventas registradas en la base de datos todavía.</p>
        ) : (
          <table border="1" cellPadding="10" style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead style={{ backgroundColor: '#002b5c', color: 'white' }}>
              <tr>
                <th>ID Venta</th>
                <th>Fecha y Hora</th>
                <th>Medicamento / Producto</th>
                <th>Cantidad</th>
                <th>Método de Pago</th>
                <th>Total Pagado</th>
                <th>Estado</th>
              </tr>
            </thead>
            <tbody style={{ color: '#333' }}>
              {ventas.map((v) => (
                <tr key={v.id} style={{ borderBottom: '1px solid #dee2e6' }}>
                  <td># {v.id}</td>
                  <td>{v.fecha_venta ? new Date(v.fecha_venta).toLocaleString('es-PE') : 'Reciente'}</td>
                  {/* AQUÍ LA CORRECCIÓN: Leemos directamente la columna 'producto' que envía el backend */}
                  <td><strong>{v.producto || 'Producto Desconocido'}</strong></td>
                  <td>{v.cantidad} u.</td>
                  <td>
                    <span style={{
                      backgroundColor: '#e9ecef',
                      padding: '3px 8px',
                      borderRadius: '12px',
                      fontSize: '13px'
                    }}>
                      {v.metodo_pago || 'Efectivo'}
                    </span>
                  </td>
                  <td style={{ fontWeight: 'bold', color: '#28a745' }}>
                    S/. {parseFloat(v.total).toFixed(2)}
                  </td>
                  <td>
                    <span style={{
                      color: 'white',
                      backgroundColor: v.estado === 'Cancelado' ? '#d9534f' : '#5cb85c',
                      padding: '3px 8px',
                      borderRadius: '4px',
                      fontSize: '12px',
                      fontWeight: 'bold'
                    }}>
                      {v.estado || 'Completado'}
                    </span>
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

export default HistorialVentas;