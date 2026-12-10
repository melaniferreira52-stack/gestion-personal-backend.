# Gestión de Personal — Backend con microservicios, OAuth 2.0 y reportes en PDF

> SENA · Tecnólogo en Análisis y Desarrollo de Software · Node.js
> **Aprendiz:** [Nombre completo] · **Ficha:** [3406204 / 3406211] · **Instructor:** Mauricio Rivero
> **Evaluación:** Backend con microservicios, OAuth 2.0 y reportes en PDF

---

## 1. Descripción

Backend de una aplicación de **gestión de personal**. Una organización administra sus personas, sus teléfonos y sus perfiles en redes sociales, y los consulta desde una aplicación móvil en React Native. Antes de ver cualquier dato, cada usuario debe iniciar sesión con **Google**, con **Facebook** o con su **correo electrónico** (verificado con un código enviado por EmailJS). Además, se puede descargar un **reporte en PDF** con todo el personal registrado.

La solución está formada por **tres microservicios independientes**, cada uno con su propia API REST, su `package.json`, sus variables de entorno, su rama en el repositorio y su despliegue:

| Microservicio | Responsabilidad |
|---|---|
| **Autenticación** | Registro, verificación del correo, inicio de sesión (correo, Google y Facebook) y emisión del JWT. |
| **Gestión de personal** | CRUD de personas, teléfonos, redes sociales y perfiles sociales. |
| **Reportes** | Genera el PDF con los datos que le entrega gestión de personal por HTTPS. |

---

## 2. Arquitectura

```mermaid
flowchart LR
  C["Cliente<br/>App React Native o Postman"]
  A["srv-autenticacion<br/>puerto 3001"]
  G["srv-gestion<br/>puerto 3000"]
  R["srv-reportes<br/>puerto 3002"]
  DBA[("Supabase PostgreSQL<br/>esquema authentication")]
  DBG[("Supabase PostgreSQL<br/>esquema personal_management")]
  EXT["Google · Facebook · EmailJS"]

  C -->|"1. registro, login, OAuth"| A
  C -->|"2. CRUD con JWT"| G
  C -->|"3. reporte con JWT"| R
  R -->|"HTTPS + JWT reenviado"| G
  A --> DBA
  G --> DBG
  A -.-> EXT
```

**Reglas de arquitectura que se cumplen**

- Cada microservicio tiene su propio `package.json`, su `.env` y su comando `npm start`, y vive en su propia rama.
- Cada uno se despliega por separado, sin tocar los otros.
- Ningún microservicio consulta las tablas de otro. Reportes obtiene la información **por HTTPS** desde gestión de personal.
- Cada servicio se organiza por capas: **rutas → middleware → controladores → services → modelos** (y repositorios para el acceso a datos).
- Los tres comparten el mismo `JWT_SECRET`: autenticación **firma** el token y gestión y reportes lo **verifican** por sí mismos. Si falta, es falso o expiró, responden `401`.
- Supabase se usa **solo como base de datos** (sin Supabase Auth): el registro, la verificación, el ingreso con Google y Facebook y el JWT están implementados en el backend.

---

## 3. Ramas, plataforma y direcciones

| Servicio | Rama | Plataforma | Puerto local | Dirección pública |
|---|---|---|---|---|
| Autenticación | `srv-autenticacion` | Render (Web Service) | 3001 | https://srv-autenticacion-4ul9.onrender.com |
| Gestión de personal | `srv-gestion` | Render (Web Service) | 3000 | https://srv-gestion-XXXX.onrender.com |
| Reportes | `srv-reportes` | Render (Web Service) | 3002 | https://srv-reportes-XXXX.onrender.com |
| Documentación (este README, SQL, Postman, evidencias) | `main` | — (no se despliega) | — | — |

Cada rama de servicio contiene **solo** su microservicio y no se fusiona con las demás ni con `main`.
`GET /` en cada servicio responde un mensaje que confirma que está activo.

---

## 4. Estructura del repositorio

