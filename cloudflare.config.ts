import { bindings, defineConfig } from "cf/config";

/**
 * Configuración Cloudflare Workers (VUC.cl)
 * - Se mantiene `name: "cardpro"` para compatibilidad directa con Cloudflare Git Builds actual.
 * - Cuando actives R2 en tu panel de Cloudflare, descomenta `MEDIA: bindings.r2({ name: "vuc-media" })`.
 * - Cuando registres vuc.cl y delegues DNS a Cloudflare, descomenta `domains: ["vuc.cl", "www.vuc.cl"]`.
 */
export default defineConfig({
	worker: {
		name: "cardpro",
		compatibilityDate: "2026-12-30",
		compatibilityFlags: [
			"nodejs_compat",
		],
		// domains: ["vuc.cl", "www.vuc.cl"],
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
			// MEDIA: bindings.r2({
			// 	name: "vuc-media",
			// }),
			LOGIN_LIMITER: bindings.rateLimit({
				namespace: "1001",
				simple: {
					limit: 8,
					period: 60,
				},
			}),
			ASSETS: bindings.assets(),
		},
	},
});
