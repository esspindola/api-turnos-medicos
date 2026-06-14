🏥 Sistema de Turnos Médicos

Vamos a desarrollar la lógica de una aplicación segura y modular para la gestión de un sistema de turnos médicos, utilizando Node.js, Express y MongoDB, que implemente operaciones CRUD, autenticación por JWT, control de acceso por roles y testing.

Qué módulos/lógica queremos en el sistema:

💻 Gestión de Usuarios

Registro y login de usuarios.
Hash de contraseñas.
Autenticación con JWT. (Roles: admin, cliente)
Middleware para proteger rutas y restringir acceso según rol.

💻 Gestión de Productos

CRUD completo de turnos (admin).
Validación de datos (precio, nombre requerido, etc.).
Estructura del turno: fecha, hora, profesional, paciente, especialidad, etc.

💻 Gestión de Turnos

Crear turno (paciente), vinculando turnos y profesional.
Ver historial de turnos (paciente).
Consultar todos los turnos (admin), modificar estado (pendiente, enviado, cancelado).
Lógica de control de agenda, consulta filtrando por especialidad, profesional, etc.

Evaluaremos:

Programación en JS, conocimiento y ejecución de políticas de seguridad, manejo de middleware, uso de clean architecture y prolijidad del código en general, conocimiento y aplicación de patrones de desarrollo, diseño de tests y funcionamiento mediante casos de uso. En general: como se integran y apalancan los conocimientos adquiridos durante la materia para el proyecto.


Metodología de entrega:

El código del proyecto deberá entregarse en un repositorio GIT online correctamente estructurado con un README.md explicando el código y el funcionamiento, junto con link a una demo (video) de 10 minutos de explicación y uso. Para esto último hay dos opciones:

1) Subir un video con la demo, en donde graban la pantalla y mostrando el funcionamiento de la aplicación. (Pueden usar zoom para grabarse, o en windows el "modo gaming" con Win + G, les deja grabar la pantalla). Pueden googlear otras opciones.

2) Compartir pantalla durante una sesión virtual y realizar la demo en vivo.


Hitos sugeridos para desarrollo ágil (y prolijo). 

☑️ Definición de la estructura, modelo de datos y endpoints.
☑️ Implementación básica de CRUD de productos.
☑️ Gestión de usuarios con roles y JWT.
☑️ Middleware de validación, autenticación, autorización.
☑️ Pruebas unitarias e integración.
☑️ Despliegue y demostración.