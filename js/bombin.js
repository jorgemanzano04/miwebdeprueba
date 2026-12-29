/* Geometría del bombín, compartida por el dibujo plano y el modelo 3D */
const BOMBIN = {
  CORTE: 210,                          // línea donde deben alinearse los pitones
  REPOSO: 306,                         // hasta dónde llegan sin llave
  X: [272, 338, 404, 470, 536],        // posición de cada pitón
  FONDO: [292, 270, 298, 278, 288],    // profundidad de cada muesca de la llave
  perfil: [[190, 262], [246, 262]],    // borde dentado de la llave

  altura(x) {
    const p = this.perfil;
    if (x < p[0][0]) return p[0][1];
    for (let i = 1; i < p.length; i++) {
      const [x0, y0] = p[i - 1], [x1, y1] = p[i];
      if (x <= x1) return y0 + (y1 - y0) * (x - x0) / (x1 - x0);
    }
    return Infinity;
  },
  // Altura de la unión entre pitón y contrapitón con la llave desplazada d
  union(i, d) {
    return Math.min(this.REPOSO, this.altura(this.X[i] - d)) - (this.FONDO[i] - this.CORTE);
  },
  // Control de 0 a 100: hasta 70 entra la llave, desde 76 gira
  estado(v) {
    return { entrada: Math.min(1, v / 70), giro: Math.max(0, (v - 76) / 24) };
  },
};
BOMBIN.X.forEach((x, i) => {
  BOMBIN.perfil.push([x - 9, BOMBIN.FONDO[i]], [x + 9, BOMBIN.FONDO[i]]);
  if (i < 4) BOMBIN.perfil.push([x + 33, 262]);
});
BOMBIN.perfil.push([556, 276], [584, 312]);
