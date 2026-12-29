import { DIARIOS, POR_DIA } from "./tareas"

export function cierre(ahora = new Date()) {
  const hoy = new Date(ahora.getFullYear(), ahora.getMonth(), ahora.getDate())
  const dia =  hoy.getDay() // obtener el dia para ver si coincide con alguno de los extras
  const extras = POR_DIA[dia] ?? [] // el ??[] sirve para que si no calza con ninguno de los dias que hago cosas extras por ejemplo lunes, no ponga UNDEFINED entonces para evitar eso pone una lista vacia y muestra solo los diarios
  return [...DIARIOS, ...extras] //cada tarea se saca de su arreglo y se pone una al lado de la otra: un solo arreglo plano, para eso sirven los 3 puntos al principio.
} 

export function fechaTexto(fecha = new Date()): string {
  const año = fecha.getFullYear()
  const mes = fecha.getMonth() + 1
  const dia = fecha.getDate()
  return `${año}-${mes}-${dia}`
}

type Guardado = { fecha: string; hechas: string[] }

export function leerHechas(ahora = new Date()): string[] {
  const guardado = Storage.get<Guardado>("cierre")
  if (!guardado || guardado.fecha !== fechaTexto(ahora)) {
    return []
  }
  return guardado.hechas
}

export function pendientes(ahora = new Date()) {
  const hechas = leerHechas(ahora)
  return cierre(ahora).filter((t) => !hechas.includes(t.nombre))
}

export function marcarHecha(nombre: string, ahora = new Date()) {
  const hechas = leerHechas(ahora)
  if (hechas.includes(nombre)) return
  Storage.set("cierre", {
    fecha: fechaTexto(ahora),
    hechas: [...hechas, nombre]
  })
}

export function deshacerUltima(ahora = new Date()) {
  const hechas = leerHechas(ahora)
  Storage.set("cierre", {
    fecha: fechaTexto(ahora),
    hechas: hechas.slice(0, -1)
  })
}
