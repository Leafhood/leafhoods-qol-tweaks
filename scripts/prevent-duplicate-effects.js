export function registerPreventDuplicateEffects() {
    // Use a global variable (on the window object) to track active creation "locks"
    window.pf2eEffectLocks = window.pf2eEffectLocks || new Set();

    Hooks.on("preCreateItem", (item, data, options, userId) => {
        if (game.user.id !== userId) return true;
        if (!game.user.isGM) return;
        if (item.type !== "effect" || !item.parent) return true;

        const actor = item.parent;
        const newSlug = item.system.slug || data.system?.slug;

        if (!newSlug) return true;

        // Create a unique key for this specific actor and this specific effect slug
        const lockKey = `${actor.id}-${newSlug}`;

        // 1. Check if actor already has the effect in their sheet
        const alreadyHasEffect = actor.itemTypes.effect.some(e => e.system.slug === newSlug);

        // 2. Check if a "lock" exists (meaning another instance is currently being processed)
        const isLocked = window.pf2eEffectLocks.has(lockKey);

        if (alreadyHasEffect || isLocked) {
            // Only show notification for the first block to avoid spam
            if (!isLocked) {
                ui.notifications.warn(`${actor.name} already has the ${item.name} effect.`);
            }
            return false; 
        }

        // 3. Place a lock and set it to expire after 500ms
        window.pf2eEffectLocks.add(lockKey);
        
        setTimeout(() => {
            window.pf2eEffectLocks.delete(lockKey);
        }, 500);

        return true;
    });
}