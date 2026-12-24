import type { CharacterWithSystemData } from '../schema';
import { playerRoster5e2014 } from './characters-5e2014';
import { playerMira5e2024 } from './characters-5e2024';
import { playerRosterShadowdark } from './characters-shadowdark';

// Curated first-use and reset player roster: 14 playable heroes and sparse companions.
// Within each system, heroes precede companions. Historical and stress fixtures live separately.
export const seedChars: CharacterWithSystemData[] = [
	...playerRoster5e2014,
	playerMira5e2024,
	...playerRosterShadowdark
];
