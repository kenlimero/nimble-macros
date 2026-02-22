(async () => {
  const actor = game.user.character || canvas.tokens.controlled[0]?.actor;
  if (!actor) return ui.notifications.warn("Select a character or token first.");
  if (actor.type !== "character") return ui.notifications.warn("This macro only works on player characters.");

  const system = actor.system;
  const level = system.classData.levels.length;
  const rollData = actor.getRollData();

  // --- Level Check ---
  if (level < 10) {
    return ui.notifications.warn(`${actor.name} must be at least level 10 to use Veteran Stalker.`);
  }

  // --- Condition Check ---
  // Condition: when first Bloodied
  const maxHP = system.attributes.hp.max;
  const currentHP = system.attributes.hp.value;
  if (currentHP > Math.floor(maxHP / 2)) {
    return ui.notifications.warn(`${actor.name} is not Bloodied (HP ${currentHP}/${maxHP}).`);
  }


  // --- Rolls & Effects ---


  const effects = [
    {
      id: foundry.utils.randomID(),
      type: "note",
      noteType: "reminder",
      text: "Trigger: when first Bloodied",
      parentContext: null,
      parentNode: null,
    },
    {
      id: foundry.utils.randomID(),
      type: "condition",
      condition: "Bloodied",
      parentContext: null,
      parentNode: null,
    }
  ];

  await ChatMessage.create({
    type: "feature",
    speaker: ChatMessage.getSpeaker({ actor }),
    system: {
      name: "Veteran Stalker",
      class: "Hunter",
      description: `<p>Gain TotH charge when first Bloodied and for each Wound.</p>`,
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