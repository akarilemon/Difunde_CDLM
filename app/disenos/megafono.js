/**
 * Disposición "Megáfono" (inspirada en el flyer "Tu voz es importante"):
 * fondo blanco con manchas onduladas, fecha en arco, título manuscrito
 * combinado con mayúsculas gruesas, mensaje en negritas, recuadro
 * resaltado, mujer ilustrada y cita al pie.
 */
import {
  dibujarBloque,
  dibujarTextoEnArco,
  fuente,
  medirBloque,
  rectanguloRedondeado,
} from 'difunde-cdlm/disenos/utilidades';
import {
  dibujarManchas,
  dibujarMujer,
} from 'difunde-cdlm/disenos/ilustraciones';

function dividirTitulo(titulo) {
  const palabras = titulo.split(/\s+/).filter(Boolean);
  if (palabras.length <= 1) return { guion: titulo, resto: '' };
  const corte = Math.max(1, Math.floor(palabras.length / 2));
  return {
    guion: palabras.slice(0, corte).join(' '),
    resto: palabras.slice(corte).join(' '),
  };
}

function frasePrincipal(d) {
  const lugar = d.lugar.replace(/[.\s]+$/, '');
  if (d.tipo === 'aviso') {
    return d.hora ? `A partir de las ${d.hora} h en ${lugar}.` : `En ${lugar}.`;
  }
  return d.hora
    ? `Te esperamos a partir de las ${d.hora} horas en ${lugar}.`
    : `Te esperamos en ${lugar}.`;
}