```
rama main                           rama srv-autenticacion (srv-gestion y srv-reportes: igual)
├── README.md                       ├── package.json
├── parametrization/                ├── package-lock.json
│   ├── authentication.sql          ├── .env.example
│   └── personal_management.sql     ├── .gitignore
├── postman/                        └── src/
│   └── (colección exportada)           ├── config/
└── docs/                               ├── controllers/
    ├── evidencias/                     ├── middleware/
    └── reporte_ejemplo.pdf             ├── models/
                                        ├── repositories/
                                        ├── routes/
                                        ├── services/
                                        ├── utils/
                                        └── index.js
```

---

## 5. Tecnologías

- **Node.js 20.12 o superior** y **Express** (CommonJS en los tres servicios).
- **PostgreSQL en Supabase**, con el paquete `postgres`.
- **JWT** con `jsonwebtoken` (algoritmo `HS256`).
- **EmailJS** (`@emailjs/nodejs`) para el correo de verificación, usado desde el backend.
- **OAuth 2.0 (Authorization Code)** con Google y Facebook, implementado con `fetch`.
- **pdfkit** para generar el PDF (ver sección 15).
- **Render** para el despliegue.

---

## 6. Base de datos

Un proyecto de Supabase con **dos esquemas** (no se usa `public`):

| Esquema | Lo usa | Tablas |
|---|---|---|
| `authentication` | Solo `srv-autenticacion` | `cuenta`, `identidad_proveedor`, `codigo_verificacion`, `oauth_state`, `codigo_oauth` |
| `personal_management` | Solo `srv-gestion` | `usuario`, `telefono`, `red_social`, `perfil_social` |

Los scripts SQL (con datos de ejemplo ficticios en `personal_management`) están en `parametrization/`:

- `parametrization/authentication.sql`
- `parametrization/personal_management.sql`

Para crear las tablas: en Supabase, **SQL Editor → New snippet**, pegar el script y ejecutarlo (si pregunta por RLS, elegir *Run and enable RLS*).

**Conexión:** se usa el **Session pooler** (host `...pooler.supabase.com`, puerto `5432`) con SSL. La conexión directa del plan gratuito usa solo IPv6. El pool se crea con `prepare: false`, compatible también con el modo *transaction* (puerto 6543) de plataformas como Vercel.

---

## 7. Variables de entorno

Cada servicio incluye un `.env.example` con los nombres (sin valores secretos). El `.env` real **nunca** se sube al repositorio (`.gitignore` excluye `.env` y `node_modules`). En el despliegue se configuran en el panel de Render.

### srv-autenticacion

| Variable | Descripción |
|---|---|
| `PORT` | Puerto local (3001). En Render lo asigna la plataforma. |
| `DATABASE_URL` | Cadena del Session pooler de Supabase. |
| `JWT_SECRET` | Secreto con el que se firma el JWT (el mismo en los tres servicios). |
| `JWT_EXPIRES_IN` | Duración del token (por ejemplo `1h`). |
| `CORS_ORIGIN` | Origen permitido para CORS (`*` en pruebas). |
| `BASE_URL` | Dirección pública del propio servicio (sin barra final). Con ella se arman las direcciones de retorno de Google y Facebook. |
| `APP_REDIRECT_URL` | Adónde se redirige tras el OAuth con el código de un solo uso. En la entrega: `<BASE_URL>/api/auth/oauth/resultado`; en la revisión en clase: el enlace profundo de la app (por ejemplo `miapp://auth`). |
| `EMAILJS_SERVICE_ID` | Identificador del servicio de correo de EmailJS. |
| `EMAILJS_TEMPLATE_ID` | Identificador de la plantilla. |
| `EMAILJS_PUBLIC_KEY` | Clave pública de EmailJS. |
| `EMAILJS_PRIVATE_KEY` | Clave privada de EmailJS. |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | Credenciales OAuth de Google. |
| `FACEBOOK_APP_ID` / `FACEBOOK_APP_SECRET` | Credenciales de la app de Meta. |
| `FACEBOOK_API_VERSION` | Versión de la API de Facebook (por ejemplo `v21.0`). |

### srv-gestion

| Variable | Descripción |
|---|---|
| `PORT` | Puerto local (3000). |
| `DATABASE_URL` | Cadena del Session pooler de Supabase. |
| `JWT_SECRET` | El mismo secreto que en autenticación. |
| `CORS_ORIGIN` | Origen permitido para CORS. |

### srv-reportes

