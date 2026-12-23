import { archiveYears } from "$lib/server/archives";

export const load = () => ({ resultYears: archiveYears().reverse() });
