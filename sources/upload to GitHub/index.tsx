import { Path, Script, fetch } from "scripting"

const REPO = "widiwow/scripting-iPhone-app" // usuario/repositorio
const CLAVE = "github_token"

async function obtenerToken() {
  const guardado = Keychain.get(CLAVE)
  if (guardado) return guardado
  const nuevo = (await Dialog.prompt({
    title: "Token de GitHub",
    message: "Se guarda en el Llavero de este iPhone",
    placeholder: "github_pat_...",
  }))?.trim()
  if (nuevo) Keychain.set(CLAVE, nuevo)
  return nuevo
}

async function api(token: string, ruta: string, cuerpo?: object) {
  const url = `https://api.github.com/repos/${REPO}/contents/` +
    ruta.split("/").map(encodeURIComponent).join("/")
  return fetch(url, {
    method: cuerpo ? "PUT" : "GET",
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/vnd.github+json",
      "Cache-Control": "no-cache",
    },
    body: cuerpo ? JSON.stringify(cuerpo) : undefined,
  })
}

function fallo(estado: number, ruta: string) {
  if (estado === 401) {
    Keychain.remove(CLAVE)
    return new Error("Token inválido o vencido. Ejecuta de nuevo y pega uno nuevo.")
  }
  return new Error(`GitHub respondió ${estado} en ${ruta}`)
}

// Devuelve false si el archivo ya estaba igual
async function subir(token: string, origen: string, destino: string) {
  let data = await FileManager.readAsData(origen)

  // No publicar el correo del autor
  if (destino.endsWith("/script.json")) {
    const json = JSON.parse(await FileManager.readAsString(origen))
    if (json.author) json.author.email = ""
    data = Data.fromString(JSON.stringify(json, null, 2))!
  }

  const contenido = data.toBase64String()
  const actual = await api(token, destino)
  let sha: string | undefined
  if (actual.ok) {
    const info = await actual.json()
    if (info.content?.replace(/\n/g, "") === contenido) return false
    sha = info.sha
  } else if (actual.status !== 404) {
    throw fallo(actual.status, destino)
  }

  const res = await api(token, destino, {
    message: `${sha ? "Update" : "Add"} ${destino}`,
    content: contenido,
    sha,
  })
  if (!res.ok) throw fallo(res.status, destino)
  return true
}

// Agrega una fila a la tabla del README principal
async function actualizarReadme(token: string, carpeta: string) {
  const res = await api(token, "README.md")
  if (!res.ok) throw fallo(res.status, "README.md")
  const info = await res.json()
  const texto = Data.fromBase64String(info.content.replace(/\n/g, ""))!.toRawString("utf-8")!

  const enlace = `(./${encodeURIComponent(carpeta)})`
  if (texto.includes(enlace)) return // ya está en la tabla

  const lineas = texto.split("\n")
  let i = lineas.findIndex((l) => l.trim() === "## Scripts")
  if (i < 0) return
  while (i < lineas.length && !lineas[i].startsWith("|")) i++
  if (i === lineas.length) return
  while (lineas[i]?.startsWith("|")) i++

  const descripcion = (await Dialog.prompt({
    title: "Descripción en inglés para el README",
  }))?.trim()
  if (!descripcion) return
  lineas.splice(i, 0, `| [${carpeta}]${enlace} | ${descripcion.replace(/\|/g, "-")} |`)

  const put = await api(token, "README.md", {
    message: `Add ${carpeta} to README`,
    content: Data.fromString(lineas.join("\n"))!.toBase64String(),
    sha: info.sha,
  })
  if (!put.ok) throw fallo(put.status, "README.md")
}

async function main() {
  const token = await obtenerToken()
  if (!token) return

  // 1. Elegir el script
  const raiz = FileManager.scriptsDirectory
  const carpetas: string[] = []
  for (const nombre of await FileManager.readDirectory(raiz)) {
    const n = Path.basename(nombre)
    if (await FileManager.exists(Path.join(raiz, n, "script.json"))) carpetas.push(n)
  }
  carpetas.sort()
  const i = await Dialog.actionSheet({
    title: "¿Qué script quieres subir?",
    actions: carpetas.map((label) => ({ label })),
  })
  if (i == null || !carpetas[i]) return

  // 2. Elegir la carpeta en GitHub
  const destino = (await Dialog.prompt({
    title: "Carpeta en el repositorio",
    defaultValue: carpetas[i],
  }))?.trim()
  if (!destino) return

  // 3. Confirmar
  const dir = Path.join(raiz, carpetas[i])
  const archivos: string[] = []
  for (const nombre of await FileManager.readDirectory(dir)) {
    const n = Path.basename(nombre)
    if (!n.startsWith(".") && (await FileManager.isFile(Path.join(dir, n)))) archivos.push(n)
  }
  const ok = await Dialog.confirm({
    title: "El repositorio es público",
    message: `Revisa que no haya datos del trabajo ni claves:\n\n${archivos.join("\n")}`,
    confirmLabel: "Subir",
    cancelLabel: "Cancelar",
  })
  if (!ok) return

  // 4. Subir
  let subidos = 0
  for (const n of archivos) {
    if (await subir(token, Path.join(dir, n), `${destino}/${n}`)) subidos++
  }
  await actualizarReadme(token, destino)
  await Dialog.alert({
    title: "Listo",
    message: `${subidos} archivo(s) subidos, ${archivos.length - subidos} sin cambios.`,
  })
}

main()
  .catch((e) => Dialog.alert({ title: "Error", message: String(e) }))
  .finally(() => Script.exit())
