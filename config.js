// NEXUS settings. Every value here is public (it ships to every phone), so never put a secret key here.
// Leave supabaseUrl empty to run the app without a database: accounts then stay on the phone only.
window.GREEN_CFG={
  // Supabase > Project Settings > API: Project URL and the anon / publishable key (NOT the service_role key)
  supabaseUrl:'',
  supabaseKey:'',
  // Sign in with Google (free). Turn on Google in Supabase > Authentication > Providers first (README step 3).
  google:true,
  // Sign in with an SMS code. Needs a paid SMS provider in Supabase (README step 6). Keep false until then.
  otp:false,
  // Cloudflare Turnstile site key (free, invisible bot check for SMS sign-in). Empty = off. README step 5.
  turnstileKey:'',
  // Web Push public VAPID key (free alerts when the app is closed). Empty = off. README step 7.
  vapidKey:'',
  // WhatsApp help number in international format, e.g. '923001234567'. Empty hides "Help" in the menu.
  support:'',
  // Show "Try the demo" (sample profiles that stay on the device). Set false to hide it.
  demo:true
};
