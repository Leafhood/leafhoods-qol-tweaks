export function registerItemInfos() {    
    Hooks.on("renderCharacterSheetPF2e", (app, html) => {
        if (!game.settings.get("leafhoods-qol-tweaks", "showItemInfo")) return;
        try {
            injectStats(app, html);
        } catch(error) {
            console.warn("Failed to inject info into character sheet");
        }
    });

    Hooks.on("renderLootSheetPF2e", (app, html) => {
        if (!game.settings.get("leafhoods-qol-tweaks", "showItemInfo")) return;
        try {
            injectStats(app, html);
        } catch(error) {
            console.warn("Failed to inject info into loot sheet");
        }
    });

    Hooks.on("renderCreatureSheetPF2e", (app, html) => {
        if (!game.settings.get("leafhoods-qol-tweaks", "showItemInfo")) return;
        try {
            injectStats(app, html);
        } catch(error) {
            console.warn("Failed to inject info into creature sheet");
        }
    });
}

const injectStats = (app, html) => {
    const itemRows = html.find(".inventory-list .items li");
    
    itemRows.each((i, li) => {
        const id = li.dataset.itemId;
        const item = app.actor.items.get(id);
        
        if (!item) return;

        const nameElement = $(li).find(".item-name .name");
        
        if (nameElement.find(".item-inventory-stats").length > 0) return;

        let label = "";

        if (item.type === "weapon") {
            const dmg = item.system.damage;
            if (dmg && dmg.dice > 0) {
                const type = dmg.damageType ? dmg.damageType.charAt(0).toUpperCase() : "";
                let hands = "";
                var handUsage = item.system.usage.hands;
                if(handUsage > 1) {
                    hands = ` ${handUsage}H`;
                }
                var dice = dmg.dice;
                var die = dmg.die;
                if(dice == null || die == null) {
                    dice = "";
                    die = "";
                }
                label = `(${dice}${die}${type}${hands})`;
            }
        } else if (item.type === "armor") {
            const ac = item.system.acBonus;
            label = `(AC +${ac})`;
        } else if (item.type === "shield") {
            const ac = item.system.acBonus || 0;
            const hardness = item.system.hardness || 0;
            label = `(AC +${ac}, Hrd ${hardness})`;
        } 
        if (label) {
            nameElement.append(`<span class="item-inventory-stats" style="margin-left: 5px; font-size: 0.85em; opacity: 0.7; font-weight: 400;">${label}</span>`);
        } 
        else if (item.type === "consumable" && (item.system.category === "wand" || item.system.category === "scroll")) {
            const spellData = item.system.spell; 
            if (spellData && $(li).find(".wand-spell-link").length === 0) {
                const spellLink = `
                    <p class="wand-spell-link">
                        <a class="content-link" 
                            draggable="true" 
                            data-link="" 
                            data-uuid="${spellData._stats.compendiumSource}" 
                            data-id="${spellData._id || id}" 
                            data-type="Item" 
                            data-pack="${spellData.pack || ""}" 
                            data-tooltip="Item" 
                            data-tooltip-text="Spell Item">
                            <i class="fa-solid fa-sparkles" inert=""></i>${spellData.name}
                        </a>
                    </p>`;
                nameElement.append(spellLink);
            }
        }
    });
};
