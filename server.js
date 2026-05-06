const express  = require('express');
const http     = require('http');
const { Server } = require('socket.io');
const QRCode   = require('qrcode');
const os       = require('os');
const path     = require('path');

const app        = express();
const httpServer = http.createServer(app);
const io         = new Server(httpServer, { cors: { origin: '*' } });
const PORT       = process.env.PORT || 3000;

app.use(express.static(path.join(__dirname, 'public')));

// ─── Local IP ────────────────────────────────────────────────────────────
function getLocalIP() {
  for (const nets of Object.values(os.networkInterfaces()))
    for (const net of nets)
      if (net.family === 'IPv4' && !net.internal) return net.address;
  return 'localhost';
}

// ─── Questions ───────────────────────────────────────────────────────────
const ROUNDS = [
  { num:1, title:'Verdadero y Falso', pts:1, questions:[
    { t:'a', tema:'Identificadores',    text:'Un identificador puede comenzar con un número, siempre que vaya seguido de letras.', ans:'FALSO',     exp:'Todo identificador DEBE comenzar con una letra o guion bajo ( _ ). Nunca con un dígito.' },
    { t:'b', tema:'Estilos',            text:'El estilo camelCase se usa para nombrar variables y funciones en pseudocódigo.', ans:'VERDADERO', exp:'Ejemplo: calcularSalario, leerDatos. Primera palabra minúscula, las siguientes con mayúscula inicial.' },
    { t:'a', tema:'Constantes',         text:'Una constante puede cambiar su valor durante la ejecución del algoritmo.', ans:'FALSO',     exp:'Una constante es fija. Se declara una vez y su valor nunca cambia. Ej: const entero DIAS_SEMANA = 7;' },
    { t:'b', tema:'Tipos de dato',      text:"El tipo de dato 'booleano' solo admite los valores CIERTO o FALSO.", ans:'VERDADERO', exp:'El booleano (lógico) es el tipo más restrictivo: únicamente CIERTO / FALSO.' },
    { t:'a', tema:'Pseudocódigo',       text:'Las llaves { } delimitan el inicio y fin del bloque de instrucciones en pseudocódigo.', ans:'VERDADERO', exp:'Estructura: Algoritmo Nombre { ... }. Todo el cuerpo va dentro de las llaves.' },
    { t:'b', tema:'Tipos de dato',      text:"Una variable de tipo 'caracter' puede almacenar la palabra 'Hola'.", ans:'FALSO',     exp:"'Hola' tiene 4 caracteres → necesita tipo cadena. caracter almacena exactamente UN carácter: 'H'." },
    { t:'a', tema:'Identificadores',    text:'El símbolo $ está permitido dentro de un identificador válido.', ans:'FALSO',     exp:'Solo se permiten letras (a–z, A–Z), dígitos (no al inicio) y el guion bajo _.' },
    { t:'b', tema:'Pseudocódigo',       text:'La instrucción leer() se usa para solicitar datos al usuario.', ans:'VERDADERO', exp:'leer(variable) captura la entrada del teclado. imprimir() muestra datos en pantalla.' },
    { t:'a', tema:'Estilos',            text:'El nombre de un algoritmo se escribe en PascalCase.', ans:'VERDADERO', exp:'Ejemplo: CalcularArea, SumaTresValores. Cada palabra inicia con mayúscula, sin espacios.' },
    { t:'b', tema:'Constantes',         text:'UPPERCASE (todo en mayúsculas) se usa para nombrar constantes en pseudocódigo.', ans:'VERDADERO', exp:'Ejemplo: TASA_IMPUESTO, DIAS_SEMANA. Convención para distinguir constantes de variables.' },
  ]},
  { num:2, title:'Identificadores y Tipos de Dato', pts:1, questions:[
    { t:'a', tema:'Identificadores',   text:'¿El identificador  calcularSalario  es válido? ¿Qué estilo es?', opts:['Válido — camelCase','Válido — PascalCase','Inválido — empieza con número','Inválido — tiene espacios'], ans:'Válido — camelCase', exp:'Empieza con letra minúscula, las palabras siguientes con mayúscula. Sin caracteres especiales.' },
    { t:'b', tema:'Identificadores',   text:'¿El identificador  2salario  es válido?', opts:['Válido — camelCase','Válido — UPPERCASE','Inválido — empieza con dígito','Inválido — tiene guion'], ans:'Inválido — empieza con dígito', exp:"El primer carácter DEBE ser letra o _. El '2' al inicio lo invalida automáticamente." },
    { t:'a', tema:'Tipos de dato',     text:'¿Qué tipo de dato usarías para el nombre completo de un empleado?', opts:['entero','flotante','cadena','caracter'], ans:'cadena', exp:'El nombre es texto de longitud variable. caracter solo guarda un carácter; cadena guarda texto.' },
    { t:'b', tema:'Tipos de dato',     text:'¿Qué tipo de dato usarías para almacenar si un estudiante aprobó o reprobó?', opts:['entero','booleano','cadena','flotante'], ans:'booleano', exp:'Aprobó = CIERTO, Reprobó = FALSO. Valor binario → booleano.' },
    { t:'a', tema:'Identificadores',   text:'¿El identificador  PRECIO_MAXIMO  es válido? ¿Qué estilo es y qué representa?', ans:'VÁLIDO — UPPERCASE (constante)', exp:'Todo en mayúsculas con guion bajo → convención para constantes. El guion bajo _ está permitido.' },
    { t:'b', tema:'Tipos de dato',     text:'¿Cuál de estos valores es una constante de tipo flotante válida?', opts:["'ab'",'1,500.00','+98.6','"verde"'], ans:'+98.6', exp:"98.6 es decimal válido. 'ab' son dos letras. 1,500.00 usa coma (inválido)." },
    { t:'a', tema:'Declaración',       text:'¿Cómo se declara una variable para guardar la temperatura en Celsius?', ans:'flotante tempCelsius;', exp:'La temperatura puede tener decimales → flotante. Nombre en camelCase.' },
    { t:'b', tema:'Constantes',        text:'¿Cómo se declara la constante del ITBMS (7%) en pseudocódigo?', ans:'const flotante ITBMS = 0.07;', exp:'const → constante. flotante → decimal. UPPERCASE. Valor 7% = 0.07.' },
  ]},
  { num:3, title:'Expresiones y Jerarquía', pts:1, questions:[
    { t:'a', tema:'Expresiones',       text:'Convierte a algorítmica:\n\nA = π × r²', ans:'A = 3.14159 * r * r;', exp:'En pseudocódigo la potencia se escribe como r * r. π se reemplaza por su valor numérico.' },
    { t:'b', tema:'Asignaciones',      text:'¿La expresión  3.14 = PI  es correcta?', ans:'FALSO — el destino debe ser una variable', exp:'El VALOR va a la derecha y la VARIABLE a la izquierda: PI = 3.14;' },
    { t:'a', tema:'Jerarquía',         text:'Evalúa:\n\n4 + 3 * 2', opts:['14','10','8','12'], ans:'10', exp:'Primero multiplicación → 3*2 = 6. Luego suma → 4+6 = 10.' },
    { t:'b', tema:'Jerarquía',         text:'Evalúa:\n\n(4 + 3) * 2', opts:['14','10','8','12'], ans:'14', exp:'Primero paréntesis → 4+3 = 7. Luego multiplicación → 7*2 = 14.' },
    { t:'a', tema:'Asignaciones',      text:'¿La expresión  salario + bono = salarioBruto  es correcta?', ans:'FALSO — la variable destino va a la izquierda', exp:'Correcto: salarioBruto = salario + bono;' },
    { t:'b', tema:'Jerarquía',         text:'Evalúa:\n\n15 % 4 + 2 * 3', opts:['9','21','15','7'], ans:'9', exp:'15%4 = 3 y 2*3 = 6, luego 3+6 = 9. % tiene la misma precedencia que * y /.' },
  ]},
  { num:4, title:'Análisis y Pseudocódigo', pts:2, questions:[
    { t:'a', tema:'Pseudocódigo',         text:'Explica verbalmente los 3 bloques de un algoritmo y da un ejemplo de cada uno.', ans:'Constantes / Variables / Instrucciones', exp:'Bloque 1: constantes (valores fijos). Bloque 2: variables (entrada/proceso). Bloque 3: instrucciones (leer, calcular, imprimir).' },
    { t:'b', tema:'Análisis y diseño',    text:"Para 'calcular el área de un triángulo dados base y altura', da Entradas, Proceso y Salida.", ans:'E: base, altura  |  P: area = base*altura/2  |  S: area', exp:'Análisis y diseño: QUÉ se ingresa, CÓMO se calcula, QUÉ se muestra.' },
    { t:'a', tema:'Variables/Constantes', text:'¿Cuál es la diferencia entre variable y constante? Da un ejemplo de cada una.', ans:'Variable: cambia.  Constante: no cambia.', exp:'Variable: flotante precio;  Constante: const flotante IVA = 0.07' },
    
  ]},
];

