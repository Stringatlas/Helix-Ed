// See https://kit.svelte.dev/docs/types#app
// for information about these interfaces
declare global {
	namespace App {
		// interface Error {}
		// interface Locals {}
		// interface PageData {}
		interface PageState {
			/** The homepage cells are open full screen (touch screens). */
			cells?: boolean;
		}
		// interface Platform {}
	}
}

export {};
