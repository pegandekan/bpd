/**
 * SIP-BPD Desa Pegandekan
 * Static website + same-origin JSON API proxy to Google Apps Script.
 */
export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api" || url.pathname.startsWith("/api/")) {
      if (request.method !== "POST") {
        return Response.json({ ok: false, error: "Metode tidak diizinkan." }, { status: 405 });
      }
      if (!env.GAS_URL) {
        return Response.json({ ok: false, error: "Backend Apps Script belum dikonfigurasi pada Worker." }, { status: 503 });
      }

      try {
        const body = await request.text();
        if (body.length > 30000000) {
          return Response.json({ ok: false, error: "Permintaan terlalu besar." }, { status: 413 });
        }

        const upstream = await fetch(env.GAS_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body,
          redirect: "follow"
        });
        const text = await upstream.text();

        let result;
        try {
          result = JSON.parse(text);
        } catch (_) {
          return Response.json({
            ok: false,
            error: "Respons Apps Script bukan JSON. Periksa deployment Web App dan fungsi doPost()."
          }, { status: 502 });
        }

        return Response.json(result, {
          status: upstream.ok ? 200 : upstream.status,
          headers: { "Cache-Control": "no-store" }
        });
      } catch (error) {
        return Response.json({
          ok: false,
          error: "Tidak dapat menghubungi backend Apps Script: " + (error && error.message ? error.message : "kesalahan jaringan")
        }, { status: 502 });
      }
    }

    return env.ASSETS.fetch(request);
  }
};
