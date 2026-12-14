import { cpSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { marked } from 'marked';

const read = path => readFileSync(path, 'utf8');
const out = '_site';
mkdirSync(out, { recursive: true });
for (const name of ['reader.css', 'rain.svg', 'book.svg', 'reader.js']) {
  cpSync('site/' + name, out + '/' + name);
}
cpSync('learn-llm.pdf', out + '/learn-llm.pdf');
const fonts = 'node_modules/pretendard/dist';
for (const file of ['pretendardvariable-dynamic-subset.css', 'woff2-dynamic-subset']) {
  cpSync(fonts + '/web/variable/' + file, out + '/' + file, { recursive: true });
}
cpSync(fonts + '/LICENSE.txt', out + '/font-license.txt');

const readme = read('README.md');
const [notes, sources] = readme.split('## 결과를 읽을 때\n')[1].split('## 참고 강의\n');
const parts = ['week01', 'transformer', 'chat', 'project'].map(file => {
  const [intro, ...chapters] = read(file + '.md').split('\n---\n')[0].split('\n## ');
  const title = intro.split('\n')[0].split(' · ')[1];
  const stories = chapters.map(chapter => {
    const [, num, topic, question, body] = chapter.match(/^(\d+) (.+)\n+### (.+)\n+([\s\S]+)/);
    return { num, topic, question, body, href: num + '.html' };
  });
  return { title, stories };
});
const stories = parts.flatMap(part => part.stories);
if (stories.length !== 16 || stories.some((s, i) => Number(s.num) !== i + 1)) {
  throw new Error('Expected 16 consecutive stories');
}
const icon = path => `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${path}"/></svg>`;
const right = icon('M4 12h16m-7-7 7 7-7 7');
const left = icon('M20 12H4m7-7-7 7 7 7');
const download = icon('M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5');
const logo = '<a class="logo" href="./"><img src="book.svg" width="34" height="34" alt="">Learn LLM</a>';

function page(file, title, content) {
  const home = file === 'index.html' ? '' : './';
  writeFileSync(out + '/' + file, `<!doctype html>
<html lang="ko">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>${title} · Learn LLM</title>
  <meta name="description" content="다음 단어 예측부터 AI 에이전트까지, 직접 학습한 작은 모델의 결과와 사례로 읽는 16편의 LLM 이야기">
  <link rel="icon" href="book.svg">
  <link rel="stylesheet" href="pretendardvariable-dynamic-subset.css">
  <link rel="stylesheet" href="reader.css">
  <script defer src="reader.js"></script>
</head>
<body>
  <header><div class="wrap bar">${logo}
    <nav aria-label="주 메뉴">
      <a href="${home}#contents">목차</a>
      <a class="sources" href="${home}#sources">참고 자료</a>
      <a class="download" href="learn-llm.pdf" download>${download} PDF<span>다운로드</span></a>
    </nav>
  </div></header>
  <main>${content}</main>
  <footer class="wrap"><span>Learn LLM</span><a href="https://github.com/minjae-cheon/learn-llm">GitHub ↗</a></footer>
</body>
</html>`);
}

const groups = parts.map(({ title, stories }, i) => `
<section class="group">
  <div class="label"><span class="part">PART 0${i + 1}</span><h3>${title}</h3></div>
  <div class="entries">${stories.map(s => `
    <a class="entry" href="${s.href}">
      <span class="num">${s.num}</span>
      <span><b>${s.topic}</b><small>${s.question}</small></span>
      ${icon('m9 5 7 7-7 7')}
    </a>`).join('')}
  </div>
</section>`).join('');

page('index.html', '비가 오면, AI는 왜 우산을 떠올릴까?', `
  <div class="hero wrap">
    <div>
      <p class="kicker">예시로 읽는 16편의 LLM 이야기</p>
      <h1>비가 오면, AI는 왜<br><span>우산</span>을 떠올릴까?</h1>
      <p class="subtitle">다음 단어를 예측하는 작은 신경망부터<br>도서관 우산을 찾아주는 AI 에이전트까지.</p>
      <a class="primary" href="01.html" id="start"><span>첫 이야기 읽기</span> ${right}</a>
    </div>
    <img src="rain.svg" width="500" height="400" alt="빗속에서 노란 우산을 쓴 고양이">
  </div>
  <div class="wrap" id="contents">
    <h2>전체 목차</h2>
    ${groups}
    <section class="notes" id="sources">
      <h2>참고 자료</h2>
      <h3>결과를 읽을 때</h3>${marked.parse(notes)}
      <h3>참고 강의</h3>${marked.parse(sources)}
    </section>
  </div>`);

stories.forEach((s, index) => {
  const prev = stories[index - 1];
  const next = stories[index + 1];
  page(s.href, s.question, `
    <article data-number="${s.num}">
      <div class="tools">
        <a href="./#contents">${left} 전체 목차</a>
        <button type="button" id="size" aria-label="본문 크게 보기" aria-pressed="false">가<span>가</span></button>
      </div>
      <p class="part">${s.num}　${s.topic}</p>
      <h1>${s.question}</h1>
      <div class="text">${marked.parse(s.body)}</div>
      <nav class="turn" aria-label="이야기 이동">
        <a href="${prev?.href ?? './#contents'}">${left} ${prev ? '이전 편' : '목차'}</a>
        <span>${s.num} / ${stories.length}</span>
        <a href="${next?.href ?? './#sources'}">${next ? '다음 편' : '참고 자료'} ${right}</a>
      </nav>
    </article>`);
});
