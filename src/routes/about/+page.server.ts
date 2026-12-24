import { loadTeam } from "$lib/server/team";

export const load = async () => ({ team: await loadTeam() });
