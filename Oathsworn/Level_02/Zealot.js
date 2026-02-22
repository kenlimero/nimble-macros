(async () => {
  const actor = game.user.character || canvas.tokens.controlled[0]?.actor;
  if (!actor) return ui.notifications.warn("Select a character or token first.");
  if (actor.type !== "character") return ui.notifications.warn("This macro only works on player characters.");

  const system = actor.system;
  const level = system.classData.levels.length;
  const rollData = actor.getRollData();

  // --- Level Check ---
  if (level < 2) {
    return ui.notifications.warn(`${actor.name} must be at least level 2 to use Zealot.`);
  }


  // --- Mana Check ---
  const mana = system.resources.mana;
  if (mana.current < 1) {
    return ui.notifications.warn(`${actor.name} has no mana remaining!`);
  }

  // --- Mana Dialog ---
  const dialogResult = await new Promise((resolve) => {
    new foundry.applications.api.DialogV2({
      window: { title: "Zealot - Mana" },
      content: `<form>
    <div class="form-group">
      <label>Mana to spend (current: ${mana.current}):</label>
      <input type="number" name="mana" min="1" max="${mana.current}" value="1"/>
    </div>
  </form>`,
      buttons: [{
        action: "use",
        label: "Use",
        callback: (event, button) => {
          const form = button.closest(".dialog-v2").querySelector("form");
          const manaInput = form.querySelector('[name="mana"]');
          const manaVal = parseInt(manaInput.value) || 1;
          resolve({ mana: manaVal });
        },
        default: true,
      }, {
        action: "cancel",
        label: "Cancel",
        callback: () => resolve(null),
      }],
    }).render({ force: true });
  });

  if (!dialogResult) return;
  const manaSpent = Math.min(dialogResult.mana, mana.current);

  if (manaSpent < 1) {
    return ui.notifications.warn("Must spend at least 1 mana.");
  }

  // --- Deduct Mana ---
  await actor.update({ "system.resources.mana.current": mana.current - manaSpent });

  // --- Effect Computation ---
  const effectText = `${manaSpent} mana spent`;


  // --- Effects ---
  const effects = [{
      id: foundry.utils.randomID(),
      type: "note",
      noteType: "general",
      text: `${manaSpent} mana spent`,
      parentContext: null,
      parentNode: null,
    }];

  await ChatMessage.create({
    type: "feature",
    speaker: ChatMessage.getSpeaker({ actor }),
    system: {
      name: "Zealot",
      class: "Oathsworn",
      description: `<p>Melee attack: spend mana for +5 radiant or -1 armor step per mana.</p><p><strong>${manaSpent} mana</strong> spent. ${effectText}</p>`,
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
        details: "Variable Mana",
        quantity: 1,
        type: "mana",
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