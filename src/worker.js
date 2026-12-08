/**
 * SIP-BPD Desa Pegandekan
 * Cloudflare Worker entry point.
 *
 * Serve the independent website from ./public.
 * Google Apps Script remains a backend service and must not receive
 * browser navigation through an HTTP redirect.
 */
export default {
  async fetch(request, env) {
    // Keep the visitor on bpd.pegandekan.my.id.
    // Static pages, CSS, JavaScript, images and favicon are served by
    // Cloudflare Assets. Backend API proxying can be added separately
    // after the Apps Script HTTP API endpoint is implemented.
    return env.ASSETS.fetch(request);
  }
};
