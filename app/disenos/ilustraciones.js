/**
 * Ilustraciones vectoriales planas inspiradas en los flyers de referencia:
 * mujeres de medio cuerpo, megáfono, pancarta, flores, símbolo femenino,
 * manchas orgánicas y pequeños adornos.
 *
 * Las mujeres se dibujan en un sistema local donde el centro de la cabeza
 * está en (0, 0) y la unidad equivale a un píxel con escala 1.
 */
import { TAU, rectanguloRedondeado } from 'difunde-cdlm/disenos/utilidades';

const HOMBRO = { x: 100, y: 140 };

const POSES = {
  abajo: { codo: [128, 285], mano: [134, 410] },
  abrazo: { codo: [172, 275], mano: [250, 262] },
  arriba: { codo: [196, 40], mano: [214, -104] },
  pecho: { codo: [158, 300], mano: [58, 236] },
  cartel: { codo: [200, 30], mano: [168, -196] },
};

const MANGAS = {
  vestido: 'cortas',
  blusa: 'cortas',
  sudadera: 'largas',
  chaleco: 'ninguna',
  tirantes: 'ninguna',
};

function caminoTorso(ctx) {
  ctx.beginPath();
  ctx.moveTo(-130, 480);
  ctx.lineTo(-124, 178);
  ctx.quadraticCurveTo(-121, 112, -70, 104);
  ctx.lineTo(70, 104);
  ctx.quadraticCurveTo(121, 112, 124, 178);
  ctx.lineTo(130, 480);
  ctx.closePath();
}

function corazon(ctx, x, y, t) {
  ctx.beginPath();
  ctx.moveTo(x, y + t * 0.35);
  ctx.bezierCurveTo(x - t, y - t * 0.35, x - t * 0.45, y - t, x, y - t * 0.45);
  ctx.bezierCurveTo(x + t * 0.45, y - t, x + t, y - t * 0.35, x, y + t * 0.35);
  ctx.closePath();
}

function estampado(ctx, tipo, color) {
  ctx.save();
  caminoTorso(ctx);
  ctx.clip();
  ctx.fillStyle = color;
  for (let fila = 0; fila < 9; fila++) {
    for (let col = 0; col < 7; col++) {
      const x = -150 + col * 48 + (fila % 2) * 24;
      const y = 130 + fila * 42;
      if (tipo === 'corazones') {
        corazon(ctx, x, y, 11);
        ctx.fill();
      } else if (tipo === 'textura') {
        ctx.beginPath();
        ctx.arc(x + ((fila * 7) % 13), y + ((col * 5) % 11), 3.2, 0, TAU);
        ctx.arc(x + 18, y + 14, 2.2, 0, TAU);
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.arc(x, y, 6, 0, TAU);
        ctx.fill();
      }
    }
  }
  ctx.restore();
}

