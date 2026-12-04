/* ============================================================================
   ADMIN.JS : Contrôleur Cloud AWS (API Gateway + Lambda + S3 Presigned URLs)
   BBRS Morphix IT Solutions
   ============================================================================ */

(function () {
  const SESSION_SECRET_KEY = "bbrs_aws_admin_secret";
  const THEME_KEY = "bbrs_aws_admin_theme";

  const $ = (id) => document.getElementById(id);
  const esc = (s) =>
    String(s ?? "").replace(/[&<>"']/g, (c) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    }[c]));

  /* Thème Blanc Cassé / Sombre */
  const savedTheme = localStorage.getItem(THEME_KEY) || "light";
  document.documentElement.setAttribute("data-theme", savedTheme);
  const themeBtn = $("theme-switch-btn");
  if (themeBtn) {
    themeBtn.textContent = savedTheme === "dark" ? "Mode blanc cassé" : "Mode sombre";
    themeBtn.addEventListener("click", () => {
      const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      localStorage.setItem(THEME_KEY, next);
      themeBtn.textContent = next === "dark" ? "Mode blanc cassé" : "Mode sombre";
    });
  }

  function getApiBase() {
    const override = (localStorage.getItem("bbrs_aws_api_override") || "").trim();
    const base = override || (window.AWS_CONFIG && window.AWS_CONFIG.API_URL) || "";
    return base.replace(/\/+$/, "");
  }

  function getSecret() {
    return sessionStorage.getItem(SESSION_SECRET_KEY) || "";
  }

  function formatSize(bytes) {
    const n = Number(bytes) || 0;
    if (!n) return "";
    if (n < 1024) return n + " o";
    if (n < 1024 * 1024) return Math.round(n / 1024) + " Ko";
    return (n / (1024 * 1024)).toFixed(2).replace(".", ",") + " Mo";
  }

  function showBanner(el, text, kind = "success") {
    if (!el) return;
    el.hidden = false;
    el.className = "status-banner " + kind;
    el.textContent = text;
  }

  async function apiRequest(path, options = {}) {
    const base = getApiBase();
    if (!base) {
      throw new Error("Aucune adresse API Gateway n'est configurée dans aws-config.js.");
    }
    const headers = { ...(options.headers || {}) };
    const secret = getSecret();
    if (secret) {
      headers["X-Admin-Key"] = secret;
    }
    if (options.body && typeof options.body === "object" && !(options.body instanceof Blob)) {
      headers["Content-Type"] = "application/json";
      options.body = JSON.stringify(options.body);
    }

    const res = await fetch(base + path, { ...options, headers });
    let data = {};
    try {
      data = await res.json();
    } catch {}
    if (!res.ok) {
      throw new Error(data.error || "Erreur HTTP " + res.status);
    }
    return data;
  }

  /* Téléversement binaire direct vers Amazon S3 avec suivi de progression */
  function uploadFileToPresignedS3(uploadUrl, file, contentType, onProgress) {
    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.open("PUT", uploadUrl, true);
      if (contentType) {
        xhr.setRequestHeader("Content-Type", contentType);
      }
      const secret = getSecret();
      if (uploadUrl.startsWith(location.origin) && secret) {
        xhr.setRequestHeader("X-Admin-Key", secret);
      }
      xhr.upload.onprogress = (ev) => {
        if (ev.lengthComputable && typeof onProgress === "function") {
          onProgress(Math.round((ev.loaded / ev.total) * 100));
        }
      };
      xhr.onload = () => {
        if (xhr.status >= 200 && xhr.status < 300) resolve();
        else reject(new Error("Échec de l'envoi vers S3 (HTTP " + xhr.status + "). Vérifiez la règle CORS du bucket S3."));
      };
      xhr.onerror = () => reject(new Error("Impossible de joindre Amazon S3. Vérifiez le CORS de votre bucket S3."));
      xhr.send(file);
    });
  }

  /* ==================== VÉRIFICATION SANTÉ CLOUD AWS ==================== */
  async function checkAwsHealth() {
    const pill = $("aws-status-pill");
    const txt = $("aws-status-text");
    const out = $("aws-health-output");
    try {
      const info = await apiRequest("/health", { method: "GET" });
      if (pill) pill.className = "aws-pill-status online";
      if (txt) {
        txt.textContent =
          window.AWS_CONFIG && window.AWS_CONFIG.IS_LOCAL_PREVIEW
            ? "Simulateur AWS local actif"
            : "AWS connecté (" + (info.region || "Cloud") + ")";
      }
      if (out) {
        out.textContent = JSON.stringify(
          { apiGatewayUrl: getApiBase(), ...info },
          null,
          2
        );
      }
    } catch (err) {
      if (pill) pill.className = "aws-pill-status offline";
      if (txt) txt.textContent = "API AWS à configurer";
      if (out) {
        out.textContent =
          "API cible : " + getApiBase() + "\nStatut : " + (err.message || "Injoignable");
      }
    }
  }

  /* ==================== NAVIGATION PAR ONGLETS ==================== */
  document.querySelectorAll(".admin-tab").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.dataset.tab;
      document.querySelectorAll(".admin-tab").forEach((b) => b.classList.toggle("active", b === btn));
      document.querySelectorAll(".tab-pane").forEach((p) => p.classList.toggle("active", p.id === target));
    });
  });

  /* ==================== AUTHENTIFICATION ==================== */
  const loginView = $("login-view");
  const dashView = $("dash-view");
  const logoutBtn = $("logout-btn");
  const loginForm = $("login-form");
  const loginFeedback = $("login-feedback");

  async function openDashboard() {
    loginView.hidden = true;
    dashView.hidden = false;
    logoutBtn.hidden = false;
    if ($("cfg-api-url")) $("cfg-api-url").value = getApiBase();
    await Promise.all([
      checkAwsHealth(),
      loadDocs(),
      loadPubs(),
      loadPortfolio(),
      loadDemandes()
    ]);
  }

  if (loginForm) {
    if ($("login-api-url")) {
      $("login-api-url").value = localStorage.getItem("bbrs_aws_api_override") || "";
    }
    loginForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      loginFeedback.hidden = true;
      const secret = ($("login-secret").value || "").trim();
      const customUrl = ($("login-api-url").value || "").trim();

      if (customUrl) {
        localStorage.setItem("bbrs_aws_api_override", customUrl.replace(/\/+$/, ""));
      }
      sessionStorage.setItem(SESSION_SECRET_KEY, secret);

      const btn = $("login-submit-btn");
      btn.disabled = true;
      btn.textContent = "Vérification en cours...";

      try {
        await apiRequest("/auth/verify", { method: "POST", body: {} });
        sessionStorage.setItem("bbrs_admin_pin", secret);
        await openDashboard();
      } catch (err) {
        sessionStorage.removeItem(SESSION_SECRET_KEY);
        showBanner(loginFeedback, err.message || "Connexion refusée.", "error");
      } finally {
        btn.disabled = false;
        btn.textContent = "Se connecter à l'administration";
      }
    });
  }

  if (logoutBtn) {
    logoutBtn.addEventListener("click", () => {
      sessionStorage.removeItem(SESSION_SECRET_KEY);
      sessionStorage.removeItem("bbrs_admin_pin");
      dashView.hidden = true;
      logoutBtn.hidden = true;
      loginView.hidden = false;
      $("login-secret").value = "";
    });
  }

  /* ==================== 1. GESTION DOCUMENTS WORD & PDF ==================== */
  let cachedDocs = [];

  async function loadDocs() {
    const listEl = $("docs-admin-list");
    try {
      const res = await apiRequest("/documents", { method: "GET" });
      cachedDocs = Array.isArray(res) ? res : res.items || [];
      if ($("kpi-docs")) $("kpi-docs").textContent = String(cachedDocs.length);

      if (!cachedDocs.length) {
        listEl.innerHTML = `<p style="color:var(--text-muted);font-size:0.9rem">Aucun document Word ou PDF enregistré pour le moment.</p>`;
        return;
      }

      listEl.innerHTML = cachedDocs
        .map((d) => {
          const ext = String(d.ext || "pdf").toUpperCase();
          return `
            <div class="item-row">
              <div class="item-info">
                <b>[${esc(ext)}] ${esc(d.titre)}</b>
                <small>${esc(d.categorie || "Document")} • ${esc(formatSize(d.size))} • ${esc(d.createdAt || "")}</small>
                ${d.description ? `<p>${esc(d.description)}</p>` : ""}
              </div>
              <div class="item-actions">
                ${d.url ? `<a class="btn sm ghost" href="${esc(d.url)}" target="_blank" rel="noopener">Ouvrir</a>` : ""}
                <button type="button" class="btn sm danger" data-del-doc="${esc(d.id || "")}" data-del-key="${esc(d.key || "")}">Supprimer</button>
              </div>
            </div>
          `;
        })
        .join("");

      listEl.querySelectorAll("[data-del-doc]").forEach((btn) => {
        btn.addEventListener("click", async () => {
          if (!confirm("Confirmer la suppression définitive de ce fichier sur Amazon S3 ?")) return;
          try {
            const id = btn.dataset.delDoc;
            const key = btn.dataset.delKey;
            const qs = key ? `?key=${encodeURIComponent(key)}` : "";
            await apiRequest(`/documents/${encodeURIComponent(id)}${qs}`, { method: "DELETE" });
            await loadDocs();
          } catch (err) {
            alert(err.message);
          }
        });
      });
    } catch (err) {
      listEl.innerHTML = `<p style="color:var(--danger);font-size:0.9rem">${esc(err.message)}</p>`;
    }
  }

  const docFileInput = $("doc-file");
  const docDropzone = $("doc-dropzone");
  const docFilePill = $("doc-file-pill");

  if (docFileInput) {
    docFileInput.addEventListener("change", () => {
      const f = docFileInput.files[0];
      if (!f) {
        docFilePill.hidden = true;
        return;
      }
      docFilePill.hidden = false;
      docFilePill.textContent = `${f.name} (${formatSize(f.size)})`;
      const titleField = $("doc-title");
      if (titleField && !titleField.value.trim()) {
        titleField.value = f.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ");
      }
    });
  }

  if (docDropzone) {
    ["dragenter", "dragover"].forEach((ev) =>
      docDropzone.addEventListener(ev, (e) => {
        e.preventDefault();
        docDropzone.classList.add("dragover");
      })
    );
    ["dragleave", "drop"].forEach((ev) =>
      docDropzone.addEventListener(ev, () => docDropzone.classList.remove("dragover"))
    );
  }

  const docForm = $("doc-upload-form");
  if (docForm) {
    docForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const feedback = $("doc-feedback");
      feedback.hidden = true;

      const file = docFileInput.files[0];
      if (!file) {
        showBanner(feedback, "Veuillez choisir un fichier PDF ou Word.", "error");
        return;
      }

      const btn = $("doc-submit-btn");
      const progWrap = $("doc-progress-wrap");
      const progBar = $("doc-progress-bar");
      btn.disabled = true;
      progWrap.hidden = false;
      progBar.style.width = "8%";

      try {
        /* Étape 1 : demander une URL présignée S3 à AWS Lambda */
        btn.textContent = "1/3 Préparation S3...";
        const presign = await apiRequest("/upload-url", {
          method: "POST",
          body: {
            folder: "documents",
            fileName: file.name,
            contentType: file.type || "application/octet-stream"
          }
        });

        /* Étape 2 : téléverser le fichier binaire directement vers Amazon S3 */
        btn.textContent = "2/3 Envoi vers Amazon S3...";
        await uploadFileToPresignedS3(
          presign.uploadUrl,
          file,
          presign.contentType,
          (pct) => {
            progBar.style.width = Math.max(12, pct) + "%";
          }
        );

        /* Étape 3 : enregistrer les métadonnées dans meta/documents.json */
        btn.textContent = "3/3 Publication sur le site...";
        await apiRequest("/documents", {
          method: "POST",
          body: {
            titre: $("doc-title").value.trim(),
            categorie: $("doc-cat").value,
            description: $("doc-desc").value.trim(),
            key: presign.key,
            fileName: file.name,
            ext: presign.ext,
            size: file.size
          }
        });

        docForm.reset();
        docFilePill.hidden = true;
        progBar.style.width = "100%";
        showBanner(feedback, "Document enregistré sur Amazon S3 et publié sur la page Documents.", "success");
        await loadDocs();
      } catch (err) {
        showBanner(feedback, err.message || "Échec du téléversement.", "error");
      } finally {
        btn.disabled = false;
        btn.textContent = "Téléverser sur AWS S3 et publier";
        setTimeout(() => {
          progWrap.hidden = true;
          progBar.style.width = "0%";
        }, 1200);
      }
    });
  }

  if ($("refresh-docs-btn")) {
    $("refresh-docs-btn").addEventListener("click", loadDocs);
  }

  /* ==================== 2. GESTION PUBLICATIONS ÉCRITES ==================== */
  let cachedPubs = [];

  async function loadPubs() {
    const listEl = $("pubs-admin-list");
    try {
      const res = await apiRequest("/publications", { method: "GET" });
      cachedPubs = Array.isArray(res) ? res : res.items || [];
      if ($("kpi-pubs")) $("kpi-pubs").textContent = String(cachedPubs.length);

      if (!cachedPubs.length) {
        listEl.innerHTML = `<p style="color:var(--text-muted);font-size:0.9rem">Aucun texte publié pour le moment.</p>`;
        return;
      }

      listEl.innerHTML = cachedPubs
        .map(
          (p) => `
          <div class="item-row">
            <div class="item-info">
              <b>${esc(p.titre)}</b>
              <small>${esc(p.categorie || "Note technique")} • ${esc(p.updatedAt || p.createdAt || "")}</small>
              <p>${esc(String(p.contenu || "").slice(0, 180))}${String(p.contenu || "").length > 180 ? "..." : ""}</p>
            </div>
            <div class="item-actions">
              <button type="button" class="btn sm ghost" data-edit-pub="${esc(p.id)}">Modifier</button>
              <button type="button" class="btn sm danger" data-del-pub="${esc(p.id)}">Supprimer</button>
            </div>
          </div>
        `
        )
        .join("");

      listEl.querySelectorAll("[data-edit-pub]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const item = cachedPubs.find((x) => x.id === btn.dataset.editPub);
          if (!item) return;
          $("pub-id").value = item.id;
          $("pub-title").value = item.titre || "";
          $("pub-cat").value = item.categorie || "Note technique";
          $("pub-body").value = item.contenu || "";
          $("pub-editor-heading").textContent = "Modifier le texte sélectionné";
          $("pub-submit-btn").textContent = "Enregistrer les modifications";
          $("pub-cancel-btn").hidden = false;
          window.scrollTo({ top: 0, behavior: "smooth" });
        });
      });

      listEl.querySelectorAll("[data-del-pub]").forEach((btn) => {
        btn.addEventListener("click", async () => {
          if (!confirm("Supprimer ce texte publié ?")) return;
          try {
            await apiRequest(`/publications/${encodeURIComponent(btn.dataset.delPub)}`, {
              method: "DELETE"
            });
            await loadPubs();
          } catch (err) {
            alert(err.message);
          }
        });
      });
    } catch (err) {
      listEl.innerHTML = `<p style="color:var(--danger);font-size:0.9rem">${esc(err.message)}</p>`;
    }
  }

  function resetPubEditor() {
    $("pub-form").reset();
    $("pub-id").value = "";
    $("pub-editor-heading").textContent = "Rédiger et publier un texte technique";
    $("pub-submit-btn").textContent = "Publier le texte";
    $("pub-cancel-btn").hidden = true;
  }

  if ($("pub-cancel-btn")) {
    $("pub-cancel-btn").addEventListener("click", resetPubEditor);
  }

  if ($("pub-form")) {
    $("pub-form").addEventListener("submit", async (e) => {
      e.preventDefault();
      const feedback = $("pub-feedback");
      feedback.hidden = true;
      const editId = $("pub-id").value.trim();
      const payload = {
        titre: $("pub-title").value.trim(),
        categorie: $("pub-cat").value,
        contenu: $("pub-body").value.trim()
      };

      const btn = $("pub-submit-btn");
      btn.disabled = true;
      try {
        if (editId) {
          await apiRequest(`/publications/${encodeURIComponent(editId)}`, {
            method: "PUT",
            body: payload
          });
          showBanner(feedback, "Texte mis à jour avec succès sur Amazon S3.", "success");
        } else {
          await apiRequest("/publications", { method: "POST", body: payload });
          showBanner(feedback, "Nouveau texte publié sur la page Documents.", "success");
        }
        resetPubEditor();
        await loadPubs();
      } catch (err) {
        showBanner(feedback, err.message, "error");
      } finally {
        btn.disabled = false;
      }
    });
  }

  /* ==================== 3. GESTION PORTFOLIO S3 ==================== */
  const pfFileInput = $("pf-file");
  const pfFilePill = $("pf-file-pill");

  if (pfFileInput) {
    pfFileInput.addEventListener("change", () => {
      const f = pfFileInput.files[0];
      if (!f) {
        pfFilePill.hidden = true;
        return;
      }
      pfFilePill.hidden = false;
      pfFilePill.textContent = `${f.name} (${formatSize(f.size)})`;
    });
  }

  async function loadPortfolio() {
    const listEl = $("pf-admin-list");
    try {
      const res = await apiRequest("/portfolio", { method: "GET" });
      const items = res.items || [];
      if ($("kpi-portfolio")) $("kpi-portfolio").textContent = String(items.length);

      if (!items.length) {
        listEl.innerHTML = `<p style="color:var(--text-muted);font-size:0.9rem">Aucun média externe ajouté sur S3 (les 7 études de cas intégrées s'affichent déjà sur le site).</p>`;
        return;
      }

      listEl.innerHTML = items
        .map(
          (it) => `
          <div class="item-row">
            <div class="item-info">
              <b>${esc(it.titre)}</b>
              <small>${esc(it.theme || "supervision")} • ${esc((it.ext || "").toUpperCase())} • ${esc(it.createdAt || "")}</small>
              ${it.description ? `<p>${esc(it.description)}</p>` : ""}
            </div>
            <div class="item-actions">
              ${it.url ? `<a class="btn sm ghost" href="${esc(it.url)}" target="_blank" rel="noopener">Aperçu</a>` : ""}
              <button type="button" class="btn sm danger" data-del-pf="${esc(it.id)}">Supprimer</button>
            </div>
          </div>
        `
        )
        .join("");

      listEl.querySelectorAll("[data-del-pf]").forEach((btn) => {
        btn.addEventListener("click", async () => {
          if (!confirm("Supprimer ce média du portfolio S3 ?")) return;
          try {
            await apiRequest(`/portfolio/${encodeURIComponent(btn.dataset.delPf)}`, {
              method: "DELETE"
            });
            await loadPortfolio();
          } catch (err) {
            alert(err.message);
          }
        });
      });
    } catch (err) {
      listEl.innerHTML = `<p style="color:var(--danger);font-size:0.9rem">${esc(err.message)}</p>`;
    }
  }

  if ($("pf-form")) {
    $("pf-form").addEventListener("submit", async (e) => {
      e.preventDefault();
      const feedback = $("pf-feedback");
      feedback.hidden = true;
      const file = pfFileInput.files[0];
      if (!file) return;

      const btn = $("pf-submit-btn");
      const progWrap = $("pf-progress-wrap");
      const progBar = $("pf-progress-bar");
      btn.disabled = true;
      progWrap.hidden = false;
      progBar.style.width = "10%";

      try {
        const presign = await apiRequest("/upload-url", {
          method: "POST",
          body: {
            folder: "portfolio",
            fileName: file.name,
            contentType: file.type || "application/octet-stream"
          }
        });

        await uploadFileToPresignedS3(presign.uploadUrl, file, presign.contentType, (pct) => {
          progBar.style.width = Math.max(15, pct) + "%";
        });

        await apiRequest("/portfolio", {
          method: "POST",
          body: {
            titre: $("pf-title").value.trim(),
            theme: $("pf-theme").value,
            description: $("pf-desc").value.trim(),
            key: presign.key,
            fileName: file.name,
            size: file.size
          }
        });

        $("pf-form").reset();
        pfFilePill.hidden = true;
        showBanner(feedback, "Réalisation ajoutée sur S3 et visible sur la page Portfolio.", "success");
        await loadPortfolio();
      } catch (err) {
        showBanner(feedback, err.message, "error");
      } finally {
        btn.disabled = false;
        setTimeout(() => {
          progWrap.hidden = true;
          progBar.style.width = "0%";
        }, 1200);
      }
    });
  }

  /* ==================== 4. DEMANDES CLIENTS & STAGE/EMPLOI ==================== */
  async function loadDemandes() {
    const listEl = $("demandes-admin-list");
    try {
      const res = await apiRequest("/demandes", { method: "GET" });
      const items = res.items || [];
      if ($("kpi-demandes")) $("kpi-demandes").textContent = String(items.length);

      if (!items.length) {
        listEl.innerHTML = `<p style="color:var(--text-muted);font-size:0.9rem">Aucune demande reçue pour le moment.</p>`;
        return;
      }

      listEl.innerHTML = items
        .map((d) => {
          const cleanTel = String(d.telephone || "").replace(/[^\d+]/g, "").replace(/^\+/, "");
          const dateStr = (d.createdAt || "").slice(0, 16).replace("T", " à ");
          return `
            <div class="demande-box">
              <div style="display:flex;justify-content:space-between;gap:0.75rem;flex-wrap:wrap;margin-bottom:0.4rem">
                <strong>${esc(d.nom)} (${esc(d.email)})</strong>
                <small style="color:var(--text-muted)">${esc(dateStr)}</small>
              </div>
              <div style="font-size:0.83rem;font-weight:700;color:var(--royal-bright);margin-bottom:0.45rem">
                ${esc(d.prestation || "Demande")} • ${esc(d.mode || "")} ${d.telephone ? "• Tél : " + esc(d.telephone) : ""}
              </div>
              <p style="font-size:0.92rem;white-space:pre-line;margin-bottom:0.8rem">${esc(d.message)}</p>
              <div class="item-actions">
                <a class="btn sm ghost" href="mailto:${esc(d.email)}?subject=${encodeURIComponent("BBRS Morphix IT : " + (d.prestation || "Votre demande"))}">Répondre par e-mail</a>
                ${cleanTel ? `<a class="btn sm azure" href="https://wa.me/${esc(cleanTel)}" target="_blank" rel="noopener">WhatsApp</a>` : ""}
                <button type="button" class="btn sm danger" data-del-dem="${esc(d.id)}">Archiver</button>
              </div>
            </div>
          `;
        })
        .join("");

      listEl.querySelectorAll("[data-del-dem]").forEach((btn) => {
        btn.addEventListener("click", async () => {
          if (!confirm("Supprimer ce message traité ?")) return;
          try {
            await apiRequest(`/demandes/${encodeURIComponent(btn.dataset.delDem)}`, {
              method: "DELETE"
            });
            await loadDemandes();
          } catch (err) {
            alert(err.message);
          }
        });
      });
    } catch (err) {
      listEl.innerHTML = `<p style="color:var(--danger);font-size:0.9rem">${esc(err.message)}</p>`;
    }
  }

  if ($("refresh-demandes-btn")) {
    $("refresh-demandes-btn").addEventListener("click", loadDemandes);
  }

  /* ==================== 5. CONFIGURATION API GATEWAY ==================== */
  if ($("test-aws-btn")) {
    $("test-aws-btn").addEventListener("click", checkAwsHealth);
  }

  if ($("save-api-url-btn")) {
    $("save-api-url-btn").addEventListener("click", async () => {
      const val = ($("cfg-api-url").value || "").trim().replace(/\/+$/, "");
      if (val) localStorage.setItem("bbrs_aws_api_override", val);
      await checkAwsHealth();
    });
  }

  if ($("reset-api-url-btn")) {
    $("reset-api-url-btn").addEventListener("click", async () => {
      localStorage.removeItem("bbrs_aws_api_override");
      if ($("cfg-api-url")) {
        $("cfg-api-url").value = (window.AWS_CONFIG && window.AWS_CONFIG.API_URL) || "";
      }
      await checkAwsHealth();
    });
  }

  /* Démarrage initial */
  checkAwsHealth();
  if (getSecret()) {
    apiRequest("/auth/verify", { method: "POST", body: {} })
      .then(() => openDashboard())
      .catch(() => {
        sessionStorage.removeItem(SESSION_SECRET_KEY);
      });
  }
})();
