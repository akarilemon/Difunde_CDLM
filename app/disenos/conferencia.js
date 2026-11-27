/**
 * Disposición "Conferencia" (inspirada en el flyer Women Conference):
 * tarjeta blanca sobre fondo pastel, título manuscrito entre adornos,
 * fecha grande, grupo de mujeres y franja inferior con los datos.
 */
import {
  conAlfa,
  dibujarBloque,
  fuente,
  iconoReloj,
  iconoUbicacion,
  medirBloque,
} from 'difunde-cdlm/disenos/utilidades';
import {
  dibujarCorazon,
  dibujarDestello,
  dibujarLoto,
  dibujarMujer,
  dibujarRamita,
} from 'difunde-cdlm/disenos/ilustraciones';

const GRUPOS = {
  abrazo: {
    altura: 430,
    separacion: 262,
    escalaMaxima: 1.05,
    personas: [
      {
        dx: -1,
        peinado: 'rizado',
        cabello: '#1f1d3a',
        piel: '#8d5a43',
        ropa: '#e0565b',
        ropaDetalle: '#f59a92',
        prenda: 'vestido',
        estampado: 'corazones',
        brazos: { izq: 'abajo', der: 'abrazo' },
        ojos: 'abiertos',
      },
      {
        dx: 1,
        peinado: 'bob',
        cabello: '#5a2a2a',
        piel: '#f6d2bf',
        ropa: '#d9475a',
        prenda: 'tirantes',
        brazos: { izq: 'abrazo', der: 'abajo' },
        ojos: 'cerrados',
      },
      {
        dx: 0,
        peinado: 'chongo',
        cabello: '#e89a3c',
        piel: '#f3c6a5',
        ropa: '#ef6f5e',
        ropaDetalle: '#ffcfc2',
        prenda: 'chaleco',
        brazos: { izq: 'abrazo', der: 'abrazo' },
        ojos: 'abiertos',
      },
    ],
  },
  celebracion: {
    altura: 480,
    separacion: 250,
    escalaMaxima: 0.98,
    personas: [
      {
        dx: -1,
        peinado: 'largo',
        cabello: '#3b2a5c',
        piel: '#c98e6b',
        ropa: '#7c5cc4',
        prenda: 'blusa',
        brazos: { izq: 'arriba', der: 'abajo' },
        ojos: 'cerrados',
      },
      {
        dx: 1,
        peinado: 'coleta',
        cabello: '#c8743a',
        piel: '#f2c9ad',
        ropa: '#5b3c9e',
        ropaDetalle: '#d9c8f5',
        prenda: 'chaleco',
        brazos: { izq: 'abajo', der: 'arriba' },
        ojos: 'abiertos',
      },
      {
        dx: 0,
        peinado: 'corto',
        cabello: '#2a1f3d',
        piel: '#6e4630',
        ropa: '#b04f9b',
        ropaDetalle: '#dc8fcb',
        prenda: 'vestido',
        estampado: 'puntos',
        brazos: { izq: 'arriba', der: 'arriba' },
        ojos: 'cerrados',
      },
    ],
  },
};

// Posiciones relativas (0-1) del confeti dentro de la tarjeta
const CONFETI = [
  [0.06, 0.08, 'punto'],
  [0.94, 0.1, 'anillo'],
  [0.03, 0.3, 'anillo'],
  [0.97, 0.34, 'punto'],
  [0.06, 0.5, 'punto'],
  [0.95, 0.52, 'anillo'],
  [0.04, 0.66, 'anillo'],
  [0.96, 0.7, 'punto'],
  [0.15, 0.6, 'punto'],
  [0.86, 0.62, 'punto'],
  [0.2, 0.74, 'anillo'],
  [0.8, 0.76, 'anillo'],
];

