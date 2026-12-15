export async function onRequestPost(context) {
  const { request, env } = context;

  const jsonResponse = (data, status = 200) =>
    new Response(JSON.stringify(data), {
      status,
      headers: { 'Content-Type': 'application/json' }
    });

  try {
    const body = await request.json();
    const nombre = (body.nombre || '').trim().slice(0, 120);
    const email = (body.email || '').trim().slice(0, 180);
    const telefono = (body.telefono || '').trim().slice(0, 40);
    const tipo_cliente = (body.tipo_cliente || '').trim().slice(0, 80);
    const servicio = (body.servicio || '').trim().slice(0, 100);
    const mensaje = (body.mensaje || '').trim().slice(0, 3000);
    const turnstileToken = body['cf-turnstile-response'];

    if (!nombre || !email || !tipo_cliente || !servicio || !mensaje) {
      return jsonResponse({ ok: false, error: 'Completá todos los campos obligatorios.' }, 400);
    }

    if (!turnstileToken) {
      return jsonResponse({ ok: false, error: 'Completá la verificación de seguridad.' }, 400);
    }

    // 1. Validar Cloudflare Turnstile
    const ip = request.headers.get('CF-Connecting-IP') || '';
    const verifyRes = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        secret: env.TURNSTILE_SECRET_KEY,
        response: turnstileToken,
        remoteip: ip
      })
    });
    const verifyData = await verifyRes.json();
    if (!verifyData.success) {
      return jsonResponse({ ok: false, error: 'Validación anti-spam fallida. Recargá e intentá de nuevo.' }, 403);
    }

    // 2. Guardar en Supabase
    const sbRes = await fetch(`${env.SUPABASE_URL}/rest/v1/consultas`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: env.SUPABASE_SERVICE_ROLE_KEY,
        Authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}`,
        Prefer: 'return=minimal'
      },
      body: JSON.stringify({
        nombre,
        email,
        telefono,
        tipo_cliente,
        servicio,
        mensaje
      })
    });

    if (!sbRes.ok) {
      return jsonResponse({ ok: false, error: 'Error al registrar la consulta.' }, 502);
    }

    // 3. Notificar por Resend a Gmail
    const resendRes = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${env.RESEND_API_KEY}`
      },
      body: JSON.stringify({
        from: env.RESEND_FROM || 'Estudio Contable D.V. <onboarding@resend.dev>',
        to: [env.DESTINO_EMAIL],
        reply_to: email,
        subject: `Nueva consulta web: ${servicio} - ${nombre}`,
        text: [
          `Nueva consulta recibida desde la web:`,
          ``,
          `Nombre: ${nombre}`,
          `Email: ${email}`,
          `Teléfono: ${telefono || 'No informado'}`,
          `Tipo de cliente: ${tipo_cliente}`,
          `Servicio de interés: ${servicio}`,
          ``,
          `Mensaje:`,
          mensaje
        ].join('\n')
      })
    });

    if (!resendRes.ok) {
      return jsonResponse({ ok: false, error: 'Consulta guardada, pero falló el envío de correo.' }, 502);
    }

    return jsonResponse({ ok: true });
  } catch (err) {
    return jsonResponse({ ok: false, error: 'Error interno al procesar la solicitud.' }, 500);
  }
}
