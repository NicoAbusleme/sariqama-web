import { redirect } from "next/navigation"

// Registro desactivado en la web: el sitio es solo una landing informativa.
export default function RegistroPage() {
  redirect("/")
}