function dibujarConfeti(ctx, tarjeta, color, estilo) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  ctx.lineWidth = 4;
  CONFETI.forEach(([px, py, forma], i) => {
    const x = tarjeta.x + tarjeta.w * px;
    const y = tarjeta.y + tarjeta.h * py;
    if (estilo === 'destellos' && i % 3 === 0) {
      dibujarDestello(ctx, x, y, 16, color);
    } else if (estilo === 'destellos' && forma === 'punto') {
      dibujarCorazon(ctx, x, y, 14, color);
    } else if (forma === 'anillo') {
      ctx.beginPath();
      ctx.arc(x, y, 10, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(x, y, 8, 0, Math.PI * 2);
      ctx.fill();
    }
  });
  ctx.restore();
}

function dibujarAdornoTitulo(ctx, estilo, x, y, color, haciaDerecha) {
  if (estilo === 'corazones') {
    const lado = haciaDerecha ? 1 : -1;
    dibujarCorazon(ctx, x + lado * 26, y + 4, 30, color);
    dibujarCorazon(ctx, x - lado * 16, y - 30, 16, conAlfa(color, 0.7));
    dibujarDestello(ctx, x - lado * 10, y + 38, 12, conAlfa(color, 0.8));
  } else {
    dibujarRamita(
      ctx,
      x - (haciaDerecha ? 10 : -10),
      y,
      66,
      color,
      haciaDerecha,
    );
  }
}

