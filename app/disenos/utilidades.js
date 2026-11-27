/**
 * Utilidades de dibujo compartidas por todas las disposiciones de plantilla.
 */

export const TAU = Math.PI * 2;

export function fuente(peso, tamano, familia, estilo = 'normal') {
  return `${estilo} ${peso} ${Math.round(tamano)}px ${familia}`;
}

export function conAlfa(color, alfa) {
  const coincidencia = /^#([0-9a-f]{6})$/i.exec(color || '');
  if (!coincidencia) return color;
  const valor = parseInt(coincidencia[1], 16);
  const r = (valor >> 16) & 255;
  const g = (valor >> 8) & 255;
  const b = valor & 255;
  return `rgba(${r}, ${g}, ${b}, ${alfa})`;
}

function fijarEspaciado(ctx, pixeles) {
  if ('letterSpacing' in ctx) {
    ctx.letterSpacing = `${pixeles}px`;
  }
}

/**
 * Parte un texto en renglones usando ctx.measureText() según el ancho máximo.
 */
export function ajustarLineas(ctx, texto, anchoMaximo) {
  const limpio = (texto || '').trim();
  if (!limpio) return [];

  const palabras = limpio.split(/\s+/);
  const lineas = [];
  let lineaActual = palabras[0];

  for (let i = 1; i < palabras.length; i++) {
    const prueba = `${lineaActual} ${palabras[i]}`;
    if (ctx.measureText(prueba).width <= anchoMaximo) {
      lineaActual = prueba;
    } else {
      lineas.push(lineaActual);
      lineaActual = palabras[i];
    }
  }
  lineas.push(lineaActual);
  return lineas;
}

/**
 * Busca el tamaño de letra más grande (entre max y min) con el que el texto
 * cabe en el ancho y número de renglones indicados. Si ni con el mínimo cabe,
 * recorta el último renglón con puntos suspensivos.
 */
export function medirBloque(ctx, texto, opciones) {
  const {
    familia,
    peso = 400,
    estilo = 'normal',
    max,
    min,
    ancho,
    maxLineas = 2,
    interlineado = 1.2,
    espaciado = 0,
  } = opciones;

  let tamano = Math.round(max);
  const minimo = Math.round(Math.min(min, max));
  let lineas = [];

  for (;;) {
    ctx.font = fuente(peso, tamano, familia, estilo);
    fijarEspaciado(ctx, espaciado * tamano);
    lineas = ajustarLineas(ctx, texto, ancho);
    const cabeAncho = lineas.every((l) => ctx.measureText(l).width <= ancho);
    if ((lineas.length <= maxLineas && cabeAncho) || tamano <= minimo) break;
    tamano = Math.max(minimo, tamano - 2);
  }

  let recortado = false;
  if (lineas.length > maxLineas) {
    recortado = true;
    lineas = lineas.slice(0, maxLineas);
    let ultima = lineas[maxLineas - 1];
    while (ultima.length > 1 && ctx.measureText(`${ultima}…`).width > ancho) {
      ultima = ultima.slice(0, -1);
    }
    lineas[maxLineas - 1] = `${ultima.replace(/[.,;:\s]+$/, '')}…`;
  }

  const anchoMayor = Math.max(
    0,
    ...lineas.map((l) => ctx.measureText(l).width),
  );
  fijarEspaciado(ctx, 0);

  const alto = Math.round(tamano * interlineado);
  return {
    lineas,
    tamano,
    interlineado: alto,
    alto: lineas.length * alto,
    anchoMayor,
    recortado,
    font: fuente(peso, tamano, familia, estilo),
    espaciado: espaciado * tamano,
  };
}

/**
 * Dibuja un bloque medido con medirBloque(). Devuelve la coordenada y final.
 */
