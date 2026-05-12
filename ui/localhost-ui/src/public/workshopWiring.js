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
          try {
            await api(`/api/workshop/${encodeURIComponent(id)}/start`, { method: "POST" });
            afterMutation();
          } catch (e) {
            console.error("Failed to start challenge:", e);
            alert(`Failed to start challenge: ${e.message || e}`);
          }
        };
      });
      document.querySelectorAll("[data-validate]").forEach((b) => {
        b.onclick = async () => {
          const id = b.getAttribute("data-validate");
          try {
            await api(`/api/workshop/${encodeURIComponent(id)}/validate`, { method: "POST" });
            afterMutation();
          } catch (e) {
            console.error("Failed to validate challenge:", e);
            alert(`Failed to validate challenge: ${e.message || e}`);
          }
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
