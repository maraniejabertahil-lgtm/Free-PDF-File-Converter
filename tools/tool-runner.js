/* Shared Workspace Runner for Standalone Tool Pages */
window.ToolRunner = {
  async mount(opts) {
    const config = await AppCore.initShell();
    const state = AppCore.checkToolState(config, opts.toolId);
    const workspace = document.getElementById("workspace");
    const lang = AppCore.lang || "en";
    const t = (k) => (window.I18nPlugin ? window.I18nPlugin.t(k, lang) : k);

    if (!state.ok) {
      workspace.innerHTML = `
        <div class="maint-banner">
          ${state.reason === "maintenance" ? t("maint_msg") : "This tool is currently disabled."}
        </div>
        <a href="/index.html" class="btn btn-secondary">← Back to All Tools</a>
      `;
      return;
    }

    let files = [];
    let lastOutput = null;

    const dropzone = document.getElementById("dropzone");
    const fileInput = document.getElementById("file-input");
    const pickBtn = document.getElementById("pick-btn");
    const fileList = document.getElementById("file-list");
    const runBtn = document.getElementById("run-btn");
    const clearBtn = document.getElementById("clear-btn");
    const progressWrap = document.getElementById("progress-wrap");
    const progressBar = document.getElementById("progress-bar");
    const statusBox = document.getElementById("status-box");
    const nextBar = document.getElementById("next-tools");

    function updateList() {
      fileList.innerHTML = "";
      files.forEach((file, idx) => {
        const li = document.createElement("li");
        li.className = "file-item";
        const meta = document.createElement("span");
        meta.className = "file-meta";
        meta.textContent = `${file.name} (${AppCore.formatBytes(file.size)})`;

        const actions = document.createElement("div");
        actions.className = "file-actions";

        if (opts.reorder && files.length > 1) {
          const up = document.createElement("button");
          up.type = "button";
          up.className = "icon-btn";
          up.textContent = "↑";
          up.disabled = idx === 0;
          up.onclick = () => {
            [files[idx - 1], files[idx]] = [files[idx], files[idx - 1]];
            updateList();
          };
          const down = document.createElement("button");
          down.type = "button";
          down.className = "icon-btn";
          down.textContent = "↓";
          down.disabled = idx === files.length - 1;
          down.onclick = () => {
            [files[idx + 1], files[idx]] = [files[idx], files[idx + 1]];
            updateList();
          };
          actions.append(up, down);
        }

        const rm = document.createElement("button");
        rm.type = "button";
        rm.className = "icon-btn danger";
        rm.textContent = "✕";
        rm.title = "Remove";
        rm.onclick = () => {
          files.splice(idx, 1);
          updateList();
        };
        actions.appendChild(rm);

        li.append(meta, actions);
        fileList.appendChild(li);
      });

      const min = opts.minFiles || 1;
      runBtn.disabled = files.length < min;
      clearBtn.style.display = files.length ? "inline-flex" : "none";

      // Friendly mobile RAM warning
      const totalMB = files.reduce((s, f) => s + f.size, 0) / (1024 * 1024);
      const warnLimit = (config.limits && config.limits.mobile_warn_mb) || 40;
      if (AppCore.isMobile() && totalMB > warnLimit) {
        AppCore.setStatus(
          statusBox,
          `Large file warning (${totalMB.toFixed(1)} MB): older phones may slow down during browser processing.`,
          "warn"
        );
      }
    }

    function addFiles(incoming) {
      if (!incoming || !incoming.length) return;
      if (!opts.multiple) {
        files = [incoming[0]];
      } else {
        files = files.concat(incoming);
      }
      AppCore.setStatus(statusBox, "");
      if (nextBar) nextBar.style.display = "none";
      lastOutput = null;
      updateList();
    }

    pickBtn.addEventListener("click", () => fileInput.click());
    fileInput.addEventListener("change", (e) => {
      addFiles(Array.from(e.target.files));
      fileInput.value = "";
    });

    ["dragover", "dragenter"].forEach((ev) => {
      dropzone.addEventListener(ev, (e) => {
        e.preventDefault();
        dropzone.classList.add("dragover");
      });
    });
    ["dragleave", "drop"].forEach((ev) => {
      dropzone.addEventListener(ev, (e) => {
        e.preventDefault();
        dropzone.classList.remove("dragover");
      });
    });
    dropzone.addEventListener("drop", (e) => addFiles(Array.from(e.dataTransfer.files)));

    clearBtn.addEventListener("click", () => {
      files = [];
      lastOutput = null;
      AppCore.setStatus(statusBox, "");
      AppCore.setProgress(progressWrap, progressBar, -1);
      if (nextBar) nextBar.style.display = "none";
      updateList();
    });

    runBtn.addEventListener("click", async () => {
      runBtn.disabled = true;
      AppCore.setProgress(progressWrap, progressBar, 10);
      AppCore.setStatus(statusBox, "Processing…", "warn");
      try {
        const result = await opts.process(files, {
          config,
          setProgress: (p) => AppCore.setProgress(progressWrap, progressBar, p),
          setStatus: (m, type) => AppCore.setStatus(statusBox, m, type || "warn")
        });
        if (!result || !result.verifyOk) {
          throw new Error(result && result.verifyMsg ? result.verifyMsg : "Output verification failed.");
        }
        AppCore.setProgress(progressWrap, progressBar, 100);
        AppCore.setStatus(statusBox, result.message, "ok");

        if (result.blob && result.filename && window.FeatureConnector) {
          lastOutput = {
            blob: result.blob,
            filename: result.filename,
            mimeType: result.mimeType || result.blob.type
          };
          window.FeatureConnector.renderNextBar(nextBar, config, opts.toolId, lastOutput);
        }
      } catch (err) {
        console.error(err);
        AppCore.setProgress(progressWrap, progressBar, -1);
        AppCore.setStatus(statusBox, "Error: " + (err.message || "Could not process file."), "err");
      } finally {
        runBtn.disabled = files.length < (opts.minFiles || 1);
      }
    });

    // Auto-receive file handed off from another tool via FeatureConnector
    if (window.FeatureConnector) {
      const handedOff = await window.FeatureConnector.receiveFor(opts.toolId);
      if (handedOff) {
        addFiles([handedOff]);
        AppCore.setStatus(statusBox, `Loaded "${handedOff.name}" from previous tool.`, "ok");
      }
    }
  }
};
