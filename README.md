# 📋 Aplicación CRUD - Usuarios y Listas

Una aplicación web moderna y completa desarrollada con **Node.js**, **Express** y **MySQL** para gestionar usuarios y sus listas de tareas.

## ✨ Características

✅ **Base de datos relacional** con 2 tablas (Usuarios y Listas)
✅ **CRUD completo** (Crear, Leer, Actualizar, Eliminar)
✅ **Interfaz responsiva** y moderna
✅ **Validación de datos**
✅ **Sistema de relaciones** entre usuarios y listas
✅ **Gestión de errores**
✅ **Rutas bien organizadas**

## 🗄️ Estructura de Base de Datos

### Tabla: `usuarios`
```sql
- id (INT, PK, AUTO_INCREMENT)
- nombre (VARCHAR 100)
- email (VARCHAR 100, UNIQUE)
- fecha_creacion (TIMESTAMP)
```

### Tabla: `listas`
```sql
- id (INT, PK, AUTO_INCREMENT)
- titulo (VARCHAR 150)
- descripcion (TEXT)
- id_usuario (INT, FK)
- fecha_creacion (TIMESTAMP)
- fecha_actualizacion (TIMESTAMP)
```

## 📦 Requisitos

- Node.js (v14 o superior)
- MySQL (v5.7 o superior)
- npm

## 🚀 Instalación

### 1. Clonar o descargar el proyecto

### 2. Instalar dependencias
```bash
npm install
```

### 3. Configurar la base de datos
```bash
# Ejecutar el script SQL para crear la BD
mysql -u root -p < db/db.sql
```

### 4. Configurar conexión (opcional)
Editar credenciales en `app.js` si es necesario:
```javascript
const db = mysql.createConnection({
    host: '127.0.0.1',
    user:'root',
    password:'123456',
    database: 'node_crud',
    port:3308
});
```

### 5. Iniciar la aplicación
```bash
npm start
```
o
```bash
node app.js
```

## 🌐 Acceso a la Aplicación

```
http://localhost:3008
```

## 📍 Rutas Disponibles

### Usuarios
| Método | Ruta | Descripción |
|--------|------|-------------|
| GET | `/` | Listar todos los usuarios |
| GET | `/crear-usuario` | Mostrar formulario crear usuario |
| POST | `/guardar-usuario` | Guardar nuevo usuario |
| GET | `/usuario/:id` | Ver detalles y listas de un usuario |
| GET | `/editar-usuario/:id` | Mostrar formulario editar usuario |
| POST | `/actualizar-usuario/:id` | Actualizar usuario |
| GET | `/eliminar-usuario/:id` | Eliminar usuario |

### Listas
| Método | Ruta | Descripción |
|--------|------|-------------|
| POST | `/guardar-lista` | Crear nueva lista |
| GET | `/editar-lista/:id` | Mostrar formulario editar lista |
| POST | `/actualizar-lista/:id` | Actualizar lista |
| GET | `/eliminar-lista/:id` | Eliminar lista |

## 🎨 Interfaz

- **Página principal**: Tabla de todos los usuarios
- **Crear usuario**: Formulario con nombre y email
- **Detalles del usuario**: Ver sus listas y crear nuevas
- **Editar**: Formularios para actualizar información
- **Responsive**: Optimizado para móviles y escritorio

## 📂 Estructura del Proyecto

```
proyecto/
├── app.js              # Servidor principal y rutas
├── package.json        # Dependencias
├── db/
│   └── db.sql         # Script para crear BD
├── public/
│   └── styles.css     # Estilos CSS (responsive)
├── views/
│   ├── index.ejs              # Listado de usuarios
│   ├── crear-usuario.ejs      # Formulario crear usuario
│   ├── editar-usuario.ejs     # Formulario editar usuario
│   ├── usuario-detalles.ejs   # Detalles y listas del usuario
│   ├── editar-lista.ejs       # Formulario editar lista
│   └── error.ejs              # Página de error
└── README.md          # Este archivo
```

## 🛠️ Dependencias

```json
{
  "body-parser": "^2.2.0",
  "ejs": "^3.1.10",
  "express": "^5.1.0",
  "mysql2": "^3.15.3"
}
```

## 📋 Ejemplo de Uso

1. **Crear usuario**: Ir a "Nuevo Usuario", ingresar nombre y email
2. **Ver listas**: Hacer clic en "Ver" en la tabla de usuarios
3. **Crear lista**: En detalles del usuario, completar formulario y enviar
4. **Editar**: Usar botón "Editar" en usuarios o listas
5. **Eliminar**: Usar botón "Eliminar" con confirmación

## ⚠️ Validaciones

- Email único por usuario
- Nombre y email obligatorios en usuarios
- Título obligatorio en listas
- Confirmación antes de eliminar

## 🔐 Seguridad

**Nota**: Este proyecto es para fines educativos. Para producción, implementar:
- Contraseñas encriptadas
- Validación de entrada mejorada
- Protección CSRF
- HTTPS
- Autenticación

## 📝 Licencia

Este proyecto es de código abierto y está disponible para uso educativo.

## 👨‍💻 Autor

Proyecto CRUD para enseñanza de Node.js + MySQL + Express

---

**¡Disfruta desarrollando! 🚀**
