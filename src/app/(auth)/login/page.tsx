import { redirect } from "next/navigation"

// Inicio de sesión desactivado en la web: el sitio es solo una landing informativa.
export default function LoginPage() {
  redirect("/")
}
