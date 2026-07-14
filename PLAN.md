# PLAN — AGC Agente de Flujo (orquestador de agente con tool-use y memoria)

Proyecto de portafolio · carril *Agentes de IA y Automatización* · Autor: Dilan (junior full stack)
Fecha: 2026-07-13 · Estado: aprobado el enfoque, pendiente de construir

---

## 1. Objetivo (en simple)
Una app web donde defines un **flujo de trabajo de un agente** como una secuencia de pasos
(nodos) y lo **ejecutas paso a paso**, viendo cómo el agente **razona, llama herramientas y
pasa información (memoria) de un paso al siguiente** hasta cumplir un objetivo. Es, en la
práctica, un **"n8n/Make en código"** pero centrado en agentes de IA: orquestación de LLMs +
tool-use + estado compartido, con un **panel de ejecución (trace)** que muestra cada decisión.

Se diferencia de los proyectos anteriores:
- `agc-agente-soporte` → RAG + tool-use de **un solo turno**.
- `agc-support-hub` → **clasificación** de intención + webhook (una sola decisión).
- `agc-extractor-docs` → **extracción** estructurada de documentos.
- **`agc-agente-flujo` (nuevo)** → **orquestación multi-paso**: un flujo encadenado de nodos
  con **memoria entre pasos**, **bucle razonar→actuar→observar** y **plan visible**. Es lo que
  piden como "multi-step agents, orchestration, tool calling, memory".

## 2. Funcionalidades
1. **Lienzo/lista de nodos del flujo** — el usuario arma una secuencia de pasos, cada uno de un
   tipo: `Entrada`, `Clasificar`, `Herramienta` (buscar en datos / calcular / consultar API
   simulada), `LLM` (redactar/decidir) y `Salida` (enviar / webhook).
2. **Ejecución paso a paso** — botón "Ejecutar flujo": corre los nodos en orden, pasando un
   objeto de **estado/memoria** (`contexto`) que cada nodo lee y enriquece.
3. **Tool-use / function calling (simulado y enchufable)** — cada nodo `Herramienta` invoca una
   función con esquema de argumentos validado; el resultado vuelve al contexto.
4. **Bucle de agente (ReAct)** — un nodo `Agente` que, dado un objetivo, elige herramientas en
   un bucle **razonar → actuar → observar** hasta resolver (con límite de iteraciones).
5. **Memoria entre pasos** — panel que muestra el estado del `contexto` antes/después de cada nodo.
6. **Panel de ejecución (trace)** — línea de tiempo con cada paso, herramienta usada, entrada y
   salida; colores por tipo de nodo. Observabilidad tipo dashboard.
7. **Flujos de ejemplo** — al menos 2 plantillas cargables (p. ej. "Atención de pedido" y
   "Calificación de lead") para demostrar el encadenado sin configurar nada.
8. **Exportar/Importar flujo** — el flujo se guarda como **JSON** (definición del pipeline) y se
   puede volver a cargar (persistencia en `localStorage` + export JSON).
9. **Enganche opcional a LLM real** — los nodos `LLM`/`Agente` funcionan con un motor
   determinista offline por defecto; documentado cómo conectar `claude-opus-4-8`/OpenAI vía
   Cloudflare Worker (sin bloquear el demo).

## 3. Stack técnico
- **Entregable principal:** web autocontenida `index.html` + CSS + JS (ES modules), **sin CDNs,
  sin dependencias, sin internet**. Abrir y funciona.
- **Motor del agente (client-side):** orquestador en JS puro:
  - Registro de nodos y de herramientas con **esquemas JSON** (validación de argumentos).
  - Ejecutor secuencial que pasa un `contexto` (memoria) entre nodos.
  - Bucle ReAct determinista para el nodo `Agente` (elección de herramienta por reglas).
- **Del stack de Dilan que toca:** JavaScript/TypeScript, HTML/CSS; y como evolución natural:
  **Node.js / Cloudflare Workers + D1** para persistir flujos y ejecutar el LLM del lado
  servidor, **Supabase** para historial de ejecuciones, **Next.js/React** para una versión
  con lienzo drag-and-drop. LLM APIs (Claude/OpenAI) en los nodos `LLM`/`Agente`.
- **Calidad:** `check.js` (autotest sin navegador, exit 0) que **ejecuta un flujo de ejemplo**
  y valida el estado final + los esquemas de herramientas; `SELFTEST.md`. Evaluación visual con
  capturas en `ui_shots/` (Edge headless, perfil aislado).
