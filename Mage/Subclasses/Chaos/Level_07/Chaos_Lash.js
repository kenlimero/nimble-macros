(async () => {
  const actor = game.user.character || canvas.tokens.controlled[0]?.actor;
  if (!actor) return ui.notifications.warn("Select a character or token first.");
  if (actor.type !== "character") return ui.notifications.warn("This macro only works on player characters.");

  const system = actor.system;
  const level = system.classData.levels.length;
  const rollData = actor.getRollData();

  // --- Level Check ---
  if (level < 7) {
    return ui.notifications.warn(`${actor.name} must be at least level 7 to use Chaos Lash.`);
  }

  // --- Usage Limit: (1/encounter) ---
  const _usageKey = "nimble.usage.chaos_lash";
  const _maxUses = 1;
  const _currentUses = actor.getFlag("world", _usageKey) ?? 0;
  if (_currentUses >= _maxUses) {
    return ui.notifications.warn(`${actor.name}: Chaos Lash - no uses remaining ((1/encounter))`);
  }
  await actor.setFlag("world", _usageKey, _currentUses + 1);

  // --- Save DC Computation ---
  const dcRoll = new Roll("10 + @key", rollData);
  await dcRoll.evaluate();
  const saveDC = dcRoll.total;

  // --- Damage Rolls ---
  // No damage rolls for this save.

  // --- On-Fail Effects ---
  const failEffects = [
    {
      id: foundry.utils.randomID(),
      type: "condition",
      condition: "Prone",
      parentContext: null,
      parentNode: null,
    }
  ];

  // --- On-Pass Effects ---
  const passEffects = [

  ];

  // --- Saving Throw Node ---
  const saveNode = {
    id: foundry.utils.randomID(),
    type: "savingThrow",
    saveDC: saveDC,
    savingThrowType: "will",
    on: {
      failedSave: failEffects,
      ...(passEffects.length > 0 ? { passedSave: passEffects } : {}),
    },
    parentContext: null,
    parentNode: null,
  };

  const effects = [saveNode];

  await ChatMessage.create({
    type: "feature",
    speaker: ChatMessage.getSpeaker({ actor }),
    system: {
      name: "Chaos Lash",
      class: "Mage",
      description: `<p>(1/encounter) Reaction (enemy moves adjacent): Push them back 2 spaces, on failed WIL save also knocked Prone. Invoke Chaos.</p><p><strong>Will Save DC:</strong> ${saveDC}</p>`,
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
        details: "1 Reaction",
        quantity: 1,
        type: "reaction",
        isReaction: true,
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