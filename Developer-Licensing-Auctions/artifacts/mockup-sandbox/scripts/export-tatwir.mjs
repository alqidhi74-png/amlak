import { readFile, readdir, writeFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";

// Bundle the existing interactive mockups, including React, images and fonts.
// The resulting HTML needs no server and can be opened directly from a file.
const root = process.cwd();
const sandbox = path.join(root, "artifacts/mockup-sandbox");
const packages = path.join(root, "node_modules/.pnpm");
const esbuildDir = (await readdir(packages)).find(name => name.startsWith("esbuild@"));
if (!esbuildDir) throw new Error("The workspace esbuild dependency is unavailable.");
const { build } = await import(pathToFileURL(path.join(packages, esbuildDir, "node_modules/esbuild/lib/main.js")));
const fontUrl = "https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&family=Noto+Naskh+Arabic:wght@500;600;700&display=swap";
async function download(url) {
  const response = await fetch(url, { signal: AbortSignal.timeout(45000) });
  if (!response.ok) throw new Error(`Could not fetch export asset: HTTP ${response.status}`);
  return response;
}
let fonts = await (await download(fontUrl)).text();
const fontLinks = [...new Set([...fonts.matchAll(/url\((https:\/\/[^)]+)\)/g)].map(match => match[1]))];
await Promise.all(fontLinks.map(async url => {
  const response = await download(url);
  const base64 = Buffer.from(await response.arrayBuffer()).toString("base64");
  fonts = fonts.replaceAll(url, `data:${response.headers.get("content-type") || "font/woff2"};base64,${base64}`);
}));
const result = await build({
  stdin: {
    contents: `import {createRoot} from "react-dom/client";import {TatwirInteractive} from "./src/components/mockups/dhaman/TatwirInteractive";createRoot(document.getElementById("root")).render(<TatwirInteractive/>);`,
    loader: "tsx",
    resolveDir: sandbox,
    sourcefile: "tatwir-export-entry.tsx",
  },
  bundle: true,
  write: false,
  minify: true,
  format: "iife",
  jsx: "automatic",
  define: { "process.env.NODE_ENV": '"production"' },
  plugins: [{
    name: "self-contained-assets",
    setup(builder) {
      builder.onLoad({ filter: /\/mockups\/dhaman\/.*\.tsx$/ }, async args => {
        let contents = await readFile(args.path, "utf8");
        contents = contents.replace(/@import url\('https:\/\/fonts\.googleapis\.com\/[^']+'\);/g, "");
        const images = [...new Set([...contents.matchAll(/\/__mockup\/images\/([\w.-]+)/g)].map(match => match[1]))];
        for (const name of images) {
          const data = await readFile(path.join(sandbox, "public/images", name));
          const mime = name.endsWith(".png") ? "image/png" : "image/jpeg";
          contents = contents.replaceAll(`/__mockup/images/${name}`, `data:${mime};base64,${data.toString("base64")}`);
        }
        return { contents, loader: "tsx" };
      });
    },
  }],
});
const javascript = result.outputFiles[0].text.replace(/<\/script/gi, "<\\/script");
const html = `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>تطوير — صفحات الهاتف التفاعلية</title><style>${fonts}</style></head><body><div id="root"></div><noscript>يرجى تفعيل JavaScript لعرض التصميم التفاعلي.</noscript><script>${javascript}</script></body></html>`;
const output = path.join(root, "generated-artifacts/tatwir-interactive.html");
await mkdir(path.dirname(output), { recursive: true });
await writeFile(output, html);
if (/\/__mockup\/images\/|fonts\.googleapis\.com|fonts\.gstatic\.com/.test(html)) throw new Error("The export still references remote assets.");
console.log(`Exported ${output} (${Buffer.byteLength(html)} bytes). Embedded ${fontLinks.length} font files. No remote image or font dependencies.`);
