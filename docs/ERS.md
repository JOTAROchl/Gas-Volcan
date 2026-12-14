# Especificación de Requisitos del Software (ERS)

- **Sistema:** Sitio web Gas El Volcán
- **Versión:** 0.1
- **Fecha:** 24 de noviembre de 2026
- **Formato:** Propio, adaptado para la evaluación académica de Fullstack 2

> Este documento usa un formato propio y se elaboró con la rúbrica completa
> compartida, las capturas de las pantallas de acceso, registro y selección, la
> presentación técnica descrita en la conversación y el comportamiento actual
> de la aplicación. No pretende reproducir una plantilla oficial de Fullstack
> 1. Si el docente entrega un formato específico, este contenido se puede
> trasladar a ese formato.

## 1. Introducción

### 1.1 Propósito

Definir los requisitos funcionales y de calidad del sitio Gas El Volcán para
que el equipo pueda implementarlo, probarlo y demostrarlo de forma coherente
con la evaluación.

### 1.2 Alcance del producto

El sistema presenta el catálogo de productos de Gas El Volcán, permite a los
visitantes consultar productos y mantener una selección local, permite crear
cuentas de cliente e iniciar sesión, y entrega a los administradores
autorizados herramientas para gestionar productos. Las consultas de contacto
y las selecciones de cuenta se persisten mediante los servicios del backend.
Un cliente autenticado también puede registrar una solicitud de pedido con
dirección y preferencia de pago. La API no procesa pagos ni confirma despacho.

### 1.3 Fuentes consideradas

- Capturas compartidas de la rúbrica, con criterios visibles IE3.1.1 a
  IE3.3.6.
- Capturas de las pantallas de inicio de sesión, registro y solicitud de
  reserva.
- Requisitos de arquitectura, REST, MySQL y Flyway de la presentación técnica
  descrita durante el trabajo.
- Revisión del frontend y backend actuales.

La presentación de referencia incluye ejemplos de otro dominio. Para este
proyecto, las operaciones CRUD se aplican al catálogo de productos de Gas El
Volcán, no a entidades de Pokémon.

## 2. Alcance y supuestos

### Scope Baseline

- **Método de descubrimiento:** contraste de la rúbrica completa y las fuentes
  anteriores con las pantallas y comportamiento actuales del sistema.
- **Requisitos identificados:** 27 requisitos, numerados desde REQ-001 hasta
  REQ-027.
- **Requisitos en alcance:** 27.
- **Fuera de alcance explícito:** procesamiento de pagos, confirmación de
  despacho y autoprovisión pública de administradores.

### 2.1 Supuestos y decisiones pendientes

- El registro público siempre crea una cuenta de cliente. La asignación del
  rol de administrador es una tarea controlada de administración de la base
  de datos.
- La selección permanece en el navegador y puede guardarse en la cuenta de un
  cliente autenticado. También puede enviarse como solicitud de pedido. La API
  registra la solicitud y su estado, pero no procesa el pago ni confirma el
  despacho.
- Los mensajes de contacto se guardan en el backend para que el equipo pueda
  responder.
- El formulario ofrece actualmente un conjunto acotado de regiones y comunas
  chilenas. La cobertura geográfica completa no está definida en las fuentes
  visibles.

## 3. Usuarios y perfiles

| Perfil | Necesidades y permisos |
|---|---|
| Visitante | Navegar el sitio, consultar y buscar productos, ver detalles y crear una cuenta. |
| Cliente | Iniciar sesión y usar las funciones disponibles para clientes. No puede administrar el catálogo. |
| Administrador | Administrar productos desde el panel, con autorización validada por el backend. |
| Responsable técnico | Configurar servicios, base de datos, secretos y permisos del entorno. |

## 4. Escenarios de usuario y pruebas

### Historia 1 — Consultar productos (Prioridad P1)

Como visitante, quiero explorar el catálogo y encontrar un producto por nombre,
código o categoría para conocer las opciones disponibles.

**Importancia:** Es el flujo principal de consulta del negocio y demuestra la
integración del catálogo.

**Prueba independiente:** Abrir el catálogo con el backend activo, buscar un
producto conocido y abrir su detalle.

**Escenarios de aceptación:**

1. **Dado** que el servicio de productos está disponible, **cuando** el
   visitante abre el catálogo, **entonces** se muestran los productos recibidos
   desde el sistema.
2. **Dado** un término que coincide con un producto, **cuando** el visitante
   ejecuta la búsqueda, **entonces** se muestran los resultados coincidentes y
   su cantidad.
