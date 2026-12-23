interface ImportMetaEnv {
	/**
	 * In server code, `true` only while Vite Deploy generates pages.
	 * This flag is `false` during development and in the final server bundle.
	 */
	readonly PRERENDER: boolean;
}

interface ImportMeta {
	readonly env: ImportMetaEnv;
}
