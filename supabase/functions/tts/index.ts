// Natural Urdu/English voice for the GREEN voice guide. Keeps the Azure key secret on the server.
// Only signed-in users (Google or SMS) can use it, at most 120 clips per hour each, so nobody can run up your Azure bill.
// Secrets (Supabase > Edge Functions > Secrets): AZURE_SPEECH_KEY, AZURE_REGION. Allowed site: ALLOWED_ORIGIN (e.g. https://nexus.pages.dev)
import { createClient } from 'npm:@supabase/supabase-js@2'
const origin = Deno.env.get('ALLOWED_ORIGIN') || '*'
const cors = { 'Access-Control-Allow-Origin': origin, 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type', 'Vary': 'Origin' }
const hits = new Map<string, { n: number, t: number }>()
Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors })
  if (req.method !== 'POST') return new Response('method not allowed', { status: 405, headers: cors })
  const sb = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_ANON_KEY')!, { global: { headers: { Authorization: req.headers.get('Authorization') || '' } } })
  const { data: { user } } = await sb.auth.getUser()
  if (!user || user.is_anonymous) return new Response('sign in first', { status: 401, headers: cors })
  const now = Date.now(), h = hits.get(user.id)
  if (h && now - h.t < 3600e3) { if (++h.n > 120) return new Response('too many', { status: 429, headers: cors }) } else hits.set(user.id, { n: 1, t: now })
  let body: { text?: string, lang?: string } = {}
  try { body = await req.json() } catch { return new Response('bad request', { status: 400, headers: cors }) }
  const text = String(body.text || '')
  if (!text || text.length > 700) return new Response('bad request', { status: 400, headers: cors })
  const v = body.lang === 'ur' ? ['ur-PK', 'ur-PK-UzmaNeural'] : ['en-IN', 'en-IN-NeerjaNeural']
  const safe = text.replace(/[<>&"']/g, '').replace(/[۔.!?]/g, (m) => m + '<break time="350ms"/>')
  const ssml = `<speak version="1.0" xml:lang="${v[0]}"><voice name="${v[1]}"><prosody rate="-6%">${safe}</prosody></voice></speak>`
  const r = await fetch(`https://${Deno.env.get('AZURE_REGION')}.tts.speech.microsoft.com/cognitiveservices/v1`, {
    method: 'POST',
    headers: { 'Ocp-Apim-Subscription-Key': Deno.env.get('AZURE_SPEECH_KEY')!, 'Content-Type': 'application/ssml+xml', 'X-Microsoft-OutputFormat': 'audio-24khz-48kbitrate-mono-mp3', 'User-Agent': 'nexus-app' },
    body: ssml,
  })
  if (!r.ok) return new Response('tts failed', { status: 502, headers: cors })
  return new Response(r.body, { headers: { ...cors, 'Content-Type': 'audio/mpeg', 'Cache-Control': 'private, max-age=86400' } })
})
