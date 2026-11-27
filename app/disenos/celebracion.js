/**
 * Disposición "Celebración" (inspirada en el flyer International Women's Day):
 * degradado intenso, flores grandes en las esquinas, símbolo femenino
 * translúcido al centro y texto claro con el lugar destacado al pie.
 */
import {
  conAlfa,
  dibujarBloque,
  medirBloque,
} from 'difunde-cdlm/disenos/utilidades';
import {
  dibujarFlor,
  dibujarSimboloFemenino,
} from 'difunde-cdlm/disenos/ilustraciones';

const ENTRADAS = {
  evento: 'ACOMPÁÑANOS',
  aviso: 'AVISO IMPORTANTE',
  invitacion: 'TE INVITAMOS',
};

const FLORES = {
  puntiaguda: [
    [40, 110, 270, 0.35],
    [1030, 150, 270, 1.15],
    [10, 790, 200, 0.85],
    [1085, 1350, 240, 0.2],
  ],
  redonda: [
    [70, 70, 210, 0.2],
    [1020, 110, 180, 0.6],
    [1050, 780, 180, 0.1],
    [0, 1350, 230, 0.4],
  ],
};

export function dibujarCelebracion(ctx, plantilla, d, k) {
  const { ancho: W, alto: H } = plantilla.dimensiones;
  const c = plantilla.colores;
  const t = plantilla.tipografias;
  const v = plantilla.variante;
  const centro = W / 2;
  const sombra = { color: c.sombra, desenfoque: 14, desplazamiento: 3 };

  // Fondo degradado con luz suave
  const degradado = ctx.createLinearGradient(0, 0, W * 0.35, H);
  degradado.addColorStop(0, c.fondoInicio);
  degradado.addColorStop(1, c.fondoFin);
  ctx.fillStyle = degradado;
  ctx.fillRect(0, 0, W, H);
  const luz = ctx.createRadialGradient(
    W * 0.45,
    H * 0.38,
    0,
    W * 0.45,
    H * 0.38,
    W * 0.8,
  );
  luz.addColorStop(0, 'rgba(255, 255, 255, 0.14)');
  luz.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = luz;
  ctx.fillRect(0, 0, W, H);

  // Símbolo femenino translúcido
  const inclinado = v.simbolo === 'inclinado';
  const anillo = inclinado
    ? { x: 500, y: 560, radio: 290 }
    : { x: centro, y: 545, radio: 280 };
  dibujarSimboloFemenino(ctx, {
    ...anillo,
    grosor: 62,
    color: c.simbolo,
    colorCruz: c.simboloCruz,
    angulo: inclinado ? Math.PI / 4 : Math.PI / 2,
    largo: 250,
    cruz: 230,
  });

  // Flores grandes en las esquinas
  for (const [x, y, radio, giro] of FLORES[v.flor] || FLORES.puntiaguda) {
    dibujarFlor(ctx, {
      x,
      y,
      radio,
      giro,
      color: c.flor,
      vena: c.florVena,
      centro: c.florCentro,
      forma: v.flor,
    });
  }

  // Frase de entrada (equivale a "Let's celebrate")
  let y = 92 * k;
  const entrada = medirBloque(ctx, ENTRADAS[d.tipo] || d.etiqueta, {
    familia: t.entrada,
    peso: 700,
    max: 80 * k,
    min: 56 * k,
    ancho: 640,
    maxLineas: 1,
    interlineado: 1.1,
    espaciado: 0.04,
  });
  y = dibujarBloque(ctx, entrada, centro, y, { color: c.texto, sombra });

  // Bloque central dentro del anillo: título, día y mes
  const titulo = medirBloque(
    ctx,
    t.tituloMayusculas ? d.titulo.toUpperCase() : d.titulo,
    {
      familia: t.titulo,
      peso: t.tituloPeso,
      max: 92 * k * t.tituloEscala,
      min: 54 * k * t.tituloEscala,
      ancho: 600,
      maxLineas: 3,
      interlineado: 1.08,
    },
  );
  const lineasFecha = d.dia
    ? [
        { texto: String(d.dia), max: 168, min: 120 },
        { texto: d.mes.toUpperCase(), max: 90, min: 64 },
      ]
    : [{ texto: d.fechaLarga, max: 70, min: 48 }];
  const bloquesFecha = lineasFecha.map((linea) =>
    medirBloque(ctx, linea.texto, {
      familia: t.fecha,
      peso: t.fechaPeso,
      max: linea.max * k,
      min: linea.min * k,
      ancho: 600,
      maxLineas: 2,
      interlineado: 1.02,
    }),
  );
  const separacion = 18 * k;
  const altoBloque =
    titulo.alto +
    separacion +
    bloquesFecha.reduce((suma, b) => suma + b.alto, 0);
  y = Math.max(y + 30 * k, anillo.y - altoBloque / 2);
  const xBloque = inclinado ? anillo.x : centro;
  y = dibujarBloque(ctx, titulo, xBloque, y, { color: c.texto, sombra });
  y += separacion;
  for (const bloque of bloquesFecha) {
    y = dibujarBloque(ctx, bloque, xBloque, y, { color: c.texto, sombra });
  }

  // Lugar destacado y datos al pie
  y = Math.max(y + 46 * k, 930);
  const lugar = medirBloque(ctx, d.lugar.toUpperCase(), {
    familia: t.lugar,
    peso: t.lugarPeso,
    max: 72 * k,
    min: 44 * k,
    ancho: 900,
    maxLineas: 2,
    interlineado: 1.1,
  });
  y = dibujarBloque(ctx, lugar, centro, y, { color: c.texto, sombra });

  const lineasInfo = [];
  if (d.descripcion) lineasInfo.push({ texto: d.descripcion, maxLineas: 3 });
  lineasInfo.push({
    texto: d.hora ? `${d.fechaLarga} · ${d.hora} h` : d.fechaLarga,
    maxLineas: 1,
  });
  lineasInfo.push({
    texto: `${d.colectivo} · ${d.marca}`,
    maxLineas: 1,
    chico: true,
  });

  let recortado = titulo.recortado || lugar.recortado;
  y += 20 * k;
  for (const info of lineasInfo) {
    const bloque = medirBloque(ctx, info.texto, {
      familia: t.info,
      peso: t.infoPeso,
      max: (info.chico ? 32 : 38) * k,
      min: (info.chico ? 24 : 28) * k,
      ancho: 880,
      maxLineas: info.maxLineas,
      interlineado: 1.3,
    });
    y = dibujarBloque(ctx, bloque, centro, y, {
      color: info.chico ? conAlfa('#ffffff', 0.92) : c.texto,
      sombra,
    });
    y += 6 * k;
    recortado = recortado || (bloque.recortado && info.maxLineas > 1);
  }

  return !recortado && y <= H - 56;
}
