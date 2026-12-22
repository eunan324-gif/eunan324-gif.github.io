// =========================================
// 감상문 페이지 동작
// =========================================

// ----- 기본 감상문 목록 -----
// 새 글을 직접 추가하려면 아래 형식대로 한 덩어리를 더 쓰면 됩니다.
// pick: true 이면 "추천순"에서 앞쪽에 나와요.
const basePosts = [
  {
    id: "p1", cat: "영화", title: "너의 이름은, 그리고 남겨진 것들", sub: "다시 봐도 눈물나는 명작...!",
    img: "images/review1.jpg", date: "2025.06.12", likes: 142, pick: true,
    content: "오랜만에 다시 봤는데, 처음 봤을 때와는 또 다른 장면에서 마음이 움직였어요.\n\n하늘과 노을을 그린 장면들이 정말 아름다웠고, 서로를 잊지 않으려는 두 사람의 마음이 오래 남았어요.",
  },
  {
    id: "p2", cat: "도서", title: "오늘도 책과 함께", sub: "가장 기억에 남는 문장들",
    img: "images/review2.jpg", date: "2025.06.10", likes: 128, pick: true,
    content: "창가에 앉아 따뜻한 차를 마시며 책을 읽었어요.\n\n이번 달에 읽은 책들 중에서 마음에 남은 문장들을 공책에 옮겨 적어 보았습니다.",
  },
  {
    id: "p3", cat: "여행", title: "제주도 여행 후기!", sub: "푸른 바다와 함께한 하루",
    img: "images/review3.jpg", date: "2025.06.08", likes: 110, pick: false,
    content: "바다 색이 정말 믿기지 않을 만큼 파랬어요.\n\n해안 도로를 따라 걷다가 작은 카페에서 쉬었던 시간이 가장 좋았습니다.",
  },
  {
    id: "p4", cat: "애니메이션", title: "스파이 패밀리 감상 후기", sub: "가족이란 무엇일까?",
    img: "images/review4.jpg", date: "2025.06.05", likes: 95, pick: false,
    content: "웃기면서도 따뜻한 이야기였어요.\n\n진짜 가족이 아니었던 세 사람이 점점 서로를 아끼게 되는 모습이 인상 깊었습니다.",
  },
  {
    id: "p5", cat: "음악", title: "비 오는 밤의 플레이리스트", sub: "잔잔한 노래가 주는 위로",
    img: "images/playlist2.jpg", date: "2025.05.30", likes: 88, pick: true,
    content: "비 오는 밤에 창밖을 보며 들었던 노래들을 모아 봤어요.\n\n가사 하나하나가 오늘따라 더 마음에 와닿았습니다.",
  },
  {
    id: "p6", cat: "전시회·공연", title: "빛으로 가득한 전시회", sub: "도시의 밤을 닮은 작품들",
    img: "images/photo4.jpg", date: "2025.05.24", likes: 64, pick: false,
    content: "어두운 전시실 안을 빛으로 채운 작품들이 정말 신기했어요.\n\n사진으로는 다 담기지 않아서, 꼭 직접 가서 보길 추천해요!",
  },
];

// 카테고리별 아이콘과 기본 그림 (내가 쓴 글에 사용)
const catIcon = { "영화": "film", "애니메이션": "tv", "도서": "book", "음악": "music", "전시회·공연": "ticket", "여행": "plane", "일상·기타": "daily" };
const catImg = { "영화": "images/review1.jpg", "애니메이션": "images/review4.jpg", "도서": "images/review2.jpg", "음악": "images/playlist2.jpg", "전시회·공연": "images/photo4.jpg", "여행": "images/review3.jpg", "일상·기타": "images/photo1.jpg" };

const AUTHOR = "은안이";

// ----- 브라우저에 저장하기 (내가 쓴 글, 좋아요) -----
function load(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
}
function save(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
}
let myPosts = load("review-my-posts", []);
let liked = load("review-liked", []);

const allPosts = () => [...myPosts, ...basePosts];
const likeCount = (p) => p.likes + (liked.includes(p.id) ? 1 : 0);

let cat = "전체";
let sort = "new";
let expanded = false;   // "더 보기"를 눌렀는지
const PAGE = 4;         // 처음에 보여 줄 카드 수

// ----- 카드 그리기 -----
function chip(p) {
  return `<span class="r-chip"><svg class="ic"><use href="#i-${catIcon[p.cat] || "daily"}"/></svg>${p.cat}</span>`;
}
function heart(p) {
  const on = liked.includes(p.id);
  return `<button class="r-like ${on ? "on" : ""}" data-like="${p.id}" aria-label="좋아요"><svg class="ic"><use href="#i-heart"/></svg><span>${likeCount(p)}</span></button>`;
}
// 글에 들어간 < > 같은 기호를 안전하게 바꾸기
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

function drawCards() {
  let list = allPosts().filter((p) => cat === "전체" || p.cat === cat);
  if (sort === "new") list.sort((a, b) => b.date.localeCompare(a.date));
  if (sort === "like") list.sort((a, b) => likeCount(b) - likeCount(a));
  if (sort === "pick") list.sort((a, b) => (b.pick ? 1 : 0) - (a.pick ? 1 : 0) || likeCount(b) - likeCount(a));

  const moreBtn = document.getElementById("moreBtn");
  moreBtn.hidden = list.length <= PAGE;
  moreBtn.textContent = expanded ? "접기" : `감상문 더 보기 (${list.length - PAGE})`;
  if (!expanded) list = list.slice(0, PAGE);

  document.getElementById("cards").innerHTML = list.map((p, i) => `
    <article class="r-card" data-id="${p.id}" style="animation-delay:${i * 50}ms">
      <div class="r-img ${p.img ? "" : "none"}" style="${p.img ? `background-image:url('${p.img}')` : ""}">${chip(p)}</div>
      <div class="r-card-body">
        <h3>${esc(p.title)}</h3>
        <p class="r-sub">${esc(p.sub || "")}</p>
        <div class="r-meta">
          <img class="r-avatar" src="images/review-mascot.png" alt="">
          <span>${AUTHOR}</span><span class="bar"></span><span>${p.date}</span>
          ${heart(p)}
        </div>
      </div>
    </article>`).join("");
  document.getElementById("empty").hidden = list.length > 0;
}