3. **Dado** un término sin coincidencias, **cuando** se ejecuta la búsqueda,
   **entonces** se informa que no se encontraron productos.

### Historia 2 — Crear una cuenta e iniciar sesión (Prioridad P1)

Como cliente, quiero registrarme e iniciar sesión para que el sistema reconozca
mi identidad y rol.

**Importancia:** La evaluación exige autenticación basada en JWT, roles y
gestión de sesión.

**Prueba independiente:** Registrar un cliente con datos válidos, iniciar
sesión y comprobar la sesión; usar credenciales incorrectas para comprobar el
rechazo.

**Escenarios de aceptación:**

1. **Dado** un RUN y correo válidos que no estén registrados, **cuando** se
   completa el registro, **entonces** se crea una cuenta de cliente.
2. **Dado** un correo y contraseña válidos, **cuando** el usuario inicia
   sesión, **entonces** el sistema reconoce su identidad y rol.
3. **Dadas** credenciales inválidas, **cuando** se intenta iniciar sesión,
   **entonces** se informa el error sin iniciar una sesión.

### Historia 3 — Administrar productos (Prioridad P1)

Como administrador, quiero crear, actualizar y eliminar productos para mantener
el catálogo vigente.

**Importancia:** El CRUD y la protección de acciones administrativas son
criterios explícitos de la evaluación.

**Prueba independiente:** Con una cuenta autorizada, crear un producto
temporal, actualizarlo, comprobar los cambios y eliminarlo.

**Escenarios de aceptación:**

1. **Dado** un administrador autenticado y datos válidos, **cuando** crea un
   producto, **entonces** el producto queda disponible en el catálogo.
2. **Dado** un producto existente, **cuando** el administrador lo actualiza,
   **entonces** los cambios aparecen al volver a consultar el catálogo.
3. **Dado** un producto existente, **cuando** el administrador confirma su
   eliminación, **entonces** deja de aparecer en el catálogo.
4. **Dado** un visitante o cliente sin rol administrador, **cuando** intenta
   modificar productos, **entonces** el backend rechaza la operación.

### Historia 4 — Mantener una selección de productos (Prioridad P2)

Como visitante o cliente, quiero agregar y quitar productos de mi selección
para revisarlos y guardar la lista en mi cuenta.

**Prueba independiente:** Agregar un producto, recargar la página, quitarlo y
comprobar el total estimado; después, iniciar sesión y guardar los productos
en la selección de la cuenta.

**Escenarios de aceptación:**

1. **Dado** un producto del catálogo, **cuando** se agrega a la selección,
   **entonces** aparece una sola vez en la lista.
2. **Dada** una selección con productos, **cuando** se quita un producto,
   **entonces** desaparece y se recalcula el total estimado.
3. **Dada** una selección y un cliente autenticado, **cuando** la guarda,
   **entonces** los productos que aún no están en su cuenta se agregan mediante
   la API y se confirma el resultado.

### Historia 5 — Enviar una consulta de contacto (Prioridad P3)

Como visitante, quiero completar el formulario de contacto para revisar la
validación de los datos y conocer los canales de atención.

**Prueba independiente:** Completar el formulario con datos válidos y comprobar
la confirmación de la API; probar también datos inválidos.

**Escenarios de aceptación:**

1. **Dado** un formulario incompleto o inválido, **cuando** se intenta enviar,
   **entonces** se informa qué datos deben corregirse.
2. **Dado** un formulario válido, **cuando** se envía, **entonces** la consulta
   se registra en el backend y la interfaz confirma su recepción.

### Casos límite

- El backend no está disponible o devuelve un error: el sitio muestra el
  problema y permite reintentar la carga del catálogo.
- La búsqueda no devuelve resultados: se muestra un estado vacío claro.
- El correo o RUN ya existe: el registro informa el conflicto y no duplica la
  cuenta.
- El token vence o una operación protegida devuelve `401`: la sesión se limpia
  y se solicita autenticarse nuevamente.
- Un cliente intenta acceder al panel o ejecutar un CRUD: el frontend
  restringe el acceso y el backend aplica la autorización definitiva.
- Se solicita un producto inexistente: la API responde `404`.

## 5. Requisitos

### 5.1 Requisitos funcionales

- **REQ-001:** El sitio debe ofrecer navegación a Inicio, Nosotros, Catálogo,
  Novedades, Contacto, Acceso y Mi selección.
- **REQ-002:** El catálogo debe obtener los productos del servicio de datos y
  mostrar un estado de carga, error y reintento cuando corresponda.
