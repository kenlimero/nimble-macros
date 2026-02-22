(async () => {
  const actor = game.user.character || canvas.tokens.controlled[0]?.actor;
  if (!actor) return ui.notifications.warn("Select a character or token first.");
  if (actor.type !== "character") return ui.notifications.warn("This macro only works on player characters.");

  const system = actor.system;
  const level = system.classData.levels.length;
  const rollData = actor.getRollData();

  // --- Level Check ---
  if (level < 11) {
    return ui.notifications.warn(`${actor.name} must be at least level 11 to use Chain Reaction.`);
  }

  // --- Condition Check ---
  // Trigger: On crit (reminder -- verify manually)
  // This ability triggers: "On crit"

  // --- Usage Limit: (1/turn) ---
  const _usageKey = "nimble.usage.chain_reaction";
  const _maxUses = 1;
  const _currentUses = actor.getFlag("world", _usageKey) ?? 0;
  if (_currentUses >= _maxUses) {
    return ui.notifications.warn(`${actor.name}: Chain Reaction - no uses remaining ((1/turn))`);
  }
  await actor.setFlag("world", _usageKey, _currentUses + 1);

  // --- Rolls & Effects ---


  const effects = [
    {
      id: foundry.utils.randomID(),
      type: "note",
      noteType: "reminder",
      text: "Trigger: On crit",
      parentContext: null,
      parentNode: null,
    }
  ];

  await ChatMessage.create({
    type: "feature",
    speaker: ChatMessage.getSpeaker({ actor }),
    system: {
      name: "Chain Reaction",
      class: "Zephyr",
      description: `<p>(1/turn) On crit, deal STR+Wounds fire damage to creatures within 2 spaces of target. Repeat targeting creatures not yet damaged within 2 spaces of any damaged.</p>`,
      featureType: "feature",
      isCritical: false,
      isMiss: false,
      attackType: "range",
      attackDistance: 2,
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
        attackType: "range",
        distance: 2,
      },
      template: { length: 1, radius: 1, shape: "", width: 1 },
    },
    },
  });
})();