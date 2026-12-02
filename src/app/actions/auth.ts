'use server'

import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { redirect } from 'next/navigation'

// Registro e inicio de sesión DESACTIVADOS en la web (2026-12-01): el sitio es solo
// una landing informativa y el foco es la app móvil (que usa Supabase Auth directo).
// Se dejan las firmas para no romper los imports de las páginas antiguas; las Server
// Actions son alcanzables por POST, así que no basta con ocultar los formularios.
const AUTH_WEB_DESACTIVADO = {
  error: 'El registro y el inicio de sesión ya no están disponibles en la web. Usa la app móvil de SARIQAMA.',
}

export async function registrar(formData: FormData) {
  void formData
  return AUTH_WEB_DESACTIVADO
}

export async function iniciarSesion(formData: FormData) {
  void formData
  return AUTH_WEB_DESACTIVADO
}

export async function cerrarSesion() {
  const supabase = await createClient()
  await supabase.auth.signOut()
  redirect('/')
}

export async function eliminarCuenta(): Promise<{ error?: string }> {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'No autenticado' }

  // 1. Obtener la familia del usuario
  const { data: familia } = await supabase
    .from('familias').select('id').eq('user_id', user.id).single()

  if (familia) {
    // 2. Obtener IDs de los viajes para borrar sus datos relacionados
    const { data: viajes } = await supabase
      .from('viajes').select('id').eq('familia_id', familia.id)

    const viajeIds = (viajes ?? []).map(v => v.id)

    if (viajeIds.length > 0) {
      // 3. Borrar checklist_items y sintomas_log de esos viajes
      await supabase.from('checklist_items').delete().in('viaje_id', viajeIds)
      await supabase.from('sintomas_log').delete().in('viaje_id', viajeIds)
      await supabase.from('teleorientaciones').delete().in('viaje_id', viajeIds)
    }

    // 4. Borrar viajes
    await supabase.from('viajes').delete().eq('familia_id', familia.id)
    // 5. Borrar viajeros
    await supabase.from('viajeros').delete().eq('familia_id', familia.id)
    // 6. Borrar familia
    await supabase.from('familias').delete().eq('id', familia.id)
  }

  // 7. Eliminar el usuario de Supabase Auth (requiere service role)
  const adminClient = createAdminClient()
  await adminClient.auth.admin.deleteUser(user.id)

  // 8. Cerrar sesión (por si acaso)
  await supabase.auth.signOut()

  redirect('/')
}
