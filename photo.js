// =========================================
// 사진 페이지 동작
// =========================================

// ----- 앨범 목록 -----
// 새 앨범을 추가하려면 아래 형식대로 한 줄을 더 쓰고,
// 사진 파일을 images 폴더에 올리면 됩니다.
const albums = [
  { title: "파란 하늘 산책",     cat: "일상", img: "images/photo1.jpg", count: 24, date: "2025.06.12", desc: "구름이 예뻤던 날, 동네 길을 걸으며 찍었어요." },
  { title: "벚꽃 아래에서",      cat: "여행", img: "images/photo2.jpg", count: 32, date: "2025.04.05", desc: "봄 여행에서 만난 벚꽃길이에요." },
  { title: "바다 위 노을",       cat: "풍경", img: "images/photo3.jpg", count: 18, date: "2025.05.20", desc: "해가 지는 바다는 언제 봐도 좋아요." },
  { title: "반짝이는 도시의 밤", cat: "여행", img: "images/photo4.jpg", count: 27, date: "2025.05.02", desc: "강 건너편에서 바라본 야경이에요." },
  { title: "낮잠 자는 고양이",   cat: "동물", img: "images/photo5.jpg", count: 15, date: "2025.06.01", desc: "햇살 아래에서 꿀잠 자는 모습!" },
];

const grid = document.getElementById("grid");
const modal = document.getElementById("modal");
let shown = [];   // 지금 화면에 보이는 앨범들
let current = 0;  // 크게 보는 중인 앨범 번호

// ----- 앨범 카드 그리기 -----
function draw(cat) {
  shown = cat === "전체" ? albums : albums.filter((a) => a.cat === cat);
  grid.innerHTML = shown.map((a, i) => `
    <article class="p-card" data-i="${i}" style="animation-delay:${i * 60}ms">
      <div class="p-thumb">
        <img src="${a.img}" alt="${a.title}" loading="lazy">
        <span class="p-count"><svg class="ic"><use href="#i-image"/></svg>${a.count}</span>
      </div>
      <h3>${a.title}</h3>
      <small>${a.cat} · ${a.date}</small>
    </article>`).join("");
  document.getElementById("empty").hidden = shown.length > 0;
}

// ----- 분류 탭 -----
document.querySelectorAll("#tabs button").forEach((btn) =>
  btn.addEventListener("click", () => {
    document.querySelectorAll("#tabs button").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    draw(btn.dataset.cat);
  }));

// ----- 크게 보기 -----
function openView(i) {
  current = (i + shown.length) % shown.length;
  const a = shown[current];
  document.getElementById("mImg").src = a.img;
  document.getElementById("mImg").alt = a.title;
  document.getElementById("mCat").textContent = a.cat;
  document.getElementById("mTitle").textContent = a.title;
  document.getElementById("mDesc").textContent = a.desc;
  document.getElementById("mDate").textContent = a.date;
  document.getElementById("mCount").textContent = a.count;
  modal.hidden = false;
  document.body.style.overflow = "hidden";
}
function closeView() {
  modal.hidden = true;
  document.body.style.overflow = "";
}

grid.addEventListener("click", (e) => {
  const card = e.target.closest(".p-card");
  if (card) openView(Number(card.dataset.i));
});
document.getElementById("mClose").addEventListener("click", closeView);
document.getElementById("mPrev").addEventListener("click", () => openView(current - 1));
document.getElementById("mNext").addEventListener("click", () => openView(current + 1));
modal.addEventListener("click", (e) => { if (e.target === modal) closeView(); });
document.addEventListener("keydown", (e) => {
  if (modal.hidden) return;
  if (e.key === "Escape") closeView();
  if (e.key === "ArrowLeft") openView(current - 1);
  if (e.key === "ArrowRight") openView(current + 1);
});

// 모바일 메뉴
document.getElementById("menuBtn").addEventListener("click", () =>
  document.getElementById("nav").classList.toggle("open"));

draw("전체");
