export const allDrivers = [
  { pos: 1, name: 'Roberto S. Pérez',  id: 'GG-0782', route: 'Línea 02', years: 14, score: 95, bars: [96,93,88,97], st: 'ok' },
  { pos: 2, name: 'Carlos R. Medina',  id: 'GG-1042', route: 'Línea 30', years: 8,  score: 92, bars: [91,87,74,95], st: 'ok' },
  { pos: 3, name: 'Luis A. Suárez',    id: 'GG-0934', route: 'Línea 30', years: 11, score: 88, bars: [89,91,80,92], st: 'ok' },
  { pos: 4, name: 'José M. Hernández', id: 'GG-0660', route: 'Línea 30', years: 9,  score: 85, bars: [84,86,79,90], st: 'ok' },
  { pos: 5, name: 'María C. Reyes',    id: 'GG-1301', route: 'Línea 47', years: 6,  score: 74, bars: [70,68,75,78], st: 'warn' },
  { pos: 6, name: 'Ana M. Torres',     id: 'GG-0871', route: 'Línea 12', years: 5,  score: 67, bars: [62,70,58,72], st: 'warn' },
  { pos: 7, name: 'Elena V. Morales',  id: 'GG-1089', route: 'Línea 21', years: 3,  score: 58, bars: [55,60,70,62], st: 'warn' },
  { pos: 8, name: 'Pedro J. González', id: 'GG-1155', route: 'Línea 05', years: 2,  score: 41, bars: [38,45,62,40], st: 'bad' },
]

export const scoreHistory = [71, 73, 74, 75, 74, 76, 77, 79]

export const routeHeatmap = [
  { name: 'Línea 05', sub: 'Aeropuerto',  pct: 67, col: 'var(--rust)' },
  { name: 'Línea 12', sub: 'Tafira',      pct: 48, col: 'var(--amber)' },
  { name: 'Línea 21', sub: 'Negrín',      pct: 42, col: 'var(--amber)' },
  { name: 'Línea 30', sub: 'Las Palmas',  pct: 28, col: 'var(--aqua2)' },
  { name: 'Línea 02', sub: 'Circular',    pct: 18, col: 'var(--aqua2)' },
  { name: 'Línea 47', sub: 'Tamaraceite', pct: 14, col: 'var(--aqua2)' },
]

export const driverProfiles = {
  'GG-1042': { name: 'Carlos R. Medina',  meta: '8 años',  bars: [91,87,74,95], score: '92', st: 'ok' },
  'GG-0871': { name: 'Ana M. Torres',     meta: '5 años',  bars: [62,70,58,72], score: '67', st: 'warn' },
  'GG-1155': { name: 'Pedro J. González', meta: '2 años',  bars: [38,45,62,40], score: '41', st: 'bad' },
  'GG-0934': { name: 'Luis A. Suárez',    meta: '11 años', bars: [89,91,80,92], score: '88', st: 'ok' },
  'GG-1301': { name: 'María C. Reyes',    meta: '6 años',  bars: [70,68,75,78], score: '74', st: 'warn' },
  'GG-0782': { name: 'Roberto S. Pérez',  meta: '14 años', bars: [96,93,88,97], score: '95', st: 'ok' },
  'GG-1089': { name: 'Elena V. Morales',  meta: '3 años',  bars: [55,60,70,62], score: '58', st: 'warn' },
  'GG-0660': { name: 'José M. Hernández', meta: '9 años',  bars: [84,86,79,90], score: '85', st: 'ok' },
}
