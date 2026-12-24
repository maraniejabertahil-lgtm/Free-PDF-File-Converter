/* Standalone Plugin: Future Python / Worker Backend Bridge (OFF by default) */
window.BackendBridge = {
  isReady(config) {
    return Boolean(
      config &&
      config.plugins &&
      config.plugins.backend_bridge &&
      config.backend &&
      config.backend.worker_api_url
    );
  },

  async submitJob(config, endpoint, formData) {
    if (!this.isReady(config)) {
      throw new Error("Server engine is currently disabled.");
    }
    const base = config.backend.worker_api_url.replace(/\/$/, "");
    const res = await fetch(`${base}/${endpoint}`, {
      method: "POST",
      body: formData
    });
    if (!res.ok) {
      throw new Error(`Server returned status ${res.status}`);
    }
    return res.json();
  }
};
