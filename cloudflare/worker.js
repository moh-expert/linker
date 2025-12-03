export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    // GET /logs — récupération des logs
    if (url.pathname === "/logs" && request.method === "GET") {
      const list = await env.DB.list();
      const values = await Promise.all(
        list.keys.map(k => env.DB.get(k.name))
      );
      return new Response(JSON.stringify(values.map(JSON.parse)), {
        headers: { "content-type": "application/json" },
      });
    }

    // REDIRECTION short link /r/:id
    if (url.pathname.startsWith("/r/") && request.method === "GET") {
      const id = url.pathname.replace("/r/", "");
      const dest = await env.LINKS.get(id);
      if (!dest) {
        return new Response("Invalid short URL.", { status: 404 });
      }
      return Response.redirect(dest, 302);
    }

    // CREATION short link /new?url=...
    if (url.pathname === "/new" && request.method === "GET") {
      const target = url.searchParams.get("url");
      if (!target) {
        return new Response("Missing ?url= parameter.", { status: 400 });
      }
      const id = crypto.randomUUID().slice(0, 8);
      await env.LINKS.put(id, target);
      return new Response(`/r/${id}`);
    }

    // NOUVEAU : POST /track — collecte des données avancées
    if (url.pathname === "/track" && request.method === "POST") {
      try {
        const data = await request.json();

        // Ajout IP + pays côté backend (fourni par Cloudflare)
        data.ip = request.headers.get("cf-connecting-ip") || "Unknown";
        data.country = request.headers.get("cf-ipcountry") || "Unknown";

        // Stockage avec timestamp comme clé
        const key = new Date().toISOString();
        await env.DB.put(key, JSON.stringify(data));

        return new Response("Tracked", { status: 200 });
      } catch (e) {
        return new Response("Invalid JSON", { status: 400 });
      }
    }

    // Pour toute autre requête, tu peux garder ton tracking simple actuel si tu veux (ou juste renvoyer OK)
    return new Response("OK", { status: 200 });
  },
};
