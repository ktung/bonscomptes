import adapter from "@sveltejs/adapter-vercel";
import { vitePreprocess } from "@sveltejs/vite-plugin-svelte";

/** @type {import('@sveltejs/kit').Config} */
const config = {
  // Consult https://svelte.dev/docs/kit/integrations
  // for more information about preprocessors
  preprocess: vitePreprocess(),
  compilerOptions: {
    experimental: {
      async: true
    }
  },
  kit: {
    adapter: adapter(),
    experimental: {
      remoteFunctions: true
    }
    // TODO https://svelte.dev/docs/kit/configuration#csp
    // csp: {
    //   directives: {
    //     "script-src": ["self"]
    //   },
    //   // must be specified with either the `report-uri` or `report-to` directives, or both
    //   reportOnly: {
    //     "script-src": ["self"],
    //     "report-uri": ["/"]
    //   }
    // }
  }
};

export default config;
