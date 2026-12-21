// Deletes the signed-in user's account completely: their files (vehicle photo, selfie, voice notes) and the account itself.
// All their rows (profile, fields, bookings, provider profile, requests, push subscriptions) are removed by the database (on delete cascade).
import { createClient } from 'npm:@supabase/supabase-js@2'
const origin = Deno.env.get('ALLOWED_ORIGIN') || '*'
const cors = { 'Access-Control-Allow-Origin': origin, 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type', 'Vary': 'Origin' }
Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors })
  if (req.method !== 'POST') return new Response('method not allowed', { status: 405, headers: cors })
  const url = Deno.env.get('SUPABASE_URL')!
  const me = createClient(url, Deno.env.get('SUPABASE_ANON_KEY')!, { global: { headers: { Authorization: req.headers.get('Authorization') || '' } } })
  const { data: { user } } = await me.auth.getUser()
  if (!user) return new Response('sign in first', { status: 401, headers: cors })
  const admin = createClient(url, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!)
  for (const b of ['vehicles', 'selfies', 'reports']) {
    const { data } = await admin.storage.from(b).list(user.id, { limit: 1000 })
    if (data?.length) await admin.storage.from(b).remove(data.map((f) => `${user.id}/${f.name}`))
  }
  const { error } = await admin.auth.admin.deleteUser(user.id)
  if (error) return new Response('failed', { status: 500, headers: cors })
  return new Response(JSON.stringify({ ok: true }), { headers: { ...cors, 'Content-Type': 'application/json' } })
})
