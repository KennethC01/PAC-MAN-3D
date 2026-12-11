import * as THREE from "https://esm.sh/three@0.170.0";
import { Grafo } from "./grafo.js";

const MAPAS = {
  clasico: {
    spawnPac: [16, 9],
    ghostSpawns: [
      [8, 9],
      [10, 8],
      [10, 10]
    ],
    layout: [
      "###################",
      "#........#........#",
      "#.###.##.#.##.###.#",
      "#o###.##.#.##.###o#",
      "#.................#",
      "#.###.#.###.#.###.#",
      "#.....#..#..#.....#",
      "#####.## # ##.#####",
      "    #.#     #.#    ",
      "#####.# ### #.#####",
      "     .  # #  .     ",
      "#####.# ### #.#####",
      "    #.#     #.#    ",
      "#####.# ### #.#####",
      "#........#........#",
      "#.###.##.#.##.###.#",
      "#o..#.........#..o#",
      "###.#.#.###.#.#.###",
      "#.....#..#..#.....#",
      "###################"
    ]
  },
  anillos: {
    spawnPac: [16, 9],
    ghostSpawns: [
      [7, 9],
      [10, 8],
      [10, 10]
    ],
    layout: [
      "###################",
      "#o.......#.......o#",
      "#.#####.###.#####.#",
      "#.#.............#.#",
      "#.#.###.#####.###.#",
      "#...#...#...#...#.#",
      "###.#.###.#.###.#.#",
      "#........#........#",
      "#.###.#######.###.#",
      "#...#...#   #...#.#",
      "  #...###   ###...#",
      "#...#.....#.....#.#",
      "#.###.#####.###.#.#",
      "#.......#.........#",
      "#.#####.#.#####.#.#",
      "#o..#.........#..o#",
      "###.#.###.###.#.###",
      "#.......#.........#",
      "#.###############.#",
      "###################"
    ]
  },
  laberinto: {
    spawnPac: [18, 9],
    ghostSpawns: [
      [8, 9],
      [10, 8],
      [10, 10]
    ],
    layout: [
      "###################",
      "#....#.......#....#",
      "#.##.#.#####.#.##.#",
      "#o##...........##o#",
      "#....###.#.###....#",
      "####.#...#...#.####",
      "#....#.#####.#....#",
      "#.####...#...####.#",
      "#........#........#",
      "####.###   ###.####",
      "     #       #     ",
      "####.######### ####",
      "#........#........#",
      "#.####.#...#.####.#",
      "#o.....#...#.....o#",
      "#.####.#####.####.#",
      "#....#.......#....#",
      "#.##############..#",
      "#.................#",
      "###################"
    ]
  },
  cruces: {
    spawnPac: [18, 9],
    ghostSpawns: [
      [10, 8],
      [10, 9],
      [10, 10]
    ],
    layout: [
      "###################",
      "#........o........#",
      "#....#.....#......#",
      "#....#.....#......#",
      "#.................#",
      "#..##......##.....#",
      "#..##......##.....#",
      "#.................#",
      "#......###........#",
      "#......#.#........#",
      "#.................#",
      "#.........#.......#",
      "#....#....#.......#",
      "#....#....#.......#",
      "#.................#",
      "#..#..........#...#",
      "#..#..........#...#",
      "#.................#",
      "#.................#",
      "###################"
    ]
  },
  columnas: {
    spawnPac: [18, 9],
    ghostSpawns: [
      [10, 8],
      [10, 9],
      [10, 10]
    ],
    layout: [
      "###################",
      "#o.......o........#",
      "#..#....#....#....#",
      "#..#....#....#....#",
      "#.................#",
      "#....#....#....#..#",
      "#....#....#....#..#",
      "#.................#",
      "#.#...#....#...#..#",
      "##...#....#.......#",
      "#.................#",
      "#......#...#......#",
      "#......#...#......#",
      "#.................#",
      "#..#....#....#....#",
      "#..#....#....#....#",
      "#.................#",
      "#.................#",
      "#.................#",
      "###################"
    ]
  }
};

let currentMapKey = "clasico";
let MAPA_BASE = MAPAS[currentMapKey].layout;
let FILAS = MAPA_BASE.length;
let COLS = MAPA_BASE[0].length;
const CELL = 1.15;
const FIRST_PERSON_DEFAULT_DISTANCE = 0.28;

// --- Escena 3D ---
const container = document.getElementById("threeContainer");
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x050914);
scene.fog = new THREE.FogExp2(0x050914, 0.014);

const camera = new THREE.PerspectiveCamera(
  46,
  container.clientWidth / Math.max(1, container.clientHeight),
  0.1,
  120
);

const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
renderer.setSize(container.clientWidth, container.clientHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
container.appendChild(renderer.domElement);

scene.add(new THREE.AmbientLight(0x64748b, 1.35));

const dirLight = new THREE.DirectionalLight(0xe0f2fe, 2.2);
dirLight.position.set(14, 24, 16);
dirLight.castShadow = true;
dirLight.shadow.mapSize.set(2048, 2048);
dirLight.shadow.camera.near = 2;
dirLight.shadow.camera.far = 65;
const d = 18;
dirLight.shadow.camera.left = -d;
dirLight.shadow.camera.right = d;
dirLight.shadow.camera.top = d;
dirLight.shadow.camera.bottom = -d;
scene.add(dirLight);

const rimLight = new THREE.PointLight(0x38bdf8, 12, 35);
rimLight.position.set(0, 7, 0);
scene.add(rimLight);

const worldGroup = new THREE.Group();
const dotsGroup = new THREE.Group();
const graphOverlayGroup = new THREE.Group();
const pathsOverlayGroup = new THREE.Group();
const particlesGroup = new THREE.Group();
scene.add(worldGroup, dotsGroup, graphOverlayGroup, pathsOverlayGroup, particlesGroup);

const boardW = COLS * CELL;
const boardD = FILAS * CELL;

const floorMesh = new THREE.Mesh(
  new THREE.BoxGeometry(boardW + 1.2, 0.6, boardD + 1.2),
  new THREE.MeshStandardMaterial({
    color: 0x091022,
    roughness: 0.55,
    metalness: 0.35
  })
);
floorMesh.position.set(0, -0.55, 0);
floorMesh.receiveShadow = true;
worldGroup.add(floorMesh);

const gridHelper = new THREE.GridHelper(Math.max(boardW, boardD), Math.max(COLS, FILAS), 0x1e3a8a, 0x0f172a);
gridHelper.position.y = -0.24;
gridHelper.scale.set(boardW / Math.max(boardW, boardD), 1, boardD / Math.max(boardW, boardD));
worldGroup.add(gridHelper);

// UI Refs
const scoreEl = document.getElementById("score");
const livesEl = document.getElementById("lives");
const livesLabel = document.getElementById("livesLabel");
const modeLabel = document.getElementById("modeLabel");
const highScoreEl = document.getElementById("highScore");
const levelLabel = document.getElementById("levelLabel");
const countdownEl = document.getElementById("countdown");
const vCountEl = document.getElementById("vCount");
const eCountEl = document.getElementById("eCount");
const bfsStepsEl = document.getElementById("bfsSteps");
const pacCoordEl = document.getElementById("pacCoord");
const banner = document.getElementById("banner");
const bannerTitle = document.getElementById("bannerTitle");
const bannerSub = document.getElementById("bannerSub");
const retryBtn = document.getElementById("retryBtn");
const mobilePauseBtn = document.getElementById("mobilePauseBtn");
const mobilePortraitBtn = document.getElementById("mobilePortraitBtn");
const playerRoleBtn = document.getElementById("playerRoleBtn");
const landscapeBtn = document.getElementById("landscapeBtn");
const orientationPrompt = document.querySelector(".orientation-prompt");
const orientationPromptText = document.getElementById("orientationPromptText");

const mapSelect = document.getElementById("mapSelect");
const chkGraph3D = document.getElementById("chkGraph3D");
const chkPaths3D = document.getElementById("chkPaths3D");
const chkCamTop = document.getElementById("chkCamTop");
const chkCamFirstPerson = document.getElementById("chkCamFirstPerson");
const chkPause = document.getElementById("chkPause");
const algorithmSelect = document.getElementById("algorithmSelect");
const pacNodeSelect = document.getElementById("pacNodeSelect");
const ghostCountSelect = document.getElementById("ghostCountSelect");
const ghostNodeConfig = document.getElementById("ghostNodeConfig");
const edgeASelect = document.getElementById("edgeASelect");
const edgeBSelect = document.getElementById("edgeBSelect");
const edgeWeightInput = document.getElementById("edgeWeightInput");
const applyConfigBtn = document.getElementById("applyConfigBtn");
const analyzeBtn = document.getElementById("analyzeBtn");
const threatResult = document.getElementById("threatResult");
const routeTable = document.getElementById("routeTable");

// Estado del juego
const grafo = new Grafo();
let grid = [];
let dotMeshes = new Map();
let particles3D = [];
let playerRole = "pacman";
let score = 0;
let lives = 3;
let dotsLeft = 0;
let scaredTimer = 0;
let invulnTimer = 0;
let gameOver = false;
let paused = false;
let level = 1;
let highScore = Number(localStorage.getItem("pacmanHighScore") || 0);
let ghostChain = 0;
let fruitMesh = null;
let fruitTimer = 0;
let fruitSpawned = false;
let initialDots = 0;
let gameModeTimer = 7;
let ghostMode = "scatter";
let readyTimer = 2.5;
const GHOST_HUNT_DURATION = 90;
let ghostHuntTimer = GHOST_HUNT_DURATION;
let pacmanEscapeTargetId = null;
let pacmanEscapeSteps = 0;
let pacmanEscapeHistory = [];
let routeAnalysis = [];
const routeColors = [0xef4444, 0x2563eb, 0xf472b6, 0xf97316];
let firstPersonYaw = 0;
let firstPersonPitch = -0.08;
let firstPersonDistance = FIRST_PERSON_DEFAULT_DISTANCE;
let firstPersonInitialized = false;
let lookingWithPointer = false;
let lastLookX = 0;
let lastLookY = 0;
let lookPointerId = null;

let pacman = {};
let ghosts = [];

const particleGeo = new THREE.BoxGeometry(0.14, 0.14, 0.14);
const particleMaterials = new Map();

function getParticleMaterial(hexColor) {
  if (!particleMaterials.has(hexColor)) {
    particleMaterials.set(hexColor, new THREE.MeshBasicMaterial({ color: hexColor }));
  }
  return particleMaterials.get(hexColor);
}

let audioContext = null;
function reproducirTono(frecuencia, duracion = 0.08, tipo = "square", volumen = 0.025) {
  try {
    audioContext ??= new (window.AudioContext || window.webkitAudioContext)();
    const oscilador = audioContext.createOscillator();
    const ganancia = audioContext.createGain();
    oscilador.type = tipo;
    oscilador.frequency.value = frecuencia;
    ganancia.gain.setValueAtTime(volumen, audioContext.currentTime);
    ganancia.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + duracion);
    oscilador.connect(ganancia);
    ganancia.connect(audioContext.destination);
    oscilador.start();
    oscilador.stop(audioContext.currentTime + duracion);
  } catch (_) {}
}

