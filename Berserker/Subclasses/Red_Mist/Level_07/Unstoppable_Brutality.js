(async () => {
  const actor = game.user.character || canvas.tokens.controlled[0]?.actor;
  if (!actor) return ui.notifications.warn("Select a character or token first.");
  if (actor.type !== "character") return ui.notifications.warn("This macro only works on player characters.");

  const system = actor.system;
  const level = system.classData.levels.length;
  const rollData = actor.getRollData();

  // --- Level Check ---
  if (level < 7) {
    return ui.notifications.warn(`${actor.name} must be at least level 7 to use Unstoppable Brutality.`);
  }

  // --- Condition Check ---
  // Condition: While Raging
  const _conditionMet = await new Promise((resolve) => {
    new foundry.applications.api.DialogV2({
      window: { title: "While Raging" },
      content: `<p>Is the condition met?</p><p><strong>While Raging</strong></p>`,
      buttons: [{
        action: "yes",
        label: "Yes",
        callback: () => resolve(true),
        default: true,
      }, {
        action: "no",
        label: "No",
        callback: () => resolve(false),
      }],
    }).render({ force: true });
  });
  if (!_conditionMet) {
    return ui.notifications.info("Condition not met -- ability cancelled.");
  }


  // --- Rolls & Effects ---


  const effects = [
    {
      id: foundry.utils.randomID(),
      type: "note",
      noteType: "reminder",
      text: "Trigger: While Raging",
      parentContext: null,
      parentNode: null,
    }
  ];

  await ChatMessage.create({
    type: "feature",
    speaker: ChatMessage.getSpeaker({ actor }),
    system: {
      name: "Unstoppable Brutality",
      class: "Berserker",
      description: `<p>While Raging, you may gain 1 Wound to reroll any attack or save.</p>`,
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