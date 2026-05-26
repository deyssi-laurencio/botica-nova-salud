import axios from 'axios';

// Apuntamos a la ruta exacta que declaraste en tu index.js de Express
const registrarVenta = async (datosVenta) => {
  try {
    const response = await axios.post('http://localhost:3001/ventas/registrar', datosVenta);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Error en el servidor al registrar venta');
  }
};

const ventaService = {
  registrarVenta
};

export default ventaService;