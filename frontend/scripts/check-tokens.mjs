import { readFileSync, readdirSync } from "node:fs";
import postcss from "postcss";
import ts from "typescript";

const files = ["src", "public"].flatMap((dir) =>
  readdirSync(dir, { recursive: true })
    .filter((name) => /\.(css|tsx?|jsx?|svg)$/.test(name))
    .map((name) => dir + "/" + name),
);
const defined = new Set();
const reserved =
  /^--(?:color|font|space|size|leading|tracking|radius|shadow|duration|motion)-/;
const references = [];
const literalColor =
  /#[\da-f]{3,4}(?:[\da-f]{2}){0,2}\b|\b(?:rgba?|hsla?|hwb|(?:ok)?l(?:ab|ch)|color)\(/i;
const typography = /^(font(?:-.*)?|line-height|letter-spacing)$/;
const paint =
  /^(?:.*color|background|fill|stroke|border(?:-top|-bottom|-left|-right)?|outline|box-shadow|text-shadow)$/;
const allowed = /^(?:inherit|none|transparent|currentColor|0|url\(#.+\))$/i;

function error(file, line, message) {
  console.error(`${file}:${line} — ${message}`);
  process.exitCode = 1;
}

const tokenGroups = {
  font: "font",
  "font-family": "font-family",
  "font-size": "font-size",
  "font-weight": "font-weight",
  "font-variant-numeric": "font-numbers",
  "line-height": "leading",
  "letter-spacing": "tracking",
};

function check(file, line, prop, value) {
  if (reserved.test(prop)) {
    error(file, line, `Описывайте ${prop} только в src/styles/tokens`);
    return;
  }
  if (
    file.endsWith(".css") &&
    /\b(?!0(?:px|ms|s)\b)\d+(?:\.\d+)?(?:px|ms|s)\b/.test(value)
  ) {
    error(file, line, `Вынесите размер или время в токены: ${prop}: ${value}`);
  }
  const name = prop.replace(/[A-Z]/g, (c) => "-" + c.toLowerCase());
  if (typography.test(name)) {
    if (value === "inherit") return;
    const token = /^var\(--([\w-]+)\)$/.exec(value)?.[1];
    const group = tokenGroups[name];
    if (
      !token ||
      !group ||
      (name === "font" && /^font-(size|family|weight|numbers)-?/.test(token)) ||
      !(token === group || token.startsWith(group + "-"))
    ) {
      error(file, line, `Используйте токен типографики для ${prop}: ${value}`);
    }
    return;
  }
  if (allowed.test(value)) return;
  if (
    literalColor.test(value) ||
    (paint.test(name) && !/var\(--|currentColor/i.test(value))
  ) {
    error(
      file,
      line,
      `Используйте токен из src/styles/tokens для ${prop}: ${value}`,
    );
  }
}

// Проверяем строковые атрибуты SVG, JSX и литералы в объектах стилей.
function checkComponent(file, text) {
  const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest);
  function visit(node) {
    const line = () =>
      source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1;
    if (
      ts.isCallExpression(node) &&
      ts.isPropertyAccessExpression(node.expression) &&
      node.expression.name.text === "setProperty"
    ) {
      const [key] = node.arguments;
      if (key && ts.isStringLiteralLike(key)) defined.add(key.text);
    }
    if (ts.isPropertyAssignment(node) && node.name.text?.startsWith("--")) {
      defined.add(node.name.text);
    }
    if (ts.isJsxAttribute(node) || ts.isPropertyAssignment(node)) {
      let value = node.initializer;
      if (value && ts.isJsxExpression(value)) value = value.expression;
      if (
        value &&
        (ts.isStringLiteralLike(value) || ts.isNumericLiteral(value))
      ) {
        // В параметрах Element.animate fill задаёт поведение за пределами анимации.
        if (ts.isPropertyAssignment(node) && node.name.text === "fill" &&
            /^(auto|both|backwards|forwards)$/.test(value.text)) return;
        check(file, line(), node.name.text ?? "", value.text);
        return;
      }
    } else if (ts.isStringLiteralLike(node) && literalColor.test(node.text)) {
      error(file, line(), "Цвет задан вне src/styles/tokens");
    }
    ts.forEachChild(node, visit);
  }
  visit(source);
}

for (const file of files) {
  const text = readFileSync(file, "utf8");
  const isToken = file.startsWith("src/styles/tokens/");
  text.split("\n").forEach((line, i) => {
    for (const [, name] of line.matchAll(/var\(\s*(--[\w-]+)/g)) {
      references.push({ file, name, line: i + 1 });
    }
  });
  if (file.endsWith(".css")) {
    postcss.parse(text, { from: file }).walkDecls((decl) => {
      const { prop, value } = decl;
      if (prop.startsWith("--")) defined.add(prop);
      if (
        isToken &&
        /^--(font|leading|tracking)-/.test(prop) &&
        file !== "src/styles/tokens/typography.css"
      ) {
        error(file, decl.source.start.line, "Токены шрифтов определяются в typography.css");
      }
      if (!isToken) check(file, decl.source.start.line, prop, value);
    });
  } else if (file.endsWith(".svg")) {
    for (const match of text.matchAll(
      /(fill|stroke|stop-color|font-[\w-]+)="([^"]+)"/g,
    )) {
      check(
        file,
        text.slice(0, match.index).split("\n").length,
        match[1],
        match[2],
      );
    }
  } else {
    checkComponent(file, text);
  }
}

// Переменные Radix появляются в DOM во время выполнения.
for (const { file, name, line } of references) {
  if (!name.startsWith("--radix-") && !defined.has(name)) {
    error(file, line, `Неизвестная CSS-переменная ${name}`);
  }
}
