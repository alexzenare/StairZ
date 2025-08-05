
// StairZ - Teletrasporto con token-scala (compatibile Foundry v13 build 344)
Hooks.on("updateToken", async (document, update, options, userId) => {
  if (!(update.x || update.y)) return;
  const token = canvas.tokens.get(document.id);
  if (!token) return;

  for (let t of canvas.tokens.placeables) {
    if (t.document.getFlag("stairz", "isStair")) {
      const stairBounds = t.bounds;
      if (stairBounds.contains(token.center.x, token.center.y)) {
        const locked = t.document.getFlag("stairz", "locked") || false;
        if (locked) {
          ui.notifications.warn("La scala è bloccata.");
          return;
        }
        const targetSceneId = t.document.getFlag("stairz", "targetScene");
        const targetX = t.document.getFlag("stairz", "targetX") || 1000;
        const targetY = t.document.getFlag("stairz", "targetY") || 1000;

        if (!targetSceneId) {
          ui.notifications.error("Questa scala non ha una destinazione impostata.");
          return;
        }

        const targetScene = game.scenes.get(targetSceneId);
        if (!targetScene) {
          ui.notifications.error("Scena di destinazione non trovata.");
          return;
        }

        // Crea nuovo token nella scena di destinazione
        await targetScene.activate();
        await targetScene.createEmbeddedDocuments("Token", [{
          name: token.name,
          img: token.document.texture.src,
          x: targetX,
          y: targetY
        }]);

        // Rimuove token dalla scena attuale
        await token.document.delete();
      }
    }
  }
});

// Aggiunge opzione GM per bloccare/sbloccare scala
Hooks.on("getTokenHUDButtons", (hudButtons, token) => {
  if (!game.user.isGM) return;

  hudButtons.push({
    icon: "fas fa-lock",
    title: "Blocca/Sblocca Scala",
    name: "toggleStairLock",
    onClick: () => {
      const locked = token.document.getFlag("stairz", "locked") || false;
      token.document.setFlag("stairz", "locked", !locked);
      ui.notifications.info(`Scala ${!locked ? "bloccata" : "sbloccata"}.`);
    }
  });
});
