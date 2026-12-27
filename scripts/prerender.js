const fs = require("fs");
const path = require("path");
const Module = require("module");

process.env.NODE_ENV = "production";
process.env.BABEL_ENV = "production";
process.env.PUBLIC_URL = "";

const babel = require("@babel/core");

const ROOT = path.resolve(__dirname, "..");
const SRC = path.join(ROOT, "src");
const BUILD = path.join(ROOT, "build");
const PAGES = [
  { url: "/", file: "index.html" },
  { url: "/projects", file: "projects/index.html", bodyPage: "projects" },
];

function registerSourceLoader() {
  const loadJs = Module._extensions[".js"];
  Module._extensions[".js"] = (module, filename) => {
    if (!filename.startsWith(SRC + path.sep)) {
      loadJs(module, filename);
      return;
    }
    const { code } = babel.transformFileSync(filename, {
      babelrc: false,
      configFile: false,
      presets: [[require.resolve("babel-preset-react-app"), { runtime: "automatic" }]],
      plugins: [require.resolve("@babel/plugin-transform-modules-commonjs")],
    });
    module._compile(code, filename);
  };
  Module._extensions[".css"] = () => {};
}

function replaceOnce(html, search, replacement) {
  if (html.split(search).length !== 2) {
    throw new Error(`Expected exactly one match in build/index.html: ${search}`);
  }
  return html.replace(search, () => replacement);
}

function inlineStyles(html) {
  const match = /<link href="(\/static\/css\/main\.[^"]+\.css)" rel="stylesheet">/.exec(html);
  if (!match) throw new Error("Main stylesheet link not found in build/index.html");
  const css = fs
    .readFileSync(path.join(BUILD, match[1]), "utf8")
    .replace(/\/\*# sourceMappingURL=.*?\*\//g, "")
    .trim();
  return replaceOnce(html, match[0], `<style>${css}</style>`);
}

function main() {
  registerSourceLoader();
  const React = require("react");
  const { renderToString } = require("react-dom/server");
  const { StaticRouter } = require("react-router-dom");
  const App = require(path.join(SRC, "App.js")).default;

  const shell = fs.readFileSync(path.join(BUILD, "index.html"), "utf8");
  fs.writeFileSync(path.join(BUILD, "app.html"), shell);
  fs.writeFileSync(path.join(BUILD, "404.html"), shell);

  const template = inlineStyles(shell);
  PAGES.forEach(({ url, file, bodyPage }) => {
    const markup = renderToString(
      React.createElement(StaticRouter, { location: url }, React.createElement(App)),
    );
    const withMarkup = replaceOnce(
      template,
      '<div id="root"></div>',
      `<div id="root" data-prerendered="${url}">${markup}</div>`,
    );
    const html = bodyPage
      ? replaceOnce(withMarkup, "<body>", `<body data-page="${bodyPage}">`)
      : withMarkup;
    const target = path.join(BUILD, file);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, html);
    console.log(`Prerendered ${url} (${Math.round(html.length / 1024)} kB)`);
  });
}

main();