const ALL_Q = [];
ROUNDS.forEach(r => r.questions.forEach(q => ALL_Q.push({ q, pts: r.pts })));

// ─── Game State ───────────────────────────────────────────────────────────
// buzz phase:
//   'open'     – anyone can buzz
//   'locked-b' – only team B can buzz (A just failed)
//   'locked-a' – only team A can buzz (B just failed)
//   'done'     – both failed or someone got it right, no more buzzing
const state = {
  teams:     { a: { name: 'EQUIPO A', color: '#1E90FF' }, b: { name: 'EQUIPO B', color: '#FF6B00' } },
  scores:    { a: 0, b: 0 },
  students:  {},     // socketId → { name, team }
  phase:     'lobby',
  roundIdx:  0,
  qIdx:      -1,
  question:  null,
  dotResults: [],
  // buzz state
  buzz: {
    active:    false,   // question is live and accepting buzzes
    buzzed:    null,    // { socketId, name, team } – first to buzz
    lockTeam:  null,    // team that is LOCKED OUT (cannot buzz)
    countdown: 0,       // seconds remaining on steal countdown
    failed:    [],      // teams that have already failed ['a'] or ['a','b']
  },
};
state.dotResults = new Array(ALL_Q.length).fill(null);

let stealTimer   = null;
let stealSeconds = 0;

