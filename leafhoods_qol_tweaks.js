import { registerHandMonitor } from "./scripts/hand-monitor.js";
import { registerItemInfos } from "./scripts/item-info.js";
import { registerTokenProne } from "./scripts/token-prone.js";

console.log("Leafhood's QOL tweaks: Initializing...");

Hooks.once("init", () => {
    game.settings.register("leafhoods-qol-tweaks", "showItemInfo", {
        name: "Enable weapon/armor extra info",
        hint: "Adds damage / AC / hardness values / spell links to items in sheets",
        scope: "world",
        config: true,
        type: Boolean,
        default: true
    });
    game.settings.register("leafhoods-qol-tweaks", "enableHandMonitor", {
        name: "Enable Hand Usage Monitor",
        hint: "Prevents equipping items if hand capacity is exceeded and prompts for a swap.",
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
        default: false
    });
    
    if (game.settings.get("leafhoods-qol-tweaks", "enableHandMonitor")) registerHandMonitor();
    if (game.settings.get("leafhoods-qol-tweaks", "showItemInfo")) registerItemInfos();
    if (game.settings.get("leafhoods-qol-tweaks", "token-rotate-on-prone")) registerTokenProne();
});

console.log("Leafhood's QOL tweaks: Initialized!");