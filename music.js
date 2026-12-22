// =========================================
// 음악 페이지 동작
// =========================================

// ----- 곡 목록 -----
// src에 음악 파일 경로를 넣으면 실제로 재생됩니다. (예: "music/night-walk.mp3")
// src가 비어 있으면 진행 바만 움직이는 "연습 모드"로 동작합니다.
// ※ 직접 만들었거나 사용 허락을 받은 음악 파일만 올려 주세요.
const tracks = [
  { title: "너와 걷는 밤",     artist: "플레이리스트 소녀",        cover: "images/music-album.jpg", duration: 204, src: "" },
  { title: "사랑은 늘 도망가", artist: "임영웅",                   cover: "",  thumb: "g1", duration: 210, src: "" },
  { title: "APT.",            artist: "로제 (ROSÉ), Bruno Mars", cover: "",  thumb: "g2", duration: 170, src: "" },
  { title: "봄이 오는 소리",   artist: "플레이리스트 소녀",        cover: "images/playlist1.jpg", duration: 186, src: "" },
  { title: "포근한 오후",      artist: "힐링 타임",               cover: "images/playlist3.jpg", duration: 228, src: "" },
];

// 인기 차트 순서 (tracks 번호)
const chart = [1, 2, 0, 3, 4];

// ----- 화면 요소 -----
const $ = (id) => document.getElementById(id);
const player = $("player"), audio = $("audio");
const bar = $("pBar"), playBtn = $("pPlay");

let current = 0;      // 지금 곡 번호
let time = 42;        // 지금 재생 위치(초)
let playing = false;
let shuffle = false, repeat = false;
let fakeTimer = null;

// 초 → "03:24" 형태로 바꾸기
const fmt = (s) => String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(Math.floor(s % 60)).padStart(2, "0");

// ----- 인기 차트 목록 그리기 -----
function drawChart() {
  $("rank").innerHTML = chart.map((t, i) => {
    const tr = tracks[t];
    const img = tr.cover
      ? `<img class="m-thumb" src="${tr.cover}" alt="">`
      : `<span class="m-thumb ${tr.thumb}"></span>`;
    return `<li data-i="${t}">
      <span class="m-num">${i + 1}</span>${img}
      <span class="t"><strong>${tr.title}</strong><small>${tr.artist}</small></span>
      <button class="m-round" data-track="${t}" aria-label="${tr.title} 재생"><svg class="ic fill"><use href="#i-play"/></svg></button>
    </li>`;
  }).join("");
}

// ----- 화면 갱신 -----
function updateTime() {
  const total = tracks[current].duration;
  bar.max = total;
  bar.value = time;
  bar.style.setProperty("--p", (time / total * 100) + "%");
  $("pNow").textContent = fmt(time);
  $("pTotal").textContent = fmt(total);
}

function updateUI() {
  const tr = tracks[current];
  $("pTitle").textContent = tr.title;
  $("pArtist").textContent = tr.artist;
  $("pCover").src = tr.cover || "images/music-album.jpg";
  player.classList.toggle("playing", playing);
  $("pBadge").lastChild.textContent = playing ? "지금 재생 중" : "일시 정지";
  playBtn.innerHTML = `<svg class="ic fill"><use href="#i-${playing ? "pause" : "play"}"/></svg>`;

  // 차트와 플레이리스트의 재생 버튼 표시
  document.querySelectorAll("[data-track]").forEach((b) => {
    const on = playing && Number(b.dataset.track) === current;
    b.classList.toggle("on", on);
    if (b.classList.contains("m-round"))
      b.innerHTML = `<svg class="ic fill"><use href="#i-${on ? "pause" : "play"}"/></svg>`;
  });
  document.querySelectorAll("#rank li").forEach((li) =>
    li.classList.toggle("now", Number(li.dataset.i) === current));
  updateTime();
}

// ----- 재생 / 정지 -----
function play() {
  playing = true;
  const tr = tracks[current];
  if (tr.src) {
    if (!audio.src.endsWith(tr.src)) audio.src = tr.src;
    audio.currentTime = time;
    audio.play().catch(() => {});
  } else {
    clearInterval(fakeTimer);
    fakeTimer = setInterval(() => {
      time += 1;
      if (time >= tr.duration) return ended();
      updateTime();
    }, 1000);
  }
  updateUI();
}

function pause() {
  playing = false;
  audio.pause();
  clearInterval(fakeTimer);
  updateUI();
}

function load(i, autoPlay = true) {
  pause();
  current = (i + tracks.length) % tracks.length;
  time = 0;
  audio.removeAttribute("src");
  if (autoPlay) play(); else updateUI();
}

function next() {
  if (shuffle) {
    let r;
    do { r = Math.floor(Math.random() * tracks.length); } while (r === current && tracks.length > 1);
    load(r);
  } else load(current + 1);
}

function ended() {
  if (repeat) { time = 0; pause(); play(); }
  else next();
}

// 실제 음악 파일이 있을 때
audio.addEventListener("timeupdate", () => { time = audio.currentTime; updateTime(); });
audio.addEventListener("ended", ended);

// ----- 버튼 연결 -----
playBtn.addEventListener("click", () => (playing ? pause() : play()));
$("pNext").addEventListener("click", next);
$("pPrev").addEventListener("click", () => (time > 3 ? (time = 0, playing ? (pause(), play()) : updateTime()) : load(current - 1)));
$("pShuffle").addEventListener("click", (e) => { shuffle = !shuffle; e.currentTarget.classList.toggle("on", shuffle); });
$("pRepeat").addEventListener("click", (e) => { repeat = !repeat; e.currentTarget.classList.toggle("on", repeat); });
$("pLike").addEventListener("click", (e) => e.currentTarget.classList.toggle("on"));
$("pAdd").addEventListener("click", (e) => e.currentTarget.classList.toggle("on"));

// 진행 바를 끌어서 위치 옮기기
bar.addEventListener("input", () => {
  time = Number(bar.value);
  if (tracks[current].src) audio.currentTime = time;
  updateTime();
});

// 차트, 플레이리스트, "지금 바로 듣기" 버튼
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-track]");
  if (!b) return;
  const i = Number(b.dataset.track);
  if (i === current) playing ? pause() : play();
  else load(i);
});

// 카테고리 선택 표시
document.querySelectorAll("#cats button").forEach((btn) =>
  btn.addEventListener("click", () => {
    document.querySelectorAll("#cats button").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
  }));

// 모바일 메뉴
$("menuBtn").addEventListener("click", () => $("nav").classList.toggle("open"));

// ----- 시작 -----
drawChart();
updateUI();