function dibujarPrenda(ctx, o) {
  const { prenda, piel, ropa, ropaDetalle } = o;
  ctx.save();

  if (prenda === 'tirantes') {
    ctx.fillStyle = piel;
    caminoTorso(ctx);
    ctx.fill();
    ctx.fillStyle = ropa;
    ctx.beginPath();
    ctx.moveTo(-130, 480);
    ctx.lineTo(-116, 196);
    ctx.quadraticCurveTo(-106, 150, -80, 110);
    ctx.lineTo(-50, 106);
    ctx.quadraticCurveTo(-34, 176, 0, 178);
    ctx.quadraticCurveTo(34, 176, 50, 106);
    ctx.lineTo(80, 110);
    ctx.quadraticCurveTo(106, 150, 116, 196);
    ctx.lineTo(130, 480);
    ctx.closePath();
    ctx.fill();
  } else if (prenda === 'chaleco') {
    ctx.fillStyle = ropaDetalle || ropa;
    caminoTorso(ctx);
    ctx.fill();
    ctx.fillStyle = piel;
    ctx.beginPath();
    ctx.moveTo(-30, 104);
    ctx.lineTo(0, 150);
    ctx.lineTo(30, 104);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = ropa;
    for (const lado of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(lado * -130, 480);
      ctx.lineTo(lado * -124, 178);
      ctx.quadraticCurveTo(lado * -121, 112, lado * -70, 104);
      ctx.lineTo(lado * -30, 104);
      ctx.lineTo(lado * -6, 200);
      ctx.lineTo(lado * -6, 480);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = 'rgba(0, 0, 0, 0.18)';
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.arc(-18, 225 + i * 52, 6, 0, TAU);
      ctx.fill();
    }
  } else {
    ctx.fillStyle = ropa;
    caminoTorso(ctx);
    ctx.fill();
    if (o.estampado) {
      estampado(ctx, o.estampado, ropaDetalle || 'rgba(255,255,255,0.35)');
    }
    ctx.fillStyle = piel;
    ctx.beginPath();
    if (prenda === 'blusa') {
      ctx.arc(0, 104, 34, 0, Math.PI);
    } else {
      ctx.moveTo(-34, 104);
      ctx.lineTo(0, prenda === 'sudadera' ? 140 : 166);
      ctx.lineTo(34, 104);
    }
    ctx.closePath();
    ctx.fill();
  }

  // Sombra suave del cuello sobre la prenda
  ctx.fillStyle = 'rgba(0, 0, 0, 0.07)';
  ctx.beginPath();
  ctx.ellipse(0, 108, 40, 10, 0, 0, TAU);
  ctx.fill();
  ctx.restore();
}

function puntosBrazo(lado, pose) {
  const p = POSES[pose] || POSES.abajo;
  return {
    hombro: [lado * HOMBRO.x, HOMBRO.y],
    codo: [lado * p.codo[0], p.codo[1]],
    mano: [lado * p.mano[0], p.mano[1]],
  };
}

function trazarBrazo(ctx, puntos, grosor, color, hasta = 1) {
  const { hombro, codo, mano } = puntos;
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = grosor;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(hombro[0], hombro[1]);
  if (hasta >= 1) {
    ctx.lineTo(codo[0], codo[1]);
    ctx.lineTo(mano[0], mano[1]);
  } else {
    ctx.lineTo(
      hombro[0] + (codo[0] - hombro[0]) * hasta,
      hombro[1] + (codo[1] - hombro[1]) * hasta,
    );
  }
  ctx.stroke();
  ctx.restore();
}

function dibujarManos(ctx, brazos, o) {
  for (const [lado, pose] of brazos) {
    if (pose === 'abajo') continue;
    const { mano } = puntosBrazo(lado, pose);
    const puno = pose === 'arriba' || pose === 'pecho';
    ctx.save();
    ctx.fillStyle = o.piel;
    ctx.beginPath();
    ctx.arc(mano[0], mano[1], puno ? 29 : 25, 0, TAU);
    ctx.fill();
    ctx.restore();
  }
}

