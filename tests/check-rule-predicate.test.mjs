import { describe, expect, it, vi } from 'vitest';

let difficulty = null;

vi.mock('../module/helpers/system-utils.mjs', () => ({ systemTemplatePath: (path) => path }));
vi.mock('../module/helpers/config.mjs', () => ({ FU: {} }));
vi.mock('../module/hooks.mjs', () => ({ FUHooks: { RENDER_CHECK_EVENT: 'render', PERFORM_CHECK_EVENT: 'perform' } }));
vi.mock('../module/checks/check-configuration.mjs', () => ({ CheckConfiguration: { inspect: () => ({ getDifficulty: () => difficulty }) } }));
vi.mock('../module/documents/effects/predicates/rule-predicate-data-model.mjs', () => ({ RulePredicateDataModel: class {} }));
vi.stubGlobal('foundry', { data: { fields: {} } });

const { CheckRulePredicate } = await import('../module/documents/effects/predicates/check-rule-predicate.mjs');

const hit = { data: { result: 'hit' } };
const miss = { data: { result: 'miss' } };

function passes({ outcome = 'failure', quantifier = 'any', targets = [], check = {}, dl = null }) {
	difficulty = dl;
	const predicate = Object.assign(Object.create(CheckRulePredicate.prototype), {
		parity: '',
		outcome,
		quantifier,
		result: null,
		attributes: { primary: { value: '' }, secondary: { value: '' } },
	});
	return predicate.validateContext({
		eventType: 'render',
		targets,
		data: { check: { result: 9, critical: false, fumble: false, primary: { attribute: 'ins' }, secondary: { attribute: 'wlp' }, ...check } },
	});
}

describe('CheckRulePredicate outcome', () => {
	it('failure: a check that hit its only target does not pass', () => {
		expect(passes({ targets: [hit] })).toBe(false);
	});

	it('failure: a check that missed its only target passes', () => {
		expect(passes({ targets: [miss] })).toBe(true);
	});

	it('failure with several targets: any needs one miss, all needs only misses', () => {
		expect(passes({ targets: [hit, miss] })).toBe(true);
		expect(passes({ targets: [hit, miss], quantifier: 'all' })).toBe(false);
		expect(passes({ targets: [miss, miss], quantifier: 'all' })).toBe(true);
	});

	it('without targets nor difficulty the outcome is unknown and is not filtered', () => {
		expect(passes({ check: { result: 18 } })).toBe(true);
		expect(passes({ check: { result: 18 }, outcome: 'success' })).toBe(true);
	});

	it('failure: a critical never passes, even without targets', () => {
		expect(passes({ check: { critical: true } })).toBe(false);
	});

	it('with a difficulty the result decides, and equal is a success', () => {
		expect(passes({ dl: 10 })).toBe(true);
		expect(passes({ dl: 9 })).toBe(false);
		expect(passes({ dl: 9, outcome: 'success' })).toBe(true);
	});
});
