const Database = require('better-sqlite3')
const path = require('path')

const db = new Database(path.join(__dirname, 'bsas.db'))
db.pragma('journal_mode = WAL')

// ─── Schema ───────────────────────────────────────────────────────────────────

db.exec(`
  CREATE TABLE IF NOT EXISTS buses (
    id           TEXT PRIMARY KEY,
    line         TEXT,
    driver       TEXT,
    score        INTEGER,
    delta        TEXT,
    services     INTEGER,
    status       TEXT,
    arrival_time TEXT,
    alerts       INTEGER,
    km           INTEGER,
    size_kb      INTEGER,
    metrics      TEXT
  );

  CREATE TABLE IF NOT EXISTS bus_events (
    id      INTEGER PRIMARY KEY AUTOINCREMENT,
    bus_id  TEXT REFERENCES buses(id),
    t       TEXT,
    color   TEXT,
    message TEXT
  );

  CREATE TABLE IF NOT EXISTS drivers (
    pos    INTEGER,
    name   TEXT,
    bus_id TEXT PRIMARY KEY,
    route  TEXT,
    years  INTEGER,
    score  INTEGER,
    bars   TEXT,
    status TEXT
  );

  CREATE TABLE IF NOT EXISTS score_history (
    idx   INTEGER PRIMARY KEY,
    value INTEGER
  );

  CREATE TABLE IF NOT EXISTS route_heatmap (
    id   INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT,
    sub  TEXT,
    pct  INTEGER,
    col  TEXT
  );

  CREATE TABLE IF NOT EXISTS driver_profiles (
    bus_id TEXT PRIMARY KEY,
    name   TEXT,
    meta   TEXT,
    score  TEXT,
    status TEXT,
    bars   TEXT
  );

  CREATE TABLE IF NOT EXISTS map_routes (
    id           TEXT PRIMARY KEY,
    name         TEXT,
    driver       TEXT,
    score        INTEGER,
    services     INTEGER,
    km           INTEGER,
    harsh        INTEGER,
    mod          INTEGER,
    color        TEXT,
    stops        TEXT,
    stop_names   TEXT,
    harsh_points TEXT,
    mod_points   TEXT,
    center       TEXT,
    zoom         INTEGER,
    geometry     TEXT
  );

  CREATE TABLE IF NOT EXISTS map_risks (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    route_id    TEXT REFERENCES map_routes(id),
    lat         REAL,
    lng         REAL,
    description TEXT
  );

  CREATE TABLE IF NOT EXISTS maint_statuses (
    idx    INTEGER PRIMARY KEY,
    status TEXT
  );

  CREATE TABLE IF NOT EXISTS maint_scores (
    idx   INTEGER PRIMARY KEY,
    score INTEGER
  );

  CREATE TABLE IF NOT EXISTS maint_items (
    id      INTEGER PRIMARY KEY AUTOINCREMENT,
    urgency TEXT,
    color   TEXT,
    name    TEXT,
    bus     TEXT,
    pct     INTEGER,
    km      TEXT
  );

  CREATE TABLE IF NOT EXISTS proposals (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    avatar        TEXT,
    name          TEXT,
    meta          TEXT,
    score         INTEGER,
    score_color   TEXT,
    behaviours    TEXT,
    insight_icon  TEXT,
    insight_text  TEXT,
    insight_class TEXT,
    current_name  TEXT,
    current_sub   TEXT,
    proposed_name TEXT,
    proposed_sub  TEXT,
    deltas        TEXT
  );

  CREATE TABLE IF NOT EXISTS route_profiles (
    id        INTEGER PRIMARY KEY AUTOINCREMENT,
    name      TEXT,
    meta      TEXT,
    tag       TEXT,
    tag_class TEXT,
    stats     TEXT,
    drivers   TEXT
  );
`)

// ─── Seed (only if empty) ──────────────────────────────────────────────────────

const alreadySeeded = db.prepare('SELECT COUNT(*) as cnt FROM buses').get().cnt > 0

if (!alreadySeeded) {
  console.log('Seeding database...')
  seed()
  console.log('Database seeded.')
}

