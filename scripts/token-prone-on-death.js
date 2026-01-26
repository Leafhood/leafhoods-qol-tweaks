export function registerTokenProneOnDeath() {
    Hooks.on("updateActor", async (actor, update, options, userId) => {
        if (!game.settings.get("leafhoods-qol-tweaks", "token-prone-on-death")) return;
        
        if (game.user.id !== userId) return;
        if (!game.user.isGM) return;
        

        const hpUpdate = getProperty(update, "system.attributes.hp.value");
        if (hpUpdate === undefined) return;

        if (hpUpdate <= 0) {
            const isProne = actor.hasCondition("prone");
            if (!isProne) {
                await actor.toggleCondition("prone");
            }
        }
    });
}