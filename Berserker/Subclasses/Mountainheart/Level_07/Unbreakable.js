(async () => {
  const actor = game.user.character || canvas.tokens.controlled[0]?.actor;
  if (!actor) return ui.notifications.warn("Select a character or token first.");
  if (actor.type !== "character") return ui.notifications.warn("This macro only works on player characters.");

  const system = actor.system;
  const level = system.classData.levels.length;
  const rollData = actor.getRollData();

  // --- Level Check ---
  if (level < 7) {
    return ui.notifications.warn(`${actor.name} must be at least level 7 to use Unbreakable.`);
  }

  // --- Condition Check ---
  // Condition: While Raging
  const _conditionMet = await new Promise((resolve) => {
    new foundry.applications.api.DialogV2({
      window: { title: "While Raging" },
      content: `<p>Is the condition met?</p><p><strong>While Raging</strong></p>`,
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

  // Condition: if you would
  const _conditionMet = await new Promise((resolve) => {
    new foundry.applications.api.DialogV2({
      window: { title: "if you would" },
      content: `<p>Is the condition met?</p><p><strong>if you would</strong></p>`,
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

  // --- Usage Limit: (1/encounter) ---
  const _usageKey = "nimble.usage.unbreakable";
  const _maxUses = 1;
  const _currentUses = actor.getFlag("world", _usageKey) ?? 0;
  if (_currentUses >= _maxUses) {
    return ui.notifications.warn(`${actor.name}: Unbreakable - no uses remaining ((1/encounter))`);
  }
  await actor.setFlag("world", _usageKey, _currentUses + 1);

  // --- Rolls & Effects ---


  const effects = [
    {
      id: foundry.utils.randomID(),
      type: "note",
      noteType: "reminder",
      text: "Trigger: While Raging",
      parentContext: null,
      parentNode: null,
    },
    {
      id: foundry.utils.randomID(),
      type: "note",
      noteType: "reminder",
      text: "Trigger: if you would",
      parentContext: null,
      parentNode: null,
    }
  ];

  await ChatMessage.create({
    type: "feature",
    speaker: ChatMessage.getSpeaker({ actor }),
    system: {
      name: "Unbreakable",
      class: "Berserker",
      description: `<p>(1/encounter) While Raging, if you would suffer your last Wound or other negative condition of your choice, you don't.</p>`,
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