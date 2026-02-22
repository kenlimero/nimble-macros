(async () => {
  const actor = game.user.character || canvas.tokens.controlled[0]?.actor;
  if (!actor) return ui.notifications.warn("Select a character or token first.");
  if (actor.type !== "character") return ui.notifications.warn("This macro only works on player characters.");

  const system = actor.system;
  const level = system.classData.levels.length;
  const rollData = actor.getRollData();

  // --- Level Check ---
  if (level < 2) {
    return ui.notifications.warn(`${actor.name} must be at least level 2 to use Lifebinding Spirit.`);
  }


  // --- Damage Rolls ---


  // --- Effects ---
  const effects = [
    {
      id: foundry.utils.randomID(),
      type: "note",
      noteType: "general",
      text: `Tier 1 Radiant. Summon spirit companion. Action: attacks or heals 1d6+WIL within Reach 4.`,
      parentContext: null,
      parentNode: null,
    }
  ];

  await ChatMessage.create({
    type: "feature",
    speaker: ChatMessage.getSpeaker({ actor }),
    system: {
      name: "Lifebinding Spirit",
      class: "Shepherd",
      description: `<p>Tier 1 Radiant. Summon spirit companion. Action: attacks or heals 1d6+WIL within Reach 4.</p>`,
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
        distance: 4,
      },
      template: { length: 1, radius: 1, shape: "", width: 1 },
    },
    },
  });
})();