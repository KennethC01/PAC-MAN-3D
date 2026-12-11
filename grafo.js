export class Grafo {
  constructor() {
    this.nodos = new Map();
    this.totalAristas = 0;
    this.pesos = new Map();
  }

  agregarNodo(fila, col) {
    const id = `${fila}-${col}`;
    if (!this.nodos.has(id)) {
      this.nodos.set(id, { id, fila, col, vecinos: new Set() });
    }
    return id;
  }

  agregarArista(idA, idB, bidireccional = true, peso = 1) {
    if (!this.nodos.has(idA) || !this.nodos.has(idB)) return;
    const a = this.nodos.get(idA);
    if (!a.vecinos.has(idB)) {
      a.vecinos.add(idB);
      this.pesos.set(`${idA}|${idB}`, peso);
      this.totalAristas++;
    }
    if (bidireccional) {
      const b = this.nodos.get(idB);
      if (!b.vecinos.has(idA)) {
        b.vecinos.add(idA);
        this.pesos.set(`${idB}|${idA}`, peso);
        this.totalAristas++;
      }
    }
  }

  obtenerNodo(id) {
    return this.nodos.get(id);
  }

  tieneArista(idA, idB) {
    const nodo = this.nodos.get(idA);
    return nodo ? nodo.vecinos.has(idB) : false;
  }

  construirDesdeMapa(mapa) {
    this.nodos.clear();
    this.totalAristas = 0;
    this.pesos.clear();
    const filas = mapa.length;
    const cols = mapa[0].length;

    for (let r = 0; r < filas; r++) {
      for (let c = 0; c < cols; c++) {
        if (mapa[r][c] !== "#") {
          this.agregarNodo(r, c);
        }
      }
    }

    const dirs = [
      [-1, 0],
      [1, 0],
      [0, -1],
      [0, 1]
    ];

    for (let r = 0; r < filas; r++) {
      for (let c = 0; c < cols; c++) {
        if (mapa[r][c] === "#") continue;
        const actualId = `${r}-${c}`;

        for (const [dr, dc] of dirs) {
          const nr = r + dr;
          let nc = c + dc;
          if (nc < 0) nc = cols - 1;
          else if (nc >= cols) nc = 0;

          if (nr >= 0 && nr < filas && mapa[nr][nc] !== "#") {
            this.agregarArista(actualId, `${nr}-${nc}`);
          }
        }
      }
    }
  }

  bfs(inicioId, objetivoId) {
    if (inicioId === objetivoId) return [inicioId];
    if (!this.nodos.has(inicioId) || !this.nodos.has(objetivoId)) return [];

    const cola = [inicioId];
    const visitados = new Set([inicioId]);
    const padre = new Map();

    while (cola.length > 0) {
      const actual = cola.shift();
      if (actual === objetivoId) {
        const camino = [];
        let curr = objetivoId;
        while (curr !== undefined) {
          camino.push(curr);
          curr = padre.get(curr);
        }
        return camino.reverse();
      }

      for (const vec of this.nodos.get(actual).vecinos) {
        if (!visitados.has(vec)) {
          visitados.add(vec);
          padre.set(vec, actual);
          cola.push(vec);
        }
      }
    }
    return [];
  }

  obtenerNodoAdelante(fila, col, dir, pasos, cols) {
    let currId = `${fila}-${col}`;
    if (dir.dr === 0 && dir.dc === 0) return currId;

    for (let i = 0; i < pasos; i++) {
      const curr = this.obtenerNodo(currId);
      const nr = curr.fila + dir.dr;
      let nc = curr.col + dir.dc;
      if (nc < 0) nc = cols - 1;
      else if (nc >= cols) nc = 0;

      const sigId = `${nr}-${nc}`;
      if (this.tieneArista(currId, sigId)) {
        currId = sigId;
      } else {
        break;
      }
    }
    return currId;
  }

  obtenerVecinoMasLejano(origenId, amenazaId) {
    const origen = this.obtenerNodo(origenId);
    const amenaza = this.obtenerNodo(amenazaId);
    if (!origen || !amenaza) return origenId;

    let mejor = origenId;
    let maxDist = -1;
    for (const vecId of origen.vecinos) {
      const v = this.obtenerNodo(vecId);
      const d = Math.abs(v.fila - amenaza.fila) + Math.abs(v.col - amenaza.col);
      if (d > maxDist) {
        maxDist = d;
        mejor = vecId;
      }
    }
    return mejor;
  }

  establecerPeso(idA, idB, peso) {
    const valor = Math.max(1, Number(peso) || 1);
    this.pesos.set(`${idA}|${idB}`, valor);
    this.pesos.set(`${idB}|${idA}`, valor);
  }

  obtenerPeso(idA, idB) {
    return this.pesos.get(`${idA}|${idB}`) ?? 1;
  }

  dfs(inicioId, objetivoId) {
    if (!this.nodos.has(inicioId) || !this.nodos.has(objetivoId)) return [];
    const visitados = new Set();
    const padre = new Map();
    const pila = [inicioId];
    visitados.add(inicioId);

    while (pila.length > 0) {
      const actual = pila.pop();
      if (actual === objetivoId) {
        const camino = [];
        let curr = objetivoId;
        while (curr !== undefined) {
          camino.push(curr);
          curr = padre.get(curr);
        }
        return camino.reverse();
      }
      for (const vecino of this.nodos.get(actual).vecinos) {
        if (!visitados.has(vecino)) {
          visitados.add(vecino);
          padre.set(vecino, actual);
          pila.push(vecino);
        }
      }
    }
    return [];
  }

  dijkstra(inicioId, objetivoId) {
    if (!this.nodos.has(inicioId) || !this.nodos.has(objetivoId)) {
      return { camino: [], costo: Infinity };
    }

    const distancia = new Map([[inicioId, 0]]);
    const padre = new Map();
    const pendientes = new Set(this.nodos.keys());

    while (pendientes.size > 0) {
      let actual = null;
      let menor = Infinity;
      for (const id of pendientes) {
        const valor = distancia.get(id) ?? Infinity;
        if (valor < menor) {
          menor = valor;
          actual = id;
        }
      }
      if (actual === null || menor === Infinity) break;
      pendientes.delete(actual);
      if (actual === objetivoId) break;

      for (const vecino of this.nodos.get(actual).vecinos) {
        const nuevoCosto = menor + this.obtenerPeso(actual, vecino);
        if (nuevoCosto < (distancia.get(vecino) ?? Infinity)) {
          distancia.set(vecino, nuevoCosto);
          padre.set(vecino, actual);
        }
      }
    }

    if (!distancia.has(objetivoId)) return { camino: [], costo: Infinity };
    const camino = [];
    let curr = objetivoId;
    while (curr !== undefined) {
      camino.push(curr);
      curr = padre.get(curr);
    }
    return { camino: camino.reverse(), costo: distancia.get(objetivoId) };
  }

  //matriz de costo 
  floydWarshall() {
    const ids = [...this.nodos.keys()];
    const indice = new Map(ids.map((id, i) => [id, i]));
    const tam = ids.length;
    const dist = Array.from({ length: tam }, () => Array(tam).fill(Infinity));
    const siguiente = Array.from({ length: tam }, () => Array(tam).fill(null));

    for (let i = 0; i < tam; i++) {
      dist[i][i] = 0;
      siguiente[i][i] = ids[i];
    }
    for (const idA of ids) {
      const i = indice.get(idA);
      for (const idB of this.nodos.get(idA).vecinos) {
        const j = indice.get(idB);
        dist[i][j] = this.obtenerPeso(idA, idB);
        siguiente[i][j] = idB;
      }
    }

    for (let k = 0; k < tam; k++) {
      for (let i = 0; i < tam; i++) {
        for (let j = 0; j < tam; j++) {
          if (dist[i][k] + dist[k][j] < dist[i][j]) {
            dist[i][j] = dist[i][k] + dist[k][j];
            siguiente[i][j] = siguiente[i][k];
          }
        }
      }
    }
    return { ids, dist, siguiente };
  }

  astar(inicioId, objetivoId) {
    if (inicioId === objetivoId) return [inicioId];
    if (!this.nodos.has(inicioId) || !this.nodos.has(objetivoId)) return [];

    const objetivo = this.obtenerNodo(objetivoId);
    const heuristica = (id) => {
      const nodo = this.obtenerNodo(id);
      return Math.abs(nodo.fila - objetivo.fila) + Math.abs(nodo.col - objetivo.col);
    };
    const abiertos = new Set([inicioId]);
    const g = new Map([[inicioId, 0]]);
    const padre = new Map();

    while (abiertos.size > 0) {
      let actual = null;
      let mejorF = Infinity;
      for (const id of abiertos) {
        const f = g.get(id) + heuristica(id);
        if (f < mejorF) {
          mejorF = f;
          actual = id;
        }
      }

      if (actual === objetivoId) {
        const camino = [];
        let curr = objetivoId;
        while (curr !== undefined) {
          camino.push(curr);
          curr = padre.get(curr);
        }
        return camino.reverse();
      }

      abiertos.delete(actual);
      for (const vecId of this.nodos.get(actual).vecinos) {
        const tentativo = g.get(actual) + 1;
        if (tentativo < (g.get(vecId) ?? Infinity)) {
          padre.set(vecId, actual);
          g.set(vecId, tentativo);
          abiertos.add(vecId);
        }
      }
    }
    return [];
  }
}
