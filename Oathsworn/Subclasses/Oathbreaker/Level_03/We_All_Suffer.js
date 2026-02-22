(async () => {
  const actor = game.user.character || canvas.tokens.controlled[0]?.actor;
  if (!actor) return ui.notifications.warn("Select a character or token first.");
  if (actor.type !== "character") return ui.notifications.warn("This macro only works on player characters.");

  const system = actor.system;
  const level = system.classData.levels.length;
  const rollData = actor.getRollData();

  // --- Level Check ---
  if (level < 3) {
    return ui.notifications.warn(`${actor.name} must be at least level 3 to use We All Suffer.`);
  }

  // --- Condition Check ---
  // Trigger: When ally in aura would (reminder -- verify manually)
  // This ability triggers: "When ally in aura would"


  // --- Rolls & Effects ---


  const effects = [
    {
      id: foundry.utils.randomID(),
      type: "note",
      noteType: "reminder",
      text: "Trigger: When ally in aura would",
      parentContext: null,
      parentNode: null,
    }
  ];

  await ChatMessage.create({
    type: "feature",
    speaker: ChatMessage.getSpeaker({ actor }),
    system: {
      name: "We All Suffer",
      class: "Oathsworn",
      description: `<p>Gain +2 max Wounds. When ally in aura would gain Wounds or fail save, suffer the effect instead and trigger Radiant Judgment.</p>`,
      featureType: "feature",
      isCritical: false,
      isMiss: false,
      attackType: "",
      attackDistance: 1,
      actorName: actor.name,
      actorType: actor.type,
      image: actor.img,
      permissions: 0,
      rollMode: 0,
      targets: [...game.user.targets].map(t => t.document.uuid),
      activation: {
      acquireTargetsFromTemplate: false,
      cost: {
        details: "",
        quantity: 1,
        type: "none",
        isReaction: false,
      },
      duration: {
        details: "",
        quantity: 1,
        type: "none",
      },
      effects: effects,
      showDescription: true,
      targets: {
        count: 1,
        restrictions: "",
        attackType: "",
        distance: 1,
      },
      template: { length: 1, radius: 1, shape: "", width: 1 },
    },
    },
  });
})();