// ─── Helpers ─────────────────────────────────────────────────────────────
function globalIdx() {
  let g = 0;
  for (let i = 0; i < state.roundIdx; i++) g += ROUNDS[i].questions.length;
  return g + state.qIdx;
}

function broadcast() {
  io.emit('state', publicState());
}

function publicState() {
  return {
    teams:      state.teams,
    scores:     state.scores,
    phase:      state.phase,
    roundIdx:   state.roundIdx,
    qIdx:       state.qIdx,
    question:   state.question,
    dotResults: state.dotResults,
    questionOpen: state.buzz.active,   // true = students can buzz
    buzz: {
      active:   state.buzz.active,
      buzzed:   state.buzz.buzzed,
      lockTeam: state.buzz.lockTeam,
      countdown:state.buzz.countdown,
      failed:   state.buzz.failed || [],
    },
    relayActive: state.relayActive,
    relaySecsLeft: state.relaySecsLeft,
  };
}

function studentList() {
  return Object.values(state.students)
    .map(s => ({ name: s.name, team: s.team, row: s.row }));
}

// ─── Steal countdown ─────────────────────────────────────────────────────
// stealPhase: 1 = other team tries, 2 = original team gets last chance
let stealPhase = 0;
let stealLockedTeam = null;

function startStealCountdown(lockedTeam) {
  clearStealTimer();
  stealPhase = 1;
  stealLockedTeam = lockedTeam;
  state.buzz.lockTeam  = lockedTeam;  // lock the team that failed
  state.buzz.buzzed    = null;
  state.buzz.active    = true;
  state.buzz.countdown = 10;
  stealSeconds = 10;
  broadcast();

  stealTimer = setInterval(() => {
    stealSeconds--;
    state.buzz.countdown = stealSeconds;
    broadcast();
    if (stealSeconds > 0) return;

    clearStealTimer();

    if (stealPhase === 1) {
      // Other team's 10s expired — give original team one last chance
      const originalTeam = stealLockedTeam === 'a' ? 'b' : 'a';
      if (!state.buzz.failed.includes(originalTeam)) {
        // originalTeam already failed too → end
        closeBuzz();
        return;
      }
      // Open to original team for 10 more seconds
      stealPhase = 2;
      state.buzz.lockTeam  = null;   // unlock everyone
      state.buzz.active    = true;
      state.buzz.countdown = 10;
      stealSeconds = 10;
      broadcast();
      stealTimer = setInterval(() => {
        stealSeconds--;
        state.buzz.countdown = stealSeconds;
        broadcast();
        if (stealSeconds <= 0) {
          clearStealTimer();
          closeBuzz();
        }
      }, 1000);
    } else {
      // Phase 2 expired — both failed
      closeBuzz();
    }
  }, 1000);
}

