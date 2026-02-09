import { registerHandMonitor } from "./scripts/hand-monitor.js";
import { registerItemInfos } from "./scripts/item-info.js";
import { registerTokenProne } from "./scripts/token-prone.js";
import { registerTokenProneOnDeath } from "./scripts/token-prone-on-death.js";
import { registerPreventDuplicateEffects } from "./scripts/prevent-duplicate-effects.js";
import { registerTreatWoundsLock } from "./scripts/treat-wounds-lock.js";
import { registerActionLock } from "./scripts/action-lock.js";

console.log("Leafhood's PF2e QOL tweaks: Initializing...");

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
        hint: "Checks if there's already identical effect on token, and doesn't add a duplicate in that case",
        scope: "world",
        config: true,
        type: Boolean,
        default: true
    });
    game.settings.register("leafhoods-qol-tweaks", "action-lock", {
        name: "Long action immobilazation",
        hint: "Adds immobilized to actions with 10min+ duration until in-world time has passed. Not for treat wounds, it's treated differently below.",
        scope: "world",
        config: true,
        type: Boolean,
        default: true
    });
    if (game.settings.get("leafhoods-qol-tweaks", "action-lock")) {
        game.settings.register("leafhoods-qol-tweaks", "action-lock-list", {
            name: "Action Lock Configuration",
            hint: "A JSON list of slugs and minutes. Example: { \"repair\": 10, \"refocus\": 10, \"identify-magic\": 10 }",
            scope: "world",
            config: true,
            type: String,
            default: '{ "repair": 10, "refocus": 10, "identify-magic": 10 }',
            inputMeta: {
                class: "large-text",
                rows: 10
            },
            textarea: true,
            onChange: value => { console.log("Action Lock List Updated", value) }
        });
    }
    
    game.settings.register("leafhoods-qol-tweaks", "treat-wounds-lock", {
        name: "Treat wounds immobilazation",
        hint: "Adds immobilized to treat wounds healer and patient until in-world time has passed",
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
    if (game.settings.get("leafhoods-qol-tweaks", "treat-wounds-lock")) registerTreatWoundsLock();
    if (game.settings.get("leafhoods-qol-tweaks", "action-lock")) registerActionLock();
});

console.log("Leafhood's PF2e QOL tweaks: Initialized!");