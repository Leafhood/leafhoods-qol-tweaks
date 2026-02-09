export function registerTokenProne() {
    Hooks.on('applyTokenStatusEffect', async(token, statusId, active) => {
        if (!game.settings.get("leafhoods-qol-tweaks", "token-rotate-on-prone")) return;
        if (!game.user.isGM) return;
        if (statusId === 'prone') {
            if (token.actor) {
                const hasProne = token.actor.items.some(item => 
                    item.type === 'condition' && 
                    item.slug === 'prone'
                );
                const newRotation = hasProne ? -90 : 0;
                const update = {
                        _id: token.id,
                        rotation: newRotation,
                        lockRotation: false
                };

                token.document.update(update);
            }
        }
    });
}