function gridToWorld(fila, col, y = 0.25) {
  return new THREE.Vector3(
    (col - (COLS - 1) / 2) * CELL,
    y,
    (fila - (FILAS - 1) / 2) * CELL
  );
}

function crearPacmanMesh() {
  const group = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    emissive: 0x713f12,
    emissiveIntensity: 0.35,
    roughness: 0.25,
    metalness: 0.1
  });

  const body = new THREE.Mesh(
    new THREE.SphereGeometry(CELL * 0.42, 28, 28, 0.2 * Math.PI, 1.6 * Math.PI),
    mat
  );
  body.rotation.y = Math.PI / 2;
  body.castShadow = true;
  group.add(body);

  const jawMat = new THREE.MeshStandardMaterial({
    color: 0xeab308,
    roughness: 0.3,
    side: THREE.DoubleSide
  });
  const topJaw = new THREE.Mesh(new THREE.CircleGeometry(CELL * 0.42, 24, 0, Math.PI), jawMat);
  topJaw.rotation.y = Math.PI / 2;
  topJaw.rotation.x = -0.2 * Math.PI;
  group.add(topJaw);

  const botJaw = new THREE.Mesh(new THREE.CircleGeometry(CELL * 0.42, 24, 0, Math.PI), jawMat);
  botJaw.rotation.y = Math.PI / 2;
  botJaw.rotation.x = Math.PI + 0.2 * Math.PI;
  group.add(botJaw);

  scene.add(group);
  return { group, body, topJaw, botJaw };
}

function crearFantasmaMesh(hexColor) {
  const group = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({
    color: hexColor,
    emissive: hexColor,
    emissiveIntensity: 0.18,
    roughness: 0.25,
    metalness: 0.15
  });

  const r = CELL * 0.38;
  const dome = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2), mat);
  dome.position.y = r * 0.2;
  dome.castShadow = true;

  const skirt = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 1.05, r * 0.85, 20), mat);
  skirt.position.y = -r * 0.22;
  skirt.castShadow = true;

  const eyeWhiteMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const pupilMat = new THREE.MeshBasicMaterial({ color: 0x090d16 });

  const leftEye = new THREE.Mesh(new THREE.SphereGeometry(r * 0.18, 12, 12), eyeWhiteMat);
  leftEye.position.set(-r * 0.32, r * 0.22, r * 0.82);

  const rightEye = new THREE.Mesh(new THREE.SphereGeometry(r * 0.18, 12, 12), eyeWhiteMat);
  rightEye.position.set(r * 0.32, r * 0.22, r * 0.82);

  const leftPupil = new THREE.Mesh(new THREE.SphereGeometry(r * 0.09, 10, 10), pupilMat);
  leftPupil.position.set(-r * 0.32, r * 0.22, r * 0.96);

  const rightPupil = new THREE.Mesh(new THREE.SphereGeometry(r * 0.09, 10, 10), pupilMat);
  rightPupil.position.set(r * 0.32, r * 0.22, r * 0.96);

  group.add(dome, skirt, leftEye, rightEye, leftPupil, rightPupil);
  scene.add(group);
  return { group, mat, baseColor: hexColor, leftPupil, rightPupil };
}

const pacVisual = crearPacmanMesh();

function construirEscenario3D() {
  for (let i = worldGroup.children.length - 1; i >= 2; i--) {
    worldGroup.remove(worldGroup.children[i]);
  }
  dotsGroup.clear();
  dotMeshes.clear();

  const wallGeo = new THREE.BoxGeometry(CELL * 0.92, 0.85, CELL * 0.92);
  const wallMat = new THREE.MeshStandardMaterial({
    color: 0x1d4ed8,
    emissive: 0x0c2461,
    emissiveIntensity: 0.45,
    roughness: 0.3,
    metalness: 0.55
  });

  const edgeMat = new THREE.LineBasicMaterial({ color: 0x60a5fa });
  const dotGeo = new THREE.SphereGeometry(0.11, 14, 14);
  const dotMat = new THREE.MeshStandardMaterial({
    color: 0xfef08a,
    emissive: 0xfacc15,
    emissiveIntensity: 0.45
  });

  // Pastilla de poder (Power Pellet) bien visible
  const pelletGeo = new THREE.OctahedronGeometry(0.28, 1);
  const pelletMat = new THREE.MeshStandardMaterial({
    color: 0xfb923c,
    emissive: 0xf97316,
    emissiveIntensity: 0.9,
    roughness: 0.2
  });

  dotsLeft = 0;

  for (let r = 0; r < FILAS; r++) {
    for (let c = 0; c < COLS; c++) {
      const ch = grid[r][c];
      const pos = gridToWorld(r, c, 0.2);

      if (ch === "#") {
        const wall = new THREE.Mesh(wallGeo, wallMat);
        wall.position.set(pos.x, 0.18, pos.z);
        wall.castShadow = true;
        wall.receiveShadow = true;

        const wire = new THREE.LineSegments(new THREE.EdgesGeometry(wallGeo), edgeMat);
        wall.add(wire);
        worldGroup.add(wall);
      } else if (ch === "." || ch === "o") {
        dotsLeft++;
        const isPellet = ch === "o";
        const mesh = new THREE.Mesh(isPellet ? pelletGeo : dotGeo, isPellet ? pelletMat : dotMat);
        mesh.position.set(pos.x, isPellet ? 0.28 : 0.2, pos.z);
        mesh.userData.isPellet = isPellet;
        dotsGroup.add(mesh);
        dotMeshes.set(`${r}-${c}`, mesh);
      }
    }
  }
  initialDots = dotsLeft;
}

