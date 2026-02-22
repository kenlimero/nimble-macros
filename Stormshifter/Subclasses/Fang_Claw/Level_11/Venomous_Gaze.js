(async () => {
  const actor = game.user.character || canvas.tokens.controlled[0]?.actor;
  if (!actor) return ui.notifications.warn("Select a character or token first.");
  if (actor.type !== "character") return ui.notifications.warn("This macro only works on player characters.");

  const system = actor.system;
  const level = system.classData.levels.length;
  const rollData = actor.getRollData();

  // --- Level Check ---
  if (level < 11) {
    return ui.notifications.warn(`${actor.name} must be at least level 11 to use Venomous Gaze.`);
  }

  // --- Usage Limit: (1/encounter) ---
  const _usageKey = "nimble.usage.venomous_gaze";
  const _maxUses = 1;
  const _currentUses = actor.getFlag("world", _usageKey) ?? 0;
  if (_currentUses >= _maxUses) {
    return ui.notifications.warn(`${actor.name}: Venomous Gaze - no uses remaining ((1/encounter))`);
  }
  await actor.setFlag("world", _usageKey, _currentUses + 1);

  // --- Mana Check ---
  const mana = system.resources.mana;
  if (mana.current < 1) {
    return ui.notifications.warn(`${actor.name} has no mana remaining!`);
  }

  // --- Mana Dialog ---
  const dialogResult = await new Promise((resolve) => {
    new foundry.applications.api.DialogV2({
      window: { title: "Venomous Gaze - Mana" },
      content: `<form>
    <div class="form-group">
      <label>Spend 2 mana? (current: ${mana.current})</label>
      <input type="number" name="mana" min="2" max="2" value="2" readonly/>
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
      name: "Venomous Gaze",
      class: "Stormshifter",
      description: `<p>(1/encounter) Action: Spend 2 mana to shift into Beast of Nightmares. Entice creature within 12 to move 2×WIL spaces closer on failed WIL save (repeat until saved). If same space, Sting for free.</p><p><strong>${manaSpent} mana</strong> spent. ${effectText}</p>`,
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
        details: "2 Mana",
        quantity: 2,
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
        attackType: "range",
        distance: 12,
      },
      template: { length: 1, radius: 1, shape: "", width: 1 },
    },
    },
  });
})();