const express = require('express');
const mysql = require('mysql2');
const bodyParser = require('body-parser');
const cookieParser = require('cookie-parser');
const session = require('express-session');
const bcrypt = require('bcryptjs');
const path = require('path');

const app = express();

// Middleware
app.use(bodyParser.urlencoded({extended: false}));
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, 'public')));
app.use(cookieParser());

// Configurar sesiones
app.use(session({
    secret: 'tu_secreto_super_seguro_cambiar_en_produccion',
    resave: false,
    saveUninitialized: false,
    cookie: { 
        secure: false, // true en HTTPS
        maxAge: 1000 * 60 * 60 * 24 * 7 // 7 días
    }
}));

// Middleware para exponer usuario autenticado en todas las vistas
app.use((req, res, next) => {
    res.locals.usuario = req.session.usuario || null;
    res.locals.rol = req.session.usuario ? req.session.usuario.rol : 'guest';
    next();
});

// Configuración del motor de plantillas
app.set('view engine','ejs');
app.set('views', path.join(__dirname, 'views'));

// Conexión a la base de datos
const db = mysql.createConnection({
    host: '127.0.0.1',
    user:'root',
    password:'ro0t_lo1 !',
    database: 'node_crud',
    port:3306
});

// Verificar conexión
db.connect(err=>{
    if(err){
        console.error('Error en servidor: ', err);
        process.exit(1);
    }else{
        console.log('✓ Conexión con la base de datos exitosa');
    }
});

const port = 3008;
app.listen(port,()=>{
    console.log(`✓ Server ejecutándose en http://localhost:${port}`);
});

// ==================== MIDDLEWARE DE PROTECCIÓN ====================

// Middleware para verificar autenticación
const requireLogin = (req, res, next) => {
    if(!req.session.usuario){
        return res.redirect('/login');
    }
    next();
};

// Middleware para verificar rol admin
const requireAdmin = (req, res, next) => {
    if(!req.session.usuario || req.session.usuario.rol !== 'admin'){
        return res.status(403).render('error', { mensaje: 'Acceso denegado. Se requiere rol administrador.' });
    }
    next();
};

// ==================== RUTAS DE AUTENTICACIÓN ====================

// 1. Mostrar login
app.get('/login', (req, res) => {
    res.render('login', { error: null, success: null });
});

// 2. Procesar login
app.post('/login', (req, res) => {
    const { email, password } = req.body;

    if(!email || !password){
        return res.render('login', { error: 'Email y contraseña son obligatorios', success: null });
    }

    const consulta = 'SELECT * FROM usuarios_auth WHERE email = ?';
    db.query(consulta, [email], (err, results) => {
        if(err){
            console.error('Error en login:', err);
            return res.render('login', { error: 'Error al procesar login', success: null });
        }

        if(results.length === 0){
            return res.render('login', { error: 'Email no registrado', success: null });
        }

        const usuario = results[0];
        
        // Comparar contraseña hasheada
        bcrypt.compare(password, usuario.password, (err, isMatch) => {
            if(err){
                console.error('Error al comparar password:', err);
                return res.render('login', { error: 'Error al procesar login', success: null });
            }

            if(!isMatch){
                return res.render('login', { error: 'Contraseña incorrecta', success: null });
            }

            // Guardar en sesión
            req.session.usuario = {
                id: usuario.id,
                email: usuario.email,
                rol: usuario.rol
            };

            res.redirect('/');
        });
    });
});

// 3. Mostrar registro
app.get('/registro', (req, res) => {
    res.render('registro', { error: null, success: null });
});

// 4. Procesar registro
app.post('/registro', (req, res) => {
    const { email, password, passwordConfirm } = req.body;

    if(!email || !password || !passwordConfirm){
        return res.render('registro', { error: 'Todos los campos son obligatorios', success: null });
    }

    if(password !== passwordConfirm){
        return res.render('registro', { error: 'Las contraseñas no coinciden', success: null });
    }

    if(password.length < 6){
        return res.render('registro', { error: 'La contraseña debe tener al menos 6 caracteres', success: null });
    }

    // Hashear contraseña
    bcrypt.hash(password, 8, (err, hashedPassword) => {
        if(err){
            console.error('Error al hashear password:', err);
            return res.render('registro', { error: 'Error al registrarse', success: null });
        }

        const consulta = 'INSERT INTO usuarios_auth SET ?';
        db.query(consulta, { email, password: hashedPassword }, (err) => {
            if(err){
                console.error('Error al registrar:', err);
                if(err.code === 'ER_DUP_ENTRY'){
                    return res.render('registro', { error: 'El email ya está registrado', success: null });
                }
                return res.render('registro', { error: 'Error al registrarse', success: null });
            }

            return res.render('registro', { success: 'Registro exitoso. Inicia sesión ahora.', error: null });
        });
    });
});

