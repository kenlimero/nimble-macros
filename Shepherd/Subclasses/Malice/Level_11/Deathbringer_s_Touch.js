(async () => {
  const actor = game.user.character || canvas.tokens.controlled[0]?.actor;
  if (!actor) return ui.notifications.warn("Select a character or token first.");
  if (actor.type !== "character") return ui.notifications.warn("This macro only works on player characters.");

  const system = actor.system;
  const level = system.classData.levels.length;
  const rollData = actor.getRollData();

  // --- Level Check ---
  if (level < 11) {
    return ui.notifications.warn(`${actor.name} must be at least level 11 to use Deathbringer's Touch.`);
  }

  await ChatMessage.create({
    type: "feature",
    speaker: ChatMessage.getSpeaker({ actor }),
    system: {
      name: "Deathbringer\'s Touch",
      class: "Shepherd",
      description: `<p>First melee attack each round against Bloodied creature is automatic crit. Lifebinding Spirit deals +STR damage.</p>`,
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
            "text": "First melee attack each round against Bloodied creature is automatic crit. Lifebinding Spirit deals +STR damage.",
            "parentContext": null,
            "parentNode": null
      },
      {
            "id": foundry.utils.randomID(),
            "type": "condition",
            "condition": "Bloodied",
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