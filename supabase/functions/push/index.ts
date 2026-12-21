// Sends a GREEN alert to a user's phones, even when the app is closed (Web Push, free).
// Called only by the database (trigger req_push) with the shared secret. Deploy with: supabase functions deploy push --no-verify-jwt
// Secrets: VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, VAPID_SUBJECT (mailto:you@example.com), PUSH_SECRET (same value as app_settings.push_secret)
import webpush from 'npm:web-push@3.6.7'
import { createClient } from 'npm:@supabase/supabase-js@2'
webpush.setVapidDetails(Deno.env.get('VAPID_SUBJECT')!, Deno.env.get('VAPID_PUBLIC_KEY')!, Deno.env.get('VAPID_PRIVATE_KEY')!)
const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!)
// [English, Roman Urdu, Urdu, Punjabi]; {n} = the other person's name
const MSG: Record<string, Record<string, string[]>> = {
  provider: {
    sent: ['New job request', 'Naya kaam', 'نیا کام', 'نواں کم'],
    cancelled: ['{n} cancelled the request', '{n} ne request cancel kar di', '{n} نے درخواست منسوخ کر دی', '{n} نے درخواست منسوخ کر دتی'],
    accepted: ['{n} accepted your price', '{n} ne aap ka rate maan liya', '{n} نے آپ کا ریٹ مان لیا', '{n} نے تہاڈا ریٹ من لیا'],
    rejected: ['{n} did not accept your price', '{n} ne rate nahi maana', '{n} نے ریٹ نہیں مانا', '{n} نے ریٹ نئیں منیا'],
  },
  farmer: {
    accepted: ['{n} accepted your request', '{n} ne request qubool kar li', '{n} نے درخواست قبول کر لی', '{n} نے درخواست من لئی'],
    counter: ['{n} sent a new price', '{n} ne naya rate bheja', '{n} نے نیا ریٹ بھیجا', '{n} نے نواں ریٹ گھلیا'],
    declined: ['{n} is busy. Try another provider', '{n} masroof hai. Kisi aur ko bhejein', '{n} مصروف ہے۔ کسی اور کو بھیجیں', '{n} رجھیا اے۔ کسے ہور نوں گھلو'],
    onway: ['{n} is on the way', '{n} raste mein hai', '{n} راستے میں ہے', '{n} رستے وچ اے'],
    arrived: ['{n} has arrived at your field', '{n} khet pohanch gaya', '{n} کھیت پہنچ گیا', '{n} کھیت اپڑ گیا'],
    working: ['Work has started', 'Kaam shuru ho gaya', 'کام شروع ہو گیا', 'کم شروع ہو گیا'],
    done: ['Work is complete', 'Kaam mukammal', 'کام مکمل', 'کم پورا'],
    cancelled: ['{n} cancelled the job', '{n} ne kaam cancel kar diya', '{n} نے کام منسوخ کر دیا', '{n} نے کم منسوخ کر دتا'],
  },
}
const LI: Record<string, number> = { en: 0, ru: 1, ur: 2, pa: 3 }
Deno.serve(async (req) => {
  if (req.method !== 'POST' || req.headers.get('x-push-secret') !== Deno.env.get('PUSH_SECRET')) return new Response('no', { status: 401 })
  const { user_id, status, to, name, request_id } = await req.json()
  const m = MSG[to]?.[status]
  if (!m || !user_id) return new Response('skip')
  const { data: subs } = await admin.from('push_subscriptions').select('*').eq('user_id', user_id)
  for (const s of subs || []) {
    const body = m[LI[s.lang] ?? 2].replace('{n}', String(name || '').slice(0, 40))
    try {
      await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, JSON.stringify({ title: 'GREEN', body, tag: String(request_id), lang: s.lang }), { TTL: 3600, urgency: 'high' })
    } catch (e) {
      const code = (e as { statusCode?: number }).statusCode
      if (code === 404 || code === 410) await admin.from('push_subscriptions').delete().eq('endpoint', s.endpoint)   // phone unsubscribed
    }
  }
  return new Response('ok')
})
