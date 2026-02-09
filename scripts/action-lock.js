export function registerActionLock() {
    // 1. Register the Settings Menu

    Hooks.on("createChatMessage", async (message, options, userId) => {
        if (!game.user.isGM) return;

        let config;
        try {
            config = JSON.parse(game.settings.get("leafhoods-qol-tweaks", "action-lock-list"));
        } catch (e) { return; }

        const pf2eFlags = message.flags.pf2e;
        let durationMinutes = 0;
        let actionLabel = "";

        // 1. Check Slug (The technical name)
        const actionSlug = pf2eFlags?.context?.action;
        
        // 2. Check Flavor (The text humans see)
        // We clean the flavor text to make matching easier
        const flavorText = message.flavor ? message.flavor.toLowerCase() : "";

        for (const [key, value] of Object.entries(config)) {
            const cleanKey = key.toLowerCase().replace(/-/g, " "); // "identify-magic" -> "identify magic"
            
            if (actionSlug === key || flavorText.includes(cleanKey) || flavorText.includes(key.toLowerCase())) {
                durationMinutes = value;
                actionLabel = key;
                break;
            }
        }

        // 3. Apply Lock
        if (durationMinutes > 0) {
            const token = canvas.tokens.get(message.speaker.token);
            if (!token) return;

            await applyUniversalLock(token, durationMinutes, actionLabel);
            ui.notifications.info(`${token.name} locked for ${durationMinutes} minutes while: ${actionLabel}`);
        }
    });

    async function applyUniversalLock(token, minutes, actionName) {
        const effectData = {
            type: "effect",
            name: `Busy: ${actionName}`,
            img: "systems/pf2e/icons/spells/curse-of-lost-time.webp",
            system: {
                tokenIcon: { show: true },
                duration: { value: minutes, unit: "minutes", expiry: "turn-start" },
                description: { value: `Locked for ${minutes}m while performing ${actionName}.` }
            }
        };

        const existing = token.actor.items.filter(i => i.name.startsWith("Busy:"));
        if (existing.length > 0) await token.actor.deleteEmbeddedDocuments("Item", existing.map(e => e.id));

        await token.actor.createEmbeddedDocuments("Item", [effectData]);
        await token.document.update({ locked: true });
    }

    // 3. Automated Unlock
    Hooks.on("deleteItem", async (item, options, userId) => {
        if (item.name.startsWith("Busy:") && item.type === "effect") {
            const actor = item.parent;
            for (let t of actor.getActiveTokens()) {
                await t.document.update({ locked: false });
            }
        }
    });
}