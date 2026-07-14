# SELFTEST — AGC Agente de Flujo

Qué se probó y cómo. La verificación automática corre sin navegador con `node check.js`
(exit 0); el resto son pruebas manuales/headless con Edge (perfil aislado).

## Prueba automática
```
node check.js
```
Salida esperada:
```
OK - flujo con memoria + nodo Agente (tool-use/ReAct) verificados.
```
(exit 0). Valida:
- [x] `ejecutarFlujoMock(flujo, contextoInicial)` recorre los nodos y devuelve
      `{ resultados, contextoFinal }`.
- [x] La **memoria/contexto** se propaga entre nodos y crece paso a paso.
- [x] El nodo **Agente (ReAct)**: la respuesta final contiene el saldo, los pasos incluyen
      `Llamo buscarSaldo(456)` y el resultado de la herramienta queda en el contexto.

## Pruebas manuales / headless (abrir index.html)
1. **Ejecución del flujo** — «Ejecutar flujo» recorre Entrada → Clasificar → Agente → Salida
   y muestra los pasos y el contexto en la consola. ✔ (`ui_shots/iter_2.png`, `iter_3.png`)
2. **Tool-use / Agente** — el Agente llama `buscarSaldo(123)` y responde con `$650 USD`. ✔
3. **Editor de nodos** — «Añadir nodo» agrega un nodo y reindexa; «✕» elimina y reindexa
   (no permite quedarse sin nodos). ✔ (`ui_shots/iter_4.png`)
4. **Persistencia (localStorage)** — se añade un nodo, se recarga la página (mismo perfil) y
   el nodo extra se conserva. ✔ (`ui_shots/persist_B.png`)
5. **Exportar** — «Exportar» descarga el flujo actual como `flujo-agente.json`
   (`JSON.stringify(FLUJO, null, 2)`). ✔
6. **Importar + validación** — «Importar» abre un `.json`, valida la estructura (arreglo
   `nodos` no vacío, tipos y nombres válidos), reemplaza el flujo, reindexa los IDs y
   selecciona el primer nodo. Un JSON inválido muestra alerta y no cambia nada. ✔
   (probado end-to-end con `?importdemo=1`, ver `ui_shots/iter_5_import.png`)

## Despliegue
- [x] Desplegado en **Cloudflare Pages**: https://agc-agente-flujo.pages.dev
- [x] La URL de producción responde **HTTP 200** (`ui_shots/deploy.png`).

## Seguridad
- [x] Sin claves ni tokens en el código. `_edge_profile/` y `node_modules/` en `.gitignore`
      (y en `.assetsignore` para el deploy). No hay `.env` real.

## Resultado
Todas las comprobaciones pasan. `node check.js` → exit 0. Demo en vivo operativa.