function clearStealTimer() {
  if (stealTimer) { clearInterval(stealTimer); stealTimer = null; }
}

function closeBuzz() {
  clearStealTimer();
  state.buzz.active    = false;
  state.buzz.buzzed    = null;
  state.buzz.lockTeam  = null;
  state.buzz.countdown = 0;
  // both failed → mark skip
  state.dotResults[globalIdx()] = 'skip';
  state.phase = 'reveal';
  broadcast();
}

// ─── Socket.io ───────────────────────────────────────────────────────────
io.on('connection', socket => {
  // Send current state to new connection
  socket.emit('state', publicState());
  socket.emit('students', studentList());

  // Student joins
  socket.on('join', ({ name, team, row }) => {
    state.students[socket.id] = { name: name.trim(), team, row: row||null, socketId: socket.id };
    io.emit('students', studentList());
    socket.emit('joined', { team, teams: state.teams });
    socket.emit('state', publicState());
  });

  // Student buzzes in
  socket.on('buzz', () => {
    const s = state.students[socket.id];
    if (!s) return;
    if (!state.buzz.active) return;
    if (state.buzz.buzzed) return; // someone already buzzed
    // Check if team is locked out
    if (state.buzz.lockTeam === s.team) return;
    // Check if team already failed
    if (state.buzz.failed.includes(s.team)) return;

    clearStealTimer();
    state.buzz.buzzed  = { socketId: socket.id, name: s.name, team: s.team };
    state.buzz.active  = false;
    state.buzz.countdown = 0;
    broadcast();
  });

  socket.on('disconnect', () => {
    delete state.students[socket.id];
    io.emit('students', studentList());
  });

  // ── Professor controls ────────────────────────────────────────────────

  socket.on('prof:setTeams', ({ teams }) => {
    state.teams = teams;
    broadcast();
    io.emit('teamsUpdated', state.teams);
  });

  socket.on('prof:nextQuestion', () => {
    clearStealTimer();
    state.qIdx++;
    const round = ROUNDS[state.roundIdx];
    if (state.qIdx >= round.questions.length) {
      state.roundIdx++;
      state.qIdx = -1;
      if (state.roundIdx >= ROUNDS.length) {
        state.phase = 'end-duelo';
        broadcast();
        return;
      }
      state.phase   = 'roundbanner';
      state.question = null;
      resetBuzz();
      broadcast();
      return;
    }
    const q = round.questions[state.qIdx];
    state.question = { ...q, pts: round.pts, rondaNum: round.num, rondaTitle: round.title, gIdx: globalIdx() };
    state.phase    = 'question';
    resetBuzz();
    state.buzz.active = true;
    broadcast();
  });

  // Professor marks answer correct → award point, reveal
  socket.on('prof:correct', () => {
    if (!state.buzz.buzzed) return;
    clearStealTimer();
    const team = state.buzz.buzzed.team;
    state.scores[team] += state.question?.pts || 1;
    state.dotResults[globalIdx()] = team;
    state.buzz.active = false;
    state.phase = 'reveal';
    broadcast();
  });

  // Professor marks answer incorrect → start steal countdown
  socket.on('prof:incorrect', () => {
    if (!state.buzz.buzzed) return;
    const failedTeam = state.buzz.buzzed.team;
    state.buzz.failed.push(failedTeam);
    state.buzz.buzzed = null;

    if (state.buzz.failed.length >= 2) {
      // Both teams failed
      closeBuzz();
      return;
    }
    // Lock out the failed team, give 10s to other team
    startStealCountdown(failedTeam);
  });

  // Professor manually opens buzzing again (reset question)
  socket.on('prof:openBuzz', () => {
    clearStealTimer();
    resetBuzz();
    state.buzz.active = true;
    broadcast();
  });

  // Professor skips question with no point
  // ── Relay controls ──────────────────────────────────────────────────
  socket.on('prof:goRelayIntro', () => {
    state.phase = 'relay-intro';
    broadcast();
  });

  socket.on('prof:startRelay', () => {
    state.relayActive = true;
    state.relaySecsLeft = 600;
    state.phase = 'relay';
    if (!state._relayTimer) {
      state._relayTimer = setInterval(() => {
        if (state.relaySecsLeft > 0) {
          state.relaySecsLeft--;
          io.emit('relayTick', state.relaySecsLeft);
        } else {
          clearInterval(state._relayTimer);
          state._relayTimer = null;
          state.phase = 'relay-end';
          io.emit('relayEnd', {});
        }
      }, 1000);
    }
    broadcast();
  });

  socket.on('prof:endRelay', ({ winner }) => {
    state.relayActive = false;
    state.relayWinner = winner;
    state.phase = 'relay-end';
    if (state._relayTimer) { clearInterval(state._relayTimer); state._relayTimer = null; }
    io.emit('relayEnd', { winner, teams: state.teams });
    broadcast();
  });

  socket.on('prof:skip', () => {
    clearStealTimer();
    state.dotResults[globalIdx()] = 'skip';
    state.phase = 'reveal';
    resetBuzz();
    broadcast();
  });

  socket.on('prof:showAnswer', () => {
    clearStealTimer();
    state.buzz.active = false;
    state.phase = 'reveal';
    broadcast();
  });

  socket.on('prof:addScore', ({ team, delta }) => {
    state.scores[team] = Math.max(0, state.scores[team] + delta);
    broadcast();
  });
});

