# UsoCloud

Aplicación web de gestión y catálogo de servicios cloud desarrollada con Angular. Incluye catálogo de planes, acceso por roles, administración de planes, soporte y suscripciones simuladas.

## Ejecución con Docker Compose

Requisitos: Docker Desktop (o Docker Engine con Docker Compose).

Desde la raíz del proyecto, construye las imágenes e inicia la aplicación y la API:

```bash
docker compose up --build
```

Abre la aplicación en [http://localhost:8082](http://localhost:8082). Para detener los servicios, ejecuta `docker compose down`.

Compose levanta dos servicios:

- **web**: aplicación Angular servida por Nginx en el puerto `80` del contenedor, publicado solo en `127.0.0.1:8082`.
- **api**: JSON Server en el puerto interno `3000`; no publica un puerto en el host. Nginx reenvía las solicitudes `/api/` a este servicio.

Los datos de la API se guardan en [`data/db.json`](./data/db.json). El volumen `./data:/data` monta ese directorio en el contenedor de la API, por lo que las operaciones sobre los planes persisten en el archivo del proyecto.

### Cuentas demo

Inicia sesión con cualquiera de estas cuentas de prueba:

| Rol | Usuario | Contraseña |
| --- | --- | --- |
| Cliente | `cliente` | `Cliente123!` |
| Soporte | `soporte` | `Soporte123!` |
| Administrador | `admin` | `Admin123!` |

Son credenciales locales de demostración, definidas por la aplicación; no deben reutilizarse en otros servicios.

## Funcionalidades

- Catálogo de planes por categoría y visualización de precios CLP.
- Conversión referencial de CLP a USD usando el indicador del dólar de mindicador.cl.
- Suscripción y pago simulados; no se procesan pagos reales ni se guardan datos de tarjetas.
- Perfil y gestión de tickets de clientes.
- Herramientas de soporte para administrar planes, usuarios y tickets.
- Administración de cuentas y roles.

Solo los **planes** usan la API REST de JSON Server. Las cuentas, tickets y suscripciones de demostración se mantienen en el almacenamiento local del navegador.

## Desarrollo local

Instala las dependencias con `npm ci` y ejecuta el servidor de desarrollo:

```bash
npm start
```

La interfaz estará disponible en [http://localhost:4200](http://localhost:4200). El servidor Angular local no configura el proxy `/api`; para probar el flujo completo con JSON Server, ejecuta la aplicación con Docker Compose y accede por Nginx en el puerto `8082`.

## Compilación y pruebas

Compila la aplicación para producción:

```bash
npm run build
```

Ejecuta la suite Vitest una vez, sin modo watch:

```bash
npx ng test --watch=false
```

## Documentación del código

La documentación se consulta desde la plataforma web de la evaluación. Los archivos generados localmente con Compodoc no se almacenan en este repositorio.