function seed() {
  // ── Buses ──────────────────────────────────────────────────────────────────
  const insertBus = db.prepare(`
    INSERT INTO buses (id, line, driver, score, delta, services, status, arrival_time, alerts, km, size_kb, metrics)
    VALUES (@id, @line, @driver, @score, @delta, @services, @status, @arrival_time, @alerts, @km, @size_kb, @metrics)
  `)
  const insertEvent = db.prepare(`
    INSERT INTO bus_events (bus_id, t, color, message) VALUES (@bus_id, @t, @color, @message)
  `)

  const busesData = [
    {
      id: 'GG-1042', line: 'Línea 30 · Las Palmas Centro', driver: 'Carlos R. Medina',
      score: 92, delta: '+3', services: 8, status: 'done', arrival_time: '22:04',
      alerts: 1, km: 187, size_kb: 312, metrics: JSON.stringify([91, 87, 74, 95]),
      events: [
        { t: '21:58', c: '#3d8b3d', m: 'Jornada completada · 187 km en servicio' },
        { t: '19:22', c: 'var(--amber)', m: 'Frenada moderada en Rotonda Av. Mesa · 0.45 g' },
        { t: '17:10', c: '#3d8b3d', m: 'Temperatura pastillas estabilizada · 142 °C' },
        { t: '14:32', c: 'var(--amber)', m: 'Desgaste pastillas delanteras al 32% · revisar' },
      ],
    },
    {
      id: 'GG-0782', line: 'Línea 02 · Circular', driver: 'Roberto S. Pérez',
      score: 95, delta: '+1', services: 9, status: 'done', arrival_time: '22:11',
      alerts: 0, km: 204, size_kb: 298, metrics: JSON.stringify([96, 93, 88, 97]),
      events: [
        { t: '22:05', c: '#3d8b3d', m: 'Jornada completada · 204 km · Sin incidencias' },
        { t: '18:40', c: '#3d8b3d', m: 'Presión frenos estable toda la jornada' },
        { t: '15:12', c: '#3d8b3d', m: 'Temperatura máxima: 148 °C · bajo límite' },
      ],
    },
    {
      id: 'GG-0934', line: 'Línea 30 · Las Palmas Centro', driver: 'Luis A. Suárez',
      score: 88, delta: '+2', services: 8, status: 'done', arrival_time: '22:08',
      alerts: 0, km: 185, size_kb: 287, metrics: JSON.stringify([89, 91, 80, 92]),
      events: [
        { t: '21:55', c: '#3d8b3d', m: 'Jornada completada · 185 km' },
        { t: '16:20', c: 'var(--amber)', m: 'Discos traseros al 41% vida útil · programar revisión' },
        { t: '13:05', c: '#3d8b3d', m: 'Eficiencia energética óptima todo el turno' },
      ],
    },
    {
      id: 'GG-0660', line: 'Línea 30 · Las Palmas Centro', driver: 'José M. Hernández',
      score: 85, delta: '0', services: 7, status: 'done', arrival_time: '22:17',
      alerts: 0, km: 163, size_kb: 264, metrics: JSON.stringify([84, 86, 79, 90]),
      events: [
        { t: '22:10', c: '#3d8b3d', m: 'Jornada completada · 163 km' },
        { t: '20:15', c: '#3d8b3d', m: 'Cumplimiento tiempos: 90% de paradas en hora' },
      ],
    },
    {
      id: 'GG-1301', line: 'Línea 47 · Tamaraceite', driver: 'María C. Reyes',
      score: 74, delta: '-2', services: 6, status: 'done', arrival_time: '22:22',
      alerts: 1, km: 251, size_kb: 341, metrics: JSON.stringify([70, 68, 75, 78]),
      events: [
        { t: '22:18', c: '#3d8b3d', m: 'Jornada completada · 251 km' },
        { t: '19:50', c: 'var(--amber)', m: 'Pastillas delanteras al 38% · cambio programado 6.100 km' },
        { t: '16:33', c: 'var(--amber)', m: 'Velocidad media alta en tramo interurbano' },
      ],
    },
    {
      id: 'GG-0871', line: 'Línea 12 · Tafira', driver: 'Ana M. Torres',
      score: 67, delta: '+4', services: 7, status: 'done', arrival_time: '22:19',
      alerts: 2, km: 178, size_kb: 276, metrics: JSON.stringify([62, 70, 58, 72]),
      events: [
        { t: '22:15', c: '#3d8b3d', m: 'Jornada completada · 178 km' },
        { t: '20:42', c: 'var(--rust)', m: 'Líquido de frenos crítico · ~200 km · INTERVENCIÓN URGENTE' },
        { t: '17:28', c: 'var(--amber)', m: 'Cumplimiento tiempos bajo · 62% de paradas en hora' },
      ],
    },
    {
      id: 'GG-1089', line: 'Línea 21 · Puerto → Negrín', driver: 'Elena V. Morales',
      score: 58, delta: '+6', services: 6, status: 'syncing', arrival_time: '22:31',
      alerts: 1, km: 134, size_kb: 309, metrics: JSON.stringify([55, 60, 70, 62]),
      events: [],
    },
    {
      id: 'GG-1155', line: 'Línea 05 · Aeropuerto', driver: 'Pedro J. González',
      score: 41, delta: '-3', services: 5, status: 'queued', arrival_time: '22:38',
      alerts: 2, km: 142, size_kb: 258, metrics: JSON.stringify([38, 45, 62, 40]),
      events: [],
    },
    // ── En ruta (aún no han llegado a cochera) ──
    {
      id: 'GG-0315', line: 'Línea 01 · Guagua Directa', driver: 'Manuel F. Castro',
      score: 0, delta: '0', services: 6, status: 'en_ruta', arrival_time: '23:05',
      alerts: 0, km: 0, size_kb: 0, metrics: JSON.stringify([0, 0, 0, 0]),
      events: [],
    },
    {
      id: 'GG-0541', line: 'Línea 17 · Teror', driver: 'Silvia A. Méndez',
      score: 0, delta: '0', services: 7, status: 'en_ruta', arrival_time: '23:18',
      alerts: 0, km: 0, size_kb: 0, metrics: JSON.stringify([0, 0, 0, 0]),
      events: [],
    },
    {
      id: 'GG-0748', line: 'Línea 25 · Maspalomas', driver: 'Tomás R. Vega',
      score: 0, delta: '0', services: 8, status: 'en_ruta', arrival_time: '23:42',
      alerts: 0, km: 0, size_kb: 0, metrics: JSON.stringify([0, 0, 0, 0]),
      events: [],
    },
    {
      id: 'GG-1203', line: 'Línea 30 · Las Palmas Centro', driver: 'Isabel D. Romero',
      score: 0, delta: '0', services: 5, status: 'en_ruta', arrival_time: '23:55',
      alerts: 0, km: 0, size_kb: 0, metrics: JSON.stringify([0, 0, 0, 0]),
      events: [],
    },
    {
      id: 'GG-0629', line: 'Línea 47 · Tamaraceite', driver: 'David P. Nuñez',
      score: 0, delta: '0', services: 6, status: 'en_ruta', arrival_time: '00:12',
      alerts: 0, km: 0, size_kb: 0, metrics: JSON.stringify([0, 0, 0, 0]),
      events: [],
    },
  ]

  const seedBuses = db.transaction(() => {
    for (const bus of busesData) {
      const { events, ...busRow } = bus
      insertBus.run(busRow)
      for (const ev of events) {
        insertEvent.run({ bus_id: bus.id, t: ev.t, color: ev.c, message: ev.m })
      }
    }
  })
  seedBuses()

  // ── Drivers ────────────────────────────────────────────────────────────────
  const insertDriver = db.prepare(`
    INSERT INTO drivers (pos, name, bus_id, route, years, score, bars, status)
    VALUES (@pos, @name, @bus_id, @route, @years, @score, @bars, @status)
  `)
  const driversData = [
    { pos: 1, name: 'Roberto S. Pérez',  bus_id: 'GG-0782', route: 'Línea 02', years: 14, score: 95, bars: JSON.stringify([96,93,88,97]), status: 'ok' },
    { pos: 2, name: 'Carlos R. Medina',  bus_id: 'GG-1042', route: 'Línea 30', years: 8,  score: 92, bars: JSON.stringify([91,87,74,95]), status: 'ok' },
    { pos: 3, name: 'Luis A. Suárez',    bus_id: 'GG-0934', route: 'Línea 30', years: 11, score: 88, bars: JSON.stringify([89,91,80,92]), status: 'ok' },
    { pos: 4, name: 'José M. Hernández', bus_id: 'GG-0660', route: 'Línea 30', years: 9,  score: 85, bars: JSON.stringify([84,86,79,90]), status: 'ok' },
    { pos: 5, name: 'María C. Reyes',    bus_id: 'GG-1301', route: 'Línea 47', years: 6,  score: 74, bars: JSON.stringify([70,68,75,78]), status: 'warn' },
    { pos: 6, name: 'Ana M. Torres',     bus_id: 'GG-0871', route: 'Línea 12', years: 5,  score: 67, bars: JSON.stringify([62,70,58,72]), status: 'warn' },
    { pos: 7, name: 'Elena V. Morales',  bus_id: 'GG-1089', route: 'Línea 21', years: 3,  score: 58, bars: JSON.stringify([55,60,70,62]), status: 'warn' },
    { pos: 8, name: 'Pedro J. González', bus_id: 'GG-1155', route: 'Línea 05', years: 2,  score: 41, bars: JSON.stringify([38,45,62,40]), status: 'bad' },
  ]
  driversData.forEach(d => insertDriver.run(d))

  // ── Score history ──────────────────────────────────────────────────────────
  const insertHistory = db.prepare('INSERT INTO score_history (idx, value) VALUES (@idx, @value)')
  ;[71, 73, 74, 75, 74, 76, 77, 79].forEach((v, i) => insertHistory.run({ idx: i, value: v }))

  // ── Route heatmap ──────────────────────────────────────────────────────────
  const insertHeatmap = db.prepare('INSERT INTO route_heatmap (name, sub, pct, col) VALUES (@name, @sub, @pct, @col)')
  ;[
    { name: 'Línea 05', sub: 'Aeropuerto',  pct: 67, col: 'var(--rust)' },
    { name: 'Línea 12', sub: 'Tafira',      pct: 48, col: 'var(--amber)' },
    { name: 'Línea 21', sub: 'Negrín',      pct: 42, col: 'var(--amber)' },
    { name: 'Línea 30', sub: 'Las Palmas',  pct: 28, col: 'var(--aqua2)' },
    { name: 'Línea 02', sub: 'Circular',    pct: 18, col: 'var(--aqua2)' },
    { name: 'Línea 47', sub: 'Tamaraceite', pct: 14, col: 'var(--aqua2)' },
  ].forEach(r => insertHeatmap.run(r))

  // ── Driver profiles ────────────────────────────────────────────────────────
  const insertProfile = db.prepare(`
    INSERT INTO driver_profiles (bus_id, name, meta, score, status, bars)
    VALUES (@bus_id, @name, @meta, @score, @status, @bars)
  `)
  ;[
    { bus_id: 'GG-1042', name: 'Carlos R. Medina',  meta: '8 años',  score: '92', status: 'ok',   bars: JSON.stringify([91,87,74,95]) },
    { bus_id: 'GG-0871', name: 'Ana M. Torres',     meta: '5 años',  score: '67', status: 'warn', bars: JSON.stringify([62,70,58,72]) },
    { bus_id: 'GG-1155', name: 'Pedro J. González', meta: '2 años',  score: '41', status: 'bad',  bars: JSON.stringify([38,45,62,40]) },
    { bus_id: 'GG-0934', name: 'Luis A. Suárez',    meta: '11 años', score: '88', status: 'ok',   bars: JSON.stringify([89,91,80,92]) },
    { bus_id: 'GG-1301', name: 'María C. Reyes',    meta: '6 años',  score: '74', status: 'warn', bars: JSON.stringify([70,68,75,78]) },
    { bus_id: 'GG-0782', name: 'Roberto S. Pérez',  meta: '14 años', score: '95', status: 'ok',   bars: JSON.stringify([96,93,88,97]) },
    { bus_id: 'GG-1089', name: 'Elena V. Morales',  meta: '3 años',  score: '58', status: 'warn', bars: JSON.stringify([55,60,70,62]) },
    { bus_id: 'GG-0660', name: 'José M. Hernández', meta: '9 años',  score: '85', status: 'ok',   bars: JSON.stringify([84,86,79,90]) },
  ].forEach(p => insertProfile.run(p))

  // ── Map routes ─────────────────────────────────────────────────────────────
  const insertRoute = db.prepare(`
    INSERT INTO map_routes (id, name, driver, score, services, km, harsh, mod, color, stops, stop_names, harsh_points, mod_points, center, zoom)
    VALUES (@id, @name, @driver, @score, @services, @km, @harsh, @mod, @color, @stops, @stop_names, @harsh_points, @mod_points, @center, @zoom)
  `)
  const insertRisk = db.prepare(`
    INSERT INTO map_risks (route_id, lat, lng, description) VALUES (@route_id, @lat, @lng, @description)
  `)

  // ── Coordenadas verificadas con Nominatim/OpenStreetMap ──────────────────
  // Santa Catalina (estación): [28.1399,-15.4284]
  // Auditorio Alfredo Kraus:   [28.1302,-15.4490]
  // Hospital Negrín:           [28.1210,-15.4447]
  // Teatro Pérez Galdós:       [28.1036,-15.4140]
  // Campus Tafira:             [28.0713,-15.4548]
  // Aeropuerto GC:             [27.9302,-15.3880]
  // San Agustín:               [27.7688,-15.5414]
  // Playa del Inglés:          [27.7630,-15.5760]
  // Faro de Maspalomas:        [27.7569,-15.5921]
  // Tamaraceite:               [28.1007,-15.4762]

  const mapRoutesData = [
    {
      id: 'L30-carlos', name: 'Línea 30 · Sta. Catalina → Maspalomas', driver: 'Carlos R. Medina',
      score: 92, services: 8, km: 187, harsh: 3, mod: 11, color: '#1ab4ca',
      // Ruta: Las Palmas → GC-1 (costa este) → Juan Grande → costa sur → Maspalomas
      stops: [
        [28.1399,-15.4284],  // Estación Santa Catalina
        [28.0757,-15.4159],  // San Cristóbal (sur de Las Palmas)
        [27.9922,-15.4208],  // Cruce Hoya de La Plata (GC-1)
        [27.9302,-15.3880],  // Cruce Aeropuerto (GC-1)
        [27.8742,-15.3948],  // Arinaga (GC-1 costa este)
        [27.8200,-15.4150],  // Juan Grande (cruce hacia costa sur)
        [27.7688,-15.5414],  // San Agustín
        [27.7630,-15.5760],  // Playa del Inglés
        [27.7569,-15.5921],  // Faro de Maspalomas
      ],
      stopNames: ['Estación Santa Catalina','San Cristóbal','Cruce Hoya de La Plata','Cruce Aeropuerto','Arinaga','Juan Grande','San Agustín','Playa del Inglés','Faro de Maspalomas'],
      harshPoints: [[28.0757,-15.4159],[27.9302,-15.3880],[27.7630,-15.5760]],
      modPoints: [[28.1200,-15.4330],[28.0520,-15.4250],[27.9600,-15.4180],[27.9050,-15.3980],[27.8500,-15.4100],[27.8000,-15.4200],[27.7900,-15.5480],[27.7750,-15.5620],[27.7650,-15.5720]],
      center: [27.9800,-15.4800], zoom: 10,
      risks: [
        { lat: 28.0757, lng: -15.4159, desc: 'San Cristóbal · 1 frenada brusca en rotonda' },
        { lat: 27.9302, lng: -15.3880, desc: 'Cruce Aeropuerto · frenada brusca en desvío' },
        { lat: 27.7630, lng: -15.5760, desc: 'Playa del Inglés · 1 frenada en acceso complejo' },
      ],
    },
    {
      id: 'L02', name: 'Línea 02 · Circular Las Palmas', driver: 'Roberto S. Pérez',
      score: 95, services: 9, km: 204, harsh: 1, mod: 5, color: '#1ab4ca',
      // Circular por el centro de Las Palmas — coordenadas dentro de la ciudad
      stops: [
        [28.1399,-15.4284],  // Santa Catalina
        [28.1290,-15.4270],  // Triana / San Telmo
        [28.1036,-15.4140],  // Vegueta
        [28.1100,-15.4250],  // Schamann
        [28.1200,-15.4320],  // Altavista
        [28.1350,-15.4220],  // Alcaravaneras
        [28.1399,-15.4284],  // Santa Catalina (vuelta)
      ],
      stopNames: ['Santa Catalina','Triana / San Telmo','Vegueta','Schamann','Altavista','Alcaravaneras','Santa Catalina'],
      harshPoints: [[28.1036,-15.4140]],
      modPoints: [[28.1200,-15.4260],[28.1088,-15.4200],[28.1188,-15.4280],[28.1298,-15.4250],[28.1350,-15.4230]],
      center: [28.1200,-15.4250], zoom: 14,
      risks: [
        { lat: 28.1036, lng: -15.4140, desc: 'Vegueta · frenada brusca en cruce' },
      ],
    },
    {
      id: 'L30-luis', name: 'Línea 30 · Sta. Catalina → Maspalomas', driver: 'Luis A. Suárez',
      score: 88, services: 8, km: 185, harsh: 2, mod: 8, color: '#1ab4ca',
      stops: [
        [28.1399,-15.4284],  // Estación Santa Catalina
        [28.0757,-15.4159],  // San Cristóbal
        [27.9922,-15.4208],  // Cruce Hoya de La Plata (GC-1)
        [27.9302,-15.3880],  // Cruce Aeropuerto (GC-1)
        [27.8742,-15.3948],  // Arinaga (GC-1 costa este)
        [27.8200,-15.4150],  // Juan Grande
        [27.7688,-15.5414],  // San Agustín
        [27.7630,-15.5760],  // Playa del Inglés
        [27.7569,-15.5921],  // Faro de Maspalomas
      ],
      stopNames: ['Estación Santa Catalina','San Cristóbal','Cruce Hoya de La Plata','Cruce Aeropuerto','Arinaga','Juan Grande','San Agustín','Playa del Inglés','Faro de Maspalomas'],
      harshPoints: [[28.0757,-15.4159],[27.9922,-15.4208]],
      modPoints: [[28.1200,-15.4330],[28.0520,-15.4250],[27.9600,-15.4180],[27.9050,-15.3980],[27.8500,-15.4100],[27.8000,-15.4200],[27.7900,-15.5480],[27.7700,-15.5700]],
      center: [27.9800,-15.4800], zoom: 10,
      risks: [
        { lat: 28.0757, lng: -15.4159, desc: 'San Cristóbal · 2 frenadas moderadas' },
        { lat: 27.9922, lng: -15.4208, desc: 'Cruce Hoya de La Plata · 2 frenadas' },
      ],
    },
    {
      id: 'L47', name: 'Línea 47 · Auditorio → Tamaraceite', driver: 'María C. Reyes',
      score: 74, services: 6, km: 251, harsh: 4, mod: 9, color: '#D4AE12',
      stops: [
        [28.1302,-15.4490],  // Auditorio Alfredo Kraus (verificado)
        [28.1441,-15.4181],  // Isleta / Puerto
        [28.1399,-15.4284],  // Santa Catalina
        [28.1210,-15.4447],  // Hospital Dr. Negrín (verificado)
        [28.1007,-15.4762],  // Tamaraceite (verificado)
      ],
      stopNames: ['Auditorio Alfredo Kraus','Isleta / Puerto','Santa Catalina','Hospital Dr. Negrín','Tamaraceite'],
      harshPoints: [[28.1302,-15.4490],[28.1380,-15.4330],[28.1210,-15.4447],[28.1007,-15.4762]],
      modPoints: [[28.1330,-15.4500],[28.1420,-15.4380],[28.1370,-15.4310],[28.1290,-15.4400],[28.1210,-15.4480],[28.1100,-15.4600],[28.1050,-15.4700]],
      center: [28.1200,-15.4510], zoom: 13,
      risks: [
        { lat: 28.1302, lng: -15.4490, desc: 'Auditorio · frenada brusca bajando rampa' },
        { lat: 28.1380, lng: -15.4330, desc: 'Av. Marítima · 2 frenadas en semáforos' },
        { lat: 28.1007, lng: -15.4762, desc: 'Tamaraceite · frenada brusca en curva' },
      ],
    },
    {
      id: 'L12', name: 'Línea 12 · Teatro → Campus Tafira', driver: 'Ana M. Torres',
      score: 67, services: 7, km: 178, harsh: 6, mod: 14, color: '#D4AE12',
      stops: [
        [28.1036,-15.4140],  // Teatro Pérez Galdós (verificado)
        [28.0921,-15.4318],  // San Roque
        [28.0822,-15.4398],  // Lomo Blanco
        [28.0701,-15.4501],  // Tafira Baja
        [28.0620,-15.4550],  // Tafira Alta
        [28.0713,-15.4548],  // Campus Universitario (verificado)
      ],
      stopNames: ['Teatro Pérez Galdós','San Roque','Lomo Blanco','Tafira Baja','Tafira Alta','Campus Universitario'],
      harshPoints: [[28.1036,-15.4140],[28.0921,-15.4318],[28.0822,-15.4398],[28.0701,-15.4501],[28.0620,-15.4550],[28.0713,-15.4548]],
      modPoints: [[28.0975,-15.4230],[28.0870,-15.4358],[28.0762,-15.4450],[28.0656,-15.4520],[28.0570,-15.4540],[28.0750,-15.4475],[28.0850,-15.4380],[28.0950,-15.4270],[28.0680,-15.4510],[28.0650,-15.4530],[28.0920,-15.4330],[28.0780,-15.4420],[28.0640,-15.4545],[28.0680,-15.4548]],
      center: [28.0850,-15.4400], zoom: 13,
      risks: [
        { lat: 28.1036, lng: -15.4140, desc: 'Teatro Pérez Galdós · 2 frenadas bruscas' },
        { lat: 28.0921, lng: -15.4318, desc: 'San Roque · curva pronunciada · 2 frenadas' },
        { lat: 28.0701, lng: -15.4501, desc: 'Tafira Baja · curva brusca · 2 frenadas' },
      ],
    },
    {
      id: 'L21', name: 'Línea 21 · Puerto → Escaleritas → Negrín', driver: 'Elena V. Morales',
      score: 58, services: 6, km: 298, harsh: 8, mod: 16, color: '#D4AE12',
      stops: [
        [28.1441,-15.4181],  // Puerto de Las Palmas
        [28.1399,-15.4284],  // Santa Catalina
        [28.1298,-15.4320],  // Mesa y López
        [28.1150,-15.4380],  // La Ballena / Feria
        [28.1030,-15.4320],  // Escaleritas
        [28.1210,-15.4447],  // Hospital Dr. Negrín (verificado)
        [28.1399,-15.4284],  // Santa Catalina (vuelta)
      ],
      stopNames: ['Puerto de Las Palmas','Santa Catalina','Mesa y López','La Ballena / Feria','Escaleritas','Hospital Dr. Negrín','Santa Catalina (vuelta)'],
      harshPoints: [[28.1441,-15.4181],[28.1399,-15.4284],[28.1298,-15.4320],[28.1150,-15.4380],[28.1030,-15.4320],[28.1210,-15.4447],[28.1320,-15.4380],[28.1220,-15.4300]],
      modPoints: [[28.1400,-15.4230],[28.1330,-15.4300],[28.1220,-15.4320],[28.1090,-15.4360],[28.1060,-15.4330],[28.1110,-15.4400],[28.1230,-15.4430],[28.1310,-15.4400],[28.1400,-15.4310],[28.1360,-15.4270],[28.1170,-15.4400],[28.1050,-15.4340],[28.1150,-15.4360],[28.1270,-15.4420],[28.1420,-15.4290],[28.1380,-15.4360]],
      center: [28.1230,-15.4350], zoom: 13,
      risks: [
        { lat: 28.1441, lng: -15.4181, desc: 'Puerto · 2 frenadas en rotonda exterior' },
        { lat: 28.1210, lng: -15.4447, desc: 'Hospital Negrín · 3 frenadas en cruce complejo' },
        { lat: 28.1030, lng: -15.4320, desc: 'Escaleritas · 3 frenadas seguidas' },
      ],
    },
    {
      id: 'L05', name: 'Línea 05 · Sta. Catalina → Aeropuerto', driver: 'Pedro J. González',
      score: 41, services: 5, km: 142, harsh: 18, mod: 22, color: '#C04A2A',
      // Ruta: Las Palmas → GC-1 sur → Aeropuerto
      stops: [
        [28.1399,-15.4284],  // Santa Catalina
        [28.1302,-15.4490],  // Auditorio / Guanarteme
        [28.1350,-15.4220],  // Alcaravaneras
        [28.0757,-15.4159],  // San Cristóbal
        [27.9802,-15.4050],  // Cruce GC-1 sur
        [27.9302,-15.3880],  // Aeropuerto T1 (verificado)
        [27.9281,-15.3851],  // Aeropuerto T2
      ],
      stopNames: ['Santa Catalina','Guanarteme','Alcaravaneras','San Cristóbal','Cruce GC-1 Sur','Aeropuerto T1','Aeropuerto T2'],
      harshPoints: [[28.1399,-15.4284],[28.1302,-15.4490],[28.1350,-15.4220],[28.0757,-15.4159],[28.0500,-15.4050],[28.0100,-15.3980],[27.9800,-15.3930],[27.9302,-15.3880],[27.9281,-15.3851],[28.1350,-15.4250],[28.1380,-15.4390],[28.1200,-15.4280],[28.0750,-15.4150],[28.0300,-15.4020],[27.9650,-15.3900],[27.9400,-15.3870],[27.9320,-15.3870],[27.9290,-15.3860]],
      modPoints: [[28.1390,-15.4300],[28.1380,-15.4400],[28.1180,-15.4250],[28.0800,-15.4120],[28.0600,-15.4020],[28.0200,-15.3990],[27.9700,-15.3920],[27.9600,-15.3900],[27.9450,-15.3880],[27.9350,-15.3870],[28.1300,-15.4260],[28.1250,-15.4470],[28.1150,-15.4270],[28.0900,-15.4170],[28.0400,-15.4060],[27.9900,-15.3950],[27.9750,-15.3910],[27.9550,-15.3860],[27.9400,-15.3862],[27.9320,-15.3855],[28.1430,-15.4350],[28.0650,-15.4090]],
      center: [28.0400,-15.4100], zoom: 11,
      risks: [
        { lat: 28.1302, lng: -15.4490, desc: 'Guanarteme · 4 frenadas bruscas en rotonda' },
        { lat: 28.0757, lng: -15.4159, desc: 'San Cristóbal · 5 frenadas bruscas en intersección' },
        { lat: 27.9802, lng: -15.4050, desc: 'Cruce GC-1 Sur · 3 frenadas en acceso' },
        { lat: 27.9302, lng: -15.3880, desc: 'Aeropuerto T1 · 4 frenadas en terminal' },
      ],
    },
  ]

  const seedRoutes = db.transaction(() => {
    for (const r of mapRoutesData) {
      insertRoute.run({
        id: r.id, name: r.name, driver: r.driver, score: r.score,
        services: r.services, km: r.km, harsh: r.harsh, mod: r.mod, color: r.color,
        stops: JSON.stringify(r.stops), stop_names: JSON.stringify(r.stopNames),
        harsh_points: JSON.stringify(r.harshPoints), mod_points: JSON.stringify(r.modPoints),
        center: JSON.stringify(r.center), zoom: r.zoom,
      })
      for (const risk of r.risks) {
        insertRisk.run({ route_id: r.id, lat: risk.lat, lng: risk.lng, description: risk.desc })
      }
    }
  })
  seedRoutes()

  // ── Maint statuses & scores ────────────────────────────────────────────────
  const insertMaintStatus = db.prepare('INSERT INTO maint_statuses (idx, status) VALUES (@idx, @status)')
  const insertMaintScore  = db.prepare('INSERT INTO maint_scores (idx, score) VALUES (@idx, @score)')
  const statuses = ['ok','ok','ok','warn','ok','ok','bad','ok','warn','ok','ok','ok','bad','warn','ok','ok','ok','ok','warn','ok','ok','ok','warn','ok','ok','bad','ok','ok','warn','ok','ok','ok','ok','warn','ok','ok','ok','ok','ok','warn','off','off']
  const scores   = [92,88,85,74,67,95,41,84,78,91,87,90,38,71,86,93,89,82,69,94,88,76,65,91,85,45,90,87,72,95,83,88,91,68,86,92,79,84,88,73,0,0]
  statuses.forEach((s, i) => insertMaintStatus.run({ idx: i, status: s }))
  scores.forEach((s, i) => insertMaintScore.run({ idx: i, score: s }))

  // ── Maint items ────────────────────────────────────────────────────────────
  const insertMaintItem = db.prepare(`
    INSERT INTO maint_items (urgency, color, name, bus, pct, km) VALUES (@urgency, @color, @name, @bus, @pct, @km)
  `)
  ;[
    { urgency: 'urgent',  color: 'var(--rust)',  name: 'Discos delanteros — Sustitución', bus: 'GG-1042 · Línea 30', pct: 18, km: '~800 km' },
    { urgency: 'urgent',  color: 'var(--rust)',  name: 'Pastillas delanteras — Cambio',   bus: 'GG-1155 · Línea 05', pct: 12, km: '~420 km' },
    { urgency: 'urgent',  color: 'var(--rust)',  name: 'Líquido de frenos — Sustitución', bus: 'GG-0871 · Línea 12', pct: 9,  km: '~200 km' },
    { urgency: 'planned', color: 'var(--amber)', name: 'Pastillas traseras — Revisión',   bus: 'GG-1042 · Línea 30', pct: 32, km: '~4.200 km' },
    { urgency: 'planned', color: 'var(--amber)', name: 'Discos traseros — Inspección',    bus: 'GG-0934 · Línea 30', pct: 41, km: '~5.800 km' },
    { urgency: 'planned', color: 'var(--amber)', name: 'Pastillas delanteras — Cambio',   bus: 'GG-1301 · Línea 47', pct: 38, km: '~6.100 km' },
  ].forEach(item => insertMaintItem.run(item))

  // ── Proposals ──────────────────────────────────────────────────────────────
  const insertProposal = db.prepare(`
    INSERT INTO proposals (avatar, name, meta, score, score_color, behaviours, insight_icon, insight_text, insight_class, current_name, current_sub, proposed_name, proposed_sub, deltas)
    VALUES (@avatar, @name, @meta, @score, @score_color, @behaviours, @insight_icon, @insight_text, @insight_class, @current_name, @current_sub, @proposed_name, @proposed_sub, @deltas)
  `)
  ;[
    {
      avatar: 'bad', name: 'Pedro J. González', meta: 'GG-1155 · 2 años · Línea 05',
      score: 41, score_color: 'var(--rust)',
      behaviours: JSON.stringify([
        { icon: '🛑', label: 'Frenadas bruscas',      pct: 82, color: 'var(--rust)',  text: 'Alta' },
        { icon: '⚡', label: 'Aceleraciones fuertes', pct: 74, color: 'var(--amber)', text: 'Media' },
        { icon: '🌿', label: 'Eficiencia energética', pct: 45, color: 'var(--text3)', text: 'Baja' },
        { icon: '⏱️', label: 'Cumplimiento tiempos',  pct: 62, color: 'var(--aqua)',  text: 'Media' },
      ]),
      insight_icon: '🔍', insight_class: 'ib-bad',
      insight_text: 'Frenadas bruscas en curvas y rotondas de la Línea 05. El trazado urbano amplifica su tendencia. Propuesta: ruta interurbana rectilínea.',
      current_name: 'Línea 05 · Aeropuerto',  current_sub: 'Urbana · Alta densidad curvas',
      proposed_name: 'Línea 47 · Tamaraceite', proposed_sub: 'Interurbana · Tramos rectos',
      deltas: JSON.stringify([
        { key: 'Desgaste frenos estimado', val: '↓ 34% menos', up: true },
        { key: 'Score proyectado',         val: '41 → ~62 (+21 pts)', up: true },
      ]),
    },
    {
      avatar: 'warn', name: 'Ana M. Torres', meta: 'GG-0871 · 5 años · Línea 12',
      score: 67, score_color: 'var(--amber)',
      behaviours: JSON.stringify([
        { icon: '🛑', label: 'Frenadas bruscas',     pct: 38, color: 'var(--aqua)',  text: 'Baja' },
        { icon: '⏱️', label: 'Cumplimiento tiempos', pct: 35, color: 'var(--rust)',  text: 'Bajo' },
        { icon: '🌿', label: 'Eficiencia energética', pct: 70, color: 'var(--aqua)',  text: 'Buena' },
        { icon: '🌀', label: 'Manejo en curvas',      pct: 60, color: 'var(--amber)', text: 'Media' },
      ]),
      insight_icon: '🔍', insight_class: 'ib-warn',
      insight_text: 'Conducción suave pero lenta. Penaliza tiempos en la Línea 12 de alta frecuencia. Propuesta: línea circular de menor densidad.',
      current_name: 'Línea 12 · Tafira Alta', current_sub: 'Frecuencia alta · 42 paradas',
      proposed_name: 'Línea 02 · Circular',   proposed_sub: 'Frecuencia media · 22 paradas',
      deltas: JSON.stringify([
        { key: 'Puntualidad estimada', val: '↑ 28% mejora', up: true },
        { key: 'Score proyectado',     val: '67 → ~76 (+9 pts)', up: true },
      ]),
    },
    {
      avatar: 'warn', name: 'María C. Reyes', meta: 'GG-1301 · 6 años · Línea 47',
      score: 74, score_color: 'var(--amber)',
      behaviours: JSON.stringify([
        { icon: '🌀', label: 'Manejo en curvas',      pct: 84, color: '#3d8b3d',     text: 'Excelente' },
        { icon: '🛑', label: 'Frenadas bruscas',      pct: 30, color: 'var(--aqua)',  text: 'Baja' },
        { icon: '🌿', label: 'Eficiencia energética',  pct: 75, color: 'var(--aqua)',  text: 'Buena' },
        { icon: '⏱️', label: 'Cumplimiento tiempos',   pct: 75, color: 'var(--aqua)',  text: 'Buena' },
      ]),
      insight_icon: '🔍', insight_class: 'ib-ok',
      insight_text: 'Excelente en curvas pero infrautilizada en ruta recta. Sus habilidades encajan con trazados urbanos complejos. Propuesta: Línea 12 Tafira.',
      current_name: 'Línea 47 · Tamaraceite', current_sub: 'Interurbana recta · Infrautilizada',
      proposed_name: 'Línea 12 · Tafira Alta', proposed_sub: 'Curvas · Urbana compleja · Idónea',
      deltas: JSON.stringify([
        { key: 'Aprovechamiento de perfil', val: '↑ Óptimo', up: true },
        { key: 'Score proyectado',          val: '74 → ~86 (+12 pts)', up: true },
      ]),
    },
    {
      avatar: 'ok', name: 'Carlos R. Medina', meta: 'GG-1042 · 8 años · Línea 30',
      score: 92, score_color: 'var(--aqua2)',
      behaviours: JSON.stringify([
        { icon: '🛑', label: 'Frenadas bruscas',      pct: 9,  color: 'var(--aqua)',  text: 'Muy baja' },
        { icon: '⏱️', label: 'Cumplimiento tiempos',  pct: 95, color: 'var(--aqua)',  text: 'Excelente' },
        { icon: '🌿', label: 'Eficiencia energética',  pct: 87, color: 'var(--aqua)',  text: 'Alta' },
        { icon: '🌀', label: 'Manejo en curvas',       pct: 91, color: 'var(--aqua)',  text: 'Excelente' },
      ]),
      insight_icon: '✅', insight_class: 'ib-ok',
      insight_text: 'BSAS confirma asignación óptima. Carlos lleva 8 jornadas en la Línea 30 con rendimiento excelente. Perfil alineado al 95%. Mantener asignación.',
      current_name: 'Línea 30 · Las Palmas', current_sub: 'Urbana · Compatible',
      proposed_name: 'Línea 30 · Las Palmas', proposed_sub: 'Mantener · Compatibilidad 95%',
      deltas: JSON.stringify([
        { key: 'Compatibilidad ruta', val: '95 / 100 · Óptimo', up: true },
        { key: 'Score proyectado',    val: '92 → ~94 (consolidación)', up: false },
      ]),
    },
  ].forEach(p => insertProposal.run(p))

  // ── Route profiles ─────────────────────────────────────────────────────────
  const insertRouteProfile = db.prepare(`
    INSERT INTO route_profiles (name, meta, tag, tag_class, stats, drivers) VALUES (@name, @meta, @tag, @tag_class, @stats, @drivers)
  `)
  ;[
    {
      name: 'Línea 05 · Aeropuerto', meta: '34 paradas · 28 km · Urbana',
      tag: 'Alta exigencia', tag_class: 'rt-hard',
      stats: JSON.stringify([
        { val: '67%',   valColor: 'var(--rust)', lbl: 'Frenadas bruscas' },
        { val: '0.48g', valColor: '',            lbl: 'Intensidad media' },
      ]),
      drivers: JSON.stringify([
        { dot: 'd-bad', name: 'Pedro J. González', compat: '40/100', compatColor: 'var(--rust)',  badge: 'rb-low',   badgeTxt: 'No apto' },
        { dot: 'd-ok',  name: 'Roberto S. Pérez ★', compat: '88/100', compatColor: '#3d8b3d',    badge: 'rb-ideal', badgeTxt: 'Ideal' },
      ]),
    },
    {
      name: 'Línea 30 · Las Palmas', meta: '28 paradas · 18 km · Urbana',
      tag: 'Exigencia media', tag_class: 'rt-med',
      stats: JSON.stringify([
        { val: '38%',   valColor: 'var(--amber)', lbl: 'Frenadas bruscas' },
        { val: '0.32g', valColor: '',             lbl: 'Intensidad media' },
      ]),
      drivers: JSON.stringify([
        { dot: 'd-ok', name: 'Carlos R. Medina ★',  compat: '95/100', compatColor: '#3d8b3d', badge: 'rb-ideal', badgeTxt: 'Ideal' },
        { dot: 'd-ok', name: 'José M. Hernández',   compat: '90/100', compatColor: '#3d8b3d', badge: 'rb-ideal', badgeTxt: 'Ideal' },
      ]),
    },
    {
      name: 'Línea 47 · Tamaraceite', meta: '18 paradas · 42 km · Interurbana',
      tag: 'Baja exigencia', tag_class: 'rt-easy',
      stats: JSON.stringify([
        { val: '18%',   valColor: 'var(--aqua2)', lbl: 'Frenadas bruscas' },
        { val: '0.19g', valColor: '',             lbl: 'Intensidad media' },
      ]),
      drivers: JSON.stringify([
        { dot: 'd-warn', name: 'María C. Reyes',      compat: '61/100', compatColor: 'var(--amber)', badge: 'rb-low', badgeTxt: 'Infrautilizada' },
        { dot: 'd-bad',  name: 'Pedro J. González ★', compat: '72/100', compatColor: 'var(--aqua2)', badge: 'rb-ok',  badgeTxt: 'Propuesto' },
      ]),
    },
  ].forEach(r => insertRouteProfile.run(r))
}

module.exports = db
