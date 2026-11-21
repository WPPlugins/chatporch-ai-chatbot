import { defineConfig } from "vite";
import { svelte } from "@sveltejs/vite-plugin-svelte";
import type { Plugin as PostcssPlugin } from "postcss";

// WordPress plugin admin bundle: `npm run build:wp` → dist-wp/chatporch-admin.js.
// One classic-script IIFE (WP enqueues it with wp_enqueue_script), CSS inlined,
// not minified (wordpress.org guideline 4 wants readable code), no sourcemap.
// `mode: "wp"` switches src/icon.ts to the sprite inlined by src/wp/entry.ts.
//
// The bundle mounts into a shadow root, where :root/html/body match nothing,
// so the global stylesheets get those selectors rewritten to .cp-root, the
// div entry.ts mounts into. Not :host: the host element sits in the WP page,
// where any outer rule that matches it (`div { color }`) beats :host. Dark-mode
// overrides are dropped (the WP admin is always light), as is the body scroll
// lock, which isn't ours to set on someone else's page.
const shadowScope: PostcssPlugin = {
  postcssPlugin: "chatporch-shadow-scope",
  AtRule(at) {
    if (
      (at.name === "media" && at.params.includes("prefers-color-scheme")) ||
      (at.name === "container" && at.params.includes("--theme-mode"))
    ) {
      const parent = at.parent;
      at.remove();
      // Keep the now-last declaration's semicolon.
      if (parent?.type === "rule") parent.raws.semicolon = true;
    }
  },
  Rule(rule) {
    const kept = rule.selectors
      .filter((s) => !s.includes('data-theme="dark"') && !s.includes(":has(dialog"))
      .map((s) =>
        s
          .replace(/:root/g, ".cp-root")
          .replace(/(^|[\s,>+~(])(html|body)(?=$|[\s.:#[>+~)])/g, "$1.cp-root"),
      );
    if (kept.length === 0) rule.remove();
    else rule.selectors = kept;
  },
};

export default defineConfig({
  mode: "wp",
  plugins: [
    svelte({
      emitCss: false,
      compilerOptions: { css: "injected" },
    }),
  ],
  // Nothing in the bundle is served from a public dir; the sprite is inlined.
  publicDir: false,
  css: { postcss: { plugins: [shadowScope] } },
  define: { "process.env.NODE_ENV": JSON.stringify("production") },
  build: {
    outDir: "dist-wp",
    emptyOutDir: true,
    sourcemap: false,
    minify: false,
    cssCodeSplit: false,
    // es2022 keeps class fields native; lower targets make esbuild emit
    // __defProp-style helpers outside the IIFE, as page globals.
    target: "es2022",
    lib: {
      entry: "src/wp/entry.ts",
      formats: ["iife"],
      name: "ChatporchAdminBundle",
      fileName: () => "chatporch-admin.js",
    },
  },
});
