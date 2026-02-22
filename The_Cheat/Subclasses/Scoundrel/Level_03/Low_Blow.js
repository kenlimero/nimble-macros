(async () => {
  const actor = game.user.character || canvas.tokens.controlled[0]?.actor;
  if (!actor) return ui.notifications.warn("Select a character or token first.");
  if (actor.type !== "character") return ui.notifications.warn("This macro only works on player characters.");

  const system = actor.system;
  const level = system.classData.levels.length;
  const rollData = actor.getRollData();

  // --- Level Check ---
  if (level < 3) {
    return ui.notifications.warn(`${actor.name} must be at least level 3 to use Low Blow.`);
  }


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
      type: "condition",
      condition: "Taunted",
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
      name: "Low Blow",
      class: "The Cheat",
      description: `<p>When you Sneak Attack, spend 2 additional actions to Incapacitate target for their next turn on failed STR save (DC 10+INT). Save or fail, they are Taunted by you until you drop to 0 HP.</p><p><strong>Strength Save DC:</strong> ${saveDC}</p>`,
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