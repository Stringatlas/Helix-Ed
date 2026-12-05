import { archiveYears, readArchive } from '$lib/server/archives';
import type { PageServerLoad } from './$types';

/** Slim, homepage-only view of the merged archives (snapshots supersede legacy). */
export const load: PageServerLoad = () => {
	const archives = archiveYears().flatMap(year => {
		const a = readArchive(year);
		if (!a) return [];
		const m = a.kind === 'snapshot' ? a.snapshot : a.legacy;
		const divisions = a.kind === 'snapshot' ? a.snapshot.results.divisions : a.legacy.divisions;
		return [{ kind: a.kind, eventID: year, year: m.year, divisions }];
	});
	return { archives: archives.sort((x, y) => y.year - x.year) };
};
