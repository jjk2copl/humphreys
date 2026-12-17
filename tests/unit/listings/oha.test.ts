import { rentInUsd, isOhaEligible, availableRanks } from '@/lib/listings/oha';
import { makeSettings, pub } from '../fixtures';

const s = makeSettings({
  krwPerUsd: 1500,
  ohaMaxDepositKrw: 5_000_000,
  ohaTable: [
    { rank: 'E-5', withDependentsUsd: 1200, withoutDependentsUsd: 1000 },
    { rank: 'O-3', withDependentsUsd: 0, withoutDependentsUsd: 0 },
  ],
});

test('converts KRW rent when no USD rent', () =>
  expect(rentInUsd(pub({ monthlyRentKrw: 1_500_000 }), 1500)).toEqual({ usd: 1000, converted: true }));
test('prefers USD rent', () => expect(rentInUsd(pub({ monthlyRentUsd: 1100 }), 1500)).toEqual({ usd: 1100, converted: false }));
test('null rate and no USD rent → null', () => expect(rentInUsd(pub(), null)).toBeNull());
test('jeonse has no monthly rent → null', () =>
  expect(rentInUsd(pub({ dealType: 'jeonse', monthlyRentKrw: null, priceKrw: 200_000_000 }), 1500)).toBeNull());

test('eligibility', () => {
  const l = pub({ monthlyRentKrw: 1_650_000 }); // $1,100
  expect(isOhaEligible(l, 'E-5', true, s)).toBe(true);
  expect(isOhaEligible(l, 'E-5', false, s)).toBe(false);
  expect(isOhaEligible(l, 'O-3', true, s)).toBe(false);
  expect(isOhaEligible(l, 'X-99', true, s)).toBe(false);
  expect(isOhaEligible(pub({ depositKrw: 10_000_000 }), 'E-5', true, s)).toBe(false);
  expect(isOhaEligible(pub({ dealType: 'jeonse', monthlyRentKrw: null, priceKrw: 200_000_000 }), 'E-5', true, s)).toBe(false);
  expect(isOhaEligible(l, 'E-5', true, { ...s, krwPerUsd: null })).toBe(false);
});
test('deposit exactly at the limit is eligible', () =>
  expect(isOhaEligible(pub({ depositKrw: 5_000_000, monthlyRentKrw: 1_500_000 }), 'E-5', true, s)).toBe(true));

test('availableRanks hides zero rows', () => expect(availableRanks(s)).toEqual(['E-5']));
test('availableRanks keeps OHA_RANKS order', () =>
  expect(availableRanks(makeSettings({ ohaTable: [
    { rank: 'O-1', withDependentsUsd: 2000, withoutDependentsUsd: 1800 },
    { rank: 'E-4', withDependentsUsd: 1000, withoutDependentsUsd: 0 },
  ] }))).toEqual(['E-4', 'O-1']));

test('unknown deposit is not OHA eligible', () => {
  const s = makeSettings({ krwPerUsd: 1500, ohaTable: [{ rank: 'E-5', withDependentsUsd: 1200, withoutDependentsUsd: 1000 }] });
  expect(isOhaEligible(pub({ depositKrw: null, monthlyRentKrw: 1_500_000 }), 'E-5', true, s)).toBe(false);
});