function construirCapaGrafo3D() {
  graphOverlayGroup.clear();

  const nodeGeo = new THREE.SphereGeometry(0.08, 10, 10);
  const nodeMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
  const lineMat = new THREE.LineBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.35
  });

  const points = [];

  for (const nodo of grafo.nodos.values()) {
    const p1 = gridToWorld(nodo.fila, nodo.col, 0.04);
    const dot = new THREE.Mesh(nodeGeo, nodeMat);
    dot.position.copy(p1);
    graphOverlayGroup.add(dot);

    for (const vecId of nodo.vecinos) {
      const vec = grafo.obtenerNodo(vecId);
      if (Math.abs(vec.col - nodo.col) > 1) continue;
      const p2 = gridToWorld(vec.fila, vec.col, 0.04);
      points.push(p1, p2);
    }
  }

  if (points.length > 0) {
    const geo = new THREE.BufferGeometry().setFromPoints(points);
    graphOverlayGroup.add(new THREE.LineSegments(geo, lineMat));
  }

  graphOverlayGroup.visible = chkGraph3D.checked;
}

function actualizarRutas3D() {
  pathsOverlayGroup.clear();
  if (!chkPaths3D.checked) return;
  if (routeAnalysis.length > 0) {
    actualizarRutasAnalisis();
    return;
  }

  for (const g of ghosts) {
    if (g.ruta.length < 2) continue;
    const pts = [];
    for (let i = 0; i < g.ruta.length; i++) {
      const n = grafo.obtenerNodo(g.ruta[i]);
      if (i > 0) {
        const prev = grafo.obtenerNodo(g.ruta[i - 1]);
        if (Math.abs(n.col - prev.col) > 1) break;
      }
      pts.push(gridToWorld(n.fila, n.col, 0.12));
    }
    if (pts.length >= 2) {
      const geo = new THREE.BufferGeometry().setFromPoints(pts);
      const mat = new THREE.LineBasicMaterial({
        color: scaredTimer > 0 ? 0x38bdf8 : g.hexColor,
        transparent: true,
        opacity: 0.75
      });
      pathsOverlayGroup.add(new THREE.Line(geo, mat));
    }
  }
}

function crearEntidad(fila, col, speed) {
  let r = fila;
  let c = col;
  if (!grafo.obtenerNodo(`${r}-${c}`)) {
    const primero = grafo.nodos.values().next().value;
    if (primero) {
      r = primero.fila;
      c = primero.col;
    }
  }
  return {
    fila: r,
    col: c,
    prevFila: r,
    prevCol: c,
    progreso: 1,
    speed,
    dir: { dr: 0, dc: 0 },
    nextDir: { dr: 0, dc: 0 }
  };
}

function poblarSelectoresGrafo() {
  const ids = [...grafo.nodos.keys()];
  const actualPac = pacNodeSelect.value;
  const opcionesNodo = ids.map((id) => {
    const nodo = grafo.obtenerNodo(id);
    return `<option value="${id}">N${nodo.fila}-${nodo.col}</option>`;
  }).join("");
  pacNodeSelect.innerHTML = opcionesNodo;
  edgeASelect.innerHTML = opcionesNodo;
  edgeBSelect.innerHTML = opcionesNodo;
  if (ids.includes(actualPac)) pacNodeSelect.value = actualPac;
  else pacNodeSelect.value = `${pacman.fila}-${pacman.col}`;

  const nombres = ["Blinky", "Pinky", "Inky", "Clyde"];
  ghostNodeConfig.innerHTML = nombres.map((nombre, idx) =>
    `<label>${nombre}
      <select id="ghostNode${idx}" class="map-select">${opcionesNodo}</select>
    </label>`
  ).join("");
}

function etiquetaNodo(id) {
  const nodo = grafo.obtenerNodo(id);
  return nodo ? `N${nodo.fila}-${nodo.col}` : id;
}

function calcularRuta(inicioId, objetivoId) {
  const algoritmo = algorithmSelect.value;
  if (algoritmo === "bfs") {
    const camino = grafo.bfs(inicioId, objetivoId);
    let costo = 0;
    for (let i = 0; i < camino.length - 1; i++) {
      costo += grafo.obtenerPeso(camino[i], camino[i + 1]);
    }
    return { camino, costo };
  }
  if (algoritmo === "dfs") {
    const camino = grafo.dfs(inicioId, objetivoId);
    let costo = 0;
    for (let i = 0; i < camino.length - 1; i++) {
      costo += grafo.obtenerPeso(camino[i], camino[i + 1]);
    }
    return { camino, costo };
  }
  return grafo.dijkstra(inicioId, objetivoId);
}

function calcularAnalisis() {
  const pacId = pacNodeSelect.value || `${pacman.fila}-${pacman.col}`;
  if (!grafo.obtenerNodo(pacId)) return;

  routeAnalysis = [];
  ghosts.slice(0, Number(ghostCountSelect.value)).forEach((g, idx) => {
    const inicioId = `${g.fila}-${g.col}`;
    const fantasma = calcularRuta(inicioId, pacId);
    routeAnalysis.push({
      nombre: g.nombre,
      inicioId,
      velocidad: g.speed,
      ...fantasma,
      color: routeColors[idx % routeColors.length]
    });
  });

  const amenaza = [...routeAnalysis].sort((a, b) => {
    const tiempoA = a.costo / Math.max(a.velocidad, 0.1);
    const tiempoB = b.costo / Math.max(b.velocidad, 0.1);
    return tiempoA - tiempoB;
  })[0];

  if (amenaza) {
    threatResult.textContent = `Amenaza: ${amenaza.nombre} · costo ${amenaza.costo} · ruta ${amenaza.camino.map(etiquetaNodo).join(" → ")}`;
  }

  routeTable.innerHTML = routeAnalysis.map((r) =>
    `<div class="route-row">
      <span class="route-color" style="background:#${r.color.toString(16).padStart(6, "0")}"></span>
      <strong>${r.nombre}</strong>
      <span>${r.costo}</span>
      <span>${r.camino.map(etiquetaNodo).join(" → ")}</span>
    </div>`
  ).join("");

  actualizarRutasAnalisis();
}

function actualizarRutasAnalisis() {
  pathsOverlayGroup.clear();
  if (!chkPaths3D.checked && routeAnalysis.length === 0) return;

  for (const ruta of routeAnalysis) {
    if (ruta.camino.length < 2) continue;
    const pts = ruta.camino.map((id) => {
      const nodo = grafo.obtenerNodo(id);
      return gridToWorld(nodo.fila, nodo.col, 0.16);
    });
    const geo = new THREE.BufferGeometry().setFromPoints(pts);
    const mat = new THREE.LineBasicMaterial({
      color: ruta.color,
      transparent: true,
      opacity: 0.95
    });
    pathsOverlayGroup.add(new THREE.Line(geo, mat));
  }
  pathsOverlayGroup.visible = chkPaths3D.checked;
}

