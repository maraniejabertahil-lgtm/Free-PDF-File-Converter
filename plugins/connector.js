/* Standalone Plugin: Feature Connector (Tool-to-Tool Pipeline Bridge) */
(function () {
  const DB_NAME = "fpf_connector_db";
  const STORE = "handoff";
  const KEY = "pending";
  const TTL_MS = 10 * 60 * 1000; // Auto-expire after 10 minutes

  function openDB() {
    return new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => {
        if (!req.result.objectStoreNames.contains(STORE)) {
          req.result.createObjectStore(STORE);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  async function saveHandoff(payload) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE, "readwrite");
      tx.objectStore(STORE).put(
        { ...payload, createdAt: Date.now() },
        KEY
      );
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => reject(tx.error);
    });
  }

  async function readAndClearHandoff() {
    const db = await openDB();
    const record = await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE, "readonly");
      const req = tx.objectStore(STORE).get(KEY);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => reject(req.error);
    });

    await new Promise((resolve) => {
      const tx = db.transaction(STORE, "readwrite");
      tx.objectStore(STORE).delete(KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });

    if (!record || Date.now() - record.createdAt > TTL_MS) return null;
    return record;
  }

  window.FeatureConnector = {
    isEnabled(config) {
      return Boolean(config && config.plugins && config.plugins.connector);
    },

    getNextTools(config, currentToolId) {
      if (!this.isEnabled(config) || !config.tools) return [];
      const current = config.tools.find((t) => t.id === currentToolId);
      if (!current || !Array.isArray(current.connects_to)) return [];
      return current.connects_to
        .map((id) => config.tools.find((t) => t.id === id))
        .filter((t) => t && t.enabled && t.status === "active");
    },

    async sendAndNavigate(targetTool, blob, filename, mimeType, fromToolId) {
      await saveHandoff({
        blob,
        filename,
        mimeType: mimeType || blob.type || "application/octet-stream",
        fromToolId,
        targetToolId: targetTool.id
      });
      window.location.href = targetTool.url;
    },

    async receiveFor(toolId) {
      try {
        const record = await readAndClearHandoff();
        if (!record || record.targetToolId !== toolId || !record.blob) return null;
        return new File([record.blob], record.filename || "file.pdf", {
          type: record.mimeType
        });
      } catch (err) {
        console.warn("Connector read skipped:", err);
        return null;
      }
    },

    renderNextBar(containerEl, config, currentToolId, lastOutput) {
      if (!containerEl) return;
      const targets = this.getNextTools(config, currentToolId);
      if (!targets.length || !lastOutput || !lastOutput.blob) {
        containerEl.innerHTML = "";
        containerEl.style.display = "none";
        return;
      }
      containerEl.style.display = "block";
      containerEl.innerHTML = `<h3>Continue with this file →</h3><div class="chip-list"></div>`;
      const list = containerEl.querySelector(".chip-list");
      targets.forEach((tool) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "chip-btn";
        btn.textContent = tool.title;
        btn.addEventListener("click", () => {
          this.sendAndNavigate(
            tool,
            lastOutput.blob,
            lastOutput.filename,
            lastOutput.mimeType,
            currentToolId
          );
        });
        list.appendChild(btn);
      });
    }
  };
})();
