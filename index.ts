// Edge Function "public": anteprime social (/voce/:slug) e feed (/feed.xml, /feed.json)
// Deploy: supabase functions deploy public --no-verify-jwt
// Segreto: supabase secrets set SITE_URL=https://fonte-aperta.vercel.app
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.4";

const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!);
const SITE = Deno.env.get("SITE_URL") ?? "";
const esc = (s = "") => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));

Deno.serve(async (req) => {
  const path = new URL(req.url).pathname.replace(/^.*\/public/, "");

  if (path.startsWith("/voce/")) {
    const slug = decodeURIComponent(path.slice(6));
    const { data: a } = await sb.from("articles").select("title, lead, cover_image").eq("slug", slug).eq("status", "pubblicato").maybeSingle();
    const url = `${SITE}/#/voce/${encodeURIComponent(slug)}`;
    const t = esc(a?.title ?? "Fonte Aperta"), d = esc(a?.lead ?? "Notizie verificabili, con le fonti.");
    return new Response(`<!doctype html><html lang="it"><head><meta charset="utf-8"><title>${t}</title>
<meta name="description" content="${d}"><meta property="og:type" content="article"><meta property="og:site_name" content="Fonte Aperta">
<meta property="og:title" content="${t}"><meta property="og:description" content="${d}"><meta property="og:url" content="${esc(SITE)}/voce/${esc(slug)}">
${a?.cover_image ? `<meta property="og:image" content="${esc(a.cover_image)}"><meta name="twitter:image" content="${esc(a.cover_image)}">` : ""}
<meta name="twitter:card" content="summary_large_image"><meta http-equiv="refresh" content="0;url=${esc(url)}"></head>
<body><a href="${esc(url)}">${t}</a></body></html>`, { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "public, max-age=300" } });
  }

  if (path === "/feed.xml" || path === "/feed.json") {
    const { data = [] } = await sb.from("articles").select("slug, title, lead, cover_image, published_at, topic")
      .eq("status", "pubblicato").order("published_at", { ascending: false }).limit(30);
    const link = (s: string) => `${SITE}/voce/${s}`;
    if (path === "/feed.json") return Response.json({
      version: "https://jsonfeed.org/version/1.1", title: "Fonte Aperta", home_page_url: SITE, feed_url: `${SITE}/feed.json`, language: "it",
      items: data!.map(a => ({ id: link(a.slug), url: link(a.slug), title: a.title, summary: a.lead ?? "", content_text: a.lead ?? "", image: a.cover_image ?? undefined, date_published: a.published_at, tags: [a.topic] })),
    }, { headers: { "cache-control": "public, max-age=300" } });
    const items = data!.map(a => `<item><title>${esc(a.title)}</title><link>${esc(link(a.slug))}</link><guid>${esc(link(a.slug))}</guid><description>${esc(a.lead ?? "")}</description><category>${esc(a.topic)}</category><pubDate>${new Date(a.published_at).toUTCString()}</pubDate></item>`).join("");
    return new Response(`<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>Fonte Aperta</title><link>${esc(SITE)}</link><description>Notizie verificabili, con le fonti.</description><language>it</language>${items}</channel></rss>`,
      { headers: { "content-type": "application/rss+xml; charset=utf-8", "cache-control": "public, max-age=300" } });
  }
  return new Response("Non trovato", { status: 404 });
});