| Variable | Descripción |
|---|---|
| `PORT` | Puerto local (3002). |
| `JWT_SECRET` | El mismo secreto que en autenticación. |
| `CORS_ORIGIN` | Origen permitido para CORS. |
| `GESTION_URL` | Dirección pública de gestión de personal (sin barra final). En local: `http://localhost:3000`. |
| `GESTION_TIMEOUT_MS` | *(Opcional)* Tiempo máximo de espera a gestión en milisegundos (25000 por defecto). |

---

## 8. Instalación local

Requisitos: Node.js 20.12 o superior, Git y una cuenta de Supabase con los scripts SQL ejecutados.

Cada servicio se clona desde su rama. Ejemplo con gestión de personal:

```bash
git clone --branch srv-gestion --single-branch https://github.com/USUARIO/gestion-personal-backend.git srv-gestion
cd srv-gestion
npm install
cp .env.example .env      # en Windows: copy .env.example .env
# completar los valores del .env
npm start
```

Repetir con `srv-autenticacion` y `srv-reportes`. Al arrancar, cada servicio imprime su puerto; al abrir `http://localhost:PUERTO/` responde un mensaje de "activo":

| Servicio | URL local |
|---|---|
| Autenticación | http://localhost:3001 |
| Gestión de personal | http://localhost:3000 |
| Reportes | http://localhost:3002 |

Para probar el reporte en local deben estar encendidos gestión y reportes, y los tres `.env` deben tener el **mismo** `JWT_SECRET`.

---

## 9. Despliegue en Render

Cada rama de servicio se despliega como un **Web Service** independiente:

1. En Render: **New + → Web Service** y elegir el repositorio (con la opción *Public Git Repository* si el repositorio es público).
2. **Branch:** la rama del servicio (`srv-autenticacion`, `srv-gestion` o `srv-reportes`).
3. **Build Command:** `npm install` · **Start Command:** `npm start` · **Instance Type:** Free.
4. Cargar las variables de entorno de la sección 7 (sin `PORT`, que Render asigna).
5. Crear el servicio y copiar su dirección pública.
6. En autenticación, poner `BASE_URL` y `APP_REDIRECT_URL` con la dirección real y registrar las direcciones de retorno en Google y Facebook (secciones 10 y 11).
7. En reportes, poner en `GESTION_URL` la dirección pública de gestión.
8. Si el servicio se creó con *Public Git Repository*, cada cambio se publica con **Manual Deploy → Deploy latest commit**.

Los servicios se comunican por sus direcciones públicas y comparten el mismo `JWT_SECRET`.

---

## 10. Configuración de Google (OAuth 2.0)

