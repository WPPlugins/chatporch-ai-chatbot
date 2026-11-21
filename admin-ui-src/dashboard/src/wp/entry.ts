// window.ChatporchAdmin.mount(el, opts) for the WordPress plugin (contract:
// docs/wordpress-plugin.md, "Admin UI bundle"). Everything renders inside a
// shadow root on `el`: WP admin CSS can't reach in, ours can't leak out.
// Svelte injects each component's CSS into the shadow root it's mounted in
// (compilerOptions.css = "injected" in vite.wp.config.ts); the global theme
// goes in as one <style> with :root/html/body rewritten to .cp-root (the mount
// div) at build time.

import { mount as svelteMount, unmount } from "svelte";
import AdminApp from "./AdminApp.svelte";
import hostCss from "./host.css?inline";
import appCss from "../styles/app.css?inline";
import spriteSvg from "../../public/sprite.svg?raw";
import type { MountOptions } from "./types";

function mount(el: HTMLElement, opts: MountOptions): { destroy(): void } {
  const root = el.shadowRoot ?? el.attachShadow({ mode: "open" });
  root.replaceChildren();

  const style = document.createElement("style");
  style.textContent = `${hostCss}\n${appCss}`;

  // Same-tree-scope sprite so <use href="#icon-x"> resolves (src/icon.ts).
  const tpl = document.createElement("template");
  tpl.innerHTML = spriteSvg;
  const sprite = tpl.content.querySelector("svg");
  if (sprite) {
    sprite.removeAttribute("style");
    sprite.setAttribute("aria-hidden", "true");
    sprite.setAttribute("class", "cp-sprite");
  }

  const target = document.createElement("div");
  target.className = "cp-root";
  root.append(style, ...(sprite ? [sprite] : []), target);

  const app = svelteMount(AdminApp, { target, props: opts });
  return {
    destroy() {
      void unmount(app);
      root.replaceChildren();
    },
  };
}

declare global {
  interface Window {
    ChatporchAdmin: { mount: typeof mount };
  }
}

window.ChatporchAdmin = { mount };
