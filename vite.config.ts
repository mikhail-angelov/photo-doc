import { defineConfig } from "vite";
import { pages, renderPage, sitemap } from "./site";

export default defineConfig({
  plugins: [{
    name: "document-photo-pages",
    enforce: "post",
    transformIndexHtml(html, context) {
      if (!context.server) return html;
      const path = new URL(context.originalUrl ?? context.path, "http://localhost").pathname;
      return renderPage(html, pages.find(page => page.path === path) ?? pages[0]);
    },
    generateBundle(_, bundle) {
      const index = bundle["index.html"];
      if (index?.type !== "asset") throw new Error("Missing index.html");
      const template = String(index.source);
      index.source = renderPage(template, pages[0]);
      for (const page of pages.slice(1)) {
        this.emitFile({
          type: "asset",
          fileName: page.path.slice(1) + "index.html",
          source: renderPage(template, page)
        });
      }
      this.emitFile({ type: "asset", fileName: "sitemap.xml", source: sitemap });
    }
  }]
});
