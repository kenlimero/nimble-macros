(async () => {
  const actor = game.user.character || canvas.tokens.controlled[0]?.actor;
  if (!actor) return ui.notifications.warn("Select a character or token first.");
  if (actor.type !== "character") return ui.notifications.warn("This macro only works on player characters.");

  const system = actor.system;
  const level = system.classData.levels.length;
  const rollData = actor.getRollData();

  // --- Level Check ---
  if (level < 11) {
    return ui.notifications.warn(`${actor.name} must be at least level 11 to use Primordial Force.`);
  }

  await ChatMessage.create({
    type: "feature",
    speaker: ChatMessage.getSpeaker({ actor }),
    system: {
      name: "Primordial Force",
      class: "Stormshifter",
      description: `<p>Spending 2+ mana grants: Ice=WIL temp HP, Lightning=+WIL damage, Radiant=heal WIL HP within 6, Wind=fly speed this turn and move 6 free.</p>`,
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
      effects: [
      {
            "id": foundry.utils.randomID(),
            "type": "note",
            "noteType": "flavor",
            "text": "Spending 2+ mana grants: Ice=WIL temp HP, Lightning=+WIL damage, Radiant=heal WIL HP within 6, Wind=fly speed this turn and move 6 free.",
            "parentContext": null,
            "parentNode": null
      }
],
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