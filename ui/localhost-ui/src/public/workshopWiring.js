/**
 * Event wiring for actions in the Workshop view (localhost UI).
 */
(function exposeWorkshopWiring(globalScope) {
  function createWorkshopWiring(deps) {
    const { api, afterMutation } = deps;

    function wireWorkshopActions() {
      document.querySelectorAll("[data-start]").forEach((b) => {
        b.onclick = async () => {
          const id = b.getAttribute("data-start");
          await api(`/api/workshop/${encodeURIComponent(id)}/start`, { method: "POST" });
          afterMutation();
        };
      });
      document.querySelectorAll("[data-validate]").forEach((b) => {
        b.onclick = async () => {
          const id = b.getAttribute("data-validate");
          await api(`/api/workshop/${encodeURIComponent(id)}/validate`, { method: "POST" });
          afterMutation();
        };
      });

      const btn = document.getElementById("wsExportBtn");
      if (btn) {
        btn.onclick = async () => {
          const out = document.getElementById("wsExportOut");
          out.textContent = "Exporting...";
          out.className = "mono muted";
          try {
            const outPath = document.getElementById("wsExportPath").value.trim();
            const r = await api("/api/workshop/export", {
              method: "POST",
              headers: { "content-type": "application/json" },
              body: JSON.stringify({ outPath }),
            });
            out.textContent = JSON.stringify(r, null, 2);
            out.className = "mono muted";
          } catch (e) {
            out.textContent = String(e.message || e);
            out.className = "mono error";
          }
        };
      }
    }

    return { wireWorkshopActions };
  }

  globalScope.appsecWorkshopWiring = { createWorkshopWiring };
})(globalThis);
