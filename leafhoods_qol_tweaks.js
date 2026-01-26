import { registerHandMonitor } from "./scripts/hand-monitor.js";
import { registerItemInfos } from "./scripts/item-info.js";
import { registerTokenProne } from "./scripts/token-prone.js";
import { registerTokenProneOnDeath } from "./scripts/token-prone-on-death.js";
import { registerPreventDuplicateEffects } from "./scripts/prevent-duplicate-effects.js";

console.log("Leafhood's QOL tweaks: Initializing...");

Hooks.once("init", () => {
    game.settings.register("leafhoods-qol-tweaks", "showItemInfo", {
        name: "Enable equipment extra infos",
        hint: "Adds damage / AC / hardness values / spell links to items in sheets",
        scope: "world",
        config: true,
        type: Boolean,
        default: true
    });
    game.settings.register("leafhoods-qol-tweaks", "enableHandMonitor", {
        name: "Enable hand usage monitoring",
        hint: "Prevents equipping items if hand capacity is exceeded and prompts for what to do.",
        scope: "world",
        config: true,
        type: Boolean,
        default: true
    });
    game.settings.register("leafhoods-qol-tweaks", "token-rotate-on-prone", {
        name: "Rotate token 90º when prone",
        hint: "Turns to token 'on its back' when it is prone. Disable if using top-down style tokens.",
        scope: "world",
        config: true,
        type: Boolean,
        default: true
    });
    game.settings.register("leafhoods-qol-tweaks", "token-prone-on-death", {
        name: "Set token prone when HP is 0",
        hint: "Works wonders with 'Rotate token 90º when prone' above",
        scope: "world",
        config: true,
        type: Boolean,
        default: true
    });
    game.settings.register("leafhoods-qol-tweaks", "prevent-duplicate-effects", {
        name: "Prevents duplicate effects on tokens",
        hint: "Simple",
        scope: "world",
        config: true,
        type: Boolean,
        default: true
    });
    
    if (game.settings.get("leafhoods-qol-tweaks", "enableHandMonitor")) registerHandMonitor();
    if (game.settings.get("leafhoods-qol-tweaks", "showItemInfo")) registerItemInfos();
    if (game.settings.get("leafhoods-qol-tweaks", "token-rotate-on-prone")) registerTokenProne();
    if (game.settings.get("leafhoods-qol-tweaks", "token-prone-on-death")) registerTokenProneOnDeath();
    if (game.settings.get("leafhoods-qol-tweaks", "prevent-duplicate-effects")) registerPreventDuplicateEffects();
});

console.log("Leafhood's QOL tweaks: Initialized!");