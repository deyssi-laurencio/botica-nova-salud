const mysql = require('mysql2');

// Configuración de la conexión
const connection = mysql.createConnection({
  host: 'localhost',
  user: 'root',      // Usuario por defecto en Laragon/XAMPP
  password: '',      // Contraseña vacía por defecto
  database: 'botica_db'
});

// Probar la conexión
connection.connect((err) => {
  if (err) {
    console.error('Error al conectar a la base de datos: ' + err.stack);
    return;
  }
  console.log('¡Éxito! Conectado a la base de datos de la Botica Nova Salud.');
});

module.exports = connection;