- **REQ-003:** El visitante debe poder abrir el detalle de un producto usando
  su código.
- **REQ-004:** La búsqueda debe filtrar por nombre, código, categoría o
  descripción y mostrar una cantidad de resultados o un mensaje sin resultados.
- **REQ-005:** El usuario debe poder agregar productos a Mi selección sin
  duplicar un mismo código.
- **REQ-006:** El usuario debe poder quitar productos de la selección y ver un
  total estimado basado en el precio residencial.
- **REQ-007:** El cliente autenticado debe poder guardar los productos de su
  selección en la selección persistida de su cuenta, sin duplicar códigos que
  ya estén guardados.
- **REQ-008:** El formulario de contacto debe validar sus campos, registrar la
  consulta mediante la API y confirmar su recepción.
- **REQ-009:** El registro debe validar RUN, nombre, apellidos, correo,
  contraseña, región, comuna y dirección.
- **REQ-010:** El sistema debe rechazar RUN o correos duplicados y asignar el
  rol Cliente al registro público, sin permitir que el solicitante elija el
  rol Administrador.
- **REQ-011:** El inicio de sesión debe validar correo y contraseña y entregar
  una sesión autenticada con el rol correspondiente y vencimiento definido.
- **REQ-012:** La sesión debe sobrevivir a una recarga mientras el token siga
  vigente y debe poder finalizarse explícitamente mediante Cerrar sesión.
- **REQ-013:** El navbar debe mostrar el acceso al panel solo a un usuario
  administrador y ofrecer Cerrar sesión cuando hay una sesión activa.
- **REQ-014:** El panel debe impedir el acceso a visitantes y clientes; el
  control del frontend no sustituye la autorización del backend.
- **REQ-015:** El administrador debe poder crear, editar y eliminar productos
  con código, categoría, nombre, descripción, unidad, precios residencial y
  comercial, stock e imagen. El código de un producto nuevo lo asigna el
  sistema.
- **REQ-016:** La API debe permitir consultar productos públicamente y
  restringir las operaciones de creación, actualización y eliminación al rol
  Administrador.
- **REQ-017:** El sistema debe aplicar validaciones de datos y comunicar de
  forma comprensible errores de validación, autenticación, permisos, datos
  duplicados y recursos inexistentes.
- **REQ-018:** Una instalación nueva debe contar con el catálogo inicial de
  productos provisto por la migración de datos, sin duplicar códigos ya
  existentes.
- **REQ-025:** Un cliente autenticado debe poder registrar una solicitud con
  dirección de entrega, preferencia de pago, productos y cantidades mediante
  `POST /api/selecciones`. El backend valida los productos y el stock
  disponible.
- **REQ-026:** Tras registrar una solicitud, la interfaz debe mostrar su
  identificador, estado y total informados por la API; si la API la rechaza,
  debe conservar la selección para que el cliente pueda corregirla o reintentar.
  La interfaz no debe afirmar que el pago o despacho fueron completados.
- **REQ-027:** La sección de novedades debe incluir al menos un contenido
  audiovisual institucional embebido en su página de detalle, reproducible
  desde el sitio y acompañado de una imagen de vista previa.

### 5.2 Requisitos de calidad y restricciones

- **REQ-019:** Las contraseñas deben almacenarse como hashes BCrypt y nunca
  devolverse en las respuestas de autenticación.
- **REQ-020:** Los tokens deben estar firmados, incluir expiración y ser
  validados por el backend; la clave de firma debe configurarse fuera del
  código fuente.
- **REQ-021:** Las contraseñas, roles y operaciones administrativas deben
  protegerse en el backend, incluso si un usuario evita la interfaz.
- **REQ-022:** La persistencia del sistema debe mantener la integridad de
  productos y usuarios mediante restricciones y migraciones de esquema
  versionadas.
- **REQ-023:** En el entorno de evaluación local, el catálogo inicial de 14
  productos debe mostrarse en menos de 3 segundos cuando frontend, API y base
  de datos están disponibles. Este objetivo debe medirse en el entorno de
  demostración.
- **REQ-024:** La documentación debe distinguir entre operaciones reales
  persistidas y funciones demostrativas que no envían datos.

### 5.3 Interfaces externas

