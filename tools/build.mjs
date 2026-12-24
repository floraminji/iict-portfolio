// README.md를 고친 뒤 이 파일을 실행하면 index.html이 다시 만들어집니다.
//   npm install --no-save marked
//   node tools/build.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { marked } from "marked";

const SITE = "https://floraminji.github.io/iict-portfolio/";
const COUNT = 6;

function page(title, root, body) {
  return `<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<link rel="stylesheet" href="${root}assets/style.css">
</head>
<body>
${body}
</body>
</html>
`;
}

function render(file, root) {
  const md = readFileSync(file, "utf8");
  const html = marked.parse(md)
    .replaceAll(`href="${SITE}`, `href="${root || "./"}`)
    .replace(/<table>/g, '<div class="table"><table>').replace(/<\/table>/g, "</table></div>");
  return { title: md.match(/^# (.+)$/m)[1], html };
}

const home = render("README.md", "");
// 사이트 안에서는 사이트 주소 안내가 필요 없으므로 뺍니다.
const homeHtml = home.html.replace(/<p>사이트에서 보기:.*?<\/p>\n?/s, "");
writeFileSync("index.html", page(home.title, "", `<main class="home">\n${homeHtml}</main>`));

for (let n = 1; n <= COUNT; n++) {
  const { title, html } = render(`hw${n}/README.md`, "../");
  const prev = n > 1 ? `<a href="../hw${n - 1}/">이전 과제</a>` : "<span></span>";
  const next = n < COUNT ? `<a href="../hw${n + 1}/">다음 과제</a>` : "<span></span>";
  writeFileSync(`hw${n}/index.html`, page(title, "../",
    `<main class="report">\n<nav><a href="../">전체 과제 보기</a></nav>\n${html}<nav>${prev}${next}</nav>\n</main>`));
}
