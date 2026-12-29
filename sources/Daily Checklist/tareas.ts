// Edit this file with your own tasks.
// Each name must be unique: it is used to track what you've checked off.

export const DIARIOS = [
  { nombre: "Check email" },
  { nombre: "Plan the day" },
  { nombre: "Update records" },
  { nombre: "Tidy workspace" },
]

// Extra tasks by weekday: 0 = Sunday, 1 = Monday ... 6 = Saturday
export const POR_DIA: Record<number, { nombre: string }[]> = {
  4: [{ nombre: "Weekly report" }],
  6: [{ nombre: "Deep cleaning" }],
  0: [{ nombre: "Prepare the week" }],
}
