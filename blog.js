// =========================================
// 블로그 페이지 동작
// =========================================
const $ = (id) => document.getElementById(id);

// ----- 기본 블로그 글 -----
// 새 글을 모두에게 보이게 하려면 아래 형식대로 한 덩어리를 추가하고 GitHub에 올리세요.
// img를 비워 두면("") 카테고리 색과 그림 이모지가 대신 나와요.
const basePosts = [
  { id: "b1", cat: "일상", title: "오늘도 맑은 하루 ☀️", sub: "날씨가 정말 좋네요!", date: "2025.06.12", img: "images/blog1.jpg",
    content: "아침에 창문을 열었더니 하늘이 정말 파랬어요.\n\n오랜만에 공원까지 걸어갔는데, 바람도 시원하고 풀 냄새도 좋았어요. 이런 날은 괜히 기분이 좋아져요.\n\n내일도 오늘처럼 맑았으면 좋겠어요!" },
  { id: "b2", cat: "여행", title: "벚꽃과 함께한 하루", sub: "벚꽃이 정말 예뻤어요 :)", date: "2025.05.28", img: "images/blog2.jpg",
    content: "벚꽃 길을 따라 천천히 걸었어요.\n\n바람이 불 때마다 꽃잎이 눈처럼 떨어져서 사진을 엄청 많이 찍었답니다. 사진 페이지에도 몇 장 올려 둘게요!" },
  { id: "b3", cat: "일상", title: "취미는 게임과 커피", sub: "오늘도 힐링타임~", date: "2025.05.20", img: "images/blog3.jpg",
    content: "할 일을 다 끝내고 따뜻한 커피 한 잔과 함께 게임을 했어요.\n\n요즘 가장 좋아하는 시간이에요. 여러분의 힐링 방법은 무엇인가요?" },
  { id: "b4", cat: "공부", title: "HTML로 홈페이지 만들기", sub: "처음으로 웹사이트를 만들어 봤어요", date: "2025.05.15", img: "",
    content: "HTML은 웹페이지의 뼈대, CSS는 옷, JavaScript는 움직임을 담당한다는 걸 배웠어요.\n\n처음에는 어려웠지만 화면에 내가 만든 글자가 나오니까 정말 신기했어요!" },
  { id: "b5", cat: "여행", title: "바닷가 노을 산책", sub: "하늘이 주황색으로 물들었어요", date: "2025.05.10", img: "images/photo3.jpg",
    content: "해가 질 때쯤 바닷가를 걸었어요.\n\n파도 소리를 들으면서 노을을 보니까 마음이 차분해졌어요." },
  { id: "b6", cat: "공부", title: "시험 공부 계획 세우기", sub: "하루에 조금씩, 꾸준히!", date: "2025.05.02", img: "",
    content: "이번 시험은 미리 계획을 세워서 공부해 보기로 했어요.\n\n1. 과목별로 공부할 범위 정리하기\n2. 하루에 할 양 나누기\n3. 주말에는 복습하기\n\n꼭 지켜 볼게요!" },
  { id: "b7", cat: "기타", title: "우리 집 고양이 이야기", sub: "오늘도 낮잠 중이에요", date: "2025.04.27", img: "images/photo5.jpg",
    content: "햇살 잘 드는 자리를 귀신같이 찾아서 낮잠을 자요.\n\n자는 모습이 너무 귀여워서 한참 동안 구경했어요." },
  { id: "b8", cat: "기타", title: "밤에 듣는 노래", sub: "잔잔한 노래가 좋아요", date: "2025.04.20", img: "images/playlist2.jpg",
    content: "잠들기 전에 듣는 노래 목록을 만들어 봤어요.\n\n음악 페이지의 '감성 밤 플레이리스트'도 들어 보세요!" },
  { id: "b9", cat: "공부", title: "GitHub 처음 써 본 날", sub: "내 홈페이지가 인터넷에!", date: "2025.04.12", img: "",
    content: "저장소를 만들고 파일을 올렸더니, 정말로 내 주소로 홈페이지가 열렸어요!\n\n앞으로 이 블로그에 배운 것들을 차곡차곡 기록할 거예요." },
];

const CATS = ["일상", "여행", "공부", "기타"];
const EMOJI = { "일상": "☀️", "여행": "✈️", "공부": "📚", "기타": "💬" };
const PAGE = 6;

// ----- 브라우저 저장 (내가 쓴 글) -----
function load(key, fb) { try { return JSON.parse(localStorage.getItem(key)) ?? fb; } catch { return fb; } }
function save(key, v) { try { localStorage.setItem(key, JSON.stringify(v)); } catch {} }
let myPosts = load("blog-my-posts", []);
const allPosts = () => [...myPosts, ...basePosts].sort((a, b) => b.date.localeCompare(a.date));

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

