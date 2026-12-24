/* Standalone Plugin: Cloudflare Web Analytics */
window.AnalyticsPlugin = {
  init(config) {
    if (!config || !config.plugins || !config.plugins.analytics) return;
    const token = config.analytics && config.analytics.cf_beacon;
    if (!token) return;
    if (document.querySelector('script[data-cf-beacon]')) return;
    const script = document.createElement("script");
    script.defer = true;
    script.src = "https://static.cloudflareinsights.com/beacon.min.js";
    script.setAttribute("data-cf-beacon", JSON.stringify({ token }));
    document.head.appendChild(script);
  }
};
