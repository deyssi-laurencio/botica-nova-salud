const express = require('express');
const cors = require('cors');
const db = require('./db');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const app = express();
app.use(cors());
app.use(express.json());

// CONFIGURACIÓN DE CARPETA PARA IMÁGENES
const dir = './uploads';

if (!fs.existsSync(dir)) {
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

// CARPETA PÚBLICA (Permite acceder desde http://localhost:3001/uploads/...)
app.use('/uploads', express.static('uploads'));

// ==========================================
//             SISTEMA DE USUARIOS
// ==========================================

// LOGIN
app.post('/login', (req, res) => {
    const { correo, password } = req.body;

    const query = `
        SELECT id, nombre, correo, rol, imagen_url
        FROM usuarios
        WHERE correo = ? AND password = ?
    `;

    db.query(query, [correo, password], (err, results) => {
        if (err) {
            return res.status(500).send(err);
        }

        if (results.length > 0) {
            res.json({
                success: true,
                usuario: results[0]
            });
        } else {
            res.status(401).json({
                success: false,
                mensaje: 'Correo o contraseña incorrectos'
            });
        }
    });
});

// REGISTRAR USUARIO
app.post('/usuarios/registrar', upload.single('imagen'), (req, res) => {
    const { nombre, correo, password, rol } = req.body;
    
    const imagen_url = req.file ? `uploads/${req.file.filename}` : null;
    const rolFinal = rol || 'usuario';

    const query = `
        INSERT INTO usuarios
        (nombre, correo, password, rol, imagen_url)
        VALUES (?, ?, ?, ?, ?)
    `;

    db.query(
        query,
        [nombre, correo, password, rolFinal, imagen_url],
        (err, result) => {
            if (err) {
                if (err.code === 'ER_DUP_ENTRY') {
                    return res.status(400).send('El correo ya existe');
                }
                return res.status(500).send(err);
            }

            res.status(201).send({
                mensaje: 'Usuario registrado con éxito',
                id: result.insertId
            });
        }
    );
});

// EDITAR USUARIO
app.put('/usuarios/editar/:id', upload.single('imagen'), (req, res) => {
    const { id } = req.params;
    const { nombre, correo, password, rol } = req.body;

    const imagen_url = req.file
        ? `uploads/${req.file.filename}`
        : req.body.imagen_actual;

    const query = `
        UPDATE usuarios
        SET nombre = ?,
            correo = ?,
            password = ?,
            rol = ?,
            imagen_url = ?
        WHERE id = ?
    `;

    db.query(
        query,
        [nombre, correo, password, rol, imagen_url, id],
        (err, result) => {
            if (err) {
                return res.status(500).send(err);
            }
            res.send({
                mensaje: 'Usuario actualizado correctamente'
            });
        }
    );
});

// ELIMINAR USUARIO
app.delete('/usuarios/eliminar/:id', (req, res) => {
    const { id } = req.params;
    const query = 'DELETE FROM usuarios WHERE id = ?';

    db.query(query, [id], (err, result) => {
        if (err) {
            return res.status(500).send(err);
        }
        res.send({
            mensaje: 'Usuario eliminado'
        });
    });
});

// ==========================================
//             PRODUCTOS
// ==========================================

// OBTENER PRODUCTOS
app.get('/productos', (req, res) => {
    const query = 'SELECT * FROM productos';

    db.query(query, (err, results) => {
        if (err) {
            return res.status(500).send(err);
        }
        res.json(results);
    });
});

// AGREGAR PRODUCTO (¡INTEGRADO CON REGISTRO DE INGRESOS AUTOMÁTICO!)
app.post('/productos/agregar', upload.single('imagen'), (req, res) => {
    const {
        nombre,
        precio,
        stock_actual,
        stock_minimo,
        categoria,
        id_usuario // Se puede recibir del Front, si no se manda, por defecto será 1
    } = req.body;

    const imagen_url = req.file ? `uploads/${req.file.filename}` : null;

    // Usamos transacciones para garantizar que si falla el ingreso, no se guarde a medias
    db.beginTransaction((transactionErr) => {
        if (transactionErr) {
            return res.status(500).send(transactionErr);
        }

        const queryProducto = `
            INSERT INTO productos
            (nombre, precio, stock_actual, stock_minimo, categoria, imagen_url)
            VALUES (?, ?, ?, ?, ?, ?)
        `;

        db.query(
            queryProducto,
            [nombre, precio, stock_actual, stock_minimo, categoria, imagen_url],
            (err, result) => {
                if (err) {
                    return db.rollback(() => {
                        res.status(500).send(err);
                    });
                }

                const nuevoProductoId = result.insertId;
                const responsableId = id_usuario || 1; // Fallback al id 1 de la tabla usuarios si no viene

                // Query para replicar la entrada inicial en la tabla 'ingresos'
                const queryIngreso = `
                    INSERT INTO ingresos (id_producto, cantidad, fecha_ingreso, id_usuario)
                    VALUES (?, ?, NOW(), ?)
                `;

                db.query(
                    queryIngreso,
                    [nuevoProductoId, stock_actual, responsableId],
                    (errIngreso, resultIngreso) => {
                        if (errIngreso) {
                            return db.rollback(() => {
                                res.status(500).send(errIngreso);
                            });
                        }

                        // Si ambos inserts se completaron bien, confirmamos en DB
                        db.commit((commitErr) => {
                            if (commitErr) {
                                return db.rollback(() => {
                                    res.status(500).send(commitErr);
                                });
                            }
                            res.send({ 
                                mensaje: 'Producto guardado con éxito e ingreso registrado en Almacén',
                                id_producto: nuevoProductoId
                            });
                        });
                    }
                );
            }
        );
    });
});

// EDITAR PRODUCTO
app.put('/productos/editar/:id', upload.single('imagen'), (req, res) => {
    const { id } = req.params;
    const {
        nombre,
        precio,
        stock_actual,
        stock_minimo,
        categoria
    } = req.body;

    let query = '';
    let values = [];

    if (req.file) {
        query = `
            UPDATE productos
            SET nombre = ?,
                precio = ?,
                stock_actual = ?,
                stock_minimo = ?,
                categoria = ?,
                imagen_url = ?
            WHERE id = ?
        `;

        values = [
            nombre,
            precio,
            stock_actual,
            stock_minimo,
            categoria,
            `uploads/${req.file.filename}`,
            id
        ];
    } else {
        query = `
            UPDATE productos
            SET nombre = ?,
                precio = ?,
                stock_actual = ?,
                stock_minimo = ?,
                categoria = ?
            WHERE id = ?
        `;

        values = [
            nombre,
            precio,
            stock_actual,
            stock_minimo,
            categoria,
            id
        ];
    }

    db.query(query, values, (err, result) => {
        if (err) {
            return res.status(500).send(err);
        }
        res.send({
            mensaje: 'Producto actualizado correctamente'
        });
    });
});

// ELIMINAR PRODUCTO
app.delete('/productos/eliminar/:id', (req, res) => {
    const { id } = req.params;
    const query = 'DELETE FROM productos WHERE id = ?';

    db.query(query, [id], (err, result) => {
        if (err) {
            return res.status(500).send(err);
        }
        res.send({
            mensaje: 'Producto eliminado correctamente'
        });
    });
});

// ==========================================
//             SISTEMA DE VENTAS
// ==========================================

// GUARDAR REGISTRO DE VENTAS EN BASE DE DATOS Y REDUCIR STOCK
app.post('/ventas/registrar', (req, res) => {
    const {
        id_producto,
        cantidad,
        total,
        id_usuario,
        metodo_pago
    } = req.body;

    const usuarioFinal = id_usuario || 1; // Evita errores si no se manda usuario desde el Front
    const metodoPagoFinal = metodo_pago || 'Efectivo';

    db.beginTransaction((err) => {
        if (err) {
            return res.status(500).send(err);
        }

        // Query de inserción alineado con tus columnas de HeidiSQL
        const queryVenta = `
            INSERT INTO ventas
            (id_producto, cantidad, total, fecha_venta, id_usuario, metodo_pago, estado)
            VALUES (?, ?, ?, NOW(), ?, ?, 'Completado')
        `;

        db.query(
            queryVenta,
            [id_producto, cantidad, total, usuarioFinal, metodoPagoFinal],
            (err, result) => {
                if (err) {
                    return db.rollback(() => {
                        res.status(500).send(err);
                    });
                }

                // Query que actualiza y descuenta del catálogo el stock vendido
                const queryStock = `
                    UPDATE productos
                    SET stock_actual = stock_actual - ?
                    WHERE id = ?
                `;

                db.query(
                    queryStock,
                    [cantidad, id_producto],
                    (err, resultStock) => {
                        if (err) {
                            return db.rollback(() => {
                                res.status(500).send(err);
                            });
                        }

                        db.commit((err) => {
                            if (err) {
                                return db.rollback(() => {
                                    res.status(500).send(err);
                                });
                            }
                            res.send({ mensaje: 'Venta registrada con éxito y stock actualizado de forma segura' });
                        });
                    }
                );
            }
        );
    });
});

// HISTORIAL DE VENTAS
app.get('/ventas/historial', (req, res) => {
    const query = `
        SELECT
            v.id,
            p.nombre AS producto,
            v.cantidad,
            v.total,
            v.fecha_venta,
            u.nombre AS vendedor,
            v.metodo_pago,
            v.estado
        FROM ventas v
        JOIN productos p
            ON v.id_producto = p.id
        LEFT JOIN usuarios u
            ON v.id_usuario = u.id
        ORDER BY v.fecha_venta DESC
    `;

    db.query(query, (err, results) => {
        if (err) {
            return res.status(500).send(err);
        }
        res.json(results);
    });
});

// ==========================================
//             INGRESOS (MÓDULO ALMACÉN)
// ==========================================

// REGISTRAR INGRESO MANUAL (Módulos de Reabastecimiento posterior)
app.post('/ingresos/registrar', (req, res) => {
    const {
        id_producto,
        cantidad,
        id_usuario
    } = req.body;

    db.beginTransaction((err) => {
        if (err) {
            return res.status(500).send(err);
        }

        const queryIngreso = `
            INSERT INTO ingresos
            (id_producto, cantidad, fecha_ingreso, id_usuario)
            VALUES (?, ?, NOW(), ?)
        `;

        db.query(
            queryIngreso,
            [id_producto, cantidad, id_usuario],
            (err, result) => {
                if (err) {
                    return db.rollback(() => {
                        res.status(500).send(err);
                    });
                }

                const queryStock = `
                    UPDATE productos
                    SET stock_actual = stock_actual + ?
                    WHERE id = ?
                `;

                db.query(
                    queryStock,
                    [cantidad, id_producto],
                    (err, resultStock) => {
                        if (err) {
                            return db.rollback(() => {
                                res.status(500).send(err);
                            });
                        }

                        db.commit((err) => {
                            if (err) {
                                return db.rollback(() => {
                                    res.status(500).send(err);
                                });
                            }
                            res.send('Ingreso registrado correctamente');
                        });
                    }
                );
            }
        );
    });
});

// HISTORIAL INGRESOS (Se comunica directamente con el panel de Control de Ingresos Recientes)
app.get('/ingresos/historial', (req, res) => {
    const query = `
        SELECT
            i.id,
            p.nombre AS producto,
            p.categoria,
            i.cantidad,
            i.fecha_ingreso,
            u.nombre AS responsable
        FROM ingresos i
        JOIN productos p
            ON i.id_producto = p.id
        LEFT JOIN usuarios u
            ON i.id_usuario = u.id
        ORDER BY i.fecha_ingreso DESC
    `;

    db.query(query, (err, results) => {
        if (err) {
            return res.status(500).send(err);
        }
        res.json(results);
    });
});

app.listen(3001, () => {
    console.log('Servidor Nova Salud corriendo en puerto 3001');
});