let cat = "전체";
let query = "";
let expanded = false;
let shownList = [];

// ----- 썸네일 -----
function thumb(p, cls) {
  return p.img
    ? `<div class="${cls}" style="background-image:url('${p.img}')">`
    : `<div class="${cls} none g-${p.cat}">${EMOJI[p.cat] || "📝"}`;
}

// ----- 글 목록 그리기 -----
function drawGrid() {
  let list = allPosts().filter((p) => cat === "전체" || p.cat === cat);
  if (query) {
    const q = query.toLowerCase();
    list = list.filter((p) => (p.title + p.sub + p.content).toLowerCase().includes(q));
  }
  shownList = list;

  // 지금 보고 있는 조건 표시
  const status = $("status");
  const label = query ? `"${esc(query)}" 검색 결과 ${list.length}개` : cat !== "전체" ? `${cat} 글 ${list.length}개` : "";
  status.hidden = !label;
  status.innerHTML = label ? `${label} <button id="clearBtn">전체 글 보기</button>` : "";

  const more = $("moreBtn");
  more.hidden = list.length <= PAGE;
  more.textContent = expanded ? "접기" : `글 더 보기 (${list.length - PAGE})`;
  const visible = expanded ? list : list.slice(0, PAGE);

  $("grid").innerHTML = visible.map((p, i) => `
    <article class="b-card" data-id="${p.id}" style="animation-delay:${i * 50}ms">
      ${thumb(p, "b-thumb")}<span class="b-chip">${p.cat}</span></div>
      <h3>${esc(p.title)}</h3>
      <time>${p.date}</time>
      <p>${esc(p.sub || "")}</p>
    </article>`).join("");
  $("empty").hidden = list.length > 0;
}

function drawSide() {
  const posts = allPosts();
  $("cats").innerHTML = CATS.map((c) => `
    <li><button data-cat="${c}" class="${cat === c ? "active" : ""}">
      <svg class="ic fill"><use href="#i-diamond"/></svg>${c} <small>(${posts.filter((p) => p.cat === c).length})</small>
    </button></li>`).join("");
  $("recent").innerHTML = posts.slice(0, 4).map((p) => `
    <li data-id="${p.id}"><strong>${esc(p.title)}</strong><time>${p.date}</time></li>`).join("");
}

function drawAll() { drawGrid(); drawSide(); }

function setCat(c) {
  cat = c; query = ""; expanded = false;
  $("searchInput").value = "";
  drawAll();
}

// ----- 클릭 처리 -----
document.addEventListener("click", (e) => {
  if (e.target.closest("#clearBtn")) return setCat("전체");
  const catBtn = e.target.closest("#cats button");
  if (catBtn) return setCat(cat === catBtn.dataset.cat ? "전체" : catBtn.dataset.cat);
  const item = e.target.closest(".b-card, #recent li");
  if (item) openPost(item.dataset.id);
});
$("allBtn").addEventListener("click", () => setCat("전체"));
$("moreBtn").addEventListener("click", () => { expanded = !expanded; drawGrid(); });

// 검색 (위쪽 검색창)
$("searchForm").addEventListener("submit", (e) => {
  e.preventDefault();
  query = $("searchInput").value.trim();
  cat = "전체"; expanded = true;
  drawAll();
  document.querySelector(".b-layout").scrollIntoView({ behavior: "smooth" });
});

// ----- 글 읽기 -----
const readModal = $("readModal"), writeModal = $("writeModal");
let currentId = null;

function openPost(id) {
  const list = shownList.length && shownList.some((p) => p.id === id) ? shownList : allPosts();
  const i = list.findIndex((p) => p.id === id);
  const p = list[i];
  if (!p) return;
  currentId = id;

  const img = $("rImg");
  img.className = "b-read-img" + (p.img ? "" : ` g-${p.cat}`);
  img.style.backgroundImage = p.img ? `url('${p.img}')` : "";
  img.textContent = p.img ? "" : EMOJI[p.cat] || "📝";
  $("rCat").textContent = p.cat;
  $("rTitle").textContent = p.title;
  $("rDate").textContent = p.date;
  $("rContent").textContent = p.content;
  $("rDelete").hidden = !p.mine;

  // 이전 글 / 다음 글 (목록 순서 기준)
  const prev = list[i + 1], next = list[i - 1];
  $("rPrev").disabled = !prev; $("rPrev").onclick = () => prev && openPost(prev.id);
  $("rNext").disabled = !next; $("rNext").onclick = () => next && openPost(next.id);

  history.replaceState(null, "", "#" + id);   // 주소 뒤에 #글번호 붙이기
  readModal.hidden = false;
  readModal.scrollTop = 0;
  document.body.style.overflow = "hidden";
}