- **Despliegue:** Cloudflare Pages (`agc-agente-flujo`), demo en vivo `*.pages.dev`.

## 4. Habilidades de empleo que demuestra (mapeadas a la demanda)
- **Orquestación de agentes multi-paso** (LangChain/LangGraph territory) → nodos + estado.
- **Tool-use / function calling** con argumentos validados → nodos `Herramienta`.
- **Memoria/contexto del agente** → objeto `contexto` compartido entre pasos.
- **Automatización de flujos "n8n/Make en código"** → pipeline de nodos ejecutable.
- **Integración de APIs/webhooks** → nodos de salida (POST) y de API simulada, enchufables.
- **Observabilidad / evals** → panel de trace con entrada/salida por paso.
- **Portafolio evaluable** (los clientes piden "demos/GitHub repos") → demo en vivo + repo.

## 5. Postings de referencia (reales)
1. **AI Agent Developer — LangChain · n8n · OpenAI · RAG Pipelines** (Upwork). Pide agentes con
   tool-use, orquestación y pipelines. → https://www.upwork.com/freelance-jobs/apply/Agent-Developer-LangChain-n8n-OpenAI-RAG-Pipelines-Fixed-Price-Project_~022067715657520301362/
2. **AI Agent & RAG Developer — Production-Ready Automation (Claude API, LangChain, n8n,
   FastAPI)** (Upwork). "single-agent y multi-agent systems, tool calling, memory, delegation,
   orchestration". → https://www.upwork.com/freelance-jobs/apply/Agent-RAG-Developer-Production-Ready-Automation-System-Claude-API-LangChain-n8n-FastAPI_~022074581604720183802/
3. **Agentic AI, Multi-Agent Systems & Secure AI Workflows** (Upwork). Orquestación de
   múltiples agentes y flujos. → https://www.upwork.com/freelance-jobs/apply/Systems-Engineer-Agentic-Multi-Agent-Systems-Secure-Workflows_~022072418743756944205/
4. **AI Workflow Automation Engineer (n8n)** — Black Flag. "diseñar workflows n8n combinando
   APIs, data stores y capacidades LLM; mejorar procesos con JavaScript/Python, vector DBs y
   prompt engineering". → https://www.blackflag.vc/position/ai-workflow-automation-engineer

Habilidades/funcionalidades que MÁS se repiten en estos postings: **tool calling**, **memory**,
**orchestration multi-step / multi-agent**, **n8n/Make (o su equivalente en código)**,
**integración de APIs y webhooks**, **LLMs (Claude/OpenAI)**, y entregar **demos/repos**.

## 6. Cronograma de construcción (pasos ≤ 35 min)
1. **Iteración 1 — Estructura + UI base.** `index.html` autocontenido: cabecera, panel de
   definición del flujo (lista de nodos de un flujo de ejemplo) y panel de ejecución vacío.
   Captura `iter_1.png`. (paleta distinta a los proyectos previos).
2. **Iteración 2 — Motor de ejecución secuencial + memoria.** Ejecutar el flujo de ejemplo nodo
   a nodo pasando `contexto`; mostrar el trace con entrada/salida por paso. `check.js` que corre
   el flujo y valida el estado final (exit 0). Captura `iter_2.png`.
3. **Iteración 3 — Tool-use + nodo Agente (ReAct).** Registro de herramientas con esquemas
   validados; nodo `Agente` con bucle razonar→actuar→observar y límite de iteraciones.
   Ampliar `check.js`. Captura `iter_3.png`.
4. **Iteración 4 — Editor de flujo + export/import JSON + 2ª plantilla + localStorage.**
   Añadir/quitar nodos, guardar/cargar flujo. Captura `iter_4.png`.
5. **Iteración 5 — Cierre.** `SELFTEST.md`, README completo (ES), enganche opcional a LLM real
   documentado, deploy a Cloudflare Pages (`agc-agente-flujo`), repo en GitHub, captura del
   sitio en vivo. Actualizar el índice del portafolio.

## 7. Criterios de aceptación
- [ ] Abrir `index.html` sin internet y ejecutar un flujo de ejemplo de principio a fin.
- [ ] El estado (memoria) se pasa entre nodos y es visible antes/después de cada paso.
- [ ] Al menos un nodo `Herramienta` con argumentos JSON validados y un nodo `Agente` (ReAct).
- [ ] Panel de trace con cada paso (tipo, entrada, salida).
- [ ] Export/Import del flujo como JSON + persistencia en localStorage.
- [ ] `node check.js` pasa (exit 0) + `SELFTEST.md` + README en español + demo en vivo.
