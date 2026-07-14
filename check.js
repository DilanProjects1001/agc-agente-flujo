/* =========================================================================
   check.js - Autotest de AGC Agente de Flujo (sin navegador, sin dependencias).
   Valida la lógica de ejecución del flujo: que el contexto (memoria) se pase
   de nodo en nodo y que cada nodo produzca la salida esperada.
   Uso: node check.js  ->  imprime 'OK' y exit 0, o el error y exit 1.
   ========================================================================= */
'use strict';

/* ---------- Mismo flujo de ejemplo que la interfaz ---------- */
const FLUJO_EJEMPLO = {
  nombre: 'Atención de mensaje entrante',
  nodos: [
    { id: 'n1', tipo: 'entrada',    nombre: 'Recibir mensaje',      config: { canal: 'telegram', campo: 'mensaje' } },
    { id: 'n2', tipo: 'clasificar', nombre: 'Clasificar intención', config: { categorias: ['soporte', 'ventas', 'general'], metodo: 'palabras_clave' } },
    { id: 'n3', tipo: 'salida',     nombre: 'Enviar respuesta',     config: { destino: 'canal_origen', formato: 'texto' } }
  ]
};

/* ---------- Herramientas (tool-use), idénticas a las de index.html ---------- */
const herramientas = {
  buscarSaldo: {
    nombre: 'buscarSaldo',
    descripcion: 'Consulta el saldo actual de un cliente por su ID.',
    parametros: { clienteId: 'string' },
    fn: function (clienteId) {
      const id = String(clienteId || '0');
      const suma = id.split('').reduce((a, c) => a + (c.charCodeAt(0) % 9), 0);
      const saldo = 500 + suma * 10;
      return { clienteId: id, saldo: saldo, moneda: 'USD' };
    }
  },
  horarioAtencion: {
    nombre: 'horarioAtencion',
    descripcion: 'Devuelve el horario de atención al cliente.',
    parametros: {},
    fn: function () { return { horario: 'Lunes a viernes de 9:00 a 18:00' }; }
  }
};

/* ---------- Nodo Agente: bucle ReAct (idéntico a index.html) ---------- */
function ejecutarAgente(nodo, contexto) {
  const cfg = nodo.config || {};
  const permitidas = cfg.herramientas || [];
  const mensaje = (cfg.consulta && cfg.consulta.trim()) ? cfg.consulta.trim() : (contexto.mensaje || '');
  const pasos = [];
  pasos.push('Reflexiono: analizo la consulta del usuario');
  let resultadoHerramienta = null;

  if (/saldo/i.test(mensaje) && permitidas.indexOf('buscarSaldo') !== -1) {
    const idMatch = mensaje.match(/\b(\d{2,})\b/);
    const clienteId = idMatch ? idMatch[1] : (contexto.clienteId || '123');
    pasos.push('Reflexiono: necesito el saldo, usaré la herramienta buscarSaldo');
    pasos.push('Llamo buscarSaldo(' + clienteId + ')');
    resultadoHerramienta = herramientas.buscarSaldo.fn(clienteId);
    pasos.push('Recibo resultado: $' + resultadoHerramienta.saldo + ' ' + resultadoHerramienta.moneda);
  } else if (/horario/i.test(mensaje) && permitidas.indexOf('horarioAtencion') !== -1) {
    pasos.push('Reflexiono: consulta de horario, usaré horarioAtencion');
    pasos.push('Llamo horarioAtencion()');
    resultadoHerramienta = herramientas.horarioAtencion.fn();
    pasos.push('Recibo resultado: ' + resultadoHerramienta.horario);
  } else {
    pasos.push('Reflexiono: puedo responder sin herramientas');
  }

  let respuesta;
  if (resultadoHerramienta && resultadoHerramienta.saldo != null) {
    respuesta = 'El saldo del cliente ' + resultadoHerramienta.clienteId +
                ' es $' + resultadoHerramienta.saldo + ' ' + resultadoHerramienta.moneda + '.';
  } else if (resultadoHerramienta && resultadoHerramienta.horario) {
    respuesta = 'Nuestro horario de atención es: ' + resultadoHerramienta.horario + '.';
  } else {
    respuesta = 'He recibido tu consulta y la atenderé enseguida.';
  }
  pasos.push('Respondo: ' + respuesta);
  return { respuesta: respuesta, pasos: pasos, agente_respuesta_herramienta: resultadoHerramienta };
}

/* ---------- Lógica de cada nodo (idéntica a la de index.html) ---------- */
function ejecutarNodo(nodo, contexto) {
  if (nodo.tipo === 'entrada') {
    const mensaje = contexto.mensaje || nodo.config.mensaje ||
                    'Hola, soy un cliente frecuente y necesito ayuda con mi pedido';
    return { mensaje: mensaje, canal: nodo.config.canal };
  }
  if (nodo.tipo === 'clasificar') {
    return { clasificacion: 'Cliente VIP' };
  }
  if (nodo.tipo === 'agente') {
    return ejecutarAgente(nodo, contexto);
  }
  if (nodo.tipo === 'salida') {
    const etiqueta = contexto.clasificacion || 'sin clasificar';
    const respuesta = 'Respuesta enviada al ' + (contexto.canal || 'canal') + ' para un ' + etiqueta + '.';
    return { respuesta: respuesta };
  }
  return {};
}

