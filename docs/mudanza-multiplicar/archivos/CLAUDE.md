# Multiplicópolis (tablas y multiplicación)

Repo propio del juego de multiplicar. Salió en noviembre de 2026 del repo `pablojm89/multiplicopolis` (el «aula de juegos»), que ahora se dedica a otros juegos. Idioma de trabajo: **español**. Web estática sin build ni dependencias; se publica con GitHub Pages desde la raíz de `main`.
Probar en local: `node .claude/serve.js` y abrir `http://localhost:4321/`.

Juego para aprender las tablas y la multiplicación (de 1º a 6º de Primaria): mapa de mundos por curso, niveles con estrellas, jefes, XP, rangos, insignias, misiones y exámenes que pone el maestro/a, y sincronización con Google Sheets.

Ficheros: `index.html` (todas las vistas), `app.js` (toda la lógica, ~460 líneas pero muy largas, ~58 KB), `styles.css`, `sonido-motor.js` (motor de sonido con Web Audio, sin archivos de audio; es una copia del `shared/sonido.js` del repo de juegos de Pablo) y `sonido.js` (música y efectos del juego con ese motor; se engancha sin tocar `app.js`, envolviendo `feedback`, `startGame`, `finishGame`, `registerOutcome`, `badgeToast`… Música `ciudad` en menús y más baja al practicar, `jefe` en los jefes y silencio en exámenes, en la zona del maestro y en el modo tranquilo).

## Cómo leer `app.js` sin gastar contexto

**No lo leas entero.** Las líneas son larguísimas (una función por línea). Busca la sección con
`grep -n "── " app.js` o la función con `grep -n "function nombre" app.js` y lee solo ese rango.

Secciones en orden (las cabeceras son comentarios `/* ── ... */`):

1. **Constantes**: `DEFAULT_BACKEND_URL`, `TEACHER_PIN`, `APP`, `GROUPS_DEFAULT`, `AVATARS`, `RANKS`, `MODES`.
2. **CURRÍCULO 1º-6º**: `CURRICULUM` (cursos → `levels[]` + `boss`), cada uno con su `spec`
   (`kind`: `fact` | `concept` | `column` | `mixed`; `render`: `step` | `result`). Derivados: `LEVELS`, `BOSSES`.
3. **Utilidades y estado**: `$`, `$$`, `uid`, `shuffle`, `pick`… y las variables globales cargadas de `localStorage`.
4. **Núcleo/UI**: `init`, `bind`, `renderLogin`, `loginStudent`, `showApp`, `renderApp`, `renderWorldMap`, `renderProgress`…
5. **Motor de problemas**: `makeProblem(spec)`, `buildQuestions`, `makeQuestion`, `startGame`, `renderQuestion`, `checkAnswer`.
6. **Multiplicación en columna**: `renderColumn*`, `columnSteps`, `finishColumn`. Al final, `finishGame` (XP, estrellas, notas, cola de sincronización).
7. **Contenido de misiones/exámenes**: `COLUMN_CONTENT`, `contentSpec`, `contentLabel`.
8. **Insignias**: `BADGES`, `evaluateBadges`, `renderBadges`, `renderAvatarPicker`.
9. **Laboratorio de la columna**, **Límite de curso por grupo**, **Mapa de calor**.
10. **Mochila en la nube**: `snapshotProgress`, `pushProgress`, `mergeProgress`, `pullStudentProgress`.
11. **Panel del maestro/a**: `renderTeacher`, misiones, exámenes, grupos, alumnado, fichas imprimibles.
12. **Sincronización**: `enqueue`, `post`, `syncQueue`, `publishConfig`, `syncPullConfig`. **Exportación CSV**: `exportProgress`, `exportGrades`.

## Datos

- Claves de `localStorage`: `multiplicopolis-{students,groups,settings,missions,exams,grades,sync-queue,limits}`.
- Alumno (`studentBase`): `id, name, group, password, avatar, xp, attempts[], mistakes{"7x8":n}, mastery{tabla:%}, levels{id:{stars,best}}, badges, days, examsDone`.
- Backend: protocolo en `BACKEND.md` (este juego envía `app: "multiplicopolis"`).

## Problemas conocidos

- `TEACHER_PIN` y la URL del backend están escritos tal cual en el código, y las contraseñas de los alumnos se guardan en claro. Cualquiera que vea el repo o el JS puede leerlos.
- No hay tests. Para comprobar un cambio, sirve en local y ábrelo en el navegador (Playwright está disponible en las sesiones en la nube).

## Para no perder el progreso del alumnado

- El progreso vive en el `localStorage` del navegador, que depende del **dominio** (`pablojm89.github.io`), no de la carpeta: al mudarse de `/multiplicopolis/` a la dirección de este repo, los datos siguen ahí mientras no cambien las claves `multiplicopolis-*`. **No cambies ese prefijo ni el `app: "multiplicopolis"` del backend.**
- Ningún otro juego publicado en `pablojm89.github.io` debe usar el prefijo `multiplicopolis-`.
