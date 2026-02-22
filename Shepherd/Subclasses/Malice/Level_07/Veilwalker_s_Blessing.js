(async () => {
  const actor = game.user.character || canvas.tokens.controlled[0]?.actor;
  if (!actor) return ui.notifications.warn("Select a character or token first.");
  if (actor.type !== "character") return ui.notifications.warn("This macro only works on player characters.");

  const system = actor.system;
  const level = system.classData.levels.length;
  const rollData = actor.getRollData();

  // --- Level Check ---
  if (level < 7) {
    return ui.notifications.warn(`${actor.name} must be at least level 7 to use Veilwalker's Blessing.`);
  }

  // --- Usage Limit: (1/Safe Rest) ---
  const _usageKey = "nimble.usage.veilwalker_s_blessing";
  const _maxUses = 1;
  const _currentUses = actor.getFlag("world", _usageKey) ?? 0;
  if (_currentUses >= _maxUses) {
    return ui.notifications.warn(`${actor.name}: Veilwalker's Blessing - no uses remaining ((1/Safe Rest))`);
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
      condition: "Bloodied",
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
    savingThrowType: "strength",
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
      name: "Veilwalker\'s Blessing",
      class: "Shepherd",
      description: `<p>(1/Safe Rest) Reaction (would drop to 0 HP): Drop to 1 HP, force enemy within 6 to make STR save. Fail: Bloodied, or if already Bloodied, drop to 0 HP.</p><p><strong>Strength Save DC:</strong> ${saveDC}</p>`,
      featureType: "feature",
      isCritical: false,
      isMiss: false,
      attackType: "range",
      attackDistance: 6,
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
        attackType: "range",
        distance: 6,
      },
      template: { length: 1, radius: 1, shape: "", width: 1 },
    },
    },
  });
})();