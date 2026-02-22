(async () => {
  const actor = game.user.character || canvas.tokens.controlled[0]?.actor;
  if (!actor) return ui.notifications.warn("Select a character or token first.");
  if (actor.type !== "character") return ui.notifications.warn("This macro only works on player characters.");

  const system = actor.system;
  const level = system.classData.levels.length;
  const rollData = actor.getRollData();

  // --- Level Check ---
  if (level < 1) {
    return ui.notifications.warn(`${actor.name} must be at least level 1 to use Rage.`);
  }

  // --- Usage Limit: (1/turn) ---
  const _usageKey = "nimble.usage.rage";
  const _maxUses = 1;
  const _currentUses = actor.getFlag("world", _usageKey) ?? 0;
  if (_currentUses >= _maxUses) {
    return ui.notifications.warn(`${actor.name}: Rage - no uses remaining ((1/turn))`);
  }
  await actor.setFlag("world", _usageKey, _currentUses + 1);

  // --- Dice Pool Progression ---
  // Fury Die face progression: d4 -> d6 (6) -> d8 (9) -> d10 (13) -> d12 (17)
  const faceProgression = [
    { minLevel: 17, faces: 12 },
    { minLevel: 13, faces: 10 },
    { minLevel: 9, faces: 8 },
    { minLevel: 6, faces: 6 },
    { minLevel: 1, faces: 4 }
  ];
  const dieFaces = faceProgression.find(f => level >= f.minLevel)?.faces ?? 4;

  // Dice count progression
  const countProgression = [
    { minLevel: 5, count: 2 },
    { minLevel: 1, count: 1 }
  ];
  const diceCount = countProgression.find(c => level >= c.minLevel)?.count ?? 1;

  // --- Roll ---
  const formula = `${diceCount}d${dieFaces}`;
  const roll = new Roll(formula, rollData);
  await roll.evaluate();

  const diceDetail = roll.dice.map(d => `${d.number}d${d.faces} [${d.values.join(", ")}]`).join(" + ");

  // --- Effects ---
  const effects = [{
    id: foundry.utils.randomID(),
    type: "damage",
    damageType: "physical",
    formula: formula,
    canCrit: false,
    canMiss: false,
    roll: roll.toJSON(),
    parentContext: null,
    parentNode: null,
  }];

  await ChatMessage.create({
    type: "feature",
    speaker: ChatMessage.getSpeaker({ actor }),
    system: {
      name: "Rage",
      class: "Berserker",
      description: `<p>(1/turn) Action: Roll a Fury Die (1d4) and set it aside. Add it to every STR attack you make. Max of KEY Fury Dice; lost when Rage ends.</p><p><strong>Fury Die:</strong> ${diceDetail} = <strong>${roll.total}</strong></p>`,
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
        details: "1 Action",
        quantity: 1,
        type: "action",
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