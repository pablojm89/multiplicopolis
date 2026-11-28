# Nube: Google Apps Script + Hojas de Google

El código del Apps Script **no está en el repo**: vive en el proyecto de Apps Script de Pablo.
La URL del despliegue está en `DEFAULT_BACKEND_URL` (`app.js`). El juego se identifica con `app: "multiplicopolis"`.

## Protocolo (deducido del cliente)

**GET** `<URL>?app=multiplicopolis&classCode=<código de aula>&type=<tipo>`
- `type=config` → `{ ok, config: { missions, exams, groups, limits } }`
- `type=progress&studentId=<id>` → `{ ok, progress: {...snapshot del alumno, updatedAt} }`

**POST** (`mode: "no-cors"`, `Content-Type: text/plain`), cuerpo JSON `{ app, classCode, type, ... }`:
- `type: "batch"`, `items: [{ type, payload, app, at }]`, donde el `type` de cada elemento es `student` | `attempt` | `grade` | `progress`.
- `type: "config"`, `payload: { missions, exams, groups, limits, settings }`: el maestro o la maestra publica la configuración del aula.
- `type: "ping"`: prueba de conexión.

Al ir en `no-cors`, el cliente no puede leer la respuesta del POST: no sabe si se guardó.
