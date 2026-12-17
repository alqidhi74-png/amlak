(function () {
  const base = new URL("./", document.baseURI);

  function fixImage(image) {
    const raw = image.getAttribute("src") || "";
    if (raw.startsWith("/images/") || raw.startsWith("/assets/icons/")) {
      image.src = new URL(raw.slice(1), base).href;
    }
  }

  function scan(root) {
    if (root instanceof HTMLImageElement) fixImage(root);
    if (root.querySelectorAll) root.querySelectorAll("img").forEach(fixImage);
  }

  scan(document);
  new MutationObserver((records) => {
    records.forEach((record) => record.addedNodes.forEach((node) => {
      if (node instanceof Element) scan(node);
    }));
  }).observe(document.documentElement, { childList: true, subtree: true });
})();
