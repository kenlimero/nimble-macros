# Nimble RPG - Generated Macros

Generated on: 2026-02-16T00:03:23.791Z
Total macros: 242
Evolution groups consolidated: 37 tiers merged

## Usage Instructions

### Installing a Macro in FoundryVTT

1. Open FoundryVTT and navigate to your world.
2. Go to the **Macros** tab in the sidebar (or press the macro bar at the bottom).
3. Click **Create Macro**.
4. Set the type to **Script**.
5. Copy the contents of the `.js` file and paste it into the macro body.
6. Name the macro (suggested: the ability name).
7. Save and drag it to your macro bar for quick access.

### Prerequisites

- **Nimble FoundryVTT System** must be installed and active.
- Each macro requires a **selected token** or an **assigned character** (`game.user.character`).
- The character must meet the **minimum level** for the ability.

### How Macros Work

Each macro:
1. Validates that an actor is selected and meets the level requirement.
2. Checks usage limits if applicable (tracked via world flags).
3. Rolls dice or computes values as needed.
4. Posts a `ChatMessage` of type `feature` with the ability details and effects.

### Evolving Abilities

Some abilities evolve across multiple levels (e.g., Sneak Attack, Rage).
These are consolidated into a **single adaptive macro** that automatically
selects the correct tier based on the character's current level.

### Resetting Usage Limits

Usage limits (e.g., 1/encounter, 2xWIL/Safe Rest) are tracked with world flags.
To reset them:
```js
// Reset all usage flags for a character
const actor = game.user.character;
const flags = actor.flags.world || {};
for (const key of Object.keys(flags)) {
  if (key.startsWith("nimble.usage.")) {
    await actor.unsetFlag("world", key);
  }
}
ui.notifications.info(`Usage limits reset for ${actor.name}.`);
```

## Directory Structure

```
generated_macros/
  Berserker/
    Level_01/
    Level_02/
    ...
    Subclasses/
      <SubclassName>/
        Level_03/
    _class_info.json
  The_Cheat/
    Level_01/
    Level_02/
    ...
    Subclasses/
      <SubclassName>/
        Level_03/
    _class_info.json
  Commander/
    Level_01/
    Level_02/
    ...
    Subclasses/
      <SubclassName>/
        Level_03/
    _class_info.json
  Hunter/
    Level_01/
    Level_02/
    ...
    Subclasses/
      <SubclassName>/
        Level_03/
    _class_info.json
  Mage/
    Level_01/
    Level_02/
    ...
    Subclasses/
      <SubclassName>/
        Level_03/
    _class_info.json
  Oathsworn/
    Level_01/
    Level_02/
    ...
    Subclasses/
      <SubclassName>/
        Level_03/
    _class_info.json
  Shadowmancer/
    Level_01/
    Level_02/
    ...
    Subclasses/
      <SubclassName>/
        Level_03/
    _class_info.json
  Shepherd/
    Level_01/
    Level_02/
    ...
    Subclasses/
      <SubclassName>/
        Level_03/
    _class_info.json
  Songweaver/
    Level_01/
    Level_02/
    ...
    Subclasses/
      <SubclassName>/
        Level_03/
    _class_info.json
  Stormshifter/
    Level_01/
    Level_02/
    ...
    Subclasses/
      <SubclassName>/
        Level_03/
    _class_info.json
  Zephyr/
    Level_01/
    Level_02/
    ...
    Subclasses/
      <SubclassName>/
        Level_03/
    _class_info.json
  README.md
```

## Classes

### Berserker
- **Key Stats:** STR, DEX
- **Macros generated:** 18

### The Cheat
- **Key Stats:** DEX, INT
- **Macros generated:** 18

### Commander
- **Key Stats:** STR, INT
- **Macros generated:** 21

### Hunter
- **Key Stats:** DEX, WIL
- **Macros generated:** 38

### Mage
- **Key Stats:** INT, WIL
- **Macros generated:** 18

### Oathsworn
- **Key Stats:** STR, WIL
- **Macros generated:** 24

### Shadowmancer
- **Key Stats:** INT, DEX
- **Macros generated:** 27

