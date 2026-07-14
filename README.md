# AGC Agente de Flujo

Orquestador visual de **flujos de agente**: define un flujo como una secuencia de nodos y
lo ejecuta paso a paso. Web autocontenida: un solo `index.html`, sin CDNs, sin dependencias
y sin internet.

## 🌐 Demo en vivo
**https://agc-agente-flujo.pages.dev** (desplegado en Cloudflare Pages)
Truco: añade `?cap=1` a la URL para ver el nodo Agente ejecutándose con sus pasos ReAct.

- 💻 Código: https://github.com/DilanProjects1001/agc-agente-flujo

## ¿Qué hace? (en simple)
Muestra un **flujo de ejemplo** de 3 nodos (Entrada → Clasificar → Salida) como tarjetas.
Al hacer **clic en un nodo**, el panel derecho muestra sus **propiedades** (tipo, nombre,
descripción y configuración en JSON). El botón **«Ejecutar flujo»** recorre los nodos en
orden y muestra cada paso en la **consola de ejecución** (y en la consola del navegador).

## ¿Cómo se abre?
1. Haz doble clic en `index.html` (cualquier navegador, sin internet).
2. Haz clic en cualquier nodo para ver sus atributos a la derecha.
3. Pulsa **«Ejecutar flujo»** para ver el recorrido paso a paso.
4. Truco: añade `?demo=1` a la URL para ejecutar el flujo automáticamente al cargar.

## Memoria / contexto (iteración 2)
Al ejecutar el flujo, cada nodo recibe un objeto **`contexto`** (la memoria del flujo) que
**acumula las salidas de los nodos anteriores** y puede aportar las suyas:
- **Entrada** deja el `mensaje` y el `canal` en el contexto.
- **Clasificar** añade una `clasificacion` simulada (p. ej. `Cliente VIP`).
- **Salida** **usa** esos datos del contexto para redactar la respuesta
  (p. ej. *«Respuesta enviada al telegram para un Cliente VIP.»*).
La consola muestra el contexto después de cada paso y el **contexto final** al terminar.

## Prueba automática (sin navegador)
```
node check.js      # imprime "OK" y sale con código 0
```
`check.js` exporta `ejecutarFlujoMock(flujo, contextoInicial)` → `{ resultados, contextoFinal }`
y valida con el flujo de ejemplo que el contexto se propaga entre nodos (memoria acumulativa),
que la clasificación queda en el contexto y que la salida la reutiliza. Sin dependencias.

## Herramientas y nodo Agente (iteración 3)
- **Herramientas (tool-use):** un objeto global `herramientas` declara cada herramienta con
  `nombre`, `descripcion`, `parametros` (schema simple) y su función. Incluidas:
  `buscarSaldo(clienteId)` (saldo ficticio) y `horarioAtencion()`.
- **Nodo Agente (ReAct):** un nuevo tipo de nodo que, al seleccionarlo, permite configurar su
  **system prompt**, **elegir con checkboxes qué herramientas** puede usar y una **consulta**
  opcional. Al ejecutarse aplica un bucle **razonar → actuar → observar**: reflexiona, decide
  si necesita una herramienta (por palabras clave, p. ej. «saldo»), la llama, recibe el
  resultado y produce una respuesta final. Devuelve `{ respuesta, pasos }` y sus **pasos** se
  muestran en la consola (p. ej. *«Llamo buscarSaldo(123) → Recibo resultado: $650 USD»*).

## Prueba automática (sin navegador)
```
node check.js      # imprime "OK" y sale con código 0
```
`check.js` valida el flujo con memoria y, además, un flujo con **nodo Agente**: inyecta un
mensaje con «saldo», ejecuta el mock y verifica que la respuesta final contenga el saldo, que
los pasos incluyan la llamada a `buscarSaldo` y que el resultado quede en el contexto.

## Editor de flujo y guardado automático (iteración 4)
- **Añadir nodo:** el botón «➕ Añadir nodo» agrega un nodo de tipo Entrada al final y
  reindexa los ids (`n1`, `n2`, …).
- **Eliminar nodo:** cada tarjeta tiene un botón «✕» que elimina ese nodo y reindexa
  (no permite quedarse sin nodos: el botón se desactiva si sólo queda uno).
- **Guardado automático:** el flujo se guarda en `localStorage` (clave `agc_flujo_guardado`)
  con un *debounce* de 500 ms al añadir, eliminar o cambiar propiedades del Agente. Al
  recargar, si hay un flujo guardado se restaura; si no, se carga el flujo por defecto.
- Parámetro `?reset=1` en la URL para descartar lo guardado y volver al flujo por defecto.

## Exportar / Importar flujo (iteración 5)
- **Exportar:** descarga el flujo actual como `flujo-agente.json`.
- **Importar:** abre un archivo `.json`, **valida su estructura** (arreglo `nodos` no vacío,
  tipos y nombres válidos), reemplaza el flujo, **reindexa los IDs**, selecciona el primer
  nodo y lo guarda en localStorage. Si el JSON es inválido, avisa y no cambia nada.

## Estado del proyecto
- [x] Iteración 1 — flujo predefinido (JSON), tarjetas, propiedades y ejecución.
- [x] Iteración 2 — ejecución con **memoria/contexto** entre nodos + `check.js` + layout en 1 fila.
- [x] Iteración 3 — **tool-use** (herramientas) + nodo **Agente (ReAct)** con pasos visibles.
- [x] Iteración 4 — **editor de nodos** (añadir/eliminar) + **guardado automático** en localStorage.
- [x] Iteración 5 — **exportar/importar** el flujo como JSON (con validación) + **despliegue** en Cloudflare Pages.

## Evidencia visual
- `ui_shots/iter_1.png` — flujo de 3 nodos, propiedades y consola.
- `ui_shots/iter_2.png` — 3 nodos en una fila, «Clasificar» seleccionado y contexto.
- `ui_shots/iter_3.png` — nodo «Agente» configurado y consola con los pasos ReAct.
- `ui_shots/iter_4.png` — botones «Añadir nodo» y «✕ eliminar» en cada nodo.
- `ui_shots/persist_B.png` — tras recargar, el nodo extra («Entrada 5») se conserva (localStorage).
- `ui_shots/iter_5_export.png` — barra con botones Añadir / Exportar / Importar.
- `ui_shots/iter_5_import.png` — flujo distinto tras importar un JSON (validado y reindexado).
- `ui_shots/deploy.png` — la app publicada en Cloudflare Pages funcionando.

Proyecto de portafolio · carril *Agentes de IA y Automatización*.