function resetActores() {
  const cfg = MAPAS[currentMapKey];
  pacmanEscapeTargetId = null;
  pacmanEscapeSteps = 0;
  pacmanEscapeHistory = [];
  const [pr, pc] = cfg.spawnPac;
  const velocidadPacman = (playerRole === "ghost" ? 5.2 : 6.4) + Math.min(level - 1, 5) * 0.12;
  pacman = crearEntidad(pr, pc, velocidadPacman);

  if (ghosts.length === 0) {
    ghosts = [
      { ...crearEntidad(...cfg.ghostSpawns[0], 4.9), nombre: "Blinky", hexColor: 0xef4444, tipo: "directo", ruta: [], mesh: crearFantasmaMesh(0xef4444) },
      { ...crearEntidad(...cfg.ghostSpawns[1], 4.6), nombre: "Pinky", hexColor: 0xf472b6, tipo: "emboscada", ruta: [], mesh: crearFantasmaMesh(0xf472b6) },
      { ...crearEntidad(...cfg.ghostSpawns[2], 4.4), nombre: "Inky", hexColor: 0x22d3ee, tipo: "patrulla", ruta: [], mesh: crearFantasmaMesh(0x22d3ee) },
      { ...crearEntidad(...cfg.ghostSpawns[1], 4.2), nombre: "Clyde", hexColor: 0xf97316, tipo: "timido", ruta: [], mesh: crearFantasmaMesh(0xf97316) }
    ];
  }

  const velocidades = [4.9, 4.6, 4.4, 4.2];
  ghosts.forEach((g, idx) => {
    const [r, c] = cfg.ghostSpawns[idx] || cfg.ghostSpawns[idx % cfg.ghostSpawns.length];
    Object.assign(g, crearEntidad(r, c, velocidades[idx]));
    g.ruta = [];
  });
}

function iniciarJuego(mantenerPuntaje = false) {
  MAPA_BASE = MAPAS[currentMapKey].layout;
  FILAS = MAPA_BASE.length;
  COLS = MAPA_BASE[0].length;

  grid = MAPA_BASE.map((row) => row.padEnd(COLS, " ").slice(0, COLS).split(""));
  grafo.construirDesdeMapa(grid);

  if (!mantenerPuntaje) {
    score = 0;
    lives = 3;
    level = 1;
  }
  scaredTimer = 0;
  ghostChain = 0;
  fruitTimer = 0;
  fruitSpawned = false;
  if (fruitMesh) {
    dotsGroup.remove(fruitMesh);
    fruitMesh = null;
  }
  invulnTimer = 0.6;
  gameOver = false;
  paused = false;
  readyTimer = 2.5;
  countdownEl.textContent = "READY!";
  countdownEl.classList.remove("hidden");
  gameModeTimer = 7;
  ghostMode = "scatter";
  ghostHuntTimer = GHOST_HUNT_DURATION;
  chkPause.checked = false;
  actualizarControlModo();
  actualizarControlPausa();
  banner.classList.add("hidden");

  for (const p of particles3D) particlesGroup.remove(p.mesh);
  particles3D = [];

  vCountEl.textContent = grafo.nodos.size;
  eCountEl.textContent = Math.floor(grafo.totalAristas / 2);

  construirEscenario3D();
  construirCapaGrafo3D();
  poblarSelectoresGrafo();
  resetActores();
  actualizarUI();
}

function actualizarUI() {
  scoreEl.textContent = String(score).padStart(4, "0");
  if (score > highScore) {
    highScore = score;
    localStorage.setItem("pacmanHighScore", String(highScore));
  }
  highScoreEl.textContent = String(highScore).padStart(4, "0");
  livesEl.textContent = lives > 0 ? "♥".repeat(lives) : "0";
  livesLabel.textContent = playerRole === "ghost" ? "PAC LIVES" : "LIVES";
  pacCoordEl.textContent = `[${pacman.fila},${pacman.col}]`;
  levelLabel.textContent = String(level);

  if (playerRole === "ghost") {
    modeLabel.textContent = `HUNT ${Math.ceil(ghostHuntTimer)}s`;
    modeLabel.className = "mode-hunt";
  } else if (scaredTimer > 0) {
    modeLabel.textContent = `EAT GHOSTS ${scaredTimer.toFixed(1)}s`;
    modeLabel.className = "mode-scared";
  } else {
    modeLabel.textContent = "HUNT";
    modeLabel.className = "mode-hunt";
  }
}

function spawnBurst3D(pos, hexColor, count = 10) {
  for (let i = 0; i < count; i++) {
    const mesh = new THREE.Mesh(particleGeo, getParticleMaterial(hexColor));
    mesh.position.copy(pos);
    particlesGroup.add(mesh);
    const angle = (Math.PI * 2 * i) / count;
    const spd = 1.8 + Math.random() * 2.5;
    particles3D.push({
      mesh,
      vx: Math.cos(angle) * spd,
      vy: 1.5 + Math.random() * 2.5,
      vz: Math.sin(angle) * spd,
      life: 0.45
    });
  }
}

function obtenerDestino(fila, col, dir) {
  const nr = fila + dir.dr;
  let nc = col + dir.dc;
  if (nc < 0) nc = COLS - 1;
  else if (nc >= COLS) nc = 0;
  return { fila: nr, col: nc };
}

function obtenerDistanciasDesde(inicios) {
  const distancias = new Map();
  const cola = [];
  for (const inicioId of inicios) {
    if (!grafo.obtenerNodo(inicioId) || distancias.has(inicioId)) continue;
    distancias.set(inicioId, 0);
    cola.push(inicioId);
  }
  for (let indice = 0; indice < cola.length; indice++) {
    const nodo = grafo.obtenerNodo(cola[indice]);
    for (const vecinoId of nodo.vecinos) {
      if (distancias.has(vecinoId)) continue;
      distancias.set(vecinoId, distancias.get(nodo.id) + 1);
      cola.push(vecinoId);
    }
  }
  return distancias;
}

function calcularRutasDesde(inicioId) {
  const distancias = new Map([[inicioId, 0]]);
  const anteriores = new Map();
  const cola = [inicioId];

  for (let indice = 0; indice < cola.length; indice++) {
    const nodo = grafo.obtenerNodo(cola[indice]);
    for (const vecinoId of nodo.vecinos) {
      if (distancias.has(vecinoId)) continue;
      distancias.set(vecinoId, distancias.get(nodo.id) + 1);
      anteriores.set(vecinoId, nodo.id);
      cola.push(vecinoId);
    }
  }
  return { distancias, anteriores };
}

function reconstruirRuta(inicioId, destinoId, anteriores) {
  const ruta = [destinoId];
  let actualId = destinoId;
  while (actualId !== inicioId) {
    actualId = anteriores.get(actualId);
    if (actualId === undefined) return [];
    ruta.push(actualId);
  }
  return ruta.reverse();
}