function resetBuzz() {
  state.buzz = { active: false, buzzed: null, lockTeam: null, countdown: 0, failed: [] };
}

// ─── Routes ──────────────────────────────────────────────────────────────
app.get('/qr/:team', async (req, res) => {
  // Usamos el nombre de tu dominio en Railway en lugar de la IP local
  const host = 'duelo-dla-production.up.railway.app'; 
  const team = req.params.team === 'b' ? 'b' : 'a';
  
  // Ahora el QR apunta directamente a la raíz (que configuramos para los alumnos)
  const url  = `https://${host}/?team=${team}`; 
  
  try {
    const qr = await QRCode.toDataURL(url, { width: 300, margin: 2 });
    res.json({ url, qr });
  } catch { 
    res.json({ url, qr: null }); 
  }
});
// ─── Rutas modificadas ──────────────────────────────────────────────────

// Ahora la raíz '/' envía al estudiante (ya no necesita /student)
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'student.html'));
});

// Creamos una ruta nueva y privada para el profesor
app.get('/panel-control-secreto', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'professor.html'));
});

// Esta ruta ya no es estrictamente necesaria, pero puedes dejarla como respaldo
app.get('/student', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'student.html'));
});

// ─── Start ───────────────────────────────────────────────────────────────
httpServer.listen(PORT, '0.0.0.0', () => {
  const ip = getLocalIP();
  console.log('\n╔══════════════════════════════════════════════╗');
  console.log('║       DUELO DLA — Servidor iniciado          ║');
  console.log('╠══════════════════════════════════════════════╣');
  console.log(`║  Profesor:    http://localhost:${PORT}             ║`);
  console.log(`║  Estudiantes: http://${ip}:${PORT}/student    ║`);
  console.log('╚══════════════════════════════════════════════╝\n');
});