### Shepherd
- **Key Stats:** WIL, STR
- **Macros generated:** 18

### Songweaver
- **Key Stats:** WIL, INT
- **Macros generated:** 19

### Stormshifter
- **Key Stats:** WIL, DEX
- **Macros generated:** 22

### Zephyr
- **Key Stats:** DEX, STR
- **Macros generated:** 19

## Evolution Groups

### Rage (Berserker)
- **Type:** effect
- **Tiers:** 2
- **Progression:** Level 1: 1d4, Level 5: 2

### Intensifying Fury (Berserker)
- **Type:** effect
- **Tiers:** 5
- **Progression:** Level 2: tier 1, Level 6: d6, Level 9: d8, Level 13: d10, Level 17: d12

### Sneak Attack (The Cheat)
- **Type:** mixed
- **Tiers:** 7
- **Progression:** Level 1: 1d6, Level 3: 1d8, Level 7: 2d8, Level 9: 2d10, Level 11: 2d12, Level 15: 2d20, Level 17: 3d20

### Twist the Blade (The Cheat)
- **Type:** effect
- **Tiers:** 2
- **Progression:** Level 5: tier 1, Level 13: tier 2

### Deep Knowledge (Commander)
- **Type:** effect
- **Tiers:** 4
- **Progression:** Level 3: tier 1, Level 7: tier 2, Level 11: tier 3, Level 15: tier 4

### Combat Tactics (Commander)
- **Type:** dice_size
- **Tiers:** 4
- **Progression:** Level 5: d8, Level 9: d10, Level 13: d12, Level 17: d20

### Master Commander (Commander)
- **Type:** effect
- **Tiers:** 4
- **Progression:** Level 5: tier 1, Level 9: +1 use, Level 13: +1 use, Level 17: +1 use

### Weapon Mastery (Commander)
- **Type:** effect
- **Tiers:** 2
- **Progression:** Level 6: tier 1, Level 14: tier 3

### Elemental Surge (Mage)
- **Type:** effect
- **Tiers:** 3
- **Progression:** Level 5: tier 1, Level 10: 1d4, Level 17: 2d4

### Radiant Judgment (Oathsworn)
- **Type:** effect
- **Tiers:** 6
- **Progression:** Level 1: 2d6, Level 3: tier 2, Level 5: tier 3, Level 8: tier 4, Level 10: tier 5, Level 14: tier 6

### Direbeast Form (Stormshifter)
- **Type:** effect
- **Tiers:** 3
- **Progression:** Level 2: tier 1, Level 3: tier 2, Level 5: tier 3

### Stormborn (Stormshifter)
- **Type:** effect
- **Tiers:** 2
- **Progression:** Level 8: tier 1, Level 13: tier 2

### Master of Forms (Stormshifter)
- **Type:** effect
- **Tiers:** 2
- **Progression:** Level 11: tier 1, Level 15: +2

### Iron Defense (Zephyr)
- **Type:** effect
- **Tiers:** 2
- **Progression:** Level 1: tier 1, Level 13: tier 2

### Swift Feet (Zephyr)
- **Type:** effect
- **Tiers:** 2
- **Progression:** Level 2: +2, Level 9: +2

### Unyielding Resolve (Zephyr)
- **Type:** effect
- **Tiers:** 3
- **Progression:** Level 4: tier 1, Level 10: tier 2, Level 17: tier 3

## Type Distribution

| Type | Count |
|------|-------|
| CONDITIONAL | 63 |
| PASSIVE | 52 |
| BUFF | 43 |
| CHOICE | 15 |
| HEALING | 14 |
| DICE_POOL | 12 |
| ATTACK_DAMAGE | 11 |
| SUMMON | 9 |
| SAVING_THROW | 6 |
| RESOURCE_POOL | 6 |
| DICE_POOL_EVOLVING | 5 |
| SPELL_WITH_MANA | 4 |
| ATTACK_DAMAGE_EVOLVING | 1 |
| MOVEMENT | 1 |

---

*Generated by the Nimble RPG Macro Generator*