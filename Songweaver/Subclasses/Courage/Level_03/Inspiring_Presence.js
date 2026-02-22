(async () => {
  const actor = game.user.character || canvas.tokens.controlled[0]?.actor;
  if (!actor) return ui.notifications.warn("Select a character or token first.");
  if (actor.type !== "character") return ui.notifications.warn("This macro only works on player characters.");

  const system = actor.system;
  const level = system.classData.levels.length;
  const rollData = actor.getRollData();

  // --- Level Check ---
  if (level < 3) {
    return ui.notifications.warn(`${actor.name} must be at least level 3 to use Inspiring Presence.`);
  }

  // --- Condition Check ---
  // Trigger: When you use Songweaver's Inspiration (reminder -- verify manually)
  // This ability triggers: "When you use Songweaver\'s Inspiration"


  // --- Rolls & Effects ---


  const effects = [
    {
      id: foundry.utils.randomID(),
      type: "note",
      noteType: "reminder",
      text: "Trigger: When you use Songweaver\'s Inspiration",
      parentContext: null,
      parentNode: null,
    }
  ];

  await ChatMessage.create({
    type: "feature",
    speaker: ChatMessage.getSpeaker({ actor }),
    system: {
      name: "Inspiring Presence",
      class: "Songweaver",
      description: `<p>When you use Songweaver's Inspiration, allies within 12 who can hear you gain WIL temp HP.</p>`,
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
        distance: 12,
      },
      template: { length: 1, radius: 1, shape: "", width: 1 },
    },
    },
  });
})();