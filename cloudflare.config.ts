import { bindings, defineConfig } from "cf/config";

/**
 * Secret-like files were detected but not read or migrated: .dev.vars. Only `secrets.required` entries are migrated.
 * @see https://developers.cloudflare.com/workers/configuration/secrets/
 */

export default defineConfig({
	worker: {
		name: "cardpro",
		compatibilityDate: "2026-12-29",
		compatibilityFlags: [
			"nodejs_compat",
		],
		observability: {
			enabled: true,
			traces: {
				enabled: true,
			},
		},
		env: {
			DB: bindings.d1({
				name: "cardpro-db",
				id: "d0514286-95d2-4a2b-b880-442b67d65fd8",
			}),
			ASSETS: bindings.assets(),
		},
	},
});
