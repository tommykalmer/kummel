/* kummel.app har flyttat till sjokort.ax.
   Den här Workern svarar bara på kummel.app/sw.js och www.kummel.app/sw.js.
   Den gamla service workern i besökarnas webbläsare frågar efter sw.js och får då den här
   avstängningsversionen, som rensar cachen, tar bort sig själv och skickar fönstret vidare till sjokort.ax.
   Allt annat på kummel.app skickas vidare av Cloudflares Redirect Rule. */
const KILL_SW = `
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil((async () => {
  try { const keys = await caches.keys(); await Promise.all(keys.map(k => caches.delete(k))); } catch (err) {}
  try { await self.registration.unregister(); } catch (err) {}
  const list = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
  for (const c of list) {
    try { const u = new URL(c.url); await c.navigate("https://sjokort.ax" + u.pathname + "?fran=kummel" + u.hash); } catch (err) {}
  }
})()));
`;

export default {
  async fetch(req) {
    const url = new URL(req.url);
    if (url.pathname === "/sw.js") {
      return new Response(KILL_SW, { headers: {
        "Content-Type": "application/javascript; charset=utf-8",
        "Cache-Control": "no-store, max-age=0"
      } });
    }
    return Response.redirect("https://sjokort.ax" + url.pathname + "?fran=kummel", 301);
  }
};
