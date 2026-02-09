export function registerTreatWoundsLock() {
    Hooks.on("createChatMessage", async (message, options, userId) => {
        if (game.user.id !== userId) return;
        
        // Ignore non-rolls and Medicine Checks (D20s)
        if (!message.isRoll || message.rolls[0]?.dice[0]?.faces === 20) return;

        const pf2eFlags = message.flags.pf2e;
        const isHealingRoll = message.flavor?.includes("Treat Wounds") || 
                             pf2eFlags?.context?.options?.includes("action:treat-wounds");

        if (!isHealingRoll) return;

        const medic = canvas.tokens.get(message.speaker.token);
        const targetToken = Array.from(game.user.targets)[0] || 
                            canvas.tokens.placeables.find(t => t.actor?.id === pf2eFlags?.context?.target?.actor);

        if (!medic || !targetToken) return;

        const initialHealing = message.rolls[0].total;
        const hp = targetToken.actor.system.attributes.hp;

        if (hp.value < hp.max) {
            new Dialog({
                title: "Extended Treatment",
                content: `<p style="text-align:center"><strong>${targetToken.name}</strong> still needs healing.<br>Initial: <strong>${initialHealing} HP</strong>. Continue for 1 hour?</p>`,
                buttons: {
                    yes: {
                        icon: '<i class="fas fa-plus-circle"></i>',
                        label: "1 Hour (Double)",
                        callback: async () => {
                            await applyLock([medic, targetToken], 1, "hours");
                            
                            // MODIFIED: Manipulating the JSON directly to bypass validation errors
                            const rollJSON = message.rolls[0].toJSON();
                            rollJSON.total = initialHealing * 2;
                            rollJSON.evaluated = true; // Crucial for Foundry validation

                            // Update the flavor and the roll array simultaneously
                            await message.update({
                                flavor: message.flavor + " <br><strong>(Extended to 1 Hour - Healing Doubled)</strong>",
                                rolls: [JSON.stringify(rollJSON)] 
                            });
                        }
                    },
                    no: {
                        icon: '<i class="fas fa-clock"></i>',
                        label: "10 Minutes",
                        callback: () => applyLock([medic, targetToken], 10, "minutes")
                    }
                },
                default: "no"
            }).render(true);
        } else {
            await applyLock([medic, targetToken], 10, "minutes");
        }
    });

    async function applyLock(tokens, value, unit) {
        const effectData = {
            type: "effect",
            name: "Busy: Treat Wounds",
            img: "systems/pf2e/icons/spells/curse-of-lost-time.webp",
            system: {
                tokenIcon: { show: true },
                duration: { value, unit, expiry: "turn-start" },
                description: { value: `Busy with medical care for ${value} ${unit}.` }
            }
        };

        for (let token of tokens) {
            const existing = token.actor.items.filter(i => i.name === "Busy: Treat wounds");
            if (existing.length > 0) await token.actor.deleteEmbeddedDocuments("Item", existing.map(e => e.id));

            await token.actor.createEmbeddedDocuments("Item", [effectData]);
            await token.document.update({ locked: true });
        }
    }

    Hooks.on("deleteItem", async (item, options, userId) => {
        if (item.name === "Busy: Treat Wounds" && item.type === "effect") {
            const actor = item.parent;
            for (let t of actor.getActiveTokens()) {
                await t.document.update({ locked: false });
            }
        }
    });
}