function closeModals() {
  readModal.hidden = true; writeModal.hidden = true;
  document.body.style.overflow = "";
  if (location.hash) history.replaceState(null, "", location.pathname);
}
document.querySelectorAll("[data-close]").forEach((b) => b.addEventListener("click", closeModals));
[readModal, writeModal].forEach((m) => m.addEventListener("click", (e) => { if (e.target === m) closeModals(); }));
document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeModals(); });

// 글 주소 복사 (친구에게 특정 글을 보낼 때)
$("rCopy").addEventListener("click", async () => {
  const btn = $("rCopy");
  try { await navigator.clipboard.writeText(location.href); btn.lastChild.textContent = "복사했어요!"; }
  catch { btn.lastChild.textContent = location.href; }
  setTimeout(() => (btn.lastChild.textContent = "글 주소 복사"), 1800);
});

$("rDelete").addEventListener("click", () => {
  if (!confirm("이 글을 지울까요? 지운 글은 되돌릴 수 없어요.")) return;
  myPosts = myPosts.filter((p) => p.id !== currentId);
  save("blog-my-posts", myPosts);
  closeModals(); drawAll();
});

// ----- 새 글 쓰기 -----
$("writeBtn").addEventListener("click", () => {
  const f = $("writeForm");
  f.reset();
  $("ghGuide").hidden = true;
  if (cat !== "전체") f.cat.value = cat;
  writeModal.hidden = false;
  document.body.style.overflow = "hidden";
  f.title.focus();
});
$("writeForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const f = e.target;
  const img = f.img.value.trim() ? "images/" + f.img.value.trim().split(/[\\/]/).pop() : "";
  myPosts.unshift({ id: "my" + Date.now(), mine: true, cat: f.cat.value, title: f.title.value.trim(), sub: f.sub.value.trim(), content: f.content.value.trim(), date: today(), img });
  save("blog-my-posts", myPosts);
  closeModals();
  setCat("전체");
});

// ----- GitHub에 올릴 코드 만들기 (글쓰기 도우미) -----
// 다음 글 번호 정하기: 지금 있는 b숫자 중 가장 큰 수 + 1
function nextId() {
  const nums = basePosts.map((p) => Number((p.id.match(/^b(\d+)$/) || [])[1]) || 0);
  const last = load("blog-last-id", 0);
  const n = Math.max(...nums, last) + 1;
  save("blog-last-id", n);   // 올리기 전에 여러 글을 써도 번호가 겹치지 않게
  return "b" + n;
}
function today() {
  const d = new Date();
  return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, "0")}.${String(d.getDate()).padStart(2, "0")}`;
}
function makeCode(f) {
  const s = (v) => JSON.stringify(v);   // 따옴표, 줄바꿈을 자동으로 안전하게 바꿔 줌
  const img = f.img.value.trim() ? "images/" + f.img.value.trim().split(/[\\/]/).pop() : "";
  return `  { id: ${s(nextId())}, cat: ${s(f.cat.value)}, title: ${s(f.title.value.trim())}, sub: ${s(f.sub.value.trim())}, date: ${s(today())}, img: ${s(img)},\n` +
         `    content: ${s(f.content.value.trim())} },\n`;
}
$("ghCopy").addEventListener("click", async () => {
  const f = $("writeForm");
  if (!f.reportValidity()) return;   // 제목, 내용이 비어 있으면 알려 주기
  const code = makeCode(f);
  $("ghCode").textContent = code;
  $("ghGuide").hidden = false;
  try { await navigator.clipboard.writeText(code); }
  catch { $("ghGuide").querySelector(".ok").textContent = "⚠️ 자동 복사가 안 됐어요. 아래 '복사된 코드 보기'를 열어 직접 복사해 주세요."; }
  $("ghGuide").scrollIntoView({ behavior: "smooth", block: "nearest" });
});

// 모바일 메뉴
$("menuBtn").addEventListener("click", () => $("nav").classList.toggle("open"));

// ----- 시작 -----
drawAll();
// 주소에 #b3 처럼 글 번호가 있으면 그 글을 바로 열기
if (location.hash) openPost(location.hash.slice(1));
window.addEventListener("hashchange", () => location.hash && openPost(location.hash.slice(1)));
