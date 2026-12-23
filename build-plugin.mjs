import { build } from "esbuild";
import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

process.chdir(fileURLToPath(new URL(".", import.meta.url)));
const relayUrl = "https://buzz.nothropic.com";
const css = (await readFile("src/app.css", "utf8"))
  .replace(/:root|^html\b|^body\b/gm, ":scope");

// Buzz loads a single ES module, with React supplied by the desktop.
const bundle = await build({
  absWorkingDir: process.cwd(),
  entryPoints: ["src/App.tsx"],
  bundle: true,
  write: false,
  format: "iife",
  globalName: "BoardPage",
  loader: { ".css": "empty" },
  define: { "window.location.origin": JSON.stringify("https://oloapiu.github.io/buzzboard") },
  tsconfigRaw: { compilerOptions: { jsx: "react" } },
  plugins: [{
    name: "buzz-react",
    setup(builder) {
      builder.onResolve({ filter: /^react$/ }, () => ({ path: "react", namespace: "host" }));
      builder.onLoad({ filter: /.*/, namespace: "host" }, () => ({ contents: "module.exports = React" }));
    },
  }],
});

const source = `
export const inject = ["react", "pages", "host"];
export function apply(ctx) {
  const React = ctx.react;
  ${bundle.outputFiles[0].text}
  const relayUrl = ${JSON.stringify(relayUrl)};
  async function request(url, options) {
    if (url !== relayUrl + "/query" && url !== relayUrl + "/events") {
      throw new Error("Unexpected Buzzboard endpoint");
    }
    const { status, body } = await ctx.host.request({ url, ...options });
    return new Response(status === 204 || status === 205 ? null : body, { status });
  }

  ctx.pages.register({
    id: "main",
    title: "Buzzboard",
    primary: true,
    component: function Buzzboard() {
      const [demo, setDemo] = React.useState(false);
      return React.createElement("div", {
        className: "buzzboard-page",
        style: { height: "100%", width: "100%", overflow: "auto", contain: "paint" }
      },
        React.createElement("style", null, ${JSON.stringify("@scope (.buzzboard-page) {"+css+"}")}),
        React.createElement(BoardPage.default, {
          key: String(demo),
          desktop: { relayUrl, request, demo, setDemo }
        })
      );
    }
  });
}
`;
await writeFile("plugin.js", source);
await writeFile("manifest.json", JSON.stringify({
  id: "local.buzzboard", name: "Buzzboard", apiVersion: 1,
  host: { networkOrigins: [relayUrl] }
}, null, 2) + "\n");
