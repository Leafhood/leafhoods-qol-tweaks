export function registerHandMonitor() {
    Hooks.on("preUpdateItem", (item, diff, options, userId) => {
        if (!game.settings.get("leafhoods-qol-tweaks", "enableHandMonitor")) return;
        
        if (options.swapAction) return true;
        if (!diff.system?.equipped || !item.actor) return true;

        const actor = item.actor;
        const newHandsHeld = diff.system.equipped.handsHeld ?? item.system.equipped.handsHeld;
        const newCarryType = diff.system.equipped.carryType ?? item.system.equipped.carryType;

        const isBuckler = (i) => i.slug === "buckler" || i.system.slug === "buckler";
        if (newCarryType !== "held" || (newHandsHeld || 0) === 0 || isBuckler(item)) return true;

        const currentlyHeld = actor.items.filter(i => 
            i.id !== item.id && 
            i.system.equipped?.carryType === "held" && 
            (i.system.equipped?.handsHeld || 0) > 0 &&
            !isBuckler(i)
        );

        const currentUsage = currentlyHeld.reduce((acc, i) => acc + (i.system.equipped.handsHeld || 0), 0);

        if (currentUsage + newHandsHeld > 2) {
            // Pass 'false' for isConsumableUsage
            showSwapDialog(actor, item, currentlyHeld, diff, false);
            return false; 
        }
        return true;
    });

    Hooks.on("preCreateChatMessage", (message, data, query, userId) => {
        if (!game.settings.get("leafhoods-qol-tweaks", "enableHandMonitor")) return;
        if (message.flags?.pf2e?.swapAction) return true;

        const item = message.item;
        if (!item || item.type !== "consumable") return true;

        const traits = item.system.traits.value;
        if (!traits.includes("potion") && !traits.includes("elixir")) return true;
        
        const isBuckler = (i) => i.slug === "buckler" || i.system.slug === "buckler";

        const actor = item.actor;
        const currentlyHeld = actor.items.filter(i => 
            i.system.equipped?.carryType === "held" && 
            (i.system.equipped?.handsHeld || 0) > 0 &&
            !isBuckler(i)
        );

        const handsUsed = currentlyHeld.reduce((acc, i) => acc + (i.system.equipped.handsHeld || 0), 0);

        // Potions require 1 free hand
        if (handsUsed > 1) {
            // Pass 'true' for isConsumableUsage
            showSwapDialog(actor, item, currentlyHeld, null, true);
            return false; 
        }
        return true;
    });
}
async function showSwapDialog(actor, newItem, heldItems, originalDiff = null, isConsumableUsage = false) {
    const newItemHands = isConsumableUsage ? 1 : (originalDiff?.system?.equipped?.handsHeld ?? newItem.system.equipped.handsHeld);
    const handLimit = 2;

    return new Promise((resolve) => {
        let content = `
            <style>
                .hand-row { display: grid; grid-template-columns: auto 1fr; gap: 10px; align-items: center; margin-bottom: 8px; border-bottom: 1px solid #ccc; padding-bottom: 5px; }
                .hand-options { display: flex; gap: 5px; }
                .hand-options label { font-size: 0.8em; display: flex; width:max-content; align-items: center; gap: 2px; cursor: pointer; border: 1px solid #444; padding: 2px 4px; border-radius: 3px; }
            </style>
            <p>${isConsumableUsage ? "No free hand to drink" : "Not enough hands for"} <b>${newItem.name}</b>.</p>
            <div id="hand-management-list">`;

        heldItems.forEach(i => {
            const h = i.system.equipped.handsHeld;
            content += `
                <div class="hand-row">
                    <span>${i.name} (${h}h)</span>
                    <div class="hand-options">
                        <label><input type="radio" name="mode-${i.id}" value="none" checked> Keep</label>
                        <label title="0 Actions"><input type="radio" name="mode-${i.id}" value="drop"> Drop <span class="pf2-icon">F</span></label>
                        <label title="1 Action"><input type="radio" name="mode-${i.id}" value="stow"> Stow  <span class="pf2-icon">1</span></label>
                        <label title="1 Action (Swap)"><input type="radio" name="mode-${i.id}" value="swap"> Swap  <span class="pf2-icon">1</span></label>
                        ${h === 2 ? `<label title="0 Actions"><input type="radio" name="mode-${i.id}" value="release"> Hold 1h  <span class="pf2-icon">F</span></label>` : ''}
                    </div>
                </div>`;
        });

        content += `</div><hr>
                    <div id="hand-calc-hint" style="font-weight:bold; text-align:center;">Checking hands...</div>
                    <div id="action-hint" style="font-style:italic; font-size:0.9em; text-align:center;">Cost: 1 Action</div>`;

        new Dialog({
            title: "Hand Management",
            content: content,
            buttons: {
                confirm: {
                    icon: '<i class="fas fa-check"></i>',
                    label: "Execute",
                    callback: async (html) => {
                        const updates = [];
                        let handsGained = 0;
                        let extraStows = 0;
                        let details = [];

                        for (const item of heldItems) {
                            const mode = html.find(`input[name="mode-${item.id}"]:checked`).val();
                            if (mode === "drop") {
                                updates.push({ _id: item.id, "system.equipped.carryType": "dropped", "system.equipped.handsHeld": 0 });
                                handsGained += item.system.equipped.handsHeld;
                                details.push(`Dropped ${item.name}`);
                            } else if (mode === "stow" || mode === "swap") {
                                updates.push({ _id: item.id, "system.equipped.carryType": "worn", "system.equipped.handsHeld": 0 });
                                handsGained += item.system.equipped.handsHeld;
                                if (mode === "stow") extraStows++;
                                details.push(`${mode === "stow" ? "Stowed" : "Swapped"} ${item.name}`);
                            } else if (mode === "release") {
                                updates.push({ _id: item.id, "system.equipped.handsHeld": 1 });
                                handsGained += 1;
                                details.push(`Released grip on ${item.name}`);
                            }
                        }

                        if (((heldItems.reduce((acc, i) => acc + i.system.equipped.handsHeld, 0)) - handsGained) + newItemHands > handLimit) {
                            ui.notifications.error("Insufficient hands freed.");
                            resolve(false);
                            return;
                        }

                        if (originalDiff) updates.push({ _id: newItem.id, ...originalDiff });
                        await actor.updateEmbeddedDocuments("Item", updates, { swapAction: true });

                        if (isConsumableUsage) {
                            await newItem.consume({ flags: { pf2e: { swapAction: true } } });
                        }

                        // Total cost = 1 (Interact/Swap) + 1 (Consume, if applicable) + extra stows
                        const totalActions = 1 + (isConsumableUsage ? 1 : 0) + extraStows;

                        ChatMessage.create({
                            user: game.user.id,
                            speaker: ChatMessage.getSpeaker({ actor }),
                            content: `
                                <div class="pf2e chat-card">
                                    <header class="card-header"><h3><span class="pf2-icon">${Math.min(totalActions, 3)}</span> ${isConsumableUsage ? 'Consumed' : 'Equipped'} ${newItem.name}</h3></header>
                                    <div class="card-content">
                                        <ul><li>${details.join("</li><li>")}</li>
                                        ${isConsumableUsage ? `<li>Consumed ${newItem.name}</li>` : ''}
                                        </ul>
                                    </div>
                                </div>`
                        });
                        resolve(true);
                    }
                },
                cancel: { label: "Cancel", callback: () => resolve(false) }
            },
            default: "confirm",
            close: () => resolve(false),
            render: (html) => {
                html.find('input').on('change', () => {
                    let stows = 0;
                    let gained = 0;
                    heldItems.forEach(i => {
                        const val = html.find(`input[name="mode-${i.id}"]:checked`).val();
                        if (val === "stow") { stows++; gained += i.system.equipped.handsHeld; }
                        else if (val === "swap" || val === "drop") gained += i.system.equipped.handsHeld;
                        else if (val === "release") gained += 1;
                    });
                    
                    const totalActions = 1 + (isConsumableUsage ? 1 : 0) + stows;
                    const free = (handLimit - heldItems.reduce((a,b)=>a+b.system.equipped.handsHeld, 0)) + gained;
                    html.find('#hand-calc-hint').text(`Hands Free: ${free} / Required: ${newItemHands}`);
                    let costText = `Cost: ${totalActions} Action(s) <span class="pf2-icon">${Math.min(totalActions, 3)}</span>`;
                    if(isConsumableUsage) {
                        costText = `Cost: ${totalActions-1} Action(s) + Consume action <span class="pf2-icon">${Math.min(totalActions, 3)}</span>`
                    }
                    html.find('#action-hint').html(costText);
                });
            }
        }, { width: 550 }).render(true);
    });
}