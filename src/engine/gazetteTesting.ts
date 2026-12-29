// An invented gazette for the tests, with the same shapes as the real file.

/** One invented notice, as the real file writes it. */
export const notice = (number: number) => ({
  identificador: `BOE-A-2030-${number}`,
  titulo: `Notice ${number}`,
  url_html: `https://www.boe.es/diario_boe/txt.php?id=BOE-A-2030-${number}`,
  url_xml: `https://www.boe.es/diario_boe/xml.php?id=BOE-A-2030-${number}`,
})

/** Joins some sections into a whole file. */
export const fileWith = (seccion: unknown) =>
  JSON.stringify({ data: { sumario: { diario: [{ sumario_diario: { identificador: 'BOE-S-2030-1' }, seccion }] } } })

/** Nine notices. Numbers 1 to 4 are inside lists. Numbers 5 to 9 are in a part that has only one element. */
export const mixedFile = fileWith([
  {
    codigo: '1',
    nombre: 'I. Disposiciones generales',
    departamento: [
      { nombre: 'A', epigrafe: [{ nombre: 'x', item: notice(5) }] },
      { nombre: 'B', epigrafe: { nombre: 'y', item: [notice(6), notice(7)] } },
    ],
  },
  { codigo: '5A', nombre: 'V. Anuncios', departamento: [{ nombre: 'C', item: [notice(1), notice(2)] }, { nombre: 'D', item: notice(8) }] },
  { codigo: '4', nombre: 'IV. Justicia', departamento: { nombre: 'E', item: [notice(9)] } },
  { codigo: '3', nombre: 'III. Otras', departamento: [{ nombre: 'F', epigrafe: [{ nombre: 'z', item: [notice(3), notice(4)] }] }] },
])

/** Two notices, all inside lists. */
export const listsFile = fileWith([
  { codigo: '3', nombre: 'III. Otras', departamento: [{ nombre: 'F', item: [notice(1), notice(2)] }] },
])
