(async () => {
  const actor = game.user.character || canvas.tokens.controlled[0]?.actor;
  if (!actor) return ui.notifications.warn("Select a character or token first.");
  if (actor.type !== "character") return ui.notifications.warn("This macro only works on player characters.");

  const system = actor.system;
  const level = system.classData.levels.length;
  const rollData = actor.getRollData();

  // --- Level Check ---
  if (level < 6) {
    return ui.notifications.warn(`${actor.name} must be at least level 6 to use Versatile Bowmaster.`);
  }


  // --- Damage Rolls ---
  const roll = new Roll("2d4", rollData);
  await roll.evaluate();
  const diceDetail = roll.dice.map(d => `${d.number}d${d.faces} [${d.values.join(", ")}]`).join(" + ");

  const roll1 = new Roll("1d8", rollData);
  await roll1.evaluate();
  const diceDetail1 = roll1.dice.map(d => `${d.number}d${d.faces} [${d.values.join(", ")}]`).join(" + ");

  const roll2 = new Roll("2d8", rollData);
  await roll2.evaluate();
  const diceDetail2 = roll2.dice.map(d => `${d.number}d${d.faces} [${d.values.join(", ")}]`).join(" + ");

  const roll3 = new Roll("4d4", rollData);
  await roll3.evaluate();
  const diceDetail3 = roll3.dice.map(d => `${d.number}d${d.faces} [${d.values.join(", ")}]`).join(" + ");

  // --- Effects ---
  const effects = [
    {
      id: foundry.utils.randomID(),
      type: "damage",
      damageType: "physical",
      formula: "2d4",
      canCrit: true,
      canMiss: true,
      roll: roll.toJSON(),
      parentContext: null,
      parentNode: null,
    },
    {
      id: foundry.utils.randomID(),
      type: "damage",
      damageType: "physical",
      formula: "1d8",
      canCrit: true,
      canMiss: true,
      roll: roll1.toJSON(),
      parentContext: null,
      parentNode: null,
    },
    {
      id: foundry.utils.randomID(),
      type: "damage",
      damageType: "physical",
      formula: "2d8",
      canCrit: true,
      canMiss: true,
      roll: roll2.toJSON(),
      parentContext: null,
      parentNode: null,
    },
    {
      id: foundry.utils.randomID(),
      type: "damage",
      damageType: "physical",
      formula: "4d4",
      canCrit: true,
      canMiss: true,
      roll: roll3.toJSON(),
      parentContext: null,
      parentNode: null,
    }
  ];

  await ChatMessage.create({
    type: "feature",
    speaker: ChatMessage.getSpeaker({ actor }),
    system: {
      name: "Versatile Bowmaster",
      class: "Hunter",
      description: `<p>Longbow: 2d4 instead of 1d8. Crossbow: 2d8 instead of 4d4.</p><p><strong>Damage:</strong> ${[diceDetail, diceDetail1, diceDetail2, diceDetail3].join(" + ")} = <strong>${roll.total + roll1.total + roll2.total + roll3.total}</strong></p>`,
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
    rolls: [roll.toJSON(), roll1.toJSON(), roll2.toJSON(), roll3.toJSON()],
  });
})();