function cabelloTrasero(ctx, peinado, color) {
  ctx.save();
  ctx.fillStyle = color;
  if (peinado === 'rizado') {
    ctx.beginPath();
    ctx.ellipse(0, -14, 84, 78, 0, 0, TAU);
    ctx.fill();
    for (let i = 0; i <= 16; i++) {
      const a = Math.PI * 0.78 + (i / 16) * Math.PI * 1.44;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * 80, Math.sin(a) * 78 - 12, 32, 0, TAU);
      ctx.fill();
    }
    for (const lado of [-1, 1]) {
      ctx.beginPath();
      ctx.arc(lado * 76, 48, 28, 0, TAU);
      ctx.arc(lado * 70, 84, 22, 0, TAU);
      ctx.fill();
    }
  } else if (peinado === 'chongo') {
    ctx.beginPath();
    ctx.arc(8, -96, 36, 0, TAU);
    ctx.fill();
  } else if (peinado === 'bob') {
    ctx.beginPath();
    ctx.moveTo(-84, 72);
    ctx.lineTo(-84, -18);
    ctx.bezierCurveTo(-84, -104, 84, -104, 84, -18);
    ctx.lineTo(84, 72);
    ctx.quadraticCurveTo(62, 84, 44, 64);
    ctx.lineTo(-44, 64);
    ctx.quadraticCurveTo(-62, 84, -84, 72);
    ctx.closePath();
    ctx.fill();
  } else if (peinado === 'largo') {
    ctx.beginPath();
    ctx.moveTo(-88, 210);
    ctx.bezierCurveTo(-100, 90, -104, -98, 0, -94);
    ctx.bezierCurveTo(104, -98, 100, 90, 88, 210);
    ctx.closePath();
    ctx.fill();
  } else if (peinado === 'coleta') {
    ctx.save();
    ctx.translate(74, -40);
    ctx.rotate(0.5);
    ctx.beginPath();
    ctx.ellipse(0, 40, 32, 78, 0, 0, TAU);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

function cabelloFrontal(ctx, peinado, color) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  if (peinado === 'rizado') {
    for (const [x, y, r] of [
      [-42, -50, 24],
      [-16, -62, 25],
      [12, -63, 25],
      [38, -52, 23],
      [-58, -26, 16],
      [58, -28, 16],
    ]) {
      ctx.moveTo(x + r, y);
      ctx.arc(x, y, r, 0, TAU);
    }
  } else if (peinado === 'bob') {
    ctx.moveTo(-64, -4);
    ctx.bezierCurveTo(-72, -88, 72, -88, 64, -4);
    ctx.bezierCurveTo(54, -36, 26, -40, 8, -34);
    ctx.bezierCurveTo(-18, -44, -48, -36, -64, -4);
  } else if (peinado === 'largo') {
    ctx.moveTo(-62, 12);
    ctx.bezierCurveTo(-72, -84, 62, -98, 66, 4);
    ctx.bezierCurveTo(52, -46, 12, -58, -18, -44);
    ctx.bezierCurveTo(-40, -34, -56, -14, -62, 12);
    ctx.moveTo(-62, 0);
    ctx.bezierCurveTo(-78, 60, -84, 130, -74, 196);
    ctx.lineTo(-48, 196);
    ctx.bezierCurveTo(-58, 130, -54, 60, -44, 22);
    ctx.closePath();
  } else if (peinado === 'corto') {
    ctx.moveTo(-64, 20);
    ctx.bezierCurveTo(-80, -72, -30, -94, 6, -92);
    ctx.bezierCurveTo(62, -92, 82, -56, 64, 20);
    ctx.bezierCurveTo(60, -18, 42, -40, 12, -42);
    ctx.bezierCurveTo(-8, -30, -40, -30, -64, 20);
  } else {
    // chongo y coleta: casquete recogido
    ctx.moveTo(-61, 6);
    ctx.bezierCurveTo(-72, -62, -40, -88, 0, -88);
    ctx.bezierCurveTo(40, -88, 72, -62, 61, 6);
    ctx.bezierCurveTo(54, -30, 30, -48, 0, -50);
    ctx.bezierCurveTo(-30, -48, -54, -30, -61, 6);
  }
  ctx.fill();
  ctx.restore();
}

