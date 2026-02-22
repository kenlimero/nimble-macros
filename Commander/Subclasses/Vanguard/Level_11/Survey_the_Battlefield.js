(async () => {
  const actor = game.user.character || canvas.tokens.controlled[0]?.actor;
  if (!actor) return ui.notifications.warn("Select a character or token first.");
  if (actor.type !== "character") return ui.notifications.warn("This macro only works on player characters.");

  const system = actor.system;
  const level = system.classData.levels.length;
  const rollData = actor.getRollData();

  // --- Level Check ---
  if (level < 11) {
    return ui.notifications.warn(`${actor.name} must be at least level 11 to use Survey the Battlefield.`);
  }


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
      name: "Survey the Battlefield",
      class: "Commander",
      description: `<p>When you roll Initiative, regain 1 use of Coordinated Strike. +1 max Combat Dice.</p><p><strong>Combat Die:</strong> ${diceDetail} = <strong>${roll.total}</strong></p>`,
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