| Interfaz | Operaciones |
|---|---|
| Autenticación | `POST /api/auth/registro`, `POST /api/auth/login`, `POST /api/auth/refresh` |
| Consulta de productos | `GET /api/productos`, `GET /api/productos/{codigo}` |
| Administración de productos | `POST /api/productos`, `PUT /api/productos/{codigo}`, `DELETE /api/productos/{codigo}`; requieren JWT de Administrador |
| Contacto | `POST /api/contactos` |
| Selección de la cuenta | `GET /api/seleccion`, `POST /api/seleccion`, `DELETE /api/seleccion/{codigoProducto}`; requiere JWT |
| Solicitudes de pedido | `GET /api/selecciones`, `POST /api/selecciones`; requiere JWT |
| Documentación de API | Swagger UI en `/swagger-ui/index.html`; especificación OpenAPI en `/v3/api-docs` |

## 6. Entidades principales

La base de datos persiste `Producto`, `Usuario`, `Contacto`, los elementos de
selección asociados a una cuenta y las solicitudes registradas por clientes.
La selección de navegación permanece local en el navegador hasta que el
cliente la guarda o la envía como solicitud.

```mermaid
erDiagram
    PRODUCTO {
        string codigo PK
        string categoria
        string nombre
        string descripcion
        string unidad
        decimal precio_residencial
        decimal precio_comercial
        integer stock
        string imagen
    }

    USUARIO {
        bigint id PK
        string run UK
        string nombre
        string apellidos
        string email UK
        string password_hash
        string rol
        string region
        string comuna
        string direccion
    }

    CONTACTO {
        bigint id PK
        string nombre
        string email
        string telefono
        string mensaje
    }

    SELECCION_ITEM {
        bigint id PK
        bigint usuario_id FK
        string producto_codigo FK
        integer cantidad
    }

    SOLICITUD {
        bigint id PK
        bigint usuario_id FK
        string estado
        string metodo_pago
        string direccion_entrega
        decimal total
    }

    USUARIO ||--o{ SELECCION_ITEM : guarda
    PRODUCTO ||--o{ SELECCION_ITEM : contiene
    USUARIO ||--o{ SOLICITUD : registra
```

## 7. Arquitectura y restricciones técnicas

- El frontend es una aplicación web de una sola página que consume la API REST.
- El backend organiza las operaciones en controladores, servicios y
  repositorios.
- MySQL es la base de datos del entorno normal; Flyway administra el esquema.
  H2 se utiliza únicamente en las pruebas automatizadas.
- En desarrollo local, Vite reenvía `/api` al backend en
  `http://localhost:8080`.
- El JWT se conserva en `sessionStorage`: sobrevive a una recarga, pero no es
  una cookie `HttpOnly` y no persiste al cerrar la sesión del navegador.
- La selección de navegación se conserva localmente en el navegador. Al
  guardarla, el frontend consulta `GET /api/seleccion` y agrega mediante
  `POST /api/seleccion` solo los códigos que aún no están en la cuenta.
  Para solicitar un pedido, el frontend envía las cantidades, dirección y
  preferencia de pago a `POST /api/selecciones`. El backend registra una
  solicitud pendiente; no procesa pagos ni confirma el despacho.
- Para publicar frontend y backend en orígenes distintos se debe configurar
  CORS y HTTPS; ese despliegue no forma parte de la configuración local actual.

### 7.1 Flujo de consulta del catálogo

El navegador nunca se conecta directamente a MySQL. La consulta recorre la API
y las capas del backend:

```mermaid
sequenceDiagram
    actor Visitante
    participant UI as Frontend
    participant Controller as Controlador REST
    participant Service as Servicio
    participant Repository as Repositorio
    participant DB as MySQL

    Visitante->>UI: Abrir catálogo
    UI->>Controller: GET /api/productos
    Controller->>Service: Solicitar productos
    Service->>Repository: Consultar catálogo
    Repository->>DB: SELECT productos
    DB-->>Repository: Registros
    Repository-->>Service: Productos
    Service-->>Controller: Respuestas de producto
    Controller-->>UI: JSON con productos
    UI-->>Visitante: Mostrar catálogo y permitir búsqueda local
```

### 7.2 Flujo de autenticación y administración

