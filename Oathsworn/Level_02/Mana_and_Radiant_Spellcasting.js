(async () => {
  const actor = game.user.character || canvas.tokens.controlled[0]?.actor;
  if (!actor) return ui.notifications.warn("Select a character or token first.");
  if (actor.type !== "character") return ui.notifications.warn("This macro only works on player characters.");

  const system = actor.system;
  const level = system.classData.levels.length;
  const rollData = actor.getRollData();

  // --- Level Check ---
  if (level < 2) {
    return ui.notifications.warn(`${actor.name} must be at least level 2 to use Mana and Radiant Spellcasting.`);
  }

  // --- Stat Extraction ---


  // --- Pool Calculation ---
  const poolValue = 0;
  const formulaDisplay = "Mana and Radiant Spellcasting";
  const currentResource = system.resources.mana.current;

  // --- Effects ---
  const effects = [{
    id: foundry.utils.randomID(),
    type: "note",
    noteType: "general",
    text: `Pool: ${poolValue} (${formulaDisplay})`,
    parentContext: null,
    parentNode: null,
  }];

  await ChatMessage.create({
    type: "feature",
    speaker: ChatMessage.getSpeaker({ actor }),
    system: {
      name: "Mana and Radiant Spellcasting",
      class: "Oathsworn",
      description: `<p>Know Radiant cantrips/tier 1. Mana = WIL+LVL.</p><p><strong>Pool:</strong> ${poolValue} | <strong>Current Mana:</strong> ${currentResource}</p>`,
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