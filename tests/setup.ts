export const TEST_CONFIG = {
	DEFAULT_SEED: 12345,

	DEFAULT_TIMEOUT: 5000,

	TEST_KEYS: ['C', 'D', 'E', 'F', 'G', 'A', 'B', 'Db', 'Eb', 'Gb', 'Ab', 'Bb', 'F#'],

	TEST_MODES: ['major', 'minor'],

	TEST_TIME_SIGNATURES: ['2/4', '3/4', '4/4', '6/8'],

	SPECIES_TYPES: [1, 2, 3, 4, 5],

	TEST_PHRASE_LENGTHS: [2, 3, 4, 8],
};

export function resetSeed(seed: number = TEST_CONFIG.DEFAULT_SEED): void {
	Math.random = (() => {
		let s = seed;
		return () => {
			s = Math.imul(s ^ s >>> 15, s | 1);
			s ^= s + Math.imul(s ^ s >>> 7, s | 61);
			return ((s ^ s >>> 14) >>> 0) / 4294967296;
		};
	})();
}

export const testLog = {
	enabled: false,
	log: (...args: any[]) => {
		if (testLog.enabled) {
			console.log('[TEST]', ...args);
		}
	}
};