function elegirDireccionEscapePacman() {
  const direcciones = [
    { dr: -1, dc: 0 },
    { dr: 1, dc: 0 },
    { dr: 0, dc: -1 },
    { dr: 0, dc: 1 }
  ];
  const actualId = `${pacman.fila}-${pacman.col}`;
  const opciones = direcciones.filter((dir) => {
    const destino = obtenerDestino(pacman.fila, pacman.col, dir);
    return grafo.tieneArista(actualId, `${destino.fila}-${destino.col}`);
  });
  if (opciones.length === 0 || !ghosts[0]) return pacman.dir;

  const fantasma = ghosts[0];
  const amenazas = [
    `${fantasma.prevFila}-${fantasma.prevCol}`,
    `${fantasma.fila}-${fantasma.col}`
  ];
  if (fantasma.dir.dr !== 0 || fantasma.dir.dc !== 0) {
    const siguiente = obtenerDestino(fantasma.fila, fantasma.col, fantasma.dir);
    const siguienteId = `${siguiente.fila}-${siguiente.col}`;
    if (grafo.tieneArista(`${fantasma.fila}-${fantasma.col}`, siguienteId)) {
      amenazas.push(siguienteId);
    }
  }

  const distancias = obtenerDistanciasDesde(amenazas);
  const distanciaSegura = (nodoId) => distancias.get(nodoId) ?? grafo.nodos.size;
  const rutasPacman = calcularRutasDesde(actualId);
  const currentThreatDistance = distanciaSegura(actualId);
  let rutaActual = pacmanEscapeTargetId
    ? reconstruirRuta(actualId, pacmanEscapeTargetId, rutasPacman.anteriores)
    : [];
  const threatAlongRoute = rutaActual.slice(1, 5).reduce(
    (minima, nodoId) => Math.min(minima, distanciaSegura(nodoId)),
    Infinity
  );
  const debeReplanear =
    rutaActual.length < 2 ||
    pacmanEscapeSteps >= 4 ||
    currentThreatDistance <= 4 ||
    threatAlongRoute <= 2;

  if (debeReplanear) {
    let mejorObjetivo = null;
    for (const [nodoId, distanciaRuta] of rutasPacman.distancias) {
      if (distanciaRuta < 3 || distanciaRuta > 10) continue;
      const nodo = grafo.obtenerNodo(nodoId);
      if (!nodo) continue;

      const ruta = reconstruirRuta(actualId, nodoId, rutasPacman.anteriores);
      const distanciaAmenaza = distanciaSegura(nodoId);
      const seguridadRuta = ruta.slice(1).reduce(
        (minima, pasoId) => Math.min(minima, distanciaSegura(pasoId)),
        Infinity
      );
      const salidasSeguras = [...nodo.vecinos].filter((vecinoId) =>
        distanciaSegura(vecinoId) >= distanciaAmenaza - 1
      ).length;
      const nodosRepetidos = ruta.slice(1).filter((pasoId) =>
        pacmanEscapeHistory.includes(pasoId)
      ).length;
      const puntuacion =
        seguridadRuta * 6 +
        distanciaAmenaza * 2 +
        salidasSeguras * 2.5 +
        Math.min(nodo.vecinos.size, 3) * 2 -
        (nodo.vecinos.size <= 1 ? 7 : 0) -
        distanciaRuta * 0.4 -
        nodosRepetidos * 2 +
        Math.random() * 0.05;

      if (!mejorObjetivo || puntuacion > mejorObjetivo.puntuacion) {
        mejorObjetivo = { nodoId, puntuacion, ruta };
      }
    }

    pacmanEscapeTargetId = mejorObjetivo?.nodoId ?? null;
    pacmanEscapeSteps = 0;
    rutaActual = mejorObjetivo?.ruta ?? [];
  } else {
    pacmanEscapeSteps++;
  }

  if (rutaActual.length > 1) {
    const siguienteId = rutaActual[1];
    const siguiente = grafo.obtenerNodo(siguienteId);
    const direccion = direcciones.find((dir) => {
      const destino = obtenerDestino(pacman.fila, pacman.col, dir);
      return `${destino.fila}-${destino.col}` === siguiente.id;
    });
    if (direccion) return direccion;
  }

  const opcionesSeguras = opciones.map((dir) => {
    const destino = obtenerDestino(pacman.fila, pacman.col, dir);
    const nodo = grafo.obtenerNodo(`${destino.fila}-${destino.col}`);
    const distanciaAmenaza = nodo ? distanciaSegura(nodo.id) : 0;
    const opcionesSiguientes = nodo?.vecinos.size ?? 0;
    const reversa = dir.dr === -pacman.dir.dr && dir.dc === -pacman.dir.dc;
    return {
      dir,
      puntuacion: distanciaAmenaza * 4 + opcionesSiguientes * 2 - (reversa ? 0.5 : 0)
    };
  });
  return opcionesSeguras.reduce((mejor, opcion) =>
    opcion.puntuacion > mejor.puntuacion ? opcion : mejor
  ).dir;
}

function moverEntidad(entidad, dt, alLlegar = null, multiplicadorVelocidad = 1) {
  if (
    entidad.nextDir.dr === -entidad.dir.dr &&
    entidad.nextDir.dc === -entidad.dir.dc &&
    (entidad.dir.dr !== 0 || entidad.dir.dc !== 0)
  ) {
    [entidad.fila, entidad.prevFila] = [entidad.prevFila, entidad.fila];
    [entidad.col, entidad.prevCol] = [entidad.prevCol, entidad.col];
    entidad.progreso = 1 - entidad.progreso;
    entidad.dir = { ...entidad.nextDir };
  }

  entidad.progreso += entidad.speed * multiplicadorVelocidad * dt;

  if (entidad.progreso >= 1) {
    entidad.progreso = 0;
    entidad.prevFila = entidad.fila;
    entidad.prevCol = entidad.col;
    if (alLlegar) alLlegar();
    if (gameOver) return;

    const actualId = `${entidad.fila}-${entidad.col}`;
    if (entidad.nextDir.dr !== 0 || entidad.nextDir.dc !== 0) {
      const destinoSiguiente = obtenerDestino(entidad.fila, entidad.col, entidad.nextDir);
      if (grafo.tieneArista(actualId, `${destinoSiguiente.fila}-${destinoSiguiente.col}`)) {
        entidad.dir = { ...entidad.nextDir };
      }
    }

    if (entidad.dir.dr !== 0 || entidad.dir.dc !== 0) {
      const destino = obtenerDestino(entidad.fila, entidad.col, entidad.dir);
      if (grafo.tieneArista(actualId, `${destino.fila}-${destino.col}`)) {
        entidad.fila = destino.fila;
        entidad.col = destino.col;
      } else {
        entidad.progreso = 1;
      }
    } else {
      entidad.progreso = 1;
    }
  }
}

function recogerPuntoPacman() {
  const ch = grid[pacman.fila][pacman.col];
  if (ch === "." || ch === "o") {
    grid[pacman.fila][pacman.col] = " ";
    dotsLeft--;
    const key = `${pacman.fila}-${pacman.col}`;
    const dotMesh = dotMeshes.get(key);
    if (dotMesh) {
      dotsGroup.remove(dotMesh);
      dotMeshes.delete(key);
    }

    const wPos = gridToWorld(pacman.fila, pacman.col, 0.25);
    if (ch === "o") {
      score += 50;
      ghostChain = 0;
      scaredTimer = 9;
      spawnBurst3D(wPos, 0x38bdf8, 22);
      reproducirTono(220, 0.18, "square", 0.04);
    } else {
      score += 10;
      spawnBurst3D(wPos, 0xfef08a, 6);
      reproducirTono(620 + (dotsLeft % 3) * 80, 0.025, "square", 0.012);
    }

    if (!fruitSpawned && dotsLeft <= initialDots - Math.floor(initialDots * 0.45)) {
      fruitSpawned = true;
      const cfg = MAPAS[currentMapKey];
      const pos = gridToWorld(cfg.spawnPac[0] - 2, cfg.spawnPac[1], 0.42);
      fruitMesh = new THREE.Mesh(
        new THREE.SphereGeometry(0.34, 16, 16),
        new THREE.MeshStandardMaterial({
          color: 0xfb7185,
          emissive: 0xbe123c,
          emissiveIntensity: 0.55
        })
      );
      fruitMesh.position.copy(pos);
      dotsGroup.add(fruitMesh);
      fruitTimer = 12;
    }

    if (dotsLeft <= 0) {
      terminarJuego(true);
    }
  }
}

function stepPacman(dt) {
  moverEntidad(pacman, dt, () => {
    if (playerRole === "ghost") {
      pacmanEscapeHistory.push(`${pacman.fila}-${pacman.col}`);
      if (pacmanEscapeHistory.length > 12) pacmanEscapeHistory.shift();
      pacman.nextDir = elegirDireccionEscapePacman();
    } else {
      recogerPuntoPacman();
    }
  });
}

function stepFantasmaJugador(dt) {
  if (ghosts[0]) moverEntidad(ghosts[0], dt, null, 1.4);
}

