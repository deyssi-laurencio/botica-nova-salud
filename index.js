const express = require('express');
const cors = require('cors');
const db = require('./db');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const app = express();
app.use(cors());
app.use(express.json());

// CONFIGURACIÓN DE CARPETA
const dir = './uploads';
if (!fs.existsSync(dir)){
    fs.mkdirSync(dir);
}

// CONFIGURACIÓN DE MULTER
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/');
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + path.extname(file.originalname));
    }
});

const upload = multer({ storage: storage });

// CARPETA PÚBLICA
app.use('/uploads', express.static('uploads'));

// ==========================================
//          RUTAS DE PRODUCTOS
// ==========================================

app.get('/productos', (req, res) => {
    const query = 'SELECT * FROM productos';
    db.query(query, (err, results) => {
        if (err) return res.status(500).send(err);
        res.json(results);
    });
});

app.post('/productos/agregar', upload.single('imagen'), (req, res) => {
    const { nombre, precio, stock_actual, stock_minimo, categoria } = req.body;
    const imagen_url = req.file ? req.file.filename : null;

    const query = 'INSERT INTO productos (nombre, precio, stock_actual, stock_minimo, categoria, imagen_url) VALUES (?, ?, ?, ?, ?, ?)';
    db.query(query, [nombre, precio, stock_actual, stock_minimo, categoria, imagen_url], (err, result) => {
        if (err) return res.status(500).send(err);
        res.send("Guardado con éxito");
    });
});

app.put('/productos/editar/:id', upload.single('imagen'), (req, res) => {
    const { id } = req.params;
    const { nombre, precio, stock_actual, stock_minimo, categoria } = req.body;
    const imagen_url = req.file ? req.file.filename : req.body.imagen_actual;

    const query = `
        UPDATE productos 
        SET nombre = ?, precio = ?, stock_actual = ?, stock_minimo = ?, categoria = ?, imagen_url = ? 
        WHERE id = ?`;
    
    db.query(query, [nombre, precio, stock_actual, stock_minimo, categoria, imagen_url, id], (err, result) => {
        if (err) return res.status(500).send(err);
        res.send("Producto actualizado correctamente");
    });
});

app.delete('/productos/eliminar/:id', (req, res) => {
    const { id } = req.params;
    const query = 'DELETE FROM productos WHERE id = ?';
    db.query(query, [id], (err, result) => {
        if (err) return res.status(500).send(err);
        res.send("Producto eliminado");
    });
});

// ==========================================
//          NUEVAS RUTAS DE USUARIOS
// ==========================================

// 1. OBTENER DATOS DE UN USUARIO (Para el Perfil)
app.get('/usuarios/:id', (req, res) => {
    const { id } = req.params;
    const query = 'SELECT id, nombre, correo, rol, imagen_url FROM usuarios WHERE id = ?';
    db.query(query, [id], (err, results) => {
        if (err) return res.status(500).send(err);
        res.json(results[0]);
    });
});

// 2. REGISTRAR NUEVO USUARIO (Con Foto)
app.post('/usuarios/registrar', upload.single('imagen'), (req, res) => {
    const { nombre, correo, password, rol } = req.body;
    const imagen_url = req.file ? req.file.filename : null;

    const query = 'INSERT INTO usuarios (nombre, correo, password, rol, imagen_url) VALUES (?, ?, ?, ?, ?)';
    db.query(query, [nombre, correo, password, rol, imagen_url], (err, result) => {
        if (err) return res.status(500).send(err);
        res.send("Usuario registrado con éxito");
    });
});

// 3. EDITAR USUARIO (Incluye cambio de password y foto)
app.put('/usuarios/editar/:id', upload.single('imagen'), (req, res) => {
    const { id } = req.params;
    const { nombre, correo, password, rol } = req.body;
    const imagen_url = req.file ? req.file.filename : req.body.imagen_actual;

    let query;
    let params;

    if (password && password !== "") {
        // Si el usuario escribió una nueva contraseña
        query = 'UPDATE usuarios SET nombre=?, correo=?, password=?, rol=?, imagen_url=? WHERE id=?';
        params = [nombre, correo, password, rol, imagen_url, id];
    } else {
        // Si no hay cambio de contraseña
        query = 'UPDATE usuarios SET nombre=?, correo=?, rol=?, imagen_url=? WHERE id=?';
        params = [nombre, correo, rol, imagen_url, id];
    }

    db.query(query, params, (err, result) => {
        if (err) return res.status(500).send(err);
        res.send("Perfil actualizado correctamente");
    });
});

// 4. ELIMINAR CUENTA DE USUARIO
app.delete('/usuarios/eliminar/:id', (req, res) => {
    const { id } = req.params;
    const query = 'DELETE FROM usuarios WHERE id = ?';
    db.query(query, [id], (err, result) => {
        if (err) return res.status(500).send(err);
        res.send("Cuenta eliminada correctamente");
    });
});

app.listen(3001, () => {
    console.log('Servidor de Nova Salud corriendo en el puerto 3001');
});