export function dibujarConferencia(ctx, plantilla, d, k) {
  const { ancho: W, alto: H } = plantilla.dimensiones;
  const c = plantilla.colores;
  const t = plantilla.tipografias;
  const v = plantilla.variante;
  const margen = 56;
  const tarjeta = {
    x: margen,
    y: margen,
    w: W - margen * 2,
    h: H - margen * 2,
  };
  const altoBanda = 206;
  const yBanda = tarjeta.y + tarjeta.h - altoBanda;
  const centro = W / 2;

  // Fondo y tarjeta
  ctx.fillStyle = c.fondo;
  ctx.fillRect(0, 0, W, H);
  ctx.save();
  ctx.shadowColor = conAlfa(c.titulo, 0.16);
  ctx.shadowBlur = 34;
  ctx.shadowOffsetY = 12;
  ctx.fillStyle = c.tarjeta;
  ctx.fillRect(tarjeta.x, tarjeta.y, tarjeta.w, tarjeta.h);
  ctx.restore();
  dibujarConfeti(ctx, tarjeta, c.confeti, v.confeti);

  let y = tarjeta.y + 64 * k;

  // Título manuscrito
  const titulo = medirBloque(ctx, d.titulo, {
    familia: t.titulo,
    peso: t.tituloPeso,
    max: 124 * k * t.tituloEscala,
    min: 66 * k * t.tituloEscala,
    ancho: 690,
    maxLineas: 2,
    interlineado: t.tituloInterlineado,
  });
  const yAdorno = y + titulo.alto / 2;
  const mitad = titulo.anchoMayor / 2;
  dibujarAdornoTitulo(
    ctx,
    v.adorno,
    centro - mitad - 70,
    yAdorno,
    c.acento,
    false,
  );
  dibujarAdornoTitulo(
    ctx,
    v.adorno,
    centro + mitad + 70,
    yAdorno,
    c.acento,
    true,
  );
  y = dibujarBloque(ctx, titulo, centro, y, { color: c.titulo });

  // Fecha grande
  y += 14 * k;
  const fecha = medirBloque(ctx, d.fechaLarga, {
    familia: t.cuerpo,
    peso: 700,
    max: 78 * k,
    min: 50 * k,
    ancho: 840,
    maxLineas: 2,
    interlineado: 1.15,
  });
  y = dibujarBloque(ctx, fecha, centro, y, { color: c.titulo });

  // Etiqueta del tipo de pieza (equivale a "SPECIAL GUESTS")
  y += 26 * k;
  const etiqueta = medirBloque(ctx, d.etiqueta, {
    familia: t.cuerpo,
    peso: 700,
    max: 36 * k,
    min: 28 * k,
    ancho: 820,
    maxLineas: 1,
    interlineado: 1.25,
    espaciado: 0.14,
  });
  y = dibujarBloque(ctx, etiqueta, centro, y, { color: c.titulo });

  // Descripción
  let recortado = titulo.recortado || fecha.recortado;
  if (d.descripcion) {
    y += 12 * k;
    const descripcion = medirBloque(ctx, d.descripcion, {
      familia: t.cuerpo,
      peso: 400,
      max: 38 * k,
      min: 30 * k,
      ancho: 820,
      maxLineas: 3,
      interlineado: 1.32,
    });
    y = dibujarBloque(ctx, descripcion, centro, y, { color: c.texto });
    recortado = recortado || descripcion.recortado;
  }

  // Ilustración: grupo de mujeres apoyado sobre la franja
  y += 22;
  const grupo = GRUPOS[v.grupo] || GRUPOS.abrazo;
  const disponible = yBanda - y;
  const escala = Math.min(grupo.escalaMaxima, disponible / grupo.altura);
  const cabe = escala >= 0.6 && !recortado;

  ctx.save();
  ctx.beginPath();
  ctx.rect(tarjeta.x, tarjeta.y, tarjeta.w, yBanda - tarjeta.y);
  ctx.clip();
  const yCabeza = yBanda - (grupo.altura - 100) * escala;
  for (const persona of grupo.personas) {
    dibujarMujer(ctx, {
      ...persona,
      x: centro + persona.dx * grupo.separacion * escala,
      y: yCabeza,
      escala,
      mejillas: 'rgba(240, 110, 110, 0.35)',
      linea: '#2b2140',
    });
  }
  ctx.restore();

  // Franja inferior
  ctx.fillStyle = c.banda;
  ctx.fillRect(tarjeta.x, yBanda, tarjeta.w, altoBanda);

  const xLogo = tarjeta.x + 160;
  dibujarLoto(ctx, xLogo, yBanda + 70, 48, c.bandaTexto);
  ctx.save();
  ctx.fillStyle = c.bandaTexto;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = fuente(700, 30, t.cuerpo);
  ctx.fillText('Casa de la Mujer', xLogo, yBanda + 112);
  ctx.font = fuente(400, 26, t.cuerpo);
  ctx.fillText('Colectivo', xLogo, yBanda + 150);

  ctx.strokeStyle = conAlfa(c.bandaTexto, 0.35);
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(tarjeta.x + 330, yBanda + 34);
  ctx.lineTo(tarjeta.x + 330, yBanda + altoBanda - 34);
  ctx.stroke();
  ctx.restore();

  const xDatos = tarjeta.x + 372;
  const anchoDatos = tarjeta.x + tarjeta.w - 40 - (xDatos + 54);
  const lugar = medirBloque(ctx, d.lugar, {
    familia: t.cuerpo,
    peso: 600,
    max: 36,
    min: 25,
    ancho: anchoDatos,
    maxLineas: 3,
    interlineado: 1.22,
  });
  const altoHora = d.hora ? 52 : 0;
  let yDatos = yBanda + (altoBanda - lugar.alto - altoHora) / 2;
  iconoUbicacion(
    ctx,
    xDatos + 18,
    yDatos + lugar.interlineado / 2,
    36,
    c.bandaTexto,
  );
  yDatos = dibujarBloque(ctx, lugar, xDatos + 54, yDatos, {
    color: c.bandaTexto,
    alinear: 'left',
  });
  if (d.hora) {
    yDatos += 10;
    iconoReloj(ctx, xDatos + 18, yDatos + 20, 34, c.bandaTexto);
    ctx.save();
    ctx.fillStyle = c.bandaTexto;
    ctx.font = fuente(600, 34, t.cuerpo);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(`${d.hora} h`, xDatos + 54, yDatos + 22);
    ctx.restore();
  }

  return cabe;
}
