import { getUICopy } from "$lib/server/content";
import type { LayoutServerLoad } from "./$types";

export const load: LayoutServerLoad = async () => ({
    uiCopy: await getUICopy(),
});
