(async () => {
  const actor = game.user.character || canvas.tokens.controlled[0]?.actor;
  if (!actor) return ui.notifications.warn("Select a character or token first.");
  if (actor.type !== "character") return ui.notifications.warn("This macro only works on player characters.");

  const system = actor.system;
  const level = system.classData.levels.length;
  const rollData = actor.getRollData();

  // --- Level Check ---
  if (level < 3) {
    return ui.notifications.warn(`${actor.name} must be at least level 3 to use Opportunistic Snark.`);
  }

  // --- Condition Check ---
  // No conditions to check.


  // --- Rolls & Effects ---


  const effects = [
    {
      id: foundry.utils.randomID(),
      type: "note",
      noteType: "general",
      text: "Reaction (enemy within Range 12 misses attack): Cast Vicious Mockery at them for double damage.",
      parentContext: null,
      parentNode: null,
    }
  ];

  await ChatMessage.create({
    type: "feature",
    speaker: ChatMessage.getSpeaker({ actor }),
    system: {
      name: "Opportunistic Snark",
      class: "Songweaver",
      description: `<p>Reaction (enemy within Range 12 misses attack): Cast Vicious Mockery at them for double damage.</p>`,
      featureType: "feature",
      isCritical: false,
      isMiss: false,
      attackType: "range",
      attackDistance: 12,
      actorName: actor.name,
      actorType: actor.type,
      image: actor.img,
      permissions: 0,
      rollMode: 0,
      targets: [...game.user.targets].map(t => t.document.uuid),
      activation: {
      acquireTargetsFromTemplate: false,
      cost: {
        details: "1 Reaction",
        quantity: 1,
        type: "reaction",
        isReaction: true,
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
        distance: 12,
      },
      template: { length: 1, radius: 1, shape: "", width: 1 },
    },
    },
  });
})();