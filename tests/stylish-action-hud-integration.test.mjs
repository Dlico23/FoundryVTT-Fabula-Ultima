import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { resolveHudEndTurn } from '../module/integration/stylish-action-hud-integration.mjs';

const gm = { isGM: true };
const player = { isGM: false };
const makeCombatant = (owner = true) => ({
	id: 'c1',
	actorId: 'a1',
	tokenId: 't1',
	sceneId: 's1',
	actor: { testUserPermission: () => owner },
});
const makeCombat = (activeCombatant, combatant) => ({
	system: { activeCombatant },
	combatants: [combatant],
	endTurn: vi.fn(),
	nextTurn: vi.fn(),
});

describe('resolveHudEndTurn', () => {
	it('returns noCombat without a combat', () => {
		expect(resolveHudEndTurn(null, makeCombatant(), gm)).toBe('noCombat');
	});

	it.each([null, undefined])('returns notStarted when activeCombatant is %s', (active) => {
		expect(resolveHudEndTurn(makeCombat(active, makeCombatant()), makeCombatant(), gm)).toBe('notStarted');
	});

	it('returns notActive when another combatant is active', () => {
		expect(resolveHudEndTurn(makeCombat('c2', makeCombatant()), makeCombatant(), gm)).toBe('notActive');
	});

	it('returns notOwner for a non-GM without ownership', () => {
		const combatant = makeCombatant(false);
		expect(resolveHudEndTurn(makeCombat('c1', combatant), combatant, player)).toBe('notOwner');
	});

	it('returns end for the owner and for the GM', () => {
		const combatant = makeCombatant(false);
		expect(resolveHudEndTurn(makeCombat('c1', combatant), combatant, gm)).toBe('end');
		const owned = makeCombatant(true);
		expect(resolveHudEndTurn(makeCombat('c1', owned), owned, player)).toBe('end');
	});
});

describe('StylishActionHudIntegration.initialize', () => {
	let ready;
	let original;
	let combat;
	let combatant;

	beforeEach(() => {
		vi.resetModules();
		ready = undefined;
		original = vi.fn();
		combatant = makeCombatant();
		combat = makeCombat('c1', combatant);
		globalThis.Hooks = { once: vi.fn((name, cb) => (ready = cb)) };
		globalThis.window = { stylishActionHUD: { endTurn: original } };
		globalThis.ui = { notifications: { warn: vi.fn() } };
		globalThis.canvas = { scene: { id: 's1' } };
		globalThis.game = {
			i18n: { localize: (k) => k },
			user: player,
			combat,
			modules: { get: () => ({ active: true }) },
		};
	});

	afterEach(() => {
		delete globalThis.Hooks;
		delete globalThis.window;
		delete globalThis.ui;
		delete globalThis.canvas;
		delete globalThis.game;
	});

	const init = async () => {
		const mod = await import('../module/integration/stylish-action-hud-integration.mjs');
		mod.StylishActionHudIntegration.initialize();
		ready();
	};

	it('does not replace endTurn when the module is inactive', async () => {
		game.modules.get = () => ({ active: false });
		await init();
		expect(window.stylishActionHUD.endTurn).toBe(original);
	});

	it('ends the turn through combat.endTurn, never nextTurn', async () => {
		await init();
		expect(window.stylishActionHUD.endTurn).not.toBe(original);
		await window.stylishActionHUD.endTurn('a1', 't1', 's1');
		expect(combat.endTurn).toHaveBeenCalledWith(combatant);
		expect(combat.nextTurn).not.toHaveBeenCalled();
	});

	it('matches a token on the viewed scene by default and ignores a token of another scene', async () => {
		await init();
		await window.stylishActionHUD.endTurn('a1', 't1');
		expect(combat.endTurn).toHaveBeenCalledTimes(1);
		await window.stylishActionHUD.endTurn('a1', 't1', 's2');
		await window.stylishActionHUD.endTurn('a1', 'null', 'null');
		expect(combat.endTurn).toHaveBeenCalledTimes(1);
	});

	it.each([
		['notStarted', () => (combat.system.activeCombatant = null), 'FU.HudEndTurnNotStarted'],
		['notActive', () => (combat.system.activeCombatant = 'c2'), 'FU.HudEndTurnNotActive'],
		['notOwner', () => (combatant.actor.testUserPermission = () => false), 'FU.HudEndTurnNotOwner'],
	])('warns and skips endTurn on %s', async (_name, setup, key) => {
		setup();
		await init();
		await window.stylishActionHUD.endTurn('a1', 't1');
		expect(ui.notifications.warn).toHaveBeenCalledWith(key);
		expect(combat.endTurn).not.toHaveBeenCalled();
	});
});