function drawTop() {
  const top = [...allPosts()].sort((a, b) => likeCount(b) - likeCount(a)).slice(0, 5);
  document.getElementById("top").innerHTML = top.map((p, i) => `
    <li data-id="${p.id}">
      <span class="r-num">${i + 1}</span>
      <span class="t">${esc(p.title)}</span>
      <span class="l"><svg class="ic"><use href="#i-heart"/></svg>${likeCount(p)}</span>
    </li>`).join("");
}

function drawAll() { drawCards(); drawTop(); }

document.getElementById("moreBtn").addEventListener("click", () => { expanded = !expanded; drawCards(); });

// ----- 카테고리, 정렬 -----
document.querySelectorAll("#cats button").forEach((btn) =>
  btn.addEventListener("click", () => {
    document.querySelectorAll("#cats button").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    cat = btn.dataset.cat;
    drawCards();
  }));

function setSort(s) {
  sort = s;
  document.querySelectorAll("#sort button").forEach((b) => b.classList.toggle("active", b.dataset.sort === s));
  drawCards();
}
document.querySelectorAll("#sort button").forEach((btn) => btn.addEventListener("click", () => setSort(btn.dataset.sort)));
document.querySelector("[data-sort-go]").addEventListener("click", () => {
  setSort("like");
  document.querySelector(".r-main").scrollIntoView({ behavior: "smooth", block: "start" });
});

// ----- 좋아요 -----
function toggleLike(id) {
  liked = liked.includes(id) ? liked.filter((x) => x !== id) : [...liked, id];
  save("review-liked", liked);
  drawAll();
  if (!readModal.hidden && openId === id) fillRead(id);
}

// ----- 읽기 창 -----
const readModal = document.getElementById("readModal");
const writeModal = document.getElementById("writeModal");
let openId = null;

function fillRead(id) {
  const p = allPosts().find((x) => x.id === id);
  if (!p) return;
  openId = id;
  const img = document.getElementById("rImg");
  img.className = "r-read-img" + (p.img ? "" : " none");
  img.style.backgroundImage = p.img ? `url('${p.img}')` : "";
  document.getElementById("rCat").outerHTML = chip(p).replace('class="r-chip"', 'class="r-chip" id="rCat"');
  document.getElementById("rTitle").textContent = p.title;
  document.getElementById("rSub").textContent = p.sub || "";
  document.getElementById("rAuthor").textContent = AUTHOR;
  document.getElementById("rDate").textContent = p.date;
  const likeBtn = document.getElementById("rLike");
  likeBtn.classList.toggle("on", liked.includes(p.id));
  likeBtn.querySelector("span").textContent = likeCount(p);
  document.getElementById("rContent").textContent = p.content;
  document.getElementById("rDelete").hidden = !p.mine;
}
function showModal(m) { m.hidden = false; document.body.style.overflow = "hidden"; }
function hideModals() { readModal.hidden = true; writeModal.hidden = true; document.body.style.overflow = ""; }

document.getElementById("rLike").addEventListener("click", () => toggleLike(openId));
document.getElementById("rDelete").addEventListener("click", () => {
  if (!confirm("이 글을 지울까요? 지운 글은 되돌릴 수 없어요.")) return;
  myPosts = myPosts.filter((p) => p.id !== openId);
  save("review-my-posts", myPosts);
  hideModals();
  drawAll();
});

// 카드, TOP 5 목록, 좋아요 버튼 클릭
document.addEventListener("click", (e) => {
  const likeBtn = e.target.closest("[data-like]");
  if (likeBtn) { e.stopPropagation(); toggleLike(likeBtn.dataset.like); return; }
  const item = e.target.closest(".r-card, #top li");
  if (item) { fillRead(item.dataset.id); showModal(readModal); }
});

// ----- 글쓰기 -----
function openWrite() {
  const form = document.getElementById("writeForm");
  form.reset();
  if (cat !== "전체") form.cat.value = cat;
  showModal(writeModal);
  form.title.focus();
}
document.getElementById("writeBtn").addEventListener("click", openWrite);
document.getElementById("bannerBtn").addEventListener("click", openWrite);

document.getElementById("writeForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const f = e.target;
  const d = new Date();
  const date = `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, "0")}.${String(d.getDate()).padStart(2, "0")}`;
  myPosts.unshift({
    id: "my" + Date.now(), mine: true, cat: f.cat.value,
    title: f.title.value.trim(), sub: f.sub.value.trim(), content: f.content.value.trim(),
    img: catImg[f.cat.value], date, likes: 0, pick: false,
  });
  save("review-my-posts", myPosts);
  hideModals();
  setSort("new");
  drawTop();
});

// 창 닫기 (✕ 버튼, 바깥 클릭, Esc)
document.querySelectorAll("[data-close]").forEach((b) => b.addEventListener("click", hideModals));
[readModal, writeModal].forEach((m) => m.addEventListener("click", (e) => { if (e.target === m) hideModals(); }));
document.addEventListener("keydown", (e) => { if (e.key === "Escape") hideModals(); });

// 모바일 메뉴
document.getElementById("menuBtn").addEventListener("click", () =>
  document.getElementById("nav").classList.toggle("open"));

drawAll();
