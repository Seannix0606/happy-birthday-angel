(() => {
  const cfg = window.BIRTHDAY || {};
  // Each photo is { src, caption }; plain strings still work (no caption).
  const photos = (Array.isArray(window.PHOTOS) ? window.PHOTOS : []).map((p) =>
    typeof p === "string" ? { src: p, caption: "" } : { src: p.src, caption: p.caption || "" }
  );
  const $ = (sel) => document.querySelector(sel);
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- names ---------- */
  const herName = cfg.herName || "My Love";
  const fromName = cfg.fromName || "Me";
  document.querySelectorAll(".js-her-name").forEach((el) => (el.textContent = herName));
  document.querySelectorAll(".js-from-name").forEach((el) => (el.textContent = fromName));
  document.title = `Happy Birthday, ${herName} 🎂`;

  /* ---------- confetti (no libraries) ---------- */
  const canvas = $("#confetti");
  const ctx = canvas.getContext("2d");
  let pieces = [];
  let running = false;
  const colors = ["#c2185b", "#e0a53b", "#ff8fab", "#7a1f3d", "#ffd166", "#ffffff", "#f06292"];

  function sizeCanvas() {
    const dpr = window.devicePixelRatio || 1;
    canvas.width = innerWidth * dpr;
    canvas.height = innerHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  addEventListener("resize", sizeCanvas);
  sizeCanvas();

  function burst(count = 160, originX = innerWidth / 2, originY = innerHeight * 0.35) {
    if (reduceMotion) return;
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 4 + Math.random() * 9;
      pieces.push({
        x: originX, y: originY,
        vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 6,
        w: 6 + Math.random() * 6, h: 8 + Math.random() * 8,
        rot: Math.random() * Math.PI, vr: (Math.random() - 0.5) * 0.3,
        color: colors[(Math.random() * colors.length) | 0],
        heart: Math.random() < 0.15, life: 0,
      });
    }
    if (!running) { running = true; requestAnimationFrame(tick); }
  }

  function drawHeart(x, y, s) {
    ctx.beginPath();
    ctx.moveTo(x, y + s / 4);
    ctx.bezierCurveTo(x, y, x - s / 2, y, x - s / 2, y + s / 4);
    ctx.bezierCurveTo(x - s / 2, y + s / 2, x, y + s * 0.7, x, y + s);
    ctx.bezierCurveTo(x, y + s * 0.7, x + s / 2, y + s / 2, x + s / 2, y + s / 4);
    ctx.bezierCurveTo(x + s / 2, y, x, y, x, y + s / 4);
    ctx.fill();
  }

  function tick() {
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    pieces.forEach((p) => {
      p.vy += 0.25; p.vx *= 0.985; p.vy *= 0.985;
      p.x += p.vx; p.y += p.vy; p.rot += p.vr; p.life++;
      ctx.save();
      ctx.translate(p.x, p.y); ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      ctx.globalAlpha = Math.max(0, 1 - p.life / 220);
      if (p.heart) drawHeart(0, -p.h / 2, p.h * 1.4);
      else ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h * Math.abs(Math.cos(p.rot * 2)));
      ctx.restore();
    });
    pieces = pieces.filter((p) => p.y < innerHeight + 40 && p.life < 220);
    if (pieces.length) requestAnimationFrame(tick);
    else { running = false; ctx.clearRect(0, 0, innerWidth, innerHeight); }
  }

  function bigCelebration() {
    burst(180);
    setTimeout(() => burst(90, innerWidth * 0.15, innerHeight * 0.5), 250);
    setTimeout(() => burst(90, innerWidth * 0.85, innerHeight * 0.5), 450);
  }

  $("#celebrate").addEventListener("click", bigCelebration);

  /* ---------- "Do you love me?" gate: No runs away, only Yes gets in ---------- */
  const gate = $("#gate");
  const yesBtn = $("#gate-yes");
  const noBtn = $("#gate-no");
  const hint = $("#gate-hint");
  const noLabels = ["No", "Are you sure?", "Really?? 🥲", "Think again!", "Nice try 😜", "Nope, can't", "Just press Yes!", "😤", "Wrong button!"];
  const hints = ["Try to press no 😏", "Hehe, too slow 😝", "It doesn't want to be pressed", "Yes is right there 👀", "You'll never catch it 😂", "Just give up and press Yes 💕"];
  let tries = 0;
  document.body.classList.add("gated");

  function runAway(e) {
    if (e) { e.preventDefault(); e.stopPropagation(); }
    tries++;
    noBtn.textContent = noLabels[tries % noLabels.length];
    hint.textContent = hints[Math.min(tries, hints.length - 1)];
    yesBtn.style.transform = `scale(${Math.min(1 + tries * 0.08, 1.7)})`;

    if (!noBtn.classList.contains("running")) {
      // pin it where it is right now, then switch to free-roaming
      const r0 = noBtn.getBoundingClientRect();
      noBtn.style.left = r0.left + "px";
      noBtn.style.top = r0.top + "px";
      noBtn.classList.add("running");
      noBtn.getBoundingClientRect(); // let the start position apply before moving
    }
    const nb = noBtn.getBoundingClientRect();
    const yb = yesBtn.getBoundingClientRect();
    const pad = 12;
    const maxX = innerWidth - nb.width - pad;
    const maxY = innerHeight - nb.height - pad;
    let x, y, n = 0;
    do {
      x = pad + Math.random() * Math.max(0, maxX - pad);
      y = pad + Math.random() * Math.max(0, maxY - pad);
      n++;
      // stay away from the Yes button and from where it just was
    } while (
      n < 40 &&
      ((x < yb.right + 16 && x + nb.width > yb.left - 16 && y < yb.bottom + 16 && y + nb.height > yb.top - 16) ||
        Math.hypot(x - nb.left, y - nb.top) < 120)
    );
    noBtn.style.left = x + "px";
    noBtn.style.top = y + "px";
  }
  // pointerdown fires before a tap becomes a click, so it moves before she can press it
  noBtn.addEventListener("pointerdown", runAway);
  noBtn.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") runAway(e); });
  noBtn.addEventListener("click", (e) => {
    // keyboard Enter/Space (detail 0) also runs away; a tap was already handled on pointerdown
    if (e.detail === 0) runAway(e);
    else { e.preventDefault(); e.stopPropagation(); }
  });

  yesBtn.addEventListener("click", () => {
    gate.classList.add("leaving");
    noBtn.classList.remove("running");
    noBtn.hidden = true;
    document.body.classList.remove("gated");
    bigCelebration();
    // replay the name "pop" now that she can actually see it
    document.querySelectorAll(".hero .her-name").forEach((el) => {
      el.style.animation = "none"; el.offsetWidth; el.style.animation = "";
    });
    setTimeout(() => { gate.hidden = true; }, 650);
  });

  /* ---------- floating hearts & balloons ---------- */
  const floaties = $(".floaties");
  const floatEmoji = ["🎈", "💖", "🎈", "✨", "💕", "🌸"];
  function spawnFloatie() {
    const el = document.createElement("span");
    el.className = "floatie";
    el.textContent = floatEmoji[(Math.random() * floatEmoji.length) | 0];
    el.style.left = Math.random() * 100 + "vw";
    el.style.setProperty("--drift", (Math.random() - 0.5) * 120 + "px");
    el.style.animationDuration = 9 + Math.random() * 8 + "s";
    el.style.fontSize = 18 + Math.random() * 18 + "px";
    floaties.appendChild(el);
    el.addEventListener("animationend", () => el.remove());
  }
  if (!reduceMotion) setInterval(spawnFloatie, 1400);

  /* ---------- photo collage ---------- */
  const collage = $("#collage");
  if (!photos.length) {
    collage.innerHTML =
      '<div class="empty-collage">No photos yet. Drop them into the <b>images/</b> folder and run <code>update-photos.ps1</code>.</div>';
    collage.style.display = "block";
  }
  photos.forEach(({ src, caption }, i) => {
    const btn = document.createElement("button");
    btn.className = "polaroid";
    btn.type = "button";
    btn.style.setProperty("--tilt", ((i * 37) % 9) - 4 + "deg");
    btn.style.setProperty("--delay", i * 0.08 + "s");
    btn.setAttribute("aria-label", `Open photo ${i + 1}${caption ? ": " + caption : ""}`);
    const img = document.createElement("img");
    img.src = src;
    img.alt = caption || `Us, photo ${i + 1}`;
    img.loading = "lazy";
    img.decoding = "async";
    img.onerror = () => btn.remove(); // skip missing / non-image files gracefully
    btn.appendChild(img);
    if (caption) {
      const cap = document.createElement("span");
      cap.className = "polaroid-caption";
      cap.textContent = caption;
      btn.appendChild(cap);
    }
    btn.addEventListener("click", () => openLightbox(i));
    collage.appendChild(btn);
  });

  const lb = $("#lightbox");
  const lbImg = $("#lb-img");
  let lbIndex = 0;
  function openLightbox(i) {
    lbIndex = (i + photos.length) % photos.length;
    const { src, caption } = photos[lbIndex];
    lbImg.src = src;
    lbImg.alt = caption || `Photo ${lbIndex + 1} of ${photos.length}`;
    $("#lb-caption").textContent = caption;
    lb.hidden = false;
    document.body.style.overflow = "hidden";
  }
  function closeLightbox() { lb.hidden = true; document.body.style.overflow = ""; }
  $("#lb-close").addEventListener("click", closeLightbox);
  $("#lb-prev").addEventListener("click", (e) => { e.stopPropagation(); openLightbox(lbIndex - 1); });
  $("#lb-next").addEventListener("click", (e) => { e.stopPropagation(); openLightbox(lbIndex + 1); });
  lb.addEventListener("click", (e) => { if (e.target === lb) closeLightbox(); });
  addEventListener("keydown", (e) => {
    if (lb.hidden) return;
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowLeft") openLightbox(lbIndex - 1);
    if (e.key === "ArrowRight") openLightbox(lbIndex + 1);
  });
  // swipe in the lightbox on phones
  let touchX = null;
  lb.addEventListener("touchstart", (e) => (touchX = e.touches[0].clientX), { passive: true });
  lb.addEventListener("touchend", (e) => {
    if (touchX === null) return;
    const dx = e.changedTouches[0].clientX - touchX;
    if (Math.abs(dx) > 50) openLightbox(lbIndex + (dx < 0 ? 1 : -1));
    touchX = null;
  });

  /* ---------- dinner picker ---------- */
  const options = cfg.dinnerOptions && cfg.dinnerOptions.length ? cfg.dinnerOptions : [{ emoji: "🍽️", name: "Dinner out", blurb: "" }];
  const optionsEl = $("#options");
  const confirmBtn = $("#confirm");
  const otherInput = $("#other-input");
  let choice = null; // { emoji, name }

  const optionButtons = options.map((opt) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "option";
    b.setAttribute("role", "radio");
    b.setAttribute("aria-checked", "false");
    b.innerHTML = '<span class="emoji"></span><span class="name"></span><span class="blurb"></span>';
    b.querySelector(".emoji").textContent = opt.emoji || "🍽️";
    b.querySelector(".name").textContent = opt.name;
    b.querySelector(".blurb").textContent = opt.blurb || "";
    b.addEventListener("click", () => select(opt, b));
    optionsEl.appendChild(b);
    return b;
  });

  // Last card: "Your choice" opens a text box so she can type her own pick.
  const otherBox = $("#other");
  const customBtn = document.createElement("button");
  customBtn.type = "button";
  customBtn.className = "option custom";
  customBtn.setAttribute("role", "radio");
  customBtn.setAttribute("aria-checked", "false");
  customBtn.innerHTML =
    '<span class="emoji">✍️</span><span class="name">Your choice</span><span class="blurb">Anywhere you want, just type it</span>';
  customBtn.addEventListener("click", () => {
    choice = null;
    optionButtons.forEach((b) => b.setAttribute("aria-checked", "false"));
    customBtn.setAttribute("aria-checked", "true");
    otherBox.hidden = false;
    confirmBtn.disabled = !otherInput.value.trim();
    otherInput.focus();
  });
  optionsEl.appendChild(customBtn);
  otherInput.addEventListener("input", () => {
    if (customBtn.getAttribute("aria-checked") === "true") confirmBtn.disabled = !otherInput.value.trim();
  });

  function select(opt, btn) {
    choice = { emoji: opt.emoji || "🍽️", name: opt.name };
    optionButtons.forEach((b) => b.setAttribute("aria-checked", String(b === btn)));
    customBtn.setAttribute("aria-checked", String(btn === customBtn));
    if (btn !== customBtn) otherBox.hidden = true;
    confirmBtn.disabled = false;
  }

  $("#other-btn").addEventListener("click", pickOther);
  otherInput.addEventListener("keydown", (e) => { if (e.key === "Enter") pickOther(); });
  function pickOther() {
    const v = otherInput.value.trim();
    if (!v) { otherInput.focus(); return; }
    select({ emoji: "✨", name: v }, customBtn);
    confirm();
  }

  // "Spin for me": cycle through options like a slot machine, then land on one
  $("#spin").addEventListener("click", () => {
    const spinBtn = $("#spin");
    spinBtn.disabled = true;
    const target = (Math.random() * options.length) | 0;
    const total = options.length * 2 + target;
    let step = 0;
    (function hop() {
      const idx = step % options.length;
      optionButtons.forEach((b, i) => b.classList.toggle("flash", i === idx));
      if (step >= total) {
        optionButtons[idx].classList.remove("flash");
        select(options[idx], optionButtons[idx]);
        spinBtn.disabled = false;
        burst(60, innerWidth / 2, innerHeight / 2);
        return;
      }
      step++;
      setTimeout(hop, 60 + step * 9);
    })();
  });

  confirmBtn.addEventListener("click", () => {
    if (customBtn.getAttribute("aria-checked") === "true") pickOther();
    else confirm();
  });

  const ticket = $("#ticket");
  const picker = $("#picker");
  function confirm() {
    if (!choice) return;
    $("#ticket-emoji").textContent = choice.emoji;
    $("#ticket-choice").textContent = choice.name;
    picker.hidden = true;
    ticket.hidden = false;
    $("#toast").textContent = "";
    ticket.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
    bigCelebration();
  }

  $("#change-btn").addEventListener("click", () => {
    ticket.hidden = true;
    picker.hidden = false;
    picker.scrollIntoView({ behavior: "smooth", block: "start" });
  });

  function message() {
    return `🎂 My birthday dinner pick: ${choice.emoji} ${choice.name}! Book it 😘`;
  }
  function toast(text) {
    const t = $("#toast");
    t.textContent = text;
    clearTimeout(toast._t);
    toast._t = setTimeout(() => (t.textContent = ""), 3500);
  }

  // Native share sheet (phones): she picks the app & recipient herself.
  const shareBtn = $("#share-btn");
  if (navigator.share) {
    shareBtn.hidden = false;
    shareBtn.addEventListener("click", async () => {
      try { await navigator.share({ text: message() }); } catch (_) { /* cancelled */ }
    });
  }

  // Prefilled SMS to you, only if you put your number in config.js.
  const smsBtn = $("#sms-btn");
  if (cfg.myPhone) {
    smsBtn.hidden = false;
    smsBtn.addEventListener("click", () => {
      const sep = /iPhone|iPad|iPod/.test(navigator.userAgent) ? "&" : "?";
      smsBtn.href = `sms:${encodeURIComponent(cfg.myPhone)}${sep}body=${encodeURIComponent(message())}`;
    });
  }

  function copyMessage() {
    const text = message();
    const fallback = () => {
      // for file:// pages or older browsers
      const ta = document.createElement("textarea");
      ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta); ta.select();
      try { document.execCommand("copy"); } catch (_) {}
      ta.remove();
    };
    // started inside the tap itself, so it still works when Messenger opens right after
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).catch(fallback);
    else fallback();
  }

  $("#copy-btn").addEventListener("click", () => {
    copyMessage();
    toast(`Copied! Paste it to ${fromName} 💌`);
  });

  // Messenger: copies her pick, then opens a chat with you (m.me can't pre-type a message).
  const messengerBtn = $("#messenger-btn");
  const messengerUser = String(cfg.messengerUsername || "")
    .trim()
    .replace(/^https?:\/\//, "")
    .replace(/^(www\.|m\.)?(facebook\.com|m\.me)\//, "")
    .replace(/[/?#].*$/, "");
  if (/^[A-Za-z0-9.]+$/.test(messengerUser)) {
    messengerBtn.href = `https://m.me/${messengerUser}`;
    messengerBtn.hidden = false;
    messengerBtn.addEventListener("click", () => {
      copyMessage();
      toast("Copied! Just paste it in our chat 💌");
    });
  }

  /* ---------- gift surprise ---------- */
  const gift = $("#gift");
  const note = $("#note");
  $("#note-text").textContent = cfg.surpriseNote || "Happy birthday. I love you.";
  gift.addEventListener("click", () => {
    if (gift.classList.contains("open")) return;
    gift.classList.add("open");
    const r = gift.getBoundingClientRect();
    burst(200, r.left + r.width / 2, r.top + r.height / 3);
    setTimeout(() => {
      note.hidden = false;
      note.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
    }, 500);
  });
})();