function dibujarCara(ctx, o) {
  const { ojos = 'cerrados', linea = '#2b2140', mejillas } = o;
  ctx.save();
  ctx.strokeStyle = linea;
  ctx.fillStyle = linea;
  ctx.lineWidth = 4.5;
  ctx.lineCap = 'round';

  for (const lado of [-1, 1]) {
    if (ojos === 'abiertos') {
      ctx.beginPath();
      ctx.arc(lado * 22, 8, 7, 0, TAU);
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.arc(lado * 22, 12, 10, Math.PI * 1.15, Math.PI * 1.85);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(lado * 23, -6, 13, Math.PI * 1.25, Math.PI * 1.75);
    ctx.stroke();
  }

  if (mejillas) {
    ctx.fillStyle = mejillas;
    for (const lado of [-1, 1]) {
      ctx.beginPath();
      ctx.arc(lado * 35, 28, 12, 0, TAU);
      ctx.fill();
    }
  }

  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(-4, 24);
  ctx.quadraticCurveTo(0, 29, 4, 24);
  ctx.stroke();

  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.arc(0, 32, 14, Math.PI * 0.18, Math.PI * 0.82);
  ctx.stroke();
  ctx.restore();
}

/**
 * Dibuja una mujer de medio cuerpo.
 * Opciones: x, y (centro de la cabeza), escala, voltear, piel, cabello,
 * peinado, ropa, ropaDetalle, prenda, estampado, brazos {izq, der},
 * ojos, mejillas, linea, objeto ('megafono' | 'cartel'), colores del objeto.
 */
export function dibujarMujer(ctx, o) {
  const s = o.escala || 1;
  const brazosCfg =
    typeof o.brazos === 'string'
      ? { izq: o.brazos, der: o.brazos }
      : o.brazos || {};
  const brazos = [
    [-1, brazosCfg.izq || 'abajo'],
    [1, brazosCfg.der || 'abajo'],
  ];
  const mangas = MANGAS[o.prenda] || 'cortas';

  ctx.save();
  ctx.translate(o.x, o.y);
  ctx.scale(o.voltear ? -s : s, s);

  cabelloTrasero(ctx, o.peinado, o.cabello);

  // Cuello
  ctx.fillStyle = o.piel;
  ctx.fillRect(-22, 40, 44, 82);

  dibujarPrenda(ctx, o);

  // Brazos: piel completa y, encima, la manga
  for (const [lado, pose] of brazos) {
    const puntos = puntosBrazo(lado, pose);
    trazarBrazo(ctx, puntos, 46, o.piel);
    if (mangas === 'cortas') trazarBrazo(ctx, puntos, 56, o.ropa, 0.42);
    if (mangas === 'largas') {
      trazarBrazo(ctx, puntos, 56, o.ropa);
    }
  }

  if (o.objeto === 'cartel') dibujarCartel(ctx, o);
  if (o.objeto === 'megafono') {
    const { mano } = puntosBrazo(1, brazosCfg.der);
    dibujarMegafono(ctx, mano[0], mano[1], o);
  }

  dibujarManos(ctx, brazos, o);

  // Orejas y cabeza
  ctx.fillStyle = o.piel;
  for (const lado of [-1, 1]) {
    ctx.beginPath();
    ctx.arc(lado * 57, 10, 12, 0, TAU);
    ctx.fill();
  }
  ctx.beginPath();
  ctx.ellipse(0, 0, 58, 68, 0, 0, TAU);
  ctx.fill();

  cabelloFrontal(ctx, o.peinado, o.cabello);
  dibujarCara(ctx, o);
  ctx.restore();
}

/**
 * Megáfono sostenido por la mano en (x, y), apuntando hacia arriba a la izquierda.
 */
function dibujarMegafono(ctx, x, y, o) {
  const oscuro = o.colorObjeto || '#3a1a75';
  const claro = o.colorObjetoClaro || '#8b66cc';
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-2.25);

  ctx.fillStyle = oscuro;
  rectanguloRedondeado(ctx, -12, 4, 24, 62, 10);
  ctx.fill();

  ctx.fillRect(-46, -24, 64, 48);

  ctx.beginPath();
  ctx.moveTo(14, -28);
  ctx.lineTo(190, -96);
  ctx.lineTo(190, 96);
  ctx.lineTo(14, 28);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = claro;
  ctx.beginPath();
  ctx.moveTo(40, -30);
  ctx.lineTo(170, -78);
  ctx.lineTo(170, -50);
  ctx.lineTo(40, -14);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = oscuro;
  ctx.beginPath();
  ctx.ellipse(192, 0, 26, 98, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = claro;
  ctx.beginPath();
  ctx.ellipse(196, 0, 15, 80, 0, 0, TAU);
  ctx.fill();
  ctx.restore();

  // Líneas de "voz" que salen de la boca del megáfono
  ctx.save();
  ctx.strokeStyle = oscuro;
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  for (const apertura of [-0.42, 0, 0.42]) {
    const ang = -2.25 + apertura;
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(ang) * 250, y + Math.sin(ang) * 250);
    ctx.lineTo(x + Math.cos(ang) * 300, y + Math.sin(ang) * 300);
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Pancarta sostenida sobre la cabeza con el símbolo femenino.
 */
function dibujarCartel(ctx, o) {
  const fondo = o.colorObjeto || '#ffffff';
  const tinta = o.colorObjetoClaro || '#b1288a';
  ctx.save();
  ctx.fillStyle = 'rgba(0, 0, 0, 0.12)';
  rectanguloRedondeado(ctx, -182, -346, 372, 196, 16);
  ctx.fill();
  ctx.fillStyle = fondo;
  rectanguloRedondeado(ctx, -190, -356, 372, 196, 16);
  ctx.fill();
  ctx.strokeStyle = tinta;
  ctx.lineWidth = 8;
  rectanguloRedondeado(ctx, -174, -340, 340, 164, 10);
  ctx.stroke();
  dibujarSimboloFemenino(ctx, {
    x: -4,
    y: -286,
    radio: 40,
    grosor: 13,
    color: tinta,
    colorCruz: tinta,
    angulo: Math.PI / 2,
    largo: 58,
    cruz: 42,
  });
  ctx.restore();
}

/**
 * Símbolo femenino (anillo con cruz). angulo indica hacia dónde sale el
 * brazo de la cruz (π/2 = hacia abajo).
 */
export function dibujarSimboloFemenino(ctx, o) {
  const {
    x,
    y,
    radio,
    grosor,
    color,
    colorCruz = color,
    angulo = Math.PI / 2,
  } = o;
  const largo = o.largo ?? radio * 0.95;
  const cruz = o.cruz ?? radio * 0.75;
  ctx.save();
  ctx.lineWidth = grosor;
  ctx.strokeStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, radio, 0, TAU);
  ctx.stroke();

  const ux = Math.cos(angulo);
  const uy = Math.sin(angulo);
  const inicio = [x + ux * (radio + grosor / 2), y + uy * (radio + grosor / 2)];
  const fin = [inicio[0] + ux * largo, inicio[1] + uy * largo];
  const medio = [inicio[0] + ux * largo * 0.5, inicio[1] + uy * largo * 0.5];

  ctx.strokeStyle = colorCruz;
  ctx.lineCap = 'butt';
  ctx.beginPath();
  ctx.moveTo(inicio[0], inicio[1]);
  ctx.lineTo(fin[0], fin[1]);
  ctx.moveTo(medio[0] - uy * (cruz / 2), medio[1] + ux * (cruz / 2));
  ctx.lineTo(medio[0] + uy * (cruz / 2), medio[1] - ux * (cruz / 2));
  ctx.stroke();
  ctx.restore();
}

/**
 * Flor grande de cinco pétalos. forma: 'puntiaguda' | 'redonda'.
 */
export function dibujarFlor(ctx, o) {
  const {
    x,
    y,
    radio,
    giro = 0,
    color,
    vena,
    centro,
    forma = 'puntiaguda',
  } = o;
  const petalos = forma === 'redonda' ? 8 : 5;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(giro);
  for (let i = 0; i < petalos; i++) {
    ctx.save();
    ctx.rotate((i * TAU) / petalos);
    ctx.fillStyle = color;
    ctx.beginPath();
    if (forma === 'redonda') {
      ctx.ellipse(0, -radio * 0.52, radio * 0.2, radio * 0.5, 0, 0, TAU);
    } else {
      const a = radio * 0.46;
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(a, -radio * 0.25, a * 0.95, -radio * 0.75, 0, -radio);
      ctx.bezierCurveTo(-a * 0.95, -radio * 0.75, -a, -radio * 0.25, 0, 0);
    }
    ctx.fill();
    if (vena) {
      ctx.strokeStyle = vena;
      ctx.lineWidth = Math.max(2, radio * 0.022);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, -radio * 0.12);
      ctx.lineTo(0, -radio * (forma === 'redonda' ? 0.86 : 0.72));
      ctx.stroke();
    }
    ctx.restore();
  }
  if (centro) {
    ctx.fillStyle = centro;
    ctx.beginPath();
    ctx.arc(0, 0, radio * (forma === 'redonda' ? 0.16 : 0.09), 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

/**
 * Manchas orgánicas onduladas (estilo del flyer "Tu voz es importante").
 */
export function dibujarManchas(ctx, ancho, alto, colores, espejo = false) {
  ctx.save();
  if (espejo) {
    ctx.translate(ancho, 0);
    ctx.scale(-1, 1);
  }

  ctx.fillStyle = colores.suave;
  ctx.beginPath();
  ctx.moveTo(ancho * 0.52, alto);
  ctx.bezierCurveTo(
    ancho * 0.5,
    alto * 0.82,
    ancho * 0.7,
    alto * 0.72,
    ancho * 0.86,
    alto * 0.62,
  );
  ctx.bezierCurveTo(
    ancho * 0.96,
    alto * 0.56,
    ancho,
    alto * 0.5,
    ancho,
    alto * 0.46,
  );
  ctx.lineTo(ancho, alto);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = colores.fuerte;
  ctx.beginPath();
  ctx.moveTo(ancho * 0.4, 0);
  ctx.bezierCurveTo(
    ancho * 0.44,
    alto * 0.08,
    ancho * 0.6,
    alto * 0.06,
    ancho * 0.7,
    alto * 0.12,
  );
  ctx.bezierCurveTo(
    ancho * 0.82,
    alto * 0.19,
    ancho * 0.84,
    alto * 0.3,
    ancho,
    alto * 0.31,
  );
  ctx.lineTo(ancho, 0);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(0, alto * 0.66);
  ctx.bezierCurveTo(
    ancho * 0.12,
    alto * 0.7,
    ancho * 0.1,
    alto * 0.8,
    ancho * 0.22,
    alto * 0.84,
  );
  ctx.bezierCurveTo(
    ancho * 0.36,
    alto * 0.89,
    ancho * 0.46,
    alto * 0.9,
    ancho * 0.5,
    alto,
  );
  ctx.lineTo(0, alto);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/* Adornos pequeños */

export function dibujarRamita(ctx, x, y, tamano, color, haciaDerecha) {
  ctx.save();
  ctx.translate(x, y);
  if (!haciaDerecha) ctx.scale(-1, 1);
  ctx.fillStyle = color;
  for (const [giro, desplazamiento] of [
    [-0.55, -0.16],
    [0.55, 0.16],
  ]) {
    ctx.save();
    ctx.translate(0, desplazamiento * tamano);
    ctx.rotate(giro);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(tamano * 0.5, -tamano * 0.32, tamano, 0);
    ctx.quadraticCurveTo(tamano * 0.5, tamano * 0.32, 0, 0);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

export function dibujarCorazon(ctx, x, y, tamano, color) {
  ctx.save();
  ctx.fillStyle = color;
  corazon(ctx, x, y, tamano);
  ctx.fill();
  ctx.restore();
}

export function dibujarDestello(ctx, x, y, tamano, color) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, y - tamano);
  ctx.quadraticCurveTo(x, y, x + tamano, y);
  ctx.quadraticCurveTo(x, y, x, y + tamano);
  ctx.quadraticCurveTo(x, y, x - tamano, y);
  ctx.quadraticCurveTo(x, y, x, y - tamano);
  ctx.fill();
  ctx.restore();
}

export function dibujarLoto(ctx, x, y, tamano, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = color;
  for (const giro of [-0.9, 0, 0.9]) {
    ctx.save();
    ctx.rotate(giro);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(tamano * 0.42, -tamano * 0.5, 0, -tamano);
    ctx.quadraticCurveTo(-tamano * 0.42, -tamano * 0.5, 0, 0);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}
