(async () => {
  const actor = game.user.character || canvas.tokens.controlled[0]?.actor;
  if (!actor) return ui.notifications.warn("Select a character or token first.");
  if (actor.type !== "character") return ui.notifications.warn("This macro only works on player characters.");

  const system = actor.system;
  const level = system.classData.levels.length;
  const rollData = actor.getRollData();

  // --- Level Check ---
  if (level < 4) {
    return ui.notifications.warn(`${actor.name} must be at least level 4 to use Fit for Any Battlefield.`);
  }

  // --- Usage Limit: (1/atk) ---
  const _usageKey = "nimble.usage.fit_for_any_battlefield";
  const _maxUses = 1;
  const _currentUses = actor.getFlag("world", _usageKey) ?? 0;
  if (_currentUses >= _maxUses) {
    return ui.notifications.warn(`${actor.name}: Fit for Any Battlefield - no uses remaining ((1/atk))`);
  }
  await actor.setFlag("world", _usageKey, _currentUses + 1);

  // --- Dice Pool Roll ---
  const formula = "1d4";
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
      name: "Fit for Any Battlefield",
      class: "Commander",
      description: `<p>Choose Combat Tactic. Roll Initiative: gain STR Combat Dice (d6). (1/atk) Expend for maneuver.</p><p><strong>Combat Die:</strong> ${diceDetail} = <strong>${roll.total}</strong></p>`,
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