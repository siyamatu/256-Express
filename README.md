# 256 EXPRESS – deploy guide
## 1. Supabase
1. SQL Editor: paste and run `supabase.sql` ONCE (fresh project).
2. Authentication > Providers: Email ON, "Confirm email" ON. Authentication > URL Configuration: Site URL = your Vercel URL; add `https://YOUR-APP.vercel.app/**` to Redirect URLs.
3. Authentication > Email Templates > Magic Link: make the body show the code: `Your code: {{ .Token }}`. Set OTP expiry to 300 seconds (Auth > Providers > Email). Auth > Rate Limits: keep the defaults or lower them.
4. Authentication > Users > Add user: email `rzgedtech@gmail.com`, tick Auto Confirm. (No password needed; admin signs in with the emailed code at `/admin-login`.)
5. Default Supabase email is heavily limited. For real use set up custom SMTP (Auth > SMTP Settings).
## 2. Vercel
Import the repo or upload this folder. Framework Vite, build `npm run build`, output `dist`. Add env vars `VITE_SUPABASE_URL` (project URL WITHOUT /rest/v1/) and `VITE_SUPABASE_ANON_KEY` (publishable key). Deploy.
## 3. PWA
Open the https URL on Android Chrome (Install app) or iOS Safari (Share > Add to Home Screen).
## 4. Test list
Register, verify email, login, submit request with photo, admin approve, assign agent, set status through Item Collected, record cash, download invoice PDF, scan QR, address change quote and confirm, wrong OTP, expired OTP, wrong password, offline reload.
## Not built / needs you
Agent login screen, push notifications, WhatsApp/Telegram/Instagram/Facebook API sending (channels are stored only), sync queue for offline actions, Arabic/French translations, real 3D art. Licences must be verified before calling this an authorised international shipping service.
