// nuxt.config.ts
export default defineNuxtConfig({
    modules: ['@nuxtjs/tailwindcss'],
    devtools: { enabled: true },
    nitro: {
        preset: 'bun',
    },
    tailwindcss: {
        config: {
            theme: {
                extend: {
                    colors: {
                        gold: '#FFD700',
                    }
                }
            }
        }
    }
})
