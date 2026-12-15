ESTUDIO CONTABLE D.V. - VERSION 3.0 (v3)
Ubicación: Tapalqué, provincia de Buenos Aires.

CAMBIOS INTEGRADOS EN LA VERSION 3.0:
1. Paleta de colores y tipografía originales conservadas (`--navy: #123b55`, `--blue: #168eae`, `--cyan: #22a9c3`, `--pale: #eef8fa`).
2. `css/estilos.css` actualizado manteniendo tus medidas, sombras y responsive (`760px` y `480px`), sumando estilos para la foto principal en el Hero (`.hero-photo-card` con respaldo automático a `.hero-mark-fallback`), pilares institucionales en `#estudio` y estados visuales de envío (`.form-status.ok` / `.error`).
3. `js/main.js` actualizado conservando tu estructura original del menú móvil, año automático y scroll suave, reemplazando el mensaje estático por la conexión real `fetch('/api/contacto')` y el reseteo de Turnstile.
4. `functions/api/contacto.js` y `supabase-setup.sql` listos para Cloudflare Pages + Supabase + Resend.

ARCHIVOS QUE DEBÉS COPIAR EN `assets/`:
- `assets/logo-dv.png` (tu logo original)
- `assets/hero-estudio.jpg` (la foto de oficina/asesoría que quieras mostrar en portada)
