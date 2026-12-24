/* Standalone Plugin: Adsterra Ad Slots */
window.AdsPlugin = {
  injectHTML(el, html) {
    if (!el || !html || !html.trim()) return;
    el.innerHTML = "";
    el.classList.add("active");
    const temp = document.createElement("div");
    temp.innerHTML = html;
    Array.from(temp.childNodes).forEach((node) => {
      if (node.tagName === "SCRIPT") {
        const script = document.createElement("script");
        Array.from(node.attributes).forEach((attr) =>
          script.setAttribute(attr.name, attr.value)
        );
        script.textContent = node.textContent;
        el.appendChild(script);
      } else {
        el.appendChild(node.cloneNode(true));
      }
    });
  },

  init(config) {
    if (!config || !config.plugins || !config.plugins.ads || !config.ads) return;
    this.injectHTML(document.getElementById("ad-top"), config.ads.top_banner_html);
    this.injectHTML(document.getElementById("ad-mid"), config.ads.mid_native_html);
    this.injectHTML(document.getElementById("ad-bottom"), config.ads.bottom_banner_html);
  }
};
