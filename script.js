// ===== 슬라이드를 만들어 주는 함수 =====
// slides: 슬라이드 요소들, dotsBox: 점(●) 버튼을 넣을 곳, delay: 자동 넘김 시간(ms)
function makeSlider(slides, dotsBox, delay, prevBtn, nextBtn) {
  let current = 0;
  let timer;

  // 슬라이드 개수만큼 점 버튼 만들기
  slides.forEach((_, i) => {
    const dot = document.createElement("button");
    dot.setAttribute("aria-label", (i + 1) + "번째 슬라이드");
    dot.addEventListener("click", () => { show(i); restart(); });
    dotsBox.appendChild(dot);
  });
  const dots = dotsBox.querySelectorAll("button");

  function show(index) {
    current = (index + slides.length) % slides.length; // 처음/끝에서 돌아가기
    slides.forEach((s, i) => s.classList.toggle("active", i === current));
    dots.forEach((d, i) => d.classList.toggle("active", i === current));
  }

  function restart() {
    clearInterval(timer);
    timer = setInterval(() => show(current + 1), delay);
  }

  if (prevBtn) prevBtn.addEventListener("click", () => { show(current - 1); restart(); });
  if (nextBtn) nextBtn.addEventListener("click", () => { show(current + 1); restart(); });

  show(0);
  restart();
}

// 메인 배너 슬라이드 (5초마다 넘어감)
makeSlider(
  document.querySelectorAll(".hero-slide"),
  document.querySelector(".hero-dots"),
  5000,
  document.querySelector(".hero-arrow.prev"),
  document.querySelector(".hero-arrow.next")
);

// 추천 콘텐츠 슬라이드 (4초마다 넘어감)
makeSlider(
  document.querySelectorAll(".rec-item"),
  document.querySelector(".rec-dots"),
  4000
);

// ===== 모바일 메뉴 열고 닫기 =====
document.getElementById("menuBtn").addEventListener("click", () => {
  document.getElementById("nav").classList.toggle("open");
});
