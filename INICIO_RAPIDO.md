## INICIO RÁPIDO

### Requisitos Previos
```
✓ Node.js instalado
✓ MySQL ejecutándose (puerto 3308)
✓ npm funcionando
```

### Crear la Base de Datos

Abre MySQL Workbench o phpMyAdmin, copia y ejecuta el contenido de `db/db.sql`

---

### Instalar Dependencias

```bash
npm install
```

---

### Iniciar la Aplicación

Introduce lo siguiente:
```bash
node app.js
```

---

### Acceder a la Aplicación

Abre tu navegador en:
```
http://localhost:3008
```

---

## Notas para configurar la base de datos (Opcional)

Si tu MySQL tiene otras credenciales, o incluso otro port, edita `app.js`:

```javascript
const db = mysql.createConnection({
    host: 'tu_host',      // Cambiar aquí
    user:'tu_usuario',    // Cambiar aquí
    password:'tu_pass',   // Cambiar aquí
    database: 'node_crud',
    port:3306             // Cambiar si es necesario
});
```