// 5. Logout
app.get('/logout', (req, res) => {
    req.session.destroy((err) => {
        if(err){
            return res.render('error', { mensaje: 'Error al cerrar sesión' });
        }
        res.redirect('/login');
    });
});

// ==================== RUTAS USUARIOS (CRUD) ====================

// 1. Mostrar lista de usuarios
app.get('/', requireLogin, (req,res)=>{
    const consulta = 'SELECT * FROM usuarios';

    db.query(consulta,(err,results)=>{
        if(err){
            console.error('Error al recuperar usuarios:',err);
            return res.status(500).render('error', {mensaje: 'Error al cargar usuarios'});
        }
        res.render('index',{usuarios: results});
    });
});

// 2. Crear nuevo usuario (mostrar formulario)
app.get('/crear-usuario', requireLogin, (req,res)=>{
    res.render('crear-usuario');
});

// 3. Guardar nuevo usuario
app.post('/guardar-usuario', requireLogin, (req,res)=>{
    const {nombre, email} = req.body;

    // Validación básica
    if(!nombre || !email){
        return res.status(400).render('error', {mensaje: 'Nombre y email son obligatorios'});
    }

    const consulta = 'INSERT INTO usuarios SET ?';

    db.query(consulta, {nombre: nombre, email: email}, (err) => {
        if(err){
            console.error('Error al crear usuario:',err);
            if(err.code === 'ER_DUP_ENTRY'){
                return res.status(400).render('error', {mensaje: 'El email ya está registrado'});
            }
            return res.status(500).render('error', {mensaje: 'Error al crear usuario'});
        }
        res.redirect('/');
    });
});

// 4. Ver listas de un usuario
app.get('/usuario/:id', requireLogin, (req,res)=>{
    const id = req.params.id;
    
    // Obtener datos del usuario
    const consultaUsuario = 'SELECT * FROM usuarios WHERE id = ?';
    db.query(consultaUsuario, [id], (err, usuarioResults) => {
        if(err || usuarioResults.length === 0){
            return res.status(404).render('error', {mensaje: 'Usuario no encontrado'});
        }

        // Obtener listas del usuario
        const consultaListas = 'SELECT * FROM listas WHERE id_usuario = ? ORDER BY fecha_creacion DESC';
        db.query(consultaListas, [id], (err, listasResults) => {
            if(err){
                console.error('Error al recuperar listas:',err);
                return res.status(500).render('error', {mensaje: 'Error al cargar listas'});
            }
            res.render('usuario-detalles', {usuario: usuarioResults[0], listas: listasResults});
        });
    });
});

// 5. Editar usuario (mostrar formulario)
app.get('/editar-usuario/:id', requireLogin, (req,res)=>{
    const id = req.params.id;
    const consulta = 'SELECT * FROM usuarios WHERE id = ?';

    db.query(consulta, [id], (err, results) => {
        if(err || results.length === 0){
            return res.status(404).render('error', {mensaje: 'Usuario no encontrado'});
        }
        res.render('editar-usuario', {usuario: results[0]});
    });
});

// 6. Actualizar usuario
app.post('/actualizar-usuario/:id', requireLogin, (req,res)=>{
    const id = req.params.id;
    const {nombre, email} = req.body;

    if(!nombre || !email){
        return res.status(400).render('error', {mensaje: 'Nombre y email son obligatorios'});
    }

    const consulta = 'UPDATE usuarios SET nombre = ?, email = ? WHERE id = ?';

    db.query(consulta, [nombre, email, id], (err) => {
        if(err){
            console.error('Error al actualizar usuario:',err);
            return res.status(500).render('error', {mensaje: 'Error al actualizar usuario'});
        }
        res.redirect('/');
    });
});

// 7. Eliminar usuario
app.get('/eliminar-usuario/:id', requireLogin, (req,res)=>{
    const id = req.params.id;
    const consulta = 'DELETE FROM usuarios WHERE id = ?';

    db.query(consulta, [id], (err) => {
        if(err){
            console.error('Error al eliminar usuario:',err);
            return res.status(500).render('error', {mensaje: 'Error al eliminar usuario'});
        }
        res.redirect('/');
    });
});

// ==================== RUTAS LISTAS ====================

// 8. Crear nueva lista
app.post('/guardar-lista', requireLogin, (req,res)=>{
    const {titulo, descripcion, id_usuario} = req.body;

    if(!titulo || !id_usuario){
        return res.status(400).send('Título e id_usuario son obligatorios');
    }

    const consulta = 'INSERT INTO listas SET ?';

    db.query(consulta, {titulo: titulo, descripcion: descripcion, id_usuario: id_usuario}, (err) => {
        if(err){
            console.error('Error al crear lista:',err);
            return res.status(500).send('Error al crear lista');
        }
        res.redirect(`/usuario/${id_usuario}`);
    });
});

