/* Shared Core Shell — Free PDF & File Converter */
window.AppCore = {
  config: null,
  lang: "en",

  async loadConfig() {
    if (this.config) return this.config;
    const res = await fetch("/config.json?v=1", { cache: "no-cache" });
    if (!res.ok) throw new Error("Failed to load config.json");
    this.config = await res.json();
    return this.config;
  },

  renderHeader(config) {
    const el = document.getElementById("site-header");
    if (!el) return;
    const langPluginOn = config.plugins && config.plugins.i18n && window.I18nPlugin;
    let langOptions = "";
    if (langPluginOn) {
      langOptions = `<select id="lang-select" class="lang-select" aria-label="Language">` +
        Object.entries(window.I18nPlugin.dict)
          .map(([code, p]) => `<option value="${code}">${p.label}</option>`)
          .join("") +
        `</select>`;
    }
    el.innerHTML = `
      <header class="site-header">
        <div class="header-inner">
          <a href="/index.html" class="brand">
            <span class="brand-badge">PDF</span>
            <span>${config.brand_short} <span class="brand-accent">${config.brand_accent}</span></span>
          </a>
          <nav class="nav-links">
            <a href="/index.html#tools" data-i18n="nav_tools">All Tools</a>
            <a href="/privacy.html" class="hide-mobile" data-i18n="nav_privacy">Privacy</a>
            <a href="/about.html" class="hide-mobile" data-i18n="nav_about">About</a>
            ${langOptions}
          </nav>
        </div>
      </header>
    `;
  },

  renderFooter(config) {
    const el = document.getElementById("site-footer");
    if (!el) return;
    const year = new Date().getFullYear();
    el.innerHTML = `
      <footer class="site-footer">
        <p>&copy; ${year} ${config.brand_name}. <span data-i18n="footer_note">All instant tools process files locally inside your browser.</span></p>
        <div class="footer-links">
          <a href="/index.html#tools" data-i18n="nav_tools">All Tools</a>
          <a href="/privacy.html" data-i18n="nav_privacy">Privacy</a>
          <a href="/terms.html" data-i18n="footer_terms">Terms</a>
          <a href="/about.html" data-i18n="nav_about">About</a>
        </div>
      </footer>
    `;
  },

  async initShell() {
    const config = await this.loadConfig();
    this.renderHeader(config);
    this.renderFooter(config);

    // Safe plugin boot (one failure never crashes the page)
    try {
      if (config.plugins.i18n && window.I18nPlugin) {
        this.lang = window.I18nPlugin.apply(config);
        const sel = document.getElementById("lang-select");
        if (sel) {
          sel.addEventListener("change", (e) => {
            this.lang = window.I18nPlugin.apply(config, e.target.value);
            document.dispatchEvent(new CustomEvent("fpf:langchange", { detail: this.lang }));
          });
        }
      }
    } catch (e) { console.warn("i18n plugin skipped:", e); }

    try {
      if (window.AnalyticsPlugin) window.AnalyticsPlugin.init(config);
    } catch (e) { console.warn("analytics plugin skipped:", e); }

    try {
      if (window.AdsPlugin) window.AdsPlugin.init(config);
    } catch (e) { console.warn("ads plugin skipped:", e); }

    return config;
  },

  checkToolState(config, toolId) {
    const tool = (config.tools || []).find((t) => t.id === toolId);
    if (!tool || !tool.enabled) {
      return { ok: false, reason: "disabled", tool };
    }
    if (tool.status === "maintenance") {
      return { ok: false, reason: "maintenance", tool };
    }
    return { ok: true, reason: "active", tool };
  },

  formatBytes(bytes) {
    if (!bytes) return "0 B";
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  },

  downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  },

  setStatus(el, msg, type = "ok") {
    if (!el) return;
    el.textContent = msg;
    el.className = "status-box " + type;
    if (!msg) el.style.display = "none";
    else el.style.display = "block";
  },

  setProgress(wrapEl, barEl, percent) {
    if (!wrapEl || !barEl) return;
    if (percent === null || percent < 0) {
      wrapEl.style.display = "none";
      barEl.style.width = "0%";
      return;
    }
    wrapEl.style.display = "block";
    barEl.style.width = Math.min(100, Math.max(0, percent)) + "%";
  },

  isMobile() {
    return /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
  }
};
