(async () => {
  const actor = game.user.character || canvas.tokens.controlled[0]?.actor;
  if (!actor) return ui.notifications.warn("Select a character or token first.");
  if (actor.type !== "character") return ui.notifications.warn("This macro only works on player characters.");

  const system = actor.system;
  const level = system.classData.levels.length;
  const rollData = actor.getRollData();

  // --- Level Check ---
  if (level < 3) {
    return ui.notifications.warn(`${actor.name} must be at least level 3 to use Bonescythe.`);
  }


  // --- Damage Rolls ---
  const roll = new Roll("2d12", rollData);
  await roll.evaluate();
  const diceDetail = roll.dice.map(d => `${d.number}d${d.faces} [${d.values.join(", ")}]`).join(" + ");

  const roll1 = new Roll("1d12", rollData);
  await roll1.evaluate();
  const diceDetail1 = roll1.dice.map(d => `${d.number}d${d.faces} [${d.values.join(", ")}]`).join(" + ");

  // --- Effects ---
  const effects = [
    {
      id: foundry.utils.randomID(),
      type: "damage",
      damageType: "necrotic",
      formula: "2d12",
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
      formula: "1d12",
      canCrit: true,
      canMiss: true,
      roll: roll1.toJSON(),
      parentContext: null,
      parentNode: null,
    }
  ];

  await ChatMessage.create({
    type: "feature",
    speaker: ChatMessage.getSpeaker({ actor }),
    system: {
      name: "Bonescythe",
      class: "Shadowmancer",
      description: `<p>Action: Summon Bonescythe melee weapon: 2d12 slashing+DEX necrotic (Reach 2). Shatters after hit or combat ends. +1d12 every 5 levels. Invocations affect it.</p><p><strong>Damage:</strong> ${[diceDetail, diceDetail1].join(" + ")} = <strong>${roll.total + roll1.total}</strong></p>`,
      featureType: "feature",
      isCritical: false,
      isMiss: false,
      attackType: "range",
      attackDistance: 2,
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
        attackType: "range",
        distance: 2,
      },
      template: { length: 1, radius: 1, shape: "", width: 1 },
    },
    },
    rolls: [roll.toJSON(), roll1.toJSON()],
  });
})();