1. En [Google Cloud Console](https://console.cloud.google.com) crear un proyecto (por ejemplo `gestion-personal`).
2. **Google Auth Platform → Información de la marca / Público:** tipo **Externo**, estado **Prueba**, y agregar los correos que podrán entrar en **Usuarios de prueba**.
3. **Clientes → Crear cliente →** tipo **Aplicación web**.
4. **URI de redireccionamiento autorizados:**

   | Entorno | URI |
   |---|---|
   | Local | `http://localhost:3001/api/auth/google/callback` |
   | Producción | `https://srv-autenticacion-4ul9.onrender.com/api/auth/google/callback` |

5. Copiar el ID de cliente y el secreto a `GOOGLE_CLIENT_ID` y `GOOGLE_CLIENT_SECRET`.
6. Permisos solicitados: `openid email profile`.

---

## 11. Configuración de Facebook (OAuth 2.0)

1. En [Meta for Developers](https://developers.facebook.com) crear una app con el caso de uso **Autenticar y solicitar datos de usuarios con Inicio de sesión con Facebook**.
2. En **Casos de uso → Personalizar** agregar el permiso `email` (`public_profile` viene por defecto).
3. **URI de redireccionamiento de OAuth válidos** (solo HTTPS; `http://localhost` lo permite Facebook automáticamente en modo Desarrollo):

   | Entorno | URI |
   |---|---|
   | Producción | `https://srv-autenticacion-4ul9.onrender.com/api/auth/facebook/callback` |

4. **Configuración de la app → Básica → Dominios de la app:** el dominio **sin** `https://` ni rutas (`srv-autenticacion-4ul9.onrender.com`).
5. Copiar el identificador y la clave secreta a `FACEBOOK_APP_ID` y `FACEBOOK_APP_SECRET`.
6. Mientras la app está en modo **Desarrollo**, solo pueden ingresar las cuentas con un rol en la app (Roles de la app).
7. Permisos solicitados: `email public_profile`. Si la cuenta no entrega correo, el servicio responde un error claro (`400`).

---

## 12. Configuración de EmailJS

El correo de verificación se envía **desde el backend** (nunca desde la app) con `@emailjs/nodejs`.

1. En [emailjs.com](https://www.emailjs.com) crear una cuenta y, en **Email Services**, conectar un servicio (Gmail). Guardar el **Service ID**.
2. En **Email Templates** crear una plantilla con:
   - **Subject:** `Código de verificación`
   - **To Email:** `{{to_email}}`
   - **Content:** `Hola {{nombre}}, tu código de verificación es: {{codigo}}. Vence en 15 minutos.`

   Guardar el **Template ID**. Las variables de la plantilla deben llamarse exactamente `to_email`, `nombre` y `codigo`.
3. En **Account → General** copiar la **Public Key** y en **API Keys** la **Private Key**.
4. En **Account → Security** activar **Allow EmailJS API for non-browser applications** (viene desactivado).
5. Cargar los cuatro valores en `EMAILJS_SERVICE_ID`, `EMAILJS_TEMPLATE_ID`, `EMAILJS_PUBLIC_KEY` y `EMAILJS_PRIVATE_KEY`.

Notas: EmailJS funciona por HTTPS, así que no lo afecta el bloqueo de puertos SMTP de Render. El plan gratuito permite 200 envíos al mes. Si el envío falla, el servicio informa el error sin detenerse y la persona puede pedir el reenvío.

---

## 13. Endpoints

**Formato de error uniforme en los tres servicios:**

```json
{ "error": "mensaje", "detalles": [ { "campo": "password", "mensaje": "Mínimo 8 caracteres, con mayúscula, minúscula y número" } ] }
```

La sesión se envía con el encabezado `Authorization: Bearer <token>`, sin cookies. Todas las respuestas son JSON, excepto el PDF y las redirecciones de OAuth.

**Códigos de estado usados**

| Código | Cuándo |
|---|---|
| 200 / 201 | Operación correcta / registro creado. |
| 400 | Datos inválidos o referencia inexistente. |
| 401 | Sin sesión válida o credenciales incorrectas. |
| 403 | Cuenta sin verificar. |
| 404 | Registro o ruta inexistente. |
| 409 | Registro duplicado o relacionado con otros datos. |
| 500 | Error interno no previsto. |
| 502 / 503 | Un servicio del que se depende no responde. |

### 13.1 Autenticación (`/api/auth`)

| Método y ruta | Token | Entrada | Resultado |
|---|---|---|---|
| `GET /` | No | — | `200` mensaje de "servicio activo". |
| `POST /api/auth/registro` | No | `correo`, `password`, `nombre` | `201` y envío del código. `400` datos inválidos. `409` correo ya registrado. |
| `POST /api/auth/verificar` | No | `correo`, `codigo` (6 dígitos) | `200`. `400` código inválido, usado, vencido o con más de 5 intentos. |
| `POST /api/auth/reenviar-verificacion` | No | `correo` | `200`. Anula el código anterior y envía uno nuevo. |
| `POST /api/auth/login` | No | `correo`, `password` | `200` con `token`. `401` correo inexistente o clave errada (mismo mensaje). `403` cuenta sin verificar. |
| `GET /api/auth/google` | No | — | Redirige a Google. |
| `GET /api/auth/google/callback` | No | `code`, `state` (los envía Google) | Redirige a `APP_REDIRECT_URL?codigo=...`. `400` si se cancela, el `state` es inválido o falta el correo. |
| `GET /api/auth/facebook` | No | — | Redirige a Facebook. |
| `GET /api/auth/facebook/callback` | No | `code`, `state` (los envía Facebook) | Igual que Google. |
| `POST /api/auth/oauth/token` | No | `codigo` | `200` con `token`. `401` si el código es inválido, ya se usó o venció. |
| `GET /api/auth/oauth/resultado` | No | `codigo` (query) | `200` mostrando el código recibido, para probar sin la app. |
| `GET /api/auth/perfil` | Sí | — | `200` con los datos de la cuenta, sin información sensible. `401` sin token. |

Ejemplo de login:

```json
POST /api/auth/login
{ "correo": "persona@correo.com", "password": "Clave12345" }

200 { "token": "eyJhbGciOi...", "tipo": "Bearer" }
```

### 13.2 Gestión de personal (todos exigen token)

| Recurso | Endpoints |
|---|---|
| Personas | `GET /api/usuarios` · `GET /api/usuarios/:id` (con teléfonos y perfiles) · `POST /api/usuarios` · `PUT /api/usuarios/:id` · `DELETE /api/usuarios/:id` |
| Teléfonos | `GET /api/telefonos` · `GET /api/telefonos/usuario/:usuarioId` · `POST /api/telefonos` · `PUT /api/telefonos/:id` · `DELETE /api/telefonos/:id` |
| Redes sociales | `GET /api/redes-sociales` · `POST /api/redes-sociales` · `PUT /api/redes-sociales/:id` · `DELETE /api/redes-sociales/:id` |
| Perfiles sociales | `GET /api/perfiles-sociales` · `GET /api/perfiles-sociales/usuario/:usuarioId` · `POST /api/perfiles-sociales` · `PUT /api/perfiles-sociales/:redSocialId/:usuarioId` · `DELETE /api/perfiles-sociales/:redSocialId/:usuarioId` |

**Cuerpos de entrada**

| Recurso | Campos |
|---|---|
| Persona | `primer_nombre`, `segundo_nombre` (opcional), `primer_apellido`, `segundo_apellido` (opcional), `fecha_nacimiento` (`AAAA-MM-DD`), `ciudad_domicilio` |
| Teléfono | `numero_telefono`, `tipo_telefono` (`Celular`, `Fijo`, `Trabajo` u `Otro`), `usuario_id`, `activo` (opcional, 0 o 1) |
| Red social | `nombre`, `url` |
| Perfil social | `red_social_id`, `usuario_id`, `url_perfil` |

**Reglas de negocio**

- El borrado de personas es **lógico** (`estado = 0`) y los listados muestran solo las activas.
- La **edad se calcula en el servidor** a partir de la fecha de nacimiento, que no puede ser futura. El cliente no puede enviar `edad` ni `estado`.
- Una persona no puede tener dos perfiles en la misma red social (`409`).
- No se puede eliminar una red social que tenga perfiles asociados (`409`).
- Un teléfono o perfil que referencia una persona o red inexistente responde `400`.
- Se ampliaron las columnas de texto de los scripts originales (por ejemplo, `url_perfil` a `VARCHAR(255)`), conservando tablas y relaciones.

### 13.3 Reportes

| Método y ruta | Token | Resultado |
|---|---|---|
| `GET /` | No | `200` mensaje de "servicio activo". |
| `GET /api/reportes/personas` | Sí | `200` con un **PDF** (`Content-Type: application/pdf`, `Content-Disposition: attachment; filename="reporte_personas_AAAA-MM-DD.pdf"`). `401` sin token válido. `502` / `503` en JSON si gestión de personal no responde (nunca un PDF incompleto). |

**Contenido del PDF:** título, fecha y hora de generación, correo de la cuenta que lo pidió, total de personas y, por cada persona activa: nombre completo, fecha de nacimiento, edad, ciudad, sus teléfonos (número, tipo y si está activo) y sus perfiles sociales (red y dirección). Quien no tiene teléfonos o perfiles aparece con **"Sin registros"**. Incluye paginación ("Página X de Y"), tildes y eñes correctas y un texto específico cuando no hay personas.

Para armarlo, reportes consulta por HTTPS a gestión (`/api/usuarios`, `/api/telefonos`, `/api/perfiles-sociales` y `/api/redes-sociales`), reenviando el token del usuario, y une los datos por persona.

---

## 14. Patrones de diseño

Todos están implementados en el proyecto y se usan en el flujo real.

| Patrón | Servicio | Archivo(s) | Problema que resuelve | Justificación |
|---|---|---|---|---|
| **Singleton** | Gestión y autenticación | `src/config/db.js` | Evitar abrir varias conexiones o *pools* a Supabase. | Una sola instancia de `Database` comparte el pool en todo el servicio; mejor uso de las conexiones limitadas del plan gratuito. |
| **Repository** | Gestión y autenticación | `src/repositories/*.js` | Mezclar SQL con la lógica de negocio. | Todo el SQL (con parámetros) queda aislado; controladores y modelos no conocen la base de datos. |
| **Observer** | Autenticación | `src/utils/Publicador.js`, `src/config/eventos.js` | El registro quedaría acoplado al envío del correo. | El evento `verificacion.solicitada` dispara el correo; si EmailJS falla, el registro no se rompe y se puede reenviar. |
| **Strategy** | Autenticación | `src/strategies/GoogleStrategy.js`, `src/strategies/FacebookStrategy.js` | Cada proveedor OAuth tiene URLs y pasos distintos. | Cada estrategia encapsula su URL de autorización y el intercambio del código con una interfaz común; agregar otro proveedor no modifica el servicio. |
| **Factory Method** | Autenticación | `src/strategies/index.js` | Decidir qué estrategia usar según el proveedor de la ruta. | `crearEstrategia(proveedor)` centraliza la creación y responde `404` si el proveedor no existe. |
| **Adapter** | Autenticación | `src/utils/adaptadoresPerfil.js` | Google y Facebook devuelven el perfil en formatos distintos. | Ambos se convierten a un mismo formato (`proveedor`, `uid`, `correo`, `nombre`) antes de crear o vincular la cuenta. |
| **Facade** | Reportes | `src/services/reporteFacade.js` | El controlador tendría que conocer la consulta, la unión de datos y el dibujo del PDF. | `generarReporte()` expone una sola operación que consulta a gestión, organiza los datos y genera el PDF. |
| **Decorator** | Reportes | `src/services/ConReintentos.js` | Las llamadas a gestión pueden fallar si el servicio gratuito está dormido. | Envuelve al cliente HTTP y le añade reintentos y registro de tiempos sin modificar su código. |

---

## 15. Paquete de npm para el PDF

El PDF se genera con **`pdfkit`**, instalado con `npm install` y declarado en `dependencies` del `package.json` de la rama `srv-reportes`, para que Render lo instale al desplegar.

```bash
npm install pdfkit
```

No se construye el PDF a mano ni se copia código de la librería dentro del proyecto. El PDF se genera en memoria y se envía directamente (no se guarda en el servidor).

---

## 16. Validación, encapsulamiento y manejo de errores

**Validación de datos** (en el servidor, con `400` y el detalle del campo que falla)

| Dato | Regla |
|---|---|
| Correo | Formato válido; se guarda sin espacios y en minúsculas. |
| Contraseña | Mínimo 8 caracteres, con mayúscula, minúscula y número. |
| Textos (nombres, ciudad, red) | Obligatorios cuando corresponde y sin superar el tamaño de la columna. |
| Fecha de nacimiento | Fecha real (`AAAA-MM-DD`) y no futura. |
| Teléfono y tipo | Entre 7 y 15 dígitos (admite `+` inicial); tipo dentro de la lista permitida. |
| Direcciones web | Deben empezar por `http://` o `https://`. |
| Identificadores | Enteros positivos. |
| Campos de control | La edad, el estado de la persona y la verificación de la cuenta no se toman de lo que envíe el cliente. |

**Encapsulamiento y datos protegidos**

- Las clases del dominio (`Usuario`, `Telefono`, `RedSocial`, `PerfilSocial`, `Cuenta`, `PersonaReporte`) tienen **campos privados (`#`)** y acceso mediante *getters* y *setters* que validan.
- Las respuestas nunca incluyen contraseñas, hashes, códigos de verificación ni secretos.
- Las contraseñas se guardan con **`crypto.scrypt` y sal** aleatoria; los códigos de verificación y de OAuth se guardan solo como **hash HMAC-SHA256** y se comparan con `timingSafeEqual`.
- Todas las consultas SQL usan **parámetros**; nunca se concatenan valores.
- Cada capa cumple su función: los controladores no contienen SQL y los modelos no conocen `req` ni `res`.
- Los secretos solo existen en variables de entorno.

**Seguridad de la verificación y del OAuth**

- Código de verificación: aleatorio, de un solo uso, guardado como hash, vence a los **15 minutos** y admite **5 intentos**; el reenvío anula el anterior.
- OAuth: parámetro `state` aleatorio guardado en la base de datos y consumido una sola vez; el `callback` entrega un **código de un solo uso** (vence a los **5 minutos**) y el cliente lo cambia por el JWT. **El JWT nunca viaja en la URL.**
- Una sola cuenta por correo: si el correo ya existe, la identidad del proveedor se vincula a esa cuenta; si no estaba verificada, se anula su contraseña.
- El `state`, los códigos y los intentos viven en la base de datos (no en memoria), porque el servicio puede reiniciarse o ejecutarse en varias instancias.

**Gestión de errores**

- Toda operación que puede fallar (base de datos, correo, proveedores OAuth, llamadas entre servicios y generación del PDF) va dentro de `try / catch`.
- Un **manejador de errores central** por servicio traduce los errores a códigos HTTP (por ejemplo, `23505` de PostgreSQL → `409`, `23503` → `400`).
- El cliente nunca recibe la traza, el SQL ni datos internos: el detalle se registra solo en el servidor.
- Un error en una petición no detiene el servicio.

---

## 17. Pruebas con Postman

La colección exportada está en `postman/` y apunta a las direcciones desplegadas, con casos correctos y casos de error.

Variables de la colección:

| Variable | Contenido |
|---|---|
| `auth_url` | Dirección pública de autenticación. |
| `gestion_url` | Dirección pública de gestión de personal. |
| `reportes_url` | Dirección pública de reportes. |
| `token` | JWT (se guarda solo al iniciar sesión). |
| `oauth_codigo` | Código de un solo uso de Google o Facebook. |
| `test_email`, `test_password` | Cuenta de prueba (vacías en el archivo exportado). |

Para usarla: importar el archivo en Postman, llenar las variables, ejecutar primero `login` (guarda el token) y después las demás peticiones, que usan `Authorization: Bearer {{token}}`. El inicio de sesión con Google y Facebook se hace en el navegador (`/api/auth/google` y `/api/auth/facebook`) y el código obtenido se cambia por el token con `POST /api/auth/oauth/token`.

---

## 18. Evidencias

En `docs/evidencias/` están las capturas (sin secretos visibles):

- Despliegue de cada servicio con su rama.
- Registro y correo de verificación recibido.
- Ingreso con Google.
- Ingreso con Facebook.
- Una operación de cada recurso de gestión de personal.
- Errores controlados.
- Reporte descargado.

Además, `docs/reporte_ejemplo.pdf` es un PDF generado por el sistema desplegado.

---

## 19. Entrega

- Repositorio con las cuatro ramas (`main`, `srv-autenticacion`, `srv-gestion`, `srv-reportes`) y un historial de *commits* progresivo.
- Direcciones públicas de los tres servicios (sección 3).
- Una **cuenta de prueba ya verificada**, entregada al instructor por un medio privado. No está escrita en el repositorio.
- Los datos de personas son **ficticios**.

---

## 20. Notas de operación

- **Render (plan gratuito):** un servicio se suspende tras 15 minutos sin tráfico y tarda cerca de un minuto en volver. Antes de probar, abrir las tres direcciones para activarlos. El servicio de reportes reintenta las llamadas a gestión para tolerar esa demora.
- **Supabase (plan gratuito):** pausa el proyecto tras una semana sin actividad; conviene comprobar que no esté pausado antes de la revisión.
- **EmailJS (plan gratuito):** 200 envíos al mes; al agotarse, los envíos adicionales se descartan.
- **Revisión con la app:** cambiar `APP_REDIRECT_URL` al enlace profundo de la app (por ejemplo `miapp://auth`).

---

## 21. Declaración de uso de asistencia de IA

Durante el desarrollo de este proyecto se utilizó **Claude (Anthropic)** como asistente de apoyo para orientar la planeación por pasos, explicar conceptos, proponer la estructura y el código base de los microservicios y ayudar a depurar errores. El código fue ejecutado y probado por la aprendiz (pruebas en Postman y en el navegador, tanto en local como en el despliegue), y la creación de cuentas y credenciales (Supabase, Google, Facebook, EmailJS, Render y GitHub), la configuración de variables de entorno y el despliegue fueron realizados por ella.