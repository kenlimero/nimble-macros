(async () => {
  const actor = game.user.character || canvas.tokens.controlled[0]?.actor;
  if (!actor) return ui.notifications.warn("Select a character or token first.");
  if (actor.type !== "character") return ui.notifications.warn("This macro only works on player characters.");

  const system = actor.system;
  const level = system.classData.levels.length;
  const rollData = actor.getRollData();

  // --- Level Check ---
  if (level < 1) {
    return ui.notifications.warn(`${actor.name} must be at least level 1 to use Sneak Attack.`);
  }

  // --- Usage Limit: (1/turn) ---
  const _usageKey = "nimble.usage.sneak_attack";
  const _maxUses = 1;
  const _currentUses = actor.getFlag("world", _usageKey) ?? 0;
  if (_currentUses >= _maxUses) {
    return ui.notifications.warn(`${actor.name}: Sneak Attack - no uses remaining ((1/turn))`);
  }
  await actor.setFlag("world", _usageKey, _currentUses + 1);

  // --- Evolution Tiers (highest level first) ---
  const tiers = [
    { minLevel: 17, formula: "3d20" },
    { minLevel: 15, formula: "2d20" },
    { minLevel: 11, formula: "2d12" },
    { minLevel: 9, formula: "2d10" },
    { minLevel: 7, formula: "2d8" },
    { minLevel: 3, formula: "1d8" },
    { minLevel: 1, formula: "1d6" }
  ];

  const currentTier = tiers.find(t => level >= t.minLevel);
  if (!currentTier) {
    return ui.notifications.warn("No matching tier found for current level.");
  }

  // --- Roll ---
  const roll = new Roll(currentTier.formula, rollData);
  await roll.evaluate();

  const diceDetail = roll.dice.map(d => `${d.number}d${d.faces} [${d.values.join(", ")}]`).join(" + ");

  // --- Effects ---
  const effects = [{
    id: foundry.utils.randomID(),
    type: "damage",
    damageType: "physical",
    formula: currentTier.formula,
      canCrit: true,
      canMiss: true,
    roll: roll.toJSON(),
    parentContext: null,
    parentNode: null,
  }];

  await ChatMessage.create({
    type: "feature",
    speaker: ChatMessage.getSpeaker({ actor }),
    system: {
      name: "Sneak Attack",
      class: "The Cheat",
      description: `<p>(1/turn) When you crit, deal +1d6 damage.</p><p><strong>Damage:</strong> ${diceDetail} = <strong>${roll.total}</strong></p>`,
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
    rolls: [roll.toJSON()],
  });
})();