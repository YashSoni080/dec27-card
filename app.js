(() => {
  const PHOTOS = [
    { src: "assets/photos/02-yellow.webp", caption: "Always glowing ✨" },
    { src: "assets/photos/03-sunset.webp", caption: "Golden hour looks good on you" },
    { src: "assets/photos/04-poshak.webp", caption: "That smile > everything" },
    { src: "assets/photos/05-green.webp", caption: "Pure sunshine 🌿" },
    { src: "assets/photos/06-emerald.webp", caption: "Graceful as always" },
    { src: "assets/photos/07-crimson.webp", caption: "Forever my favorite" },
  ];

  /* ==================== AMBIENT + CONFETTI CANVAS ==================== */
  const canvas = document.getElementById("fx-canvas");
  const ctx = canvas.getContext("2d");
  let width = 0;
  let height = 0;
  const motes = [];
  const confetti = [];
  const COLORS = ["#c9586b", "#e8b4bc", "#d4a373", "#f6d8ae", "#8c3b4a", "#ffffff"];

  function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function initMotes() {
    motes.length = 0;
    const count = Math.min(26, Math.floor((width * height) / 18000));
    for (let i = 0; i < count; i++) {
      motes.push({
        x: Math.random() * width,
        y: Math.random() * height,
        r: 1.2 + Math.random() * 2.2,
        vx: (Math.random() - 0.5) * 0.25,
        vy: -0.15 - Math.random() * 0.35,
        alpha: 0.2 + Math.random() * 0.45,
      });
    }
  }

  function spawnConfetti(originX, originY, amount = 55) {
    for (let i = 0; i < amount; i++) {
      const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.9;
      const speed = 3.5 + Math.random() * 6.5;
      confetti.push({
        x: originX,
        y: originY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.5,
        w: 5 + Math.random() * 5,
        h: 3 + Math.random() * 4,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.22,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
        life: 1,
        decay: 0.008 + Math.random() * 0.007,
      });
    }
  }

  function tick() {
    ctx.clearRect(0, 0, width, height);

    for (const m of motes) {
      m.x += m.vx;
      m.y += m.vy;
      if (m.y < -10) m.y = height + 10;
      if (m.x < -10) m.x = width + 10;
      if (m.x > width + 10) m.x = -10;

      ctx.beginPath();
      ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(201, 154, 91, ${m.alpha})`;
      ctx.fill();
    }

    for (let i = confetti.length - 1; i >= 0; i--) {
      const c = confetti[i];
      c.x += c.vx;
      c.y += c.vy;
      c.vy += 0.14;
      c.vx *= 0.99;
      c.rot += c.vRot;
      c.life -= c.decay;

      if (c.life <= 0 || c.y > height + 30) {
        confetti.splice(i, 1);
        continue;
      }

      ctx.save();
      ctx.globalAlpha = Math.max(0, c.life);
      ctx.translate(c.x, c.y);
      ctx.rotate(c.rot);
      ctx.fillStyle = c.color;
      ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
      ctx.restore();
    }

    requestAnimationFrame(tick);
  }

  resizeCanvas();
  initMotes();
  window.addEventListener("resize", () => {
    resizeCanvas();
    initMotes();
  });
  requestAnimationFrame(tick);

  /* ==================== ENVELOPE OPENING ==================== */
  const envelopeScreen = document.getElementById("envelope-screen");
  const envelopeTrigger = document.getElementById("envelope-trigger");
  const cardStage = document.getElementById("card-stage");
  const narazModal = document.getElementById("naraz-modal");
  const narazYes = document.getElementById("naraz-yes");
  const narazNo = document.getElementById("naraz-no");
  const narazReply = document.getElementById("naraz-reply");
  let isOpened = false;

  function showNarazPrompt() {
    if (isOpened) return;
    narazReply.textContent = "";
    narazModal.classList.remove("hidden");
  }

  function openCard() {
    if (isOpened) return;
    isOpened = true;
    narazModal.classList.add("hidden");
    envelopeTrigger.classList.add("opened");

    const rect = envelopeTrigger.getBoundingClientRect();
    spawnConfetti(rect.left + rect.width / 2, rect.top + rect.height / 2, 60);

    setTimeout(() => {
      envelopeScreen.classList.add("fade-out");
      cardStage.classList.remove("hidden");
    }, 620);

    setTimeout(() => {
      envelopeScreen.style.display = "none";
    }, 1300);
  }

  envelopeTrigger.addEventListener("click", showNarazPrompt);
  envelopeTrigger.addEventListener(
    "touchend",
    (e) => {
      e.preventDefault();
      showNarazPrompt();
    },
    { passive: false }
  );
  envelopeTrigger.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      showNarazPrompt();
    }
  });

  narazYes.addEventListener("click", openCard);
  narazNo.addEventListener("click", () => {
    narazReply.textContent = "Rhnde Fir 😔";
  });
  narazModal.addEventListener("click", (e) => {
    if (e.target === narazModal) {
      narazModal.classList.add("hidden");
    }
  });

  /* ==================== PAGE NAVIGATION ==================== */
  const pages = Array.from(document.querySelectorAll(".card-page"));
  const dots = Array.from(document.querySelectorAll(".dot"));
  const prevBtn = document.getElementById("prev-btn");
  const nextBtn = document.getElementById("next-btn");
  const pagesTrack = document.getElementById("pages-track");
  let currentPage = 0;

  function goToPage(index) {
    if (index < 0 || index >= pages.length || index === currentPage) return;

    pages.forEach((page, i) => {
      page.classList.remove("active", "exit-left");
      if (i < index) {
        page.classList.add("exit-left");
      }
    });

    pages[index].classList.add("active");
    dots.forEach((dot, i) => dot.classList.toggle("active", i === index));
    currentPage = index;
    prevBtn.disabled = currentPage === 0;
    nextBtn.disabled = currentPage === pages.length - 1;
  }

  prevBtn.addEventListener("click", () => goToPage(currentPage - 1));
  nextBtn.addEventListener("click", () => goToPage(currentPage + 1));
  dots.forEach((dot) => {
    dot.addEventListener("click", () => goToPage(Number(dot.dataset.goto)));
  });

  /* Horizontal swipe between card pages */
  let touchStartX = 0;
  let touchStartY = 0;

  pagesTrack.addEventListener(
    "touchstart",
    (e) => {
      if (e.touches.length !== 1) return;
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
    },
    { passive: true }
  );

  pagesTrack.addEventListener(
    "touchend",
    (e) => {
      if (e.changedTouches.length !== 1) return;
      const dx = e.changedTouches[0].clientX - touchStartX;
      const dy = e.changedTouches[0].clientY - touchStartY;
      if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.3) {
        if (dx < 0) goToPage(currentPage + 1);
        else goToPage(currentPage - 1);
      }
    },
    { passive: true }
  );

  /* ==================== POLAROID STACK ==================== */
  const stackEl = document.getElementById("polaroid-stack");
  const counterEl = document.getElementById("photo-counter");
  const photoGuide = document.getElementById("photo-guide");
  let stackOrder = PHOTOS.map((_, idx) => idx);
  let isAnimatingStack = false;
  let stackSwiped = false;
  let stackTouchX = 0;
  let stackTouchY = 0;

  const REST_TRANSFORMS = [
    "rotate(-1.5deg) translateY(0px) scale(1)",
    "rotate(2.4deg) translateY(4px) scale(0.97)",
    "rotate(-3deg) translateY(8px) scale(0.94)",
    "rotate(1.5deg) translateY(10px) scale(0.91)",
    "rotate(-1deg) translateY(12px) scale(0.88)",
    "rotate(2deg) translateY(14px) scale(0.85)",
  ];

  function renderStack() {
    stackEl.innerHTML = "";
    // Render from back to front so top card is last in DOM
    for (let pos = stackOrder.length - 1; pos >= 0; pos--) {
      const photo = PHOTOS[stackOrder[pos]];
      const fig = document.createElement("figure");
      fig.className = "stack-card";
      fig.style.zIndex = String(stackOrder.length - pos);
      fig.style.transform = REST_TRANSFORMS[pos] || REST_TRANSFORMS[REST_TRANSFORMS.length - 1];
      fig.style.opacity = pos > 3 ? "0" : "1";

      const img = document.createElement("img");
      img.src = photo.src;
      img.alt = `Bhawna — ${photo.caption}`;
      img.loading = pos < 2 ? "eager" : "lazy";

      const cap = document.createElement("figcaption");
      cap.textContent = photo.caption;

      fig.appendChild(img);
      fig.appendChild(cap);
      stackEl.appendChild(fig);
    }

    const activeNum = stackOrder[0] + 1;
    counterEl.textContent = `${activeNum} / ${PHOTOS.length}`;
  }

  function cycleStack(direction = "right") {
    if (isAnimatingStack) return;
    const cards = stackEl.querySelectorAll(".stack-card");
    const topCard = cards[cards.length - 1];
    if (!topCard) return;

    if (photoGuide) {
      photoGuide.classList.add("hidden");
    }

    isAnimatingStack = true;
    topCard.classList.add(direction === "left" ? "flick-out-left" : "flick-out-right");

    setTimeout(() => {
      const first = stackOrder.shift();
      stackOrder.push(first);
      renderStack();
      isAnimatingStack = false;
    }, 340);
  }

  stackEl.addEventListener(
    "touchstart",
    (e) => {
      if (e.touches.length !== 1) return;
      stackSwiped = false;
      stackTouchX = e.touches[0].clientX;
      stackTouchY = e.touches[0].clientY;
    },
    { passive: true }
  );

  stackEl.addEventListener(
    "touchend",
    (e) => {
      if (e.changedTouches.length !== 1) return;
      const dx = e.changedTouches[0].clientX - stackTouchX;
      const dy = e.changedTouches[0].clientY - stackTouchY;
      if (Math.abs(dx) > 30 && Math.abs(dx) > Math.abs(dy)) {
        e.stopPropagation();
        stackSwiped = true;
        cycleStack(dx > 0 ? "right" : "left");
      }
    },
    { passive: true }
  );

  stackEl.addEventListener("click", () => {
    if (stackSwiped) {
      stackSwiped = false;
      return;
    }
    cycleStack("right");
  });
  renderStack();

  /* ==================== MAKE A WISH BUTTON ==================== */
  const wishBtn = document.getElementById("wish-btn");
  const wishBtnText = wishBtn.querySelector(".wish-btn-text");
  const wishMsg = document.getElementById("wish-message");

  wishBtn.addEventListener("click", () => {
    const rect = wishBtn.getBoundingClientRect();
    spawnConfetti(rect.left + rect.width / 2, rect.top, 75);
    wishBtn.classList.add("wished");
    wishBtnText.textContent = "Wish Made!";
    wishMsg.textContent = "Happy Birthday, Bhawna! May every wish come true ✨";
  });
})();
