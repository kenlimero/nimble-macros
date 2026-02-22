(async () => {
  const actor = game.user.character || canvas.tokens.controlled[0]?.actor;
  if (!actor) return ui.notifications.warn("Select a character or token first.");
  if (actor.type !== "character") return ui.notifications.warn("This macro only works on player characters.");

  const system = actor.system;
  const level = system.classData.levels.length;
  const rollData = actor.getRollData();

  // --- Level Check ---
  if (level < 7) {
    return ui.notifications.warn(`${actor.name} must be at least level 7 to use Cunning Strike.`);
  }

  // --- Usage Limit: (2/encounter) ---
  const _usageKey = "nimble.usage.cunning_strike";
  const _maxUses = 2;
  const _currentUses = actor.getFlag("world", _usageKey) ?? 0;
  if (_currentUses >= _maxUses) {
    return ui.notifications.warn(`${actor.name}: Cunning Strike - no uses remaining ((2/encounter))`);
  }
  await actor.setFlag("world", _usageKey, _currentUses + 1);

  // --- Save DC Computation ---
  const dcRoll = new Roll("10 + @intelligence", rollData);
  await dcRoll.evaluate();
  const saveDC = dcRoll.total;

  // --- Damage Rolls ---
  // No damage rolls for this save.

  // --- On-Fail Effects ---
  const failEffects = [
    {
      id: foundry.utils.randomID(),
      type: "note",
      noteType: "general",
      text: "Effect on failed save",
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
      name: "Cunning Strike",
      class: "The Cheat",
      description: `<p>(2/encounter) When you land a Sneak Attack, force target to make STR save (DC 10+INT). On failure, Sneak Attack dice deal max damage (if saved, regain 1 use).</p><p><strong>Strength Save DC:</strong> ${saveDC}</p>`,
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