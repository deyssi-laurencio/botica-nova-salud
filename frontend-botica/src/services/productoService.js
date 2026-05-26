// CORRECCIÓN: Cambiado de 5000 a 3001 para que conecte con tu servidor real
const API_URL = 'http://localhost:3001/api';

const ventaService = {
  registrarVenta: async (datosVenta) => {
    try {
      const response = await fetch(`${API_URL}/ventas`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(datosVenta),
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.mensaje || 'Error al registrar la venta en el servidor');
      }
      
      return await response.json();
    } catch (error) {
      console.error('Error en ventaService:', error);
      throw error;
    }
  }
};

export default ventaService;