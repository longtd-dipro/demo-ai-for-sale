document.addEventListener("DOMContentLoaded", () => {
  // Remove Mermaid's inline max-width so CSS can take over
  const expandMermaid = () => {
    document.querySelectorAll(".mermaid svg").forEach((svg) => {
      svg.style.removeProperty("max-width");
      svg.style.width = "100%";
      svg.style.height = "auto";
      svg.removeAttribute("width");
      svg.removeAttribute("height");
    });
  };

  // Run after Mermaid finishes rendering
  const observer = new MutationObserver(expandMermaid);
  observer.observe(document.body, { childList: true, subtree: true });
  setTimeout(expandMermaid, 500);
  setTimeout(expandMermaid, 1500);

  // Click to zoom fullscreen
  const overlay = document.createElement("div");
  overlay.className = "mermaid-zoom-overlay";
  document.body.appendChild(overlay);

  overlay.addEventListener("click", () => {
    overlay.classList.remove("active");
    overlay.innerHTML = "";
  });

  document.addEventListener("click", (e) => {
    const mermaidEl = e.target.closest(".mermaid");
    if (!mermaidEl) return;
    const svg = mermaidEl.querySelector("svg");
    if (!svg) return;
    const clone = svg.cloneNode(true);
    clone.style.width = "100%";
    clone.style.height = "100%";
    overlay.innerHTML = "";
    overlay.appendChild(clone);
    overlay.classList.add("active");
  });
});
