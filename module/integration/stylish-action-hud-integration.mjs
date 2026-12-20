/**
 * Decides whether the Stylish Action HUD may end a turn.
 * @param {FUCombat|null} combat
 * @param {FUCombatant} combatant
 * @param {User} user
 * @returns {'noCombat'|'notStarted'|'notActive'|'notOwner'|'end'}
 */
export function resolveHudEndTurn(combat, combatant, user) {
	if (!combat) return 'noCombat';
	const active = combat.system?.activeCombatant;
	if (!active) return 'notStarted';
	if (active !== combatant.id) return 'notActive';
	if (!user.isGM && !combatant.actor?.testUserPermission(user, 'OWNER')) return 'notOwner';
	return 'end';
}

const warnings = {
	notStarted: 'FU.HudEndTurnNotStarted',
	notActive: 'FU.HudEndTurnNotActive',
	notOwner: 'FU.HudEndTurnNotOwner',
};

/**
 * Replacement for stylishActionHUD.endTurn, which calls combat.nextTurn() and does not end turns in this system.
 */
async function endTurn(actorId, tokenId = null, sceneId = null) {
	const combat = game.combat;
	// Like the original: a token without a scene refers to the viewed scene
	const scene = sceneId ?? (tokenId ? canvas.scene?.id : null);
	const combatant = combat?.combatants.find((c) => c.actorId === actorId && (!tokenId || c.tokenId === tokenId) && (!scene || (c.sceneId ?? c.token?.parent?.id ?? combat.scene?.id) === scene));
	if (!combatant) return;
	const result = resolveHudEndTurn(combat, combatant, game.user);
	if (result === 'end') {
		await combat.endTurn(combatant);
	} else if (warnings[result]) {
		ui.notifications.warn(game.i18n.localize(warnings[result]));
	}
}

let initialized = false;

const initialize = function () {
	if (!initialized) {
		initialized = true;

		Hooks.once('ready', () => {
			if (game.modules.get('stylish-action-hud')?.active && window.stylishActionHUD) {
				window.stylishActionHUD.endTurn = endTurn;
			}
		});
	}
};

export const StylishActionHudIntegration = Object.freeze({
	initialize,
});
