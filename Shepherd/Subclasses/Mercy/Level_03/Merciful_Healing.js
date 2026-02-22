(async () => {
  const actor = game.user.character || canvas.tokens.controlled[0]?.actor;
  if (!actor) return ui.notifications.warn("Select a character or token first.");
  if (actor.type !== "character") return ui.notifications.warn("This macro only works on player characters.");

  const system = actor.system;
  const level = system.classData.levels.length;
  const rollData = actor.getRollData();

  // --- Level Check ---
  if (level < 3) {
    return ui.notifications.warn(`${actor.name} must be at least level 3 to use Merciful Healing.`);
  }

  // --- Usage Limit: (1/round) ---
  const _usageKey = "nimble.usage.merciful_healing";
  const _maxUses = 1;
  const _currentUses = actor.getFlag("world", _usageKey) ?? 0;
  if (_currentUses >= _maxUses) {
    return ui.notifications.warn(`${actor.name}: Merciful Healing - no uses remaining ((1/round))`);
  }
  await actor.setFlag("world", _usageKey, _currentUses + 1);

  // --- Damage Rolls ---


  // --- Effects ---
  const effects = [
    {
      id: foundry.utils.randomID(),
      type: "note",
      noteType: "general",
      text: `When your effect heals a Dying creature, heal twice as much. (1/round) Lifebinding Spirit can act free while you are Dying.`,
      parentContext: null,
      parentNode: null,
    }
  ];

  await ChatMessage.create({
    type: "feature",
    speaker: ChatMessage.getSpeaker({ actor }),
    system: {
      name: "Merciful Healing",
      class: "Shepherd",
      description: `<p>When your effect heals a Dying creature, heal twice as much. (1/round) Lifebinding Spirit can act free while you are Dying.</p>`,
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