function stepFantasmas(dt) {
  if (playerRole === "ghost") return;
  const pacId = `${pacman.fila}-${pacman.col}`;

  ghosts.forEach((g, idx) => {
    const spd = scaredTimer > 0
      ? g.speed * 0.58
      : g.speed * (1 + Math.min(level - 1, 6) * 0.035);
    g.progreso += spd * dt;

    if (g.progreso >= 1) {
      g.progreso = 0;
      g.prevFila = g.fila;
      g.prevCol = g.col;

      const inicioId = `${g.fila}-${g.col}`;

      if (scaredTimer > 0) {
        const sigId = grafo.obtenerVecinoMasLejano(inicioId, pacId);
        g.ruta = [inicioId, sigId];
      } else {
        let objetivoId = pacId;
        if (ghostMode === "scatter") {
          objetivoId = idx === 0
            ? `1-${COLS - 2}`
            : idx === 1
              ? `1-1`
              : `${FILAS - 2}-${COLS - 2}`;
        } else if (g.tipo === "emboscada") {
          objetivoId = grafo.obtenerNodoAdelante(pacman.fila, pacman.col, pacman.dir, 4, COLS);
        } else if (g.tipo === "patrulla") {
          const dist = Math.abs(g.fila - pacman.fila) + Math.abs(g.col - pacman.col);
          if (dist > 7) objetivoId = `1-${COLS - 2}`;
        } else if (g.tipo === "timido") {
          const dist = Math.abs(g.fila - pacman.fila) + Math.abs(g.col - pacman.col);
          objetivoId = dist < 8 ? `${FILAS - 2}-1` : pacId;
        }
        g.ruta = grafo.bfs(inicioId, objetivoId);
      }

      if (idx === 0) {
        bfsStepsEl.textContent = String(Math.max(0, g.ruta.length - 1));
      }

      if (g.ruta.length > 1) {
        const sig = grafo.obtenerNodo(g.ruta[1]);
        g.dir = {
          dr: Math.sign(sig.fila - g.fila),
          dc: Math.sign(sig.col - g.col)
        };
        g.fila = sig.fila;
        g.col = sig.col;
      }
    }
  });
}

function getWorldPosInterpolated(ent, y = 0.25) {
  let targetCol = ent.col;
  if (targetCol - ent.prevCol > 1) {
    targetCol -= COLS;
  } else if (targetCol - ent.prevCol < -1) {
    targetCol += COLS;
  }
  const t = Math.min(1, ent.progreso);
  const r = ent.prevFila + (ent.fila - ent.prevFila) * t;
  const c = ent.prevCol + (targetCol - ent.prevCol) * t;
  return gridToWorld(r, c, y);
}

function obtenerActorControlado() {
  return playerRole === "ghost" && ghosts[0] ? ghosts[0] : pacman;
}

function inicializarPrimeraPersona(actorControlado) {
  if (firstPersonInitialized) return;
  const dirX = actorControlado.dir.dc;
  const dirZ = actorControlado.dir.dr;
  firstPersonYaw = dirX === 0 && dirZ === 0 ? 0 : Math.atan2(dirX, -dirZ);
  firstPersonPitch = -0.08;
  firstPersonInitialized = true;
}

function checkHits() {
  const pPos = getWorldPosInterpolated(pacman, 0.25);

  if (playerRole === "ghost") {
    const fantasmaJugador = ghosts[0];
    if (!fantasmaJugador || invulnTimer > 0) return;

    const fantasmaPos = getWorldPosInterpolated(fantasmaJugador, 0.25);
    if (pPos.distanceTo(fantasmaPos) < CELL * 0.72) {
      lives--;
      score += 250;
      spawnBurst3D(pPos, fantasmaJugador.hexColor, 22);
      reproducirTono(440, 0.16, "square", 0.04);

      if (lives <= 0) {
        terminarJuego(true);
      } else {
        invulnTimer = 1.2;
        resetActores();
      }
    }
    return;
  }

  const spawns = MAPAS[currentMapKey].ghostSpawns;

  if (fruitMesh && fruitTimer > 0) {
    if (pPos.distanceTo(fruitMesh.position) < CELL * 0.65) {
      score += 500 * level;
      spawnBurst3D(fruitMesh.position, 0xfb7185, 16);
      reproducirTono(760, 0.2, "triangle", 0.045);
      dotsGroup.remove(fruitMesh);
      fruitMesh = null;
      fruitTimer = 0;
    }
  }

  for (let i = 0; i < ghosts.length; i++) {
    const g = ghosts[i];
    const gPos = getWorldPosInterpolated(g, 0.25);

    if (pPos.distanceTo(gPos) < CELL * 0.72) {
      if (scaredTimer > 0) {
        // Pac-Man se come al fantasma vulnerable
        ghostChain++;
        const ghostScore = 200 * (2 ** Math.min(ghostChain - 1, 3));
        score += ghostScore;
        spawnBurst3D(gPos, 0x38bdf8, 22);
        reproducirTono(330 * ghostChain, 0.12, "square", 0.035);
        const [sr, sc] = spawns[i] || spawns[i % spawns.length];
        Object.assign(g, crearEntidad(sr, sc, g.speed));
        g.ruta = [];
      } else if (invulnTimer <= 0) {
        lives--;
        invulnTimer = 1.2;
        spawnBurst3D(pPos, 0xfacc15, 22);
        if (lives <= 0) {
          terminarJuego(false);
        } else {
          resetActores();
        }
        break;
      }
    }
  }
}

function terminarJuego(won) {
  gameOver = true;
  actualizarUI();
  if (playerRole === "ghost") {
    bannerTitle.textContent = won ? "PAC-MAN CAUGHT!" : "PAC-MAN ESCAPED!";
    bannerSub.textContent = won
      ? `Atrapaste a Pac-Man · Score: ${score} pts`
      : `Se acabó el tiempo · Score: ${score} pts`;
  } else {
    bannerTitle.textContent = won ? "YOU WIN!" : "GAME OVER";
    bannerSub.textContent = won
      ? `Nivel ${level} completado · Score: ${score} pts`
      : `Score: ${score} pts · Presiona R para reiniciar`;
  }
  banner.classList.remove("hidden");
  if (won) {
    reproducirTono(880, 0.35, "sine", 0.05);
    if (playerRole === "pacman") {
      setTimeout(() => {
        level++;
        iniciarJuego(true);
      }, 2200);
    }
  }
}

