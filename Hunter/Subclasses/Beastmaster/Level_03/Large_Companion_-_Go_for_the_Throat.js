(async () => {
  const actor = game.user.character || canvas.tokens.controlled[0]?.actor;
  if (!actor) return ui.notifications.warn("Select a character or token first.");
  if (actor.type !== "character") return ui.notifications.warn("This macro only works on player characters.");

  const system = actor.system;
  const level = system.classData.levels.length;
  const rollData = actor.getRollData();

  // --- Level Check ---
  if (level < 3) {
    return ui.notifications.warn(`${actor.name} must be at least level 3 to use Large Companion - Go for the Throat!.`);
  }

  // --- Usage Limit: (1/encounter) ---
  const _usageKey = "nimble.usage.large_companion_-_go_for_the_throat";
  const _maxUses = 1;
  const _currentUses = actor.getFlag("world", _usageKey) ?? 0;
  if (_currentUses >= _maxUses) {
    return ui.notifications.warn(`${actor.name}: Large Companion - Go for the Throat! - no uses remaining ((1/encounter))`);
  }
  await actor.setFlag("world", _usageKey, _currentUses + 1);

  // --- Damage Rolls ---
  const roll = new Roll("1d12", rollData);
  await roll.evaluate();
  const diceDetail = roll.dice.map(d => `${d.number}d${d.faces} [${d.values.join(", ")}]`).join(" + ");

  // --- Effects ---
  const effects = [
    {
      id: foundry.utils.randomID(),
      type: "damage",
      damageType: "physical",
      formula: "1d12",
      canCrit: true,
      canMiss: true,
      roll: roll.toJSON(),
      parentContext: null,
      parentNode: null,
    }
  ];

  await ChatMessage.create({
    type: "feature",
    speaker: ChatMessage.getSpeaker({ actor }),
    system: {
      name: "Large Companion - Go for the Throat!",
      class: "Hunter",
      description: `<p>(1/encounter) 2 TotH, 2 actions: Companion attacks quarry for 1d12+(4×LVL) (ignoring armor). If killed, deal half to another within Reach 4. Level 11: 2/encounter.</p><p><strong>Damage:</strong> ${diceDetail} = <strong>${roll.total}</strong></p>`,
      featureType: "feature",
      isCritical: false,
      isMiss: false,
      attackType: "range",
      attackDistance: 4,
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
        attackType: "range",
        distance: 4,
      },
      template: { length: 1, radius: 1, shape: "", width: 1 },
    },
    },
    rolls: [roll.toJSON()],
  });
})();