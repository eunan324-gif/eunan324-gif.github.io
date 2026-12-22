// =========================================
// 인공지능 페이지 동작
// =========================================
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

// -----------------------------------------
// 1. 챗봇
// 진짜 AI가 아니라, 정해 둔 낱말을 찾아서 대답하는 "규칙 챗봇"이에요.
// 아래 rules에 [찾을 낱말들, 대답]을 추가하면 더 똑똑해져요!
// -----------------------------------------
const rules = [
  [["안녕", "하이", "hello", "hi", "반가"], ["안녕하세요! 만나서 반가워요 😊", "안녕! 오늘 하루는 어땠어요?"]],
  [["누구", "이름", "너는"], ["저는 이 홈페이지의 작은 도우미 로봇이에요. 정해진 말에 대답하는 연습용 챗봇이랍니다!"]],
  [["고마", "감사", "땡큐"], ["천만에요! 또 궁금한 게 있으면 물어보세요 💙"]],
  [["사진"], ['사진 페이지에서 소중한 순간들을 볼 수 있어요. <a href="photo.html">사진 보러 가기</a>']],
  [["감상문", "후기", "리뷰"], ['감상문 페이지에서 영화, 책, 여행 이야기를 읽고 직접 써 볼 수도 있어요. <a href="review.html">감상문 보러 가기</a>']],
  [["음악", "노래", "플레이리스트"], ['오늘은 "너와 걷는 밤"을 추천해요! 🎧 <a href="music.html">음악 페이지로 가기</a>']],
  [["블로그", "일기"], ['블로그 페이지는 곧 열릴 예정이에요. 조금만 기다려 주세요!']],
  [["날씨"], ["저는 인터넷에 연결된 AI가 아니라서 실시간 날씨는 몰라요. 날씨 앱이나 포털에서 확인해 주세요!"]],
  [["심심", "놀자", "재미"], ["그럼 오른쪽 'AI 도구 모음'에서 이미지 생성을 눌러 보세요! 단어마다 다른 그림이 나와요 🎨"]],
  [["사랑", "좋아해"], ["저도 여러분이 좋아요! 💙"]],
  [["gpt", "지피티", "챗지피티", "chatgpt", "달리", "dall"], ["제가 모르는 질문을 하면 ChatGPT로 연결해 드려요! 그림은 오른쪽 '이미지 생성'에서 ChatGPT로 그릴 수 있어요 🎨"]],
  [["도움", "기능", "뭐 할 수", "뭘 할 수"], ["저는 인사하기, 날짜와 시간 알려 주기, 간단한 계산, 홈페이지 안내를 할 수 있어요.\n예) '오늘 날짜', '3 + 5 계산해 줘', '음악 추천해 줘'"]],
];

function reply(text) {
  const t = text.toLowerCase().replace(/\s+/g, " ").trim();
  const now = new Date();

  // 날짜, 시간
  if (/날짜|며칠|몇 ?일|요일/.test(t)) {
    const days = ["일", "월", "화", "수", "목", "금", "토"];
    return `오늘은 ${now.getFullYear()}년 ${now.getMonth() + 1}월 ${now.getDate()}일 ${days[now.getDay()]}요일이에요 📅`;
  }
  if (/시간|몇 ?시/.test(t)) {
    return `지금은 ${now.getHours()}시 ${now.getMinutes()}분이에요 ⏰`;
  }

  // 계산: 숫자와 + - * / ( ) 만 있는 식을 찾아서 계산
  const expr = t.replace(/×/g, "*").replace(/÷/g, "/").match(/[\d.\s+\-*/()]{3,}/);
  if (expr && /\d\s*[+\-*/]\s*\d/.test(expr[0])) {
    try {
      const result = Function(`"use strict"; return (${expr[0]})`)();
      if (Number.isFinite(result)) return `${expr[0].trim()} = ${Math.round(result * 1e6) / 1e6} 이에요! 🧮`;
    } catch {}
  }

  // 낱말 규칙
  for (const [words, answers] of rules) {
    if (words.some((w) => t.includes(w))) return answers[Math.floor(Math.random() * answers.length)];
  }
  return `음... 그건 제가 잘 모르겠어요 😅\nChatGPT에게 대신 물어볼까요?\n${gptLink(text, "ChatGPT에게 물어보기 ↗")}`;
}

// ChatGPT를 새 탭으로 여는 링크 (질문이 미리 채워져요)
const gptUrl = (q) => "https://chatgpt.com/?q=" + encodeURIComponent(q);
const gptLink = (q, label) =>
  `<a class="gpt-btn" href="${gptUrl(q)}" target="_blank" rel="noopener">${label}</a>`;

function addMsg(html, who) {
  const box = $("msgs");
  const div = document.createElement("div");
  div.className = "msg " + who;
  div.innerHTML = (who.startsWith("bot") ? '<img src="images/ai-robot.png" alt="">' : "") + `<p>${html}</p>`;
  box.appendChild(div);
  box.scrollTop = box.scrollHeight;
  return div;
}

function send(text) {
  text = text.trim();
  if (!text) return;
  addMsg(esc(text), "me");
  const typing = addMsg("입력 중...", "bot typing");
  setTimeout(() => {
    typing.remove();
    addMsg(reply(text), "bot");
  }, 500 + Math.random() * 400);
}

$("chatForm").addEventListener("submit", (e) => {
  e.preventDefault();
  send($("chatInput").value);
  $("chatInput").value = "";
});
$("chips").addEventListener("click", (e) => {
  if (e.target.tagName === "BUTTON") send(e.target.textContent);
});

// -----------------------------------------
// 2. 도구 창 열고 닫기
// -----------------------------------------
const modal = $("modal");
document.querySelectorAll(".a-tool").forEach((btn) =>
  btn.addEventListener("click", () => {
    document.querySelectorAll(".tool").forEach((p) => p.classList.toggle("show", p.dataset.panel === btn.dataset.tool));
    modal.hidden = false;
    document.body.style.overflow = "hidden";
    if (btn.dataset.tool === "image") drawArt();
    if (btn.dataset.tool === "code" && !$("codeText").value) loadExample("hello");
  }));
function closeModal() { modal.hidden = true; document.body.style.overflow = ""; }
$("mClose").addEventListener("click", closeModal);
modal.addEventListener("click", (e) => { if (e.target === modal) closeModal(); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeModal(); });

// -----------------------------------------
// 3. 이미지 생성 (연습 버전)
// 글자를 숫자로 바꿔서, 그 숫자로 색과 모양을 정해요.
// -----------------------------------------
function seedRandom(text) {
  let h = 2166136261;
  for (const ch of text) { h ^= ch.codePointAt(0); h = Math.imul(h, 16777619); }
  return () => { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return ((h >>> 0) % 10000) / 10000; };
}
function drawArt() {
  const text = $("imgText").value.trim() || "그림";
  const rand = seedRandom(text);
  const cv = $("imgCanvas"), g = cv.getContext("2d");
  const W = cv.width, H = cv.height;
  const hue = Math.floor(rand() * 360);

  // 배경
  const bg = g.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, `hsl(${hue},70%,85%)`);
  bg.addColorStop(1, `hsl(${(hue + 60) % 360},65%,70%)`);
  g.fillStyle = bg; g.fillRect(0, 0, W, H);

  // 동그라미, 네모, 별 모양
  const count = 18 + Math.floor(rand() * 14);
  for (let i = 0; i < count; i++) {
    const x = rand() * W, y = rand() * H, r = 10 + rand() * 70;
    g.fillStyle = `hsla(${(hue + rand() * 120) % 360},75%,${55 + rand() * 30}%,${0.35 + rand() * 0.5})`;
    g.save(); g.translate(x, y); g.rotate(rand() * Math.PI);
    const shape = Math.floor(rand() * 3);
    g.beginPath();
    if (shape === 0) g.arc(0, 0, r, 0, Math.PI * 2);
    else if (shape === 1) g.roundRect(-r, -r * 0.7, r * 2, r * 1.4, 14);
    else for (let k = 0; k < 10; k++) {
      const rr = k % 2 ? r * 0.45 : r, a = (k * Math.PI) / 5;
      g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
    }
    g.fill(); g.restore();
  }

  // 글자
  g.fillStyle = "rgba(255,255,255,.9)";
  g.font = "bold 44px Pretendard, sans-serif";
  g.textAlign = "center";
  g.shadowColor = "rgba(0,0,0,.25)"; g.shadowBlur = 10;
  g.fillText(text, W / 2, H - 40);
  g.shadowBlur = 0;
}
$("imgGo").addEventListener("click", drawArt);
$("imgText").addEventListener("keydown", (e) => { if (e.key === "Enter") drawArt(); });
$("imgGpt").addEventListener("click", () => {
  const text = $("imgText").value.trim();
  if (!text) { $("imgText").focus(); return; }
  window.open(gptUrl(`${text} 그림을 그려 줘`), "_blank", "noopener");
});
$("imgSave").addEventListener("click", () => {
  const a = document.createElement("a");
  a.download = ($("imgText").value.trim() || "그림") + ".png";
  a.href = $("imgCanvas").toDataURL("image/png");
  a.click();
});

// -----------------------------------------
// 4. 텍스트 요약
// 글 전체에서 자주 나온 낱말을 세고, 그런 낱말이 많이 든 문장을 골라요.
// -----------------------------------------
$("sumGo").addEventListener("click", () => {
  const text = $("sumText").value.trim();
  const out = $("sumOut");
  if (!text) { out.textContent = "먼저 요약할 글을 넣어 주세요."; return; }
  const sentences = text.split(/(?<=[.!?。]|다\.|요\.)\s+|\n+/).map((s) => s.trim()).filter((s) => s.length > 4);
  const n = Number($("sumN").value);
  if (sentences.length <= n) { out.textContent = "글이 짧아서 요약할 게 없어요! 그대로 읽어도 충분해요 😊"; return; }

  const words = (s) => s.replace(/[^\p{L}\p{N}\s]/gu, " ").split(/\s+/).filter((w) => w.length > 1).map((w) => w.slice(0, 3));
  const freq = {};
  words(text).forEach((w) => (freq[w] = (freq[w] || 0) + 1));
  const scored = sentences.map((s, i) => {
    const ws = words(s);
    const score = ws.reduce((sum, w) => sum + (freq[w] || 0), 0) / Math.sqrt(ws.length || 1) + (i === 0 ? 1 : 0);
    return { s, i, score };
  });
  const picked = [...scored].sort((a, b) => b.score - a.score).slice(0, n).sort((a, b) => a.i - b.i);
  out.textContent = picked.map((p) => "• " + p.s).join("\n");
});

// -----------------------------------------
// 5. 번역하기 (파파고 새 창으로 열기)
// -----------------------------------------
$("trGo").addEventListener("click", () => {
  const text = $("trText").value.trim();
  if (!text) return;
  const url = `https://papago.naver.com/?sk=ko&tk=${$("trLang").value}&st=${encodeURIComponent(text)}`;
  window.open(url, "_blank", "noopener");
});

// -----------------------------------------
// 6. 코드 작성기 (HTML을 쓰면 바로 결과가 보여요)
// -----------------------------------------
const examples = {
  hello: `<h1 style="color:#2f6fec; font-family:sans-serif">안녕하세요! 👋</h1>
<p style="font-family:sans-serif">여기 글자를 바꾸면 오른쪽이 바로 바뀌어요.</p>
<div style="background:#e8f0fe; padding:16px; border-radius:12px; font-family:sans-serif">
  나만의 인사 카드를 만들어 보세요!
</div>`,
  button: `<button id="b" style="font-size:20px; padding:12px 24px; border:none; border-radius:999px; background:#2f6fec; color:white; cursor:pointer">
  눌러 보세요!
</button>
<p id="t" style="font-family:sans-serif; font-size:20px"></p>
<script>
  let count = 0;
  document.getElementById("b").onclick = () => {
    count++;
    document.getElementById("t").textContent = count + "번 눌렀어요! 🎉";
  };
<\/script>`,
  clock: `<div id="c" style="font-family:sans-serif; font-size:56px; font-weight:bold; color:#15203b; text-align:center; margin-top:40px"></div>
<script>
  function tick() {
    const d = new Date();
    document.getElementById("c").textContent = d.toLocaleTimeString("ko-KR");
  }
  tick();
  setInterval(tick, 1000);
<\/script>`,
};
function runCode() { $("codeView").srcdoc = $("codeText").value; }
function loadExample(name) { $("codeText").value = examples[name]; runCode(); }
$("codeText").addEventListener("input", runCode);
$("codeEx").addEventListener("change", (e) => loadExample(e.target.value));
$("codeCopy").addEventListener("click", async (e) => {
  const btn = e.currentTarget;
  try { await navigator.clipboard.writeText($("codeText").value); btn.lastChild.textContent = "복사했어요!"; }
  catch { $("codeText").select(); }
});

// 모바일 메뉴
$("menuBtn").addEventListener("click", () => $("nav").classList.toggle("open"));