// 9. Editar lista (mostrar formulario)
app.get('/editar-lista/:id', requireLogin, (req,res)=>{
    const id = req.params.id;
    const consulta = 'SELECT * FROM listas WHERE id = ?';

    db.query(consulta, [id], (err, results) => {
        if(err || results.length === 0){
            return res.status(404).render('error', {mensaje: 'Lista no encontrada'});
        }
        res.render('editar-lista', {lista: results[0]});
    });
});

// 10. Actualizar lista
app.post('/actualizar-lista/:id', requireLogin, (req,res)=>{
    const id = req.params.id;
    const {titulo, descripcion, id_usuario} = req.body;

    if(!titulo){
        return res.status(400).send('Título es obligatorio');
    }

    const consulta = 'UPDATE listas SET titulo = ?, descripcion = ? WHERE id = ?';

    db.query(consulta, [titulo, descripcion, id], (err) => {
        if(err){
            console.error('Error al actualizar lista:',err);
            return res.status(500).send('Error al actualizar lista');
        }
        res.redirect(`/usuario/${id_usuario}`);
    });
});

// 11. Eliminar lista
app.get('/eliminar-lista/:id', requireLogin, (req,res)=>{
    const id = req.params.id;
    
    // Primero obtener el id_usuario para redirigir
    const consultaObtener = 'SELECT id_usuario FROM listas WHERE id = ?';
    db.query(consultaObtener, [id], (err, results) => {
        if(err || results.length === 0){
            return res.status(404).send('Lista no encontrada');
        }

        const id_usuario = results[0].id_usuario;
        const consultaEliminar = 'DELETE FROM listas WHERE id = ?';

        db.query(consultaEliminar, [id], (err) => {
            if(err){
                console.error('Error al eliminar lista:',err);
                return res.status(500).send('Error al eliminar lista');
            }
            res.redirect(`/usuario/${id_usuario}`);
        });
    });
});

// ==================== RUTAS DE ROL / ADMIN ====================

// Cambiar rol (solo para admins)
app.get('/set-role/:role', requireLogin, requireAdmin, (req, res) => {
    const role = req.params.role;
    if(['admin', 'user'].includes(role)){
        // Actualizar rol en BD
        const consulta = 'UPDATE usuarios_auth SET rol = ? WHERE id = ?';
        db.query(consulta, [role, req.session.usuario.id], (err) => {
            if(err){
                console.error('Error al cambiar rol:', err);
                return res.redirect('/admin');
            }
            // Actualizar sesión
            req.session.usuario.rol = role;
            res.redirect('/admin');
        });
    } else {
        res.redirect('/admin');
    }
});

// Panel administrador: resumen de usuarios y listas
app.get('/admin', requireLogin, requireAdmin, (req, res) => {
    const consulta = `SELECT u.id, u.nombre, u.email, COUNT(l.id) AS listas_count, u.fecha_creacion
                      FROM usuarios u
                      LEFT JOIN listas l ON l.id_usuario = u.id
                      GROUP BY u.id
                      ORDER BY u.fecha_creacion DESC`;

    db.query(consulta, (err, usuarios) => {
        if(err){
            console.error('Error al obtener datos admin:', err);
            return res.status(500).render('error', { mensaje: 'Error al cargar panel de administración' });
        }

        const qListas = 'SELECT * FROM listas ORDER BY fecha_creacion DESC LIMIT 10';
        db.query(qListas, (err2, listas) => {
            if(err2){
                console.error('Error al obtener listas:', err2);
                return res.status(500).render('error', { mensaje: 'Error al cargar listas' });
            }
            res.render('admin', { usuarios, listas, usuario: req.session.usuario });
        });
    });
});

// Panel de usuario genérico
app.get('/user-dashboard', requireLogin, (req, res) => {
    res.render('user-dashboard');
});

// Cambiar rol del usuario actual
app.get('/cambiar-rol/:role', requireLogin, (req, res) => {
    const nuevoRol = req.params.role;
    
    // Solo permitir cambiar a 'user' o 'admin'
    if(!['user', 'admin'].includes(nuevoRol)){
        return res.redirect('/user-dashboard');
    }
    
    // Actualizar rol en BD
    const consulta = 'UPDATE usuarios_auth SET rol = ? WHERE id = ?';
    db.query(consulta, [nuevoRol, req.session.usuario.id], (err) => {
        if(err){
            console.error('Error al cambiar rol:', err);
            return res.redirect('/user-dashboard');
        }
        
        // Actualizar sesión
        req.session.usuario.rol = nuevoRol;
        res.redirect('/');
    });
});

// Manejo de rutas no encontradas
app.use((req, res) => {
    res.status(404).render('error', {mensaje: 'Página no encontrada'});
});


