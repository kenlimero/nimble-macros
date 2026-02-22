(async () => {
  const actor = game.user.character || canvas.tokens.controlled[0]?.actor;
  if (!actor) return ui.notifications.warn("Select a character or token first.");
  if (actor.type !== "character") return ui.notifications.warn("This macro only works on player characters.");

  const system = actor.system;
  const level = system.classData.levels.length;
  const rollData = actor.getRollData();

  // --- Level Check ---
  if (level < 4) {
    return ui.notifications.warn(`${actor.name} must be at least level 4 to use Enduring Rage.`);
  }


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
      condition: "Dying",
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
      name: "Enduring Rage",
      class: "Berserker",
      description: `<p>While Dying, Rage automatically, have max 2 actions, ignore STR saves for attacks.</p><p><strong>Strength Save DC:</strong> ${saveDC}</p>`,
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