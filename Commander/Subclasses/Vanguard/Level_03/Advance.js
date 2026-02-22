(async () => {
  const actor = game.user.character || canvas.tokens.controlled[0]?.actor;
  if (!actor) return ui.notifications.warn("Select a character or token first.");
  if (actor.type !== "character") return ui.notifications.warn("This macro only works on player characters.");

  const system = actor.system;
  const level = system.classData.levels.length;
  const rollData = actor.getRollData();

  // --- Level Check ---
  if (level < 3) {
    return ui.notifications.warn(`${actor.name} must be at least level 3 to use Advance!.`);
  }

  // --- Condition Check ---
  // Condition: After moving toward an enemy
  const _conditionMet = await new Promise((resolve) => {
    new foundry.applications.api.DialogV2({
      window: { title: "After moving toward an enemy" },
      content: `<p>Is the condition met?</p><p><strong>After moving toward an enemy</strong></p>`,
      buttons: [{
        action: "yes",
        label: "Yes",
        callback: () => resolve(true),
        default: true,
      }, {
        action: "no",
        label: "No",
        callback: () => resolve(false),
      }],
    }).render({ force: true });
  });
  if (!_conditionMet) {
    return ui.notifications.info("Condition not met -- ability cancelled.");
  }

  // Trigger: on first melee attack (reminder -- verify manually)
  // This ability triggers: "on first melee attack"

  // --- Usage Limit: (1/round) ---
  const _usageKey = "nimble.usage.advance";
  const _maxUses = 1;
  const _currentUses = actor.getFlag("world", _usageKey) ?? 0;
  if (_currentUses >= _maxUses) {
    return ui.notifications.warn(`${actor.name}: Advance! - no uses remaining ((1/round))`);
  }
  await actor.setFlag("world", _usageKey, _currentUses + 1);

  // --- Rolls & Effects ---


  const effects = [
    {
      id: foundry.utils.randomID(),
      type: "note",
      noteType: "reminder",
      text: "Trigger: After moving toward an enemy",
      parentContext: null,
      parentNode: null,
    },
    {
      id: foundry.utils.randomID(),
      type: "note",
      noteType: "reminder",
      text: "Trigger: on first melee attack",
      parentContext: null,
      parentNode: null,
    }
  ];

  await ChatMessage.create({
    type: "feature",
    speaker: ChatMessage.getSpeaker({ actor }),
    system: {
      name: "Advance!",
      class: "Commander",
      description: `<p>(1/round) After moving toward an enemy, gain advantage on first melee attack. With Coordinated Strike, you and allies within 12 can first move up to half speed for free.</p>`,
      featureType: "feature",
      isCritical: false,
      isMiss: false,
      attackType: "range",
      attackDistance: 12,
      actorName: actor.name,
      actorType: actor.type,
      image: actor.img,
      permissions: 0,
      rollMode: 0,
      targets: [...game.user.targets].map(t => t.document.uuid),
      activation: {
      acquireTargetsFromTemplate: false,
      cost: {
        details: "Free",
        quantity: 0,
        type: "free",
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
        distance: 12,
      },
      template: { length: 1, radius: 1, shape: "", width: 1 },
    },
    },
  });
})();