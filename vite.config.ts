import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import tailwind from "@tailwindcss/vite";
export default defineConfig({
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: "scroll", test: /node_modules[\u005c/]+(gsap|lenis)/ },
          ],
        },
      },
    },
  },
  plugins: [
    react(),
    tailwind(),
    {
      name: "seo-local",
      generateBundle() {
        const env = loadEnv("production", ".");
        if (!env.VITE_SITE_URL) return;
        const url = new URL(env.VITE_SITE_URL).origin + "/";
        this.emitFile({
          type: "asset",
          fileName: "sitemap.xml",
          source:
            '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>' +
            url +
            "</loc></url></urlset>",
        });
      },
      transformIndexHtml(html) {
        const env = loadEnv("production", ".");
        if (!env.VITE_SITE_URL) return html;
        const url = new URL(env.VITE_SITE_URL).origin + "/";
        const business =
          env.VITE_ADDRESS && env.VITE_WHATSAPP_NUMBER
            ? '<script type="application/ld+json">' +
              JSON.stringify({
                "@context": "https://schema.org",
                "@type": "TattooParlor",
                name: "KRAF_TATOO",
                url,
                address: env.VITE_ADDRESS,
                telephone: env.VITE_WHATSAPP_NUMBER,
                image: url + "hero960.webp",
              }).replaceAll("<", "\\u003c") +
              "</script>"
            : "";
        return html
          .replace(
            'content="/hero960.webp"',
            'content="' + url + 'hero960.webp"',
          )
          .replace(
            "</head>",
            '<link rel="canonical" href="' + url + '">' + business + "</head>",
          );
      },
    },
  ],
});