export function dibujarMegafono(ctx, plantilla, d, k) {
  const { ancho: W, alto: H } = plantilla.dimensiones;
  const c = plantilla.colores;
  const t = plantilla.tipografias;
  const v = plantilla.variante;
  const espejo = Boolean(v.espejo);
  const margen = 80;

  ctx.fillStyle = c.fondo;
  ctx.fillRect(0, 0, W, H);
  dibujarManchas(ctx, W, H, { fuerte: c.mancha, suave: c.manchaSuave }, espejo);

  // Columna de texto (lado contrario a la ilustración)
  const columna = espejo
    ? { x: 480, ancho: W - margen - 480 }
    : { x: margen, ancho: 580 };
  const alinearTitulo = espejo ? 'right' : 'left';
  const xTitulo = espejo ? W - margen : margen;

  let y = 150 * k;

  // Título: primera mitad manuscrita, segunda en mayúsculas gruesas
  const { guion, resto } = dividirTitulo(d.titulo);
  const bloqueGuion = medirBloque(ctx, guion, {
    familia: t.guion,
    peso: 400,
    max: 156 * k,
    min: 84 * k,
    ancho: 660,
    maxLineas: 2,
    interlineado: 1.18,
  });

  // Fecha en arco junto al costado del texto manuscrito
  const yArco = y + bloqueGuion.alto * 0.5;
  const radioArco = 180;
  const opcionesArco = {
    font: fuente(700, 32, t.cuerpo),
    color: c.arco,
    espaciado: 4,
  };
  if (espejo) {
    const cx = Math.max(
      margen + radioArco - 30,
      xTitulo - bloqueGuion.anchoMayor - 24,
    );
    dibujarTextoEnArco(
      ctx,
      d.fechaCorta,
      cx,
      yArco,
      radioArco,
      -Math.PI * 0.7,
      opcionesArco,
    );
  } else {
    const cx = Math.min(
      W - margen - radioArco + 30,
      margen + bloqueGuion.anchoMayor + 24,
    );
    dibujarTextoEnArco(
      ctx,
      d.fechaCorta,
      cx,
      yArco,
      radioArco,
      -Math.PI * 0.3,
      opcionesArco,
    );
  }

  y = dibujarBloque(ctx, bloqueGuion, xTitulo, y, {
    color: c.guion,
    alinear: alinearTitulo,
  });

  let recortado = bloqueGuion.recortado;
  if (resto) {
    y += bloqueGuion.interlineado * 0.04;
    const bloqueResto = medirBloque(ctx, resto.toUpperCase(), {
      familia: t.cuerpo,
      peso: 800,
      max: 100 * k,
      min: 58 * k,
      ancho: W - margen * 2,
      maxLineas: 2,
      interlineado: 1.06,
    });
    y = dibujarBloque(ctx, bloqueResto, xTitulo, y, {
      color: c.titulo,
      alinear: alinearTitulo,
    });
    recortado = recortado || bloqueResto.recortado;
  }
  const finTitulo = y;

  // Mensaje principal en negritas
  y += 36 * k;
  const mensaje = medirBloque(ctx, frasePrincipal(d), {
    familia: t.cuerpo,
    peso: 700,
    max: 48 * k,
    min: 36 * k,
    ancho: columna.ancho,
    maxLineas: 5,
    interlineado: 1.3,
  });
  y = dibujarBloque(ctx, mensaje, columna.x, y, {
    color: c.texto,
    alinear: 'left',
  });
  recortado = recortado || mensaje.recortado;

  // Recuadro resaltado (equivale a "¡No te olvides de tu cartel!")
  y += 30 * k;
  const textoCaja = d.descripcion || `¡${d.etiqueta}!`;
  const caja = medirBloque(
    ctx,
    d.descripcion ? textoCaja : textoCaja.toUpperCase(),
    {
      familia: t.cuerpo,
      peso: 500,
      max: 36 * k,
      min: 28 * k,
      ancho: columna.ancho - 44,
      maxLineas: 4,
      interlineado: 1.3,
    },
  );
  const padding = 22;
  ctx.fillStyle = c.cajaFondo;
  rectanguloRedondeado(
    ctx,
    columna.x - 10,
    y,
    caja.anchoMayor + padding * 2,
    caja.alto + padding * 1.6,
    6,
  );
  ctx.fill();
  y = dibujarBloque(ctx, caja, columna.x - 10 + padding, y + padding * 0.85, {
    color: c.cajaTexto,
    alinear: 'left',
  });
  y += padding * 0.75;
  recortado = recortado || caja.recortado;

  // Ilustración
  const objeto = v.objeto || 'megafono';
  const persona = {
    escala: 1.18,
    piel: c.piel,
    cabello: c.cabello,
    peinado: v.peinado || 'rizado',
    ropa: c.ropa,
    ropaDetalle: c.ropaTextura,
    prenda: 'sudadera',
    estampado: 'textura',
    ojos: 'cerrados',
    linea: c.cabello,
    objeto,
    colorObjeto: c.objeto,
    colorObjetoClaro: c.objetoClaro,
  };
  if (objeto === 'cartel') {
    Object.assign(persona, {
      x: espejo ? 220 : W - 220,
      y: 1040,
      escala: 1.08,
      brazos: { izq: 'cartel', der: 'cartel' },
    });
  } else {
    Object.assign(persona, {
      x: espejo ? 250 : W - 250,
      y: 1040,
      escala: 1.1,
      voltear: espejo,
      brazos: { izq: 'abajo', der: 'arriba' },
    });
  }
  dibujarMujer(ctx, persona);

  // Cita al pie
  const cita = medirBloque(ctx, `“${d.colectivo}”`, {
    familia: t.cuerpo,
    peso: 600,
    estilo: 'italic',
    max: 42,
    min: 32,
    ancho: 440,
    maxLineas: 2,
    interlineado: 1.25,
  });
  const yCita = H - 70 - cita.alto;
  dibujarBloque(ctx, cita, espejo ? W - margen : margen, yCita, {
    color: c.cita,
    alinear: espejo ? 'right' : 'left',
  });

  // Límites: el título no debe invadir el objeto ilustrado y la columna
  // de texto debe terminar antes de la cita.
  const limiteTitulo = objeto === 'cartel' ? 640 : 610;
  return !recortado && finTitulo <= limiteTitulo && y <= yCita - 40;
}