function updateVisuals3D(dt, nowMs) {
  const pPos = getWorldPosInterpolated(pacman, 0.26);
  const actorControlado = obtenerActorControlado();
  const posicionControlada = getWorldPosInterpolated(actorControlado, 0.26);
  pacVisual.group.position.copy(pPos);
  pacVisual.group.visible = true;

  if (pacman.dir.dc === 1) pacVisual.group.rotation.y = 0;
  else if (pacman.dir.dc === -1) pacVisual.group.rotation.y = Math.PI;
  else if (pacman.dir.dr === -1) pacVisual.group.rotation.y = Math.PI / 2;
  else if (pacman.dir.dr === 1) pacVisual.group.rotation.y = -Math.PI / 2;

  const chomp = 0.05 + 0.22 * Math.abs(Math.sin(nowMs * 0.014));
  pacVisual.topJaw.rotation.x = -chomp * Math.PI;
  pacVisual.botJaw.rotation.x = Math.PI + chomp * Math.PI;

  const isScared = scaredTimer > 0;
  const blinkScared = isScared && scaredTimer < 2.2 && Math.sin(nowMs * 0.025) > 0;

  for (const [idx, g] of ghosts.entries()) {
    const gPos = getWorldPosInterpolated(g, 0.28);
    g.mesh.group.position.set(gPos.x, gPos.y + Math.sin(nowMs * 0.008) * 0.04, gPos.z);
    g.mesh.group.visible = playerRole !== "ghost" || idx === 0;
    g.mesh.group.scale.setScalar(playerRole === "ghost" && g === ghosts[0] ? 1.18 : 1);

    const activeHex = isScared ? (blinkScared ? 0xe2e8f0 : 0x2563eb) : g.hexColor;
    g.mesh.mat.color.setHex(activeHex);
    g.mesh.mat.emissive.setHex(isScared ? 0x2563eb : g.hexColor);

    const px = g.dir.dc * 0.06;
    const pz = g.dir.dr * 0.06;
    g.mesh.leftPupil.position.x = -CELL * 0.38 * 0.32 + px;
    g.mesh.rightPupil.position.x = CELL * 0.38 * 0.32 + px;
    g.mesh.leftPupil.position.z = CELL * 0.38 * 0.96 + pz;
    g.mesh.rightPupil.position.z = CELL * 0.38 * 0.96 + pz;
  }

  for (const mesh of dotMeshes.values()) {
    if (mesh.userData.isPellet) {
      mesh.rotation.y += 2.2 * dt;
      mesh.rotation.x += 1.4 * dt;
    }
  }
  if (fruitMesh) {
    fruitMesh.rotation.y += 2.8 * dt;
    fruitMesh.position.y = 0.42 + Math.sin(nowMs * 0.006) * 0.08;
  }

  for (let i = particles3D.length - 1; i >= 0; i--) {
    const pt = particles3D[i];
    pt.life -= dt;
    if (pt.life <= 0) {
      particlesGroup.remove(pt.mesh);
      particles3D.splice(i, 1);
      continue;
    }
    pt.vy -= 9.8 * dt;
    pt.mesh.position.x += pt.vx * dt;
    pt.mesh.position.y += pt.vy * dt;
    pt.mesh.position.z += pt.vz * dt;
    pt.mesh.scale.setScalar(Math.max(0.05, pt.life * 2.2));
  }

  let targetCamPos;
  let cameraLookAt;
  if (chkCamFirstPerson.checked) {
    inicializarPrimeraPersona(actorControlado);

    const moveX = actorControlado.dir.dc;
    const moveZ = actorControlado.dir.dr;
    const hasDirection = moveX !== 0 || moveZ !== 0;
    const backX = hasDirection ? -moveX : 0;
    const backZ = hasDirection ? -moveZ : 1;
    targetCamPos = new THREE.Vector3(
      posicionControlada.x + backX * firstPersonDistance,
      posicionControlada.y + 0.72,
      posicionControlada.z + backZ * firstPersonDistance
    );
    cameraLookAt = new THREE.Vector3(
      posicionControlada.x + backX * FIRST_PERSON_DEFAULT_DISTANCE + Math.sin(firstPersonYaw) * Math.cos(firstPersonPitch) * CELL * 3,
      posicionControlada.y + 0.72 + Math.sin(firstPersonPitch) * CELL * 3,
      posicionControlada.z + backZ * FIRST_PERSON_DEFAULT_DISTANCE - Math.cos(firstPersonYaw) * Math.cos(firstPersonPitch) * CELL * 3
    );
  } else {
    targetCamPos = chkCamTop.checked
      ? new THREE.Vector3(0, 29, 0.01)
      : new THREE.Vector3(posicionControlada.x * 0.35, 19.5, 16.5 + posicionControlada.z * 0.25);
    cameraLookAt = new THREE.Vector3(posicionControlada.x * 0.25, 0, posicionControlada.z * 0.25);
  }

  camera.position.lerp(targetCamPos, 1 - Math.exp(-6 * dt));
  camera.lookAt(cameraLookAt);

  actualizarRutas3D();
}

// Controles
function mostrarAvisoOrientacion(mensaje) {
  orientationPromptText.textContent = mensaje;
  orientationPrompt.classList.add("show-status");
}

function restablecerAvisoOrientacion() {
  orientationPromptText.textContent = "Para jugar mejor, usa el teléfono en horizontal.";
  orientationPrompt.classList.remove("show-status");
}

async function solicitarOrientacionHorizontal() {
  restablecerAvisoOrientacion();

  if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
    try {
      await document.documentElement.requestFullscreen();
    } catch {
      mostrarAvisoOrientacion("Gira el teléfono manualmente para jugar en horizontal.");
      return;
    }
  }

  const orientation = window.screen.orientation;
  if (!orientation || typeof orientation.lock !== "function") {
    mostrarAvisoOrientacion("Gira el teléfono manualmente para jugar en horizontal.");
    return;
  }

  try {
    await orientation.lock("landscape");
  } catch {
    mostrarAvisoOrientacion("Tu navegador no permite girar automáticamente. Gira el teléfono.");
  }
}

async function solicitarOrientacionVertical() {
  const orientation = window.screen.orientation;
  if (!orientation || typeof orientation.lock !== "function") {
    mostrarAvisoOrientacion("Gira el teléfono manualmente para volver a vertical.");
    return;
  }

  try {
    await orientation.lock("portrait");
    restablecerAvisoOrientacion();
  } catch {
    if (typeof orientation.unlock === "function") {
      orientation.unlock();
    }
    mostrarAvisoOrientacion("Gira el teléfono manualmente para volver a vertical.");
  }
}

landscapeBtn.addEventListener("click", solicitarOrientacionHorizontal);
mobilePortraitBtn.addEventListener("click", solicitarOrientacionVertical);

function actualizarControlPausa() {
  mobilePauseBtn.setAttribute("aria-pressed", String(paused));
  mobilePauseBtn.setAttribute("aria-label", paused ? "Continuar juego" : "Pausar juego");
  mobilePauseBtn.textContent = paused ? "▶" : "Ⅱ";
}

function actualizarControlModo() {
  const controlandoFantasma = playerRole === "ghost";
  playerRoleBtn.textContent = controlandoFantasma ? "FANTASMA" : "PAC-MAN";
  playerRoleBtn.classList.toggle("ghost-active", controlandoFantasma);
  playerRoleBtn.setAttribute("aria-pressed", String(controlandoFantasma));
  playerRoleBtn.setAttribute(
    "aria-label",
    controlandoFantasma
      ? "Modo fantasma activo. Cambiar a modo Pac-Man"
      : "Cambiar a modo fantasma y perseguir a Pac-Man"
  );
  playerRoleBtn.title = controlandoFantasma
    ? "Modo fantasma activo: caza a Pac-Man. Pulsa para volver al modo Pac-Man."
    : "Modo Pac-Man activo. Pulsa para jugar como fantasma y cazar a Pac-Man.";
}

playerRoleBtn.addEventListener("click", () => {
  playerRole = playerRole === "pacman" ? "ghost" : "pacman";
  firstPersonInitialized = false;
  iniciarJuego(false);
});

window.addEventListener("keydown", (e) => {
  const k = e.key.toLowerCase();
  const actorControlado = obtenerActorControlado();
  if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(k)) {
    e.preventDefault();
  }
  if (k === "arrowup" || k === "w") actorControlado.nextDir = obtenerDireccionDeCamara("up", actorControlado);
  if (k === "arrowdown" || k === "s") actorControlado.nextDir = obtenerDireccionDeCamara("down", actorControlado);
  if (k === "arrowleft" || k === "a") actorControlado.nextDir = obtenerDireccionDeCamara("left", actorControlado);
  if (k === "arrowright" || k === "d") actorControlado.nextDir = obtenerDireccionDeCamara("right", actorControlado);

  if (k === " ") {
    paused = !paused;
    chkPause.checked = paused;
    actualizarControlPausa();
  }
  if (k === "r") iniciarJuego(false);
});

const direccionesTactiles = {
  up: { dr: -1, dc: 0 },
  down: { dr: 1, dc: 0 },
  left: { dr: 0, dc: -1 },
  right: { dr: 0, dc: 1 }
};

function obtenerDireccionDeCamara(control, actorControlado) {
  const direccionFija = direccionesTactiles[control];
  if (!chkCamFirstPerson.checked) return { ...direccionFija };

  inicializarPrimeraPersona(actorControlado);
  const adelanteEnFila = -Math.cos(firstPersonYaw);
  const adelanteEnColumna = Math.sin(firstPersonYaw);
  const adelante = Math.abs(adelanteEnFila) >= Math.abs(adelanteEnColumna)
    ? { dr: Math.sign(adelanteEnFila), dc: 0 }
    : { dr: 0, dc: Math.sign(adelanteEnColumna) };
  const derecha = { dr: adelante.dc, dc: -adelante.dr };

  if (control === "up") return adelante;
  if (control === "down") return { dr: -adelante.dr, dc: -adelante.dc };
  if (control === "right") return derecha;
  return { dr: -derecha.dr, dc: -derecha.dc };
}