/* ---------- Motor: recorre los nodos pasando el contexto (memoria) ---------- */
function ejecutarFlujoMock(flujo, contextoInicial) {
  let contexto = Object.assign({}, contextoInicial || {});
  const resultados = [];
  (flujo.nodos || []).forEach((nodo, i) => {
    const salida = ejecutarNodo(nodo, contexto);
    contexto = Object.assign({}, contexto, salida);
    resultados.push({
      paso: i + 1,
      id: nodo.id,
      tipo: nodo.tipo,
      nombre: nodo.nombre,
      salida: salida,
      contexto: Object.assign({}, contexto)
    });
  });
  return { resultados: resultados, contextoFinal: contexto };
}

module.exports = { ejecutarFlujoMock, ejecutarNodo, FLUJO_EJEMPLO };

/* ---------- Pruebas (solo al ejecutar directamente con node) ---------- */
if (require.main === module) {
  const errores = [];
  const { resultados, contextoFinal } = ejecutarFlujoMock(FLUJO_EJEMPLO, {});

  // 1) Debe haber un resultado por nodo.
  if (resultados.length !== FLUJO_EJEMPLO.nodos.length) {
    errores.push('se esperaban ' + FLUJO_EJEMPLO.nodos.length + ' resultados, hay ' + resultados.length);
  }
  // 2) El nodo clasificar deja 'Cliente VIP' en el contexto.
  if (contextoFinal.clasificacion !== 'Cliente VIP') {
    errores.push('clasificacion esperada "Cliente VIP", obtenido ' + contextoFinal.clasificacion);
  }
  // 3) El nodo salida usa el dato del contexto previo (memoria funciona).
  const salidaFinal = resultados[resultados.length - 1].salida.respuesta || '';
  if (!/Cliente VIP/.test(salidaFinal)) {
    errores.push('la salida no incluye la clasificacion del contexto: ' + salidaFinal);
  }
  if (!/telegram/.test(salidaFinal)) {
    errores.push('la salida no propago el canal desde el nodo de entrada: ' + salidaFinal);
  }
  // 4) El contexto crece paso a paso (memoria acumulativa).
  const claves1 = Object.keys(resultados[0].contexto).length;
  const claves3 = Object.keys(resultados[2].contexto).length;
  if (!(claves3 > claves1)) {
    errores.push('el contexto no crecio entre el primer y el ultimo nodo');
  }

  /* ---- Prueba del nodo Agente (tool-use + ReAct) ---- */
  const FLUJO_AGENTE = {
    nombre: 'Consulta con agente',
    nodos: [
      { id: 'a1', tipo: 'entrada', nombre: 'Recibir mensaje', config: { canal: 'whatsapp' } },
      { id: 'a2', tipo: 'agente',  nombre: 'Agente con herramientas',
        config: { systemPrompt: 'Eres un asistente util.', herramientas: ['buscarSaldo'], consulta: '' } }
    ]
  };
  const mensajeInyectado = 'Hola, soy el cliente 456 y quiero saber mi saldo';
  const ejec = ejecutarFlujoMock(FLUJO_AGENTE, { mensaje: mensajeInyectado });
  const nodoAgente = ejec.resultados.find(r => r.tipo === 'agente');

  if (!nodoAgente) {
    errores.push('[agente] no se ejecuto el nodo agente');
  } else {
    const pasos = nodoAgente.salida.pasos || [];
    const respAgente = nodoAgente.salida.respuesta || '';
    const saldoEsperado = herramientas.buscarSaldo.fn('456').saldo;

    // a) La respuesta final debe contener el saldo.
    if (respAgente.indexOf('$' + saldoEsperado) === -1) {
      errores.push('[agente] la respuesta no contiene el saldo esperado ($' + saldoEsperado + '): ' + respAgente);
    }
    // b) Los pasos deben incluir la llamada a la herramienta.
    if (!pasos.some(p => /Llamo buscarSaldo\(456\)/.test(p))) {
      errores.push('[agente] los pasos no incluyen la llamada a buscarSaldo(456)');
    }
    // c) El resultado de la herramienta debe quedar en el contexto.
    if (!ejec.contextoFinal.agente_respuesta_herramienta) {
      errores.push('[agente] el resultado de la herramienta no quedo en el contexto');
    }
  }

  if (errores.length === 0) {
    console.log('OK - flujo con memoria + nodo Agente (tool-use/ReAct) verificados.');
    console.log('   Contexto final: ' + JSON.stringify(contextoFinal));
    console.log('   Salida final: ' + salidaFinal);
    process.exit(0);
  } else {
    console.error('FAIL - ' + errores.length + ' problema(s):');
    errores.forEach(e => console.error('  - ' + e));
    process.exit(1);
  }
}