```mermaid
sequenceDiagram
    actor Usuario
    participant UI as Frontend
    participant Auth as API de autenticación
    participant Users as Repositorio de usuarios
    participant DB as MySQL
    participant Security as Seguridad de la API
    participant Products as API de productos

    Usuario->>UI: Enviar correo y contraseña
    UI->>Auth: POST /api/auth/login
    Auth->>Users: Buscar usuario por correo
    Users->>DB: Consultar cuenta y hash
    DB-->>Users: Datos de usuario
    Users-->>Auth: Usuario y rol
    Auth->>Auth: Comparar contraseña con BCrypt y firmar JWT
    Auth-->>UI: Token, vencimiento y perfil
    UI->>UI: Guardar token y perfil en sessionStorage
    Usuario->>UI: Administrar producto
    UI->>Security: POST, PUT o DELETE con Bearer JWT
    Security->>Security: Validar firma, expiración y rol
    Security->>Products: Autorizar operación de administrador
    Products->>DB: Persistir cambio de producto
    DB-->>Products: Resultado
    Products-->>UI: Respuesta de la operación
    UI-->>Usuario: Actualizar catálogo o mostrar error
```

Si la autenticación falla, el backend devuelve un error y no entrega un token.
Si el token falta o no tiene el rol administrador, la API rechaza la escritura;
el control visual del frontend no es la única barrera de seguridad.

## 8. Criterios de éxito verificables

- **SC-001:** Con el servicio de productos activo, el catálogo muestra todos
  los productos recibidos y no una lista de demostración local.
- **SC-002:** Para una consulta coincidente, el catálogo muestra solo los
  productos que cumplen el término; para una consulta sin coincidencias,
  informa el resultado vacío.
- **SC-003:** El registro rechaza RUN o correos duplicados y nunca asigna
  privilegios de administrador a través del formulario público.
- **SC-004:** Las operaciones administrativas con una sesión autorizada se
  reflejan en la siguiente consulta del catálogo.
- **SC-005:** El `100 %` de los intentos de escritura sin autorización de
  administrador se rechaza.
- **SC-006:** Al vencer o invalidarse el token, la sesión desaparece del
  frontend y se solicita autenticación nuevamente.
- **SC-007:** Una solicitud aceptada muestra el identificador, estado y total
  de la API; una solicitud rechazada conserva los productos seleccionados.
- **SC-008:** La novedad del comercial muestra la vista previa en su tarjeta y
  permite reproducir el archivo de video desde el detalle de la noticia.
- **SC-009:** Al guardar la selección con JWT, la API recibe `POST
  /api/seleccion` por cada producto que aún no exista en la selección de la
  cuenta; los productos ya guardados no se duplican.
- **SC-010:** El catálogo inicial de 14 productos cumple el objetivo de carga
  de menos de 3 segundos en el entorno local de evaluación.

## 9. Trazabilidad con la rúbrica compartida

La siguiente relación cubre los doce criterios de implementación y explicación
incluidos en la rúbrica completa compartida. Los porcentajes suman 100 %.

| Criterio de la rúbrica | Peso | Requisitos y secciones relacionadas |
|---|---:|---|
| Backend conectado a base de datos, con lógica y modelos | 8 % | REQ-015–REQ-022; secciones 6 y 7 |
| API REST CRUD con Spring Boot y Swagger | 8 % | REQ-015–REQ-018; sección 5.3 y Swagger |
| Integración frontend-backend mediante API REST | 6 % | REQ-002, REQ-009–REQ-016; sección 7 |
| Autenticación backend con roles y JWT | 6 % | REQ-009–REQ-011, REQ-019–REQ-021 |
| Gestión de sesiones frontend y persistencia | 6 % | REQ-012; sección 7 |
| Restricciones de acceso a funciones frontend | 6 % | REQ-013–REQ-016, REQ-021 |
| Descripción del backend, base de datos, lógica y modelos | 12 % | Secciones 5, 6 y 7 |
| Explicación de servicios REST CRUD y Swagger | 12 % | REQ-015–REQ-017; sección 5.3 |
| Justificación de integración y análisis del flujo de datos | 10 % | Secciones 7.1 y 7.2 |
| Descripción de autenticación, roles y JWT | 10 % | REQ-010, REQ-011, REQ-019–REQ-021; sección 7.2 |
| Exposición de la gestión y persistencia de sesión frontend | 8 % | REQ-012; sección 7.2 |
| Explicación de restricciones de acceso frontend | 8 % | REQ-013–REQ-016, REQ-021; sección 7.2 |
| **Total** | **100 %** | |

## 10. Glosario

- **API REST:** interfaz HTTP que permite consultar y administrar productos y
  autenticar usuarios.
- **JWT:** token firmado que representa la sesión autenticada y sus permisos.
- **RUN:** identificador chileno validado en el registro.
- **Flyway:** herramienta que aplica migraciones versionadas de base de datos.
- **Selección:** lista local que el cliente autenticado puede guardar en su
  cuenta mediante `/api/seleccion`; no representa una orden de compra.
