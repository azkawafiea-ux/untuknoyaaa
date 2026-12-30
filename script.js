(function () {
  // Isi nomor tujuan dalam format angka + kode negara (contoh: "6281234567890"), atau biarkan "" untuk memilih kontak di WA
  const WA_PHONE_NUMBER = "";
  const WA_MESSAGE_TEXT = "Aku bilang mau ❤️";

  const passwordView = document.getElementById("passwordView");
  const passwordForm = document.getElementById("passwordForm");
  const passwordInput = document.getElementById("passwordInput");
  const passwordFeedback = document.getElementById("passwordFeedback");

  const gachaView = document.getElementById("gachaView");
  const minigamePrompt = document.getElementById("minigamePrompt");
  const confirmMinigameBtn = document.getElementById("confirmMinigameBtn");
  const gachaPlayArea = document.getElementById("gachaPlayArea");
  const roundIndicator = document.getElementById("roundIndicator");
  const gachaDesc = document.getElementById("gachaDesc");
  const spinBtn = document.getElementById("spinBtn");
  const gachaResult = document.getElementById("gachaResult");
  const reels = [
    document.getElementById("reel1"),
    document.getElementById("reel2"),
    document.getElementById("reel3")
  ];

  const nextPopup = document.getElementById("nextPopup");
  const goToShootBtn = document.getElementById("goToShootBtn");

  const letterView = document.getElementById("letterView");
  const celebrationView = document.getElementById("celebrationView");
  const yesBtn = document.getElementById("yesBtn");
  const noBtn = document.getElementById("noBtn");
  const sendWaBtn = document.getElementById("sendWaBtn");
  const restartBtn = document.getElementById("restartBtn");
  const floatingLayer = document.getElementById("floatingLayer");
  const writingLines = Array.from(document.querySelectorAll("#letterView .writing-line"));

  const bgMusic = document.getElementById("bgMusic");
  const musicBtn = document.getElementById("musicBtn");
  const musicStatus = document.getElementById("musicStatus");

  const SPECIAL_DATE_CLEAN = "08112026";

  const noTexts = [
    "Ga Mau",
    "Yakin?",
    "Serius? 🥺",
    "Pikir lagi dong...",
    "Jangan gitu 😭",
    "Klik yang sebelah aja ❤️",
    "Udah ga ada pilihan 😌"
  ];

  const slotSymbols = ["💚", "💗", "✨", "✿", "💌", "🧸", "🍓"];

  let minigameStarted = false;
  let spinStep = 0;
  let isSpinning = false;

  let lineTimers = [];
  let escapeCount = 0;
  let textStage = 0;
  let lastMoveTime = 0;
  let ambientInterval = null;

  function buildWhatsAppUrl() {
    const cleanPhone = String(WA_PHONE_NUMBER || "").replace(/[^0-9]/g, "");
    const encodedText = encodeURIComponent(WA_MESSAGE_TEXT);
    if (cleanPhone) {
      return `https://wa.me/${cleanPhone}?text=${encodedText}`;
    }
    return `https://wa.me/?text=${encodedText}`;
  }

  if (sendWaBtn) {
    sendWaBtn.setAttribute("href", buildWhatsAppUrl());
  }

  function normalizeDateCode(value) {
    return String(value || "").replace(/[^0-9]/g, "");
  }

  function syncGachaUI() {
    if (roundIndicator) {
      roundIndicator.textContent = minigameStarted ? "Gacha aktif" : "Mini game";
    }
    if (spinBtn && !isSpinning) {
      spinBtn.textContent = "🎲 Putar Gacha";
    }
    if (gachaDesc) {
      gachaDesc.textContent = "Samakan 3 gulungannya untuk melihat pesannya.";
    }
  }

  function resetGachaState() {
    minigameStarted = false;
    spinStep = 0;
    isSpinning = false;
    if (minigamePrompt) minigamePrompt.hidden = false;
    if (gachaPlayArea) gachaPlayArea.hidden = true;
    if (spinBtn) spinBtn.disabled = false;
    if (nextPopup) nextPopup.hidden = true;
    reels[0].textContent = "💚";
    reels[1].textContent = "💗";
    reels[2].textContent = "✨";
    gachaResult.classList.remove("is-miss", "pop");
    gachaResult.textContent = "Klik tombol di atas untuk mulai memutar.";
    syncGachaUI();
  }

  function setMusicUI(isPlaying) {
    if (!musicBtn || !musicStatus) return;
    musicBtn.setAttribute("aria-pressed", String(isPlaying));
    musicBtn.textContent = isPlaying ? "⏸️ Jeda Lagu" : "🎵 Putar Lagu";
    musicStatus.textContent = isPlaying ? "Sedang diputar..." : "Lagu latar: lagu.mp3";
  }

  async function toggleMusic() {
    if (!bgMusic) return;
    try {
      if (bgMusic.paused) {
        await bgMusic.play();
        setMusicUI(true);
      } else {
        bgMusic.pause();
        setMusicUI(false);
      }
    } catch (_err) {
      if (musicStatus) {
        musicStatus.textContent = "File lagu.mp3 belum ditemukan";
      }
    }
  }

  if (musicBtn) {
    musicBtn.addEventListener("click", toggleMusic);
  }

  if (bgMusic) {
    bgMusic.addEventListener("play", () => setMusicUI(true));
    bgMusic.addEventListener("pause", () => setMusicUI(false));
    bgMusic.addEventListener("error", () => {
      if (musicStatus) {
        musicStatus.textContent = "Letakkan file lagu.mp3 di folder yang sama";
      }
    });
  }

  function playWritingLines() {
    lineTimers.forEach((id) => clearTimeout(id));
    lineTimers = [];
    writingLines.forEach((line) => {
      line.classList.remove("is-visible");
      const delay = Number(line.dataset.delay || 300);
      const timerId = setTimeout(() => {
        line.classList.add("is-visible");
      }, delay);
      lineTimers.push(timerId);
    });
  }

  function spawnFloatingItem(symbols, durationMin = 6.5, durationMax = 10.5) {
    if (!floatingLayer) return;
    const item = document.createElement("span");
    item.className = "float-item";
    item.textContent = symbols[Math.floor(Math.random() * symbols.length)];
    const vw = window.innerWidth;
    const leftPx = 18 + Math.random() * Math.max(20, vw - 54);
    const duration = durationMin + Math.random() * (durationMax - durationMin);
    item.style.left = `${leftPx}px`;
    item.style.animationDuration = `${duration}s`;
    floatingLayer.appendChild(item);
    setTimeout(() => {
      item.remove();
    }, duration * 1000 + 200);
  }

  function startAmbientDecor() {
    if (ambientInterval) clearInterval(ambientInterval);
    spawnFloatingItem(["✿", "♡", "🌿", "🌸"], 8, 12);
    ambientInterval = setInterval(() => {
      const count = document.hidden ? 0 : 1;
      for (let i = 0; i < count; i++) {
        spawnFloatingItem(["✿", "♡", "🌿", "🌸"], 8, 12);
      }
    }, 2400);
  }

  function triggerCelebrationBurst() {
    const burstSymbols = ["❤️", "💖", "💗", "💚", "✨", "🌸", "✿"];
    for (let i = 0; i < 24; i++) {
      setTimeout(() => {
        spawnFloatingItem(burstSymbols, 4.5, 8);
      }, i * 110);
    }
  }

  function advanceNoTextIfNeeded() {
    escapeCount += 1;
    if (escapeCount % 2 === 1 && textStage < noTexts.length - 1) {
      textStage += 1;
      noBtn.textContent = noTexts[textStage];
    }
  }

  function moveNoButtonSafely(pointerX, pointerY) {
    const now = Date.now();
    if (now - lastMoveTime < 140) return;
    lastMoveTime = now;

    advanceNoTextIfNeeded();

    if (!noBtn.classList.contains("is-escaping")) {
      const currentRect = noBtn.getBoundingClientRect();
      noBtn.classList.add("is-escaping");
      noBtn.style.left = `${currentRect.left}px`;
      noBtn.style.top = `${currentRect.top}px`;
    }

    const safeMargin = 18;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const btnRect = noBtn.getBoundingClientRect();
    const btnW = Math.max(btnRect.width, 110);
    const btnH = Math.max(btnRect.height, 44);

    const minX = safeMargin;
    const maxX = Math.max(minX, vw - btnW - safeMargin);
    const minY = safeMargin;
    const maxY = Math.max(minY, vh - btnH - safeMargin);

    const yesRect = yesBtn.getBoundingClientRect();

    let bestX = minX;
    let bestY = minY;
    let bestScore = -1;

    for (let attempt = 0; attempt < 14; attempt++) {
      const candX = minX + Math.random() * (maxX - minX);
      const candY = minY + Math.random() * (maxY - minY);
      const centerX = candX + btnW / 2;
      const centerY = candY + btnH / 2;

      const distPointer =
        typeof pointerX === "number" && typeof pointerY === "number"
          ? Math.hypot(centerX - pointerX, centerY - pointerY)
          : 180;

      const overlapsYes =
        candX < yesRect.right + 14 &&
        candX + btnW > yesRect.left - 14 &&
        candY < yesRect.bottom + 14 &&
        candY + btnH > yesRect.top - 14;

      const score = distPointer - (overlapsYes ? 260 : 0);
      if (score > bestScore) {
        bestScore = score;
        bestX = candX;
        bestY = candY;
      }
    }

    noBtn.style.left = `${Math.round(bestX)}px`;
    noBtn.style.top = `${Math.round(bestY)}px`;
  }

  function handlePointerProximity(e) {
    if (letterView.hidden) return;
    const rect = noBtn.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const distance = Math.hypot(e.clientX - cx, e.clientY - cy);
    const triggerRadius = window.innerWidth < 600 ? 64 : 86;
    if (distance < triggerRadius) {
      moveNoButtonSafely(e.clientX, e.clientY);
    }
  }

  document.addEventListener("mousemove", handlePointerProximity, { passive: true });

  noBtn.addEventListener(
    "touchstart",
    (e) => {
      e.preventDefault();
      const touch = e.touches[0];
      moveNoButtonSafely(touch ? touch.clientX : undefined, touch ? touch.clientY : undefined);
    },
    { passive: false }
  );

  noBtn.addEventListener("pointerdown", (e) => {
    if (e.pointerType === "touch") {
      e.preventDefault();
      moveNoButtonSafely(e.clientX, e.clientY);
    }
  });

  noBtn.addEventListener("click", (e) => {
    e.preventDefault();
    moveNoButtonSafely(e.clientX, e.clientY);
  });

  window.addEventListener("resize", () => {
    if (!noBtn.classList.contains("is-escaping") || letterView.hidden) return;
    const safeMargin = 18;
    const rect = noBtn.getBoundingClientRect();
    const clampedX = Math.min(
      Math.max(rect.left, safeMargin),
      Math.max(safeMargin, window.innerWidth - rect.width - safeMargin)
    );
    const clampedY = Math.min(
      Math.max(rect.top, safeMargin),
      Math.max(safeMargin, window.innerHeight - rect.height - safeMargin)
    );
    noBtn.style.left = `${Math.round(clampedX)}px`;
    noBtn.style.top = `${Math.round(clampedY)}px`;
  });

  function switchViews(fromCard, toCard) {
    fromCard.classList.remove("is-active");
    fromCard.classList.add("is-leaving");
    setTimeout(() => {
      fromCard.hidden = true;
      fromCard.classList.remove("is-leaving");
      toCard.hidden = false;
      toCard.classList.add("is-entering");
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          toCard.classList.remove("is-entering");
          toCard.classList.add("is-active");
        });
      });
    }, 360);
  }

  if (passwordForm && passwordInput && passwordView && gachaView) {
    passwordForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const typedCode = normalizeDateCode(passwordInput.value);

      if (typedCode === SPECIAL_DATE_CLEAN) {
        if (passwordFeedback) passwordFeedback.textContent = "";
        resetGachaState();
        switchViews(passwordView, gachaView);
      } else if (passwordFeedback) {
        passwordFeedback.textContent = "Tanggalnya belum pas, coba cek lagi ya.";
      }
    });
  }

  if (confirmMinigameBtn && minigamePrompt && gachaPlayArea) {
    confirmMinigameBtn.addEventListener("click", () => {
      minigameStarted = true;
      minigamePrompt.hidden = true;
      gachaPlayArea.hidden = false;
      syncGachaUI();
    });
  }

  spinBtn.addEventListener("click", () => {
    if (isSpinning || spinStep >= 4) return;
    isSpinning = true;
    spinBtn.disabled = true;
    gachaResult.classList.remove("pop", "is-miss");
    gachaResult.textContent = "Memutar gulungan...";
    reels.forEach((reel) => reel.classList.add("is-spinning"));

    const spinInterval = setInterval(() => {
      reels.forEach((reel) => {
        reel.textContent = slotSymbols[Math.floor(Math.random() * slotSymbols.length)];
      });
    }, 85);

    setTimeout(() => {
      clearInterval(spinInterval);
      reels.forEach((reel) => reel.classList.remove("is-spinning"));

      if (spinStep === 0) {
        reels[0].textContent = "❤️";
        reels[1].textContent = "❤️";
        reels[2].textContent = "❤️";
        gachaResult.textContent = "i love you";
        spinStep = 1;
      } else if (spinStep === 1) {
        reels[0].textContent = "💗";
        reels[1].textContent = "🌿";
        reels[2].textContent = "✨";
        gachaResult.classList.add("is-miss");
        gachaResult.textContent = "Belum sama nih, gagal 1x! Coba putar lagi.";
        spinStep = 2;
      } else if (spinStep === 2) {
        reels[0].textContent = "💗";
        reels[1].textContent = "💗";
        reels[2].textContent = "💗";
        gachaResult.textContent = "aku sayang kamu";
        spinStep = 3;
      } else {
        reels[0].textContent = "💖";
        reels[1].textContent = "💖";
        reels[2].textContent = "💖";
        gachaResult.textContent = "Selesai! Membuka pop-up...";
        spinStep = 4;
        setTimeout(() => {
          if (nextPopup) nextPopup.hidden = false;
        }, 450);
      }

      gachaResult.classList.add("pop");
      spawnFloatingItem(["💚", "💗", "✨", "❤️"], 5, 8.5);
      isSpinning = false;
      spinBtn.disabled = false;
      syncGachaUI();
    }, 1050);
  });

  if (goToShootBtn && nextPopup && gachaView && letterView) {
    goToShootBtn.addEventListener("click", () => {
      nextPopup.hidden = true;
      switchViews(gachaView, letterView);
      setTimeout(() => {
        playWritingLines();
      }, 400);
    });
  }

  yesBtn.addEventListener("click", () => {
    if (bgMusic && bgMusic.paused) {
      bgMusic.play().then(() => setMusicUI(true)).catch(() => {});
    }
    noBtn.classList.remove("is-escaping");
    noBtn.style.left = "";
    noBtn.style.top = "";
    switchViews(letterView, celebrationView);
    triggerCelebrationBurst();
  });

  restartBtn.addEventListener("click", () => {
    escapeCount = 0;
    textStage = 0;
    noBtn.textContent = noTexts[0];
    noBtn.classList.remove("is-escaping");
    noBtn.style.left = "";
    noBtn.style.top = "";
    resetGachaState();

    if (passwordView && passwordInput) {
      passwordInput.value = "";
      if (passwordFeedback) passwordFeedback.textContent = "";
      writingLines.forEach((line) => line.classList.remove("is-visible"));
      switchViews(celebrationView, passwordView);
    } else {
      switchViews(celebrationView, gachaView);
    }
  });

  writingLines.forEach((line) => line.classList.remove("is-visible"));
  syncGachaUI();
  startAmbientDecor();
})();