export function dibujarBloque(ctx, bloque, x, y, opciones = {}) {
  const { color = '#000', alinear = 'center', sombra = null } = opciones;
  ctx.save();
  ctx.font = bloque.font;
  fijarEspaciado(ctx, bloque.espaciado);
  ctx.fillStyle = color;
  ctx.textAlign = alinear;
  ctx.textBaseline = 'top';
  if (sombra) {
    ctx.shadowColor = sombra.color;
    ctx.shadowBlur = sombra.desenfoque ?? 10;
    ctx.shadowOffsetY = sombra.desplazamiento ?? 3;
  }
  let yActual = y;
  for (const linea of bloque.lineas) {
    ctx.fillText(linea, x, yActual);
    yActual += bloque.interlineado;
  }
  ctx.restore();
  return yActual;
}

/**
 * Dibuja texto siguiendo un arco. El texto queda centrado en anguloCentral
 * (en radianes, -π/2 es la parte superior) y se lee en sentido horario.
 */
export function dibujarTextoEnArco(
  ctx,
  texto,
  cx,
  cy,
  radio,
  anguloCentral,
  opciones,
) {
  const { font, color, espaciado = 0 } = opciones;
  ctx.save();
  ctx.font = font;
  fijarEspaciado(ctx, 0);
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const caracteres = [...texto];
  const anchos = caracteres.map((c) => ctx.measureText(c).width + espaciado);
  const total = anchos.reduce((a, b) => a + b, 0) - espaciado;
  let angulo = anguloCentral - total / radio / 2;

  caracteres.forEach((caracter, i) => {
    const mitad = (anchos[i] - espaciado) / 2 / radio;
    const a = angulo + mitad;
    ctx.save();
    ctx.translate(cx + Math.cos(a) * radio, cy + Math.sin(a) * radio);
    ctx.rotate(a + Math.PI / 2);
    ctx.fillText(caracter, 0, 0);
    ctx.restore();
    angulo += anchos[i] / radio;
  });
  ctx.restore();
}

export function rectanguloRedondeado(ctx, x, y, w, h, r) {
  const radio = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radio, y);
  ctx.lineTo(x + w - radio, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radio);
  ctx.lineTo(x + w, y + h - radio);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radio, y + h);
  ctx.lineTo(x + radio, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radio);
  ctx.lineTo(x, y + radio);
  ctx.quadraticCurveTo(x, y, x + radio, y);
  ctx.closePath();
}

/* Íconos vectoriales simples (centrados en x, y) */

export function iconoUbicacion(ctx, x, y, tamano, color) {
  const r = tamano * 0.32;
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y - tamano * 0.12, r, Math.PI * 0.85, Math.PI * 2.15);
  ctx.lineTo(x, y + tamano * 0.45);
  ctx.closePath();
  ctx.fill();
  ctx.globalCompositeOperation = 'destination-out';
  ctx.beginPath();
  ctx.arc(x, y - tamano * 0.12, r * 0.42, 0, TAU);
  ctx.fill();
  ctx.restore();
}

export function iconoReloj(ctx, x, y, tamano, color) {
  const r = tamano * 0.4;
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = tamano * 0.1;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x, y - r * 0.6);
  ctx.lineTo(x, y);
  ctx.lineTo(x + r * 0.45, y + r * 0.3);
  ctx.stroke();
  ctx.restore();
}

export function iconoCalendario(ctx, x, y, tamano, color) {
  const w = tamano * 0.8;
  const h = tamano * 0.72;
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = tamano * 0.09;
  rectanguloRedondeado(
    ctx,
    x - w / 2,
    y - h / 2 + tamano * 0.04,
    w,
    h,
    tamano * 0.1,
  );
  ctx.stroke();
  ctx.fillRect(x - w / 2, y - h / 2 + tamano * 0.04, w, h * 0.28);
  ctx.lineCap = 'round';
  for (const dx of [-0.2, 0.2]) {
    ctx.beginPath();
    ctx.moveTo(x + dx * tamano, y - h / 2 - tamano * 0.06);
    ctx.lineTo(x + dx * tamano, y - h / 2 + tamano * 0.1);
    ctx.stroke();
  }
  ctx.restore();
}