document.querySelectorAll("[data-dir]").forEach((button) => {
  button.addEventListener("pointerdown", (event) => {
    event.preventDefault();
    const actorControlado = obtenerActorControlado();
    actorControlado.nextDir = obtenerDireccionDeCamara(button.dataset.dir, actorControlado);
  });
});

mapSelect.addEventListener("change", () => {
  currentMapKey = mapSelect.value;
  iniciarJuego(false);
});

applyConfigBtn.addEventListener("click", () => {
  const peso = Math.max(1, Number(edgeWeightInput.value) || 1);
  grafo.establecerPeso(edgeASelect.value, edgeBSelect.value, peso);

  const pacId = pacNodeSelect.value;
  const nodo = grafo.obtenerNodo(pacId);
  if (nodo) {
    pacman.fila = nodo.fila;
    pacman.col = nodo.col;
    pacman.prevFila = nodo.fila;
    pacman.prevCol = nodo.col;
    pacman.progreso = 1;
  }

  const cantidad = Number(ghostCountSelect.value);
  while (ghosts.length < cantidad) {
    const idx = ghosts.length;
    const cfg = MAPAS[currentMapKey];
    const [r, c] = cfg.ghostSpawns[idx] || cfg.ghostSpawns[idx % cfg.ghostSpawns.length];
    const colores = [0xef4444, 0x2563eb, 0xf472b6, 0xf97316];
    const nombres = ["Blinky", "Pinky", "Inky", "Clyde"];
    const tipos = ["directo", "emboscada", "patrulla", "timido"];
    ghosts.push({
      ...crearEntidad(r, c, 4.4 - idx * 0.15),
      nombre: nombres[idx],
      hexColor: colores[idx],
      tipo: tipos[idx],
      ruta: [],
      mesh: crearFantasmaMesh(colores[idx])
    });
  }

  while (ghosts.length > cantidad) {
    const eliminado = ghosts.pop();
    scene.remove(eliminado.mesh.group);
  }

  ghosts.forEach((g, idx) => {
    const select = document.getElementById(`ghostNode${idx}`);
    if (!select) return;
    const nodo = grafo.obtenerNodo(select.value);
    if (nodo) {
      g.fila = nodo.fila;
      g.col = nodo.col;
      g.prevFila = nodo.fila;
      g.prevCol = nodo.col;
      g.progreso = 1;
      g.ruta = [];
    }
  });

  calcularAnalisis();
});

analyzeBtn.addEventListener("click", calcularAnalisis);

chkGraph3D.addEventListener("change", () => {
  graphOverlayGroup.visible = chkGraph3D.checked;
});

chkPaths3D.addEventListener("change", () => {
  pathsOverlayGroup.visible = chkPaths3D.checked;
});

chkCamTop.addEventListener("change", () => {
  if (chkCamTop.checked) chkCamFirstPerson.checked = false;
});

chkCamFirstPerson.addEventListener("change", () => {
  firstPersonInitialized = false;
  container.classList.toggle("first-person", chkCamFirstPerson.checked);
  if (chkCamFirstPerson.checked) {
    chkCamTop.checked = false;
  } else {
    if (lookPointerId !== null && renderer.domElement.hasPointerCapture(lookPointerId)) {
      renderer.domElement.releasePointerCapture(lookPointerId);
    }
    lookingWithPointer = false;
    lookPointerId = null;
    container.classList.remove("looking");
  }
});

renderer.domElement.addEventListener("pointerdown", (event) => {
  if (
    !chkCamFirstPerson.checked ||
    lookPointerId !== null ||
    (event.pointerType === "mouse" && event.button !== 0)
  ) return;
  lookingWithPointer = true;
  lookPointerId = event.pointerId;
  lastLookX = event.clientX;
  lastLookY = event.clientY;
  if (event.pointerType !== "touch") {
    renderer.domElement.setPointerCapture(event.pointerId);
  }
  container.classList.add("looking");
  event.preventDefault();
});

renderer.domElement.addEventListener("pointermove", (event) => {
  if (!lookingWithPointer || event.pointerId !== lookPointerId) return;
  const deltaX = event.clientX - lastLookX;
  const deltaY = event.clientY - lastLookY;
  lastLookX = event.clientX;
  lastLookY = event.clientY;
  const sensibilidad = event.pointerType === "touch" ? 0.006 : 0.004;
  firstPersonYaw += deltaX * sensibilidad;
  firstPersonPitch = THREE.MathUtils.clamp(
    firstPersonPitch - deltaY * sensibilidad * 0.75,
    -0.9,
    0.65
  );

  if (event.pointerType === "mouse") {
    const lookX = Math.sin(firstPersonYaw);
    const lookZ = -Math.cos(firstPersonYaw);
    obtenerActorControlado().nextDir = Math.abs(lookX) > Math.abs(lookZ)
      ? { dr: 0, dc: Math.sign(lookX) }
      : { dr: Math.sign(lookZ), dc: 0 };
  }
});

renderer.domElement.addEventListener("wheel", (event) => {
  if (!chkCamFirstPerson.checked) return;
  event.preventDefault();
  firstPersonDistance = THREE.MathUtils.clamp(
    firstPersonDistance + event.deltaY * 0.002,
    0.08,
    3.5
  );
}, { passive: false });

function terminarMiradaPointer(event) {
  if (event.pointerId !== lookPointerId) return;
  lookingWithPointer = false;
  lookPointerId = null;
  container.classList.remove("looking");
}

renderer.domElement.addEventListener("pointerup", terminarMiradaPointer);
renderer.domElement.addEventListener("pointercancel", terminarMiradaPointer);

chkPause.addEventListener("change", () => {
  paused = chkPause.checked;
  actualizarControlPausa();
});

mobilePauseBtn.addEventListener("click", () => {
  paused = !paused;
  chkPause.checked = paused;
  actualizarControlPausa();
});

retryBtn.addEventListener("click", () => iniciarJuego(false));

window.addEventListener("resize", () => {
  const w = container.clientWidth;
  const h = Math.max(1, container.clientHeight);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h);
  if (window.matchMedia("(orientation: portrait)").matches) {
    restablecerAvisoOrientacion();
  }
});

let prevTime = performance.now();
iniciarJuego(false);

function animate(nowMs) {
  const dt = Math.min(0.05, (nowMs - prevTime) / 1000);
  prevTime = nowMs;

  if (readyTimer > 0 && !gameOver && !paused) {
    readyTimer -= dt;
    const valor = Math.ceil(readyTimer);
    countdownEl.textContent = valor > 0 ? String(valor) : "GO!";
    if (readyTimer <= 0) {
      countdownEl.classList.add("hidden");
    }
  }

  if (fruitTimer > 0 && !paused) {
    fruitTimer -= dt;
    if (fruitTimer <= 0 && fruitMesh) {
      dotsGroup.remove(fruitMesh);
      fruitMesh = null;
    }
  }

  if (playerRole === "ghost" && !gameOver && !paused && readyTimer <= 0) {
    ghostHuntTimer = Math.max(0, ghostHuntTimer - dt);
    if (ghostHuntTimer <= 0) {
      terminarJuego(false);
    }
  }

  if (!gameOver && !paused && readyTimer <= 0) {
    gameModeTimer -= dt;
    if (gameModeTimer <= 0) {
      ghostMode = ghostMode === "scatter" ? "chase" : "scatter";
      gameModeTimer = ghostMode === "scatter" ? 7 : 20;
    }
  }

  if (!gameOver && !paused && readyTimer <= 0) {
    if (scaredTimer > 0) {
      scaredTimer = Math.max(0, scaredTimer - dt);
    }
    if (invulnTimer > 0) {
      invulnTimer = Math.max(0, invulnTimer - dt);
    }
    stepPacman(dt);
    stepFantasmas(dt);
    if (playerRole === "ghost") stepFantasmaJugador(dt);
    checkHits();
    actualizarUI();
  }

  updateVisuals3D(dt, nowMs);
  renderer.render(scene, camera);
  requestAnimationFrame(animate);
}

requestAnimationFrame(animate);
