import { buildSubmission, COMING_CHOICES, FORM_ACTION, OPTIONS, PLUS_CHOICES } from "./payload.js";

const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const params = new URLSearchParams(location.search);
const preview = params.get("preview") === "1";

const cracker = document.getElementById("cracker");
const mainEl = document.getElementById("main");
const cues = document.getElementById("cues");
const snowmanCall = document.getElementById("snowman-call");
const prize = document.getElementById("prize");
const form = document.getElementById("rsvp");
const thanks = document.getElementById("thanks");
const thanksTitle = document.getElementById("thanks-title");
const submitBtn = document.getElementById("submit");
const formError = document.getElementById("form-error");
const previewNote = document.getElementById("preview-note");
const RSVP_KEY = "aa-xmas-rsvp";

if (preview) previewNote.hidden = false;

const design = (params.get("cracker") || "").toLowerCase();
if (["a", "b", "c", "d"].includes(design)) cracker.dataset.design = design;

fillRadios(document.getElementById("coming-chips"), COMING_CHOICES);
fillRadios(document.getElementById("plus-chips"), PLUS_CHOICES);

wireCracker();
wireRadios(document.getElementById("coming-chips"), { allowOff: false });
wireRadios(document.getElementById("plus-chips"), { allowOff: true, onChange: syncPlus });
wireEnvelope();
wireRemembered();
form.addEventListener("submit", onSubmit);
form.addEventListener("input", (event) => {
  const field = event.target.closest("[data-field]");
  if (field) clearError(field.dataset.field);
});

function fillRadios(container, options) {
  container.replaceChildren();
  options.forEach((option, index) => {
    const value = typeof option === "string" ? option : option.value;
    const label = typeof option === "string" ? option : option.label;
    const button = document.createElement("button");
    button.type = "button";
    button.className = "chip";
    button.role = "radio";
    button.dataset.value = value;
    button.textContent = label;
    button.setAttribute("aria-checked", "false");
    button.tabIndex = index === 0 ? 0 : -1;
    container.appendChild(button);
  });
}

let opened = false;
let pulling = false;
let maxPull = 0;
let startX = 0;

function wireCracker() {
  cracker.addEventListener("pointerdown", (event) => {
    if (opened || (event.button !== undefined && event.button !== 0)) return;
    if (throwing) {
      skipThrow();
      return;
    }
    pulling = true;
    maxPull = 0;
    startX = event.clientX;
    cracker.classList.remove("is-tugging");
    cracker.classList.add("dragging");
    cracker.setPointerCapture(event.pointerId);
  });

  cracker.addEventListener("pointermove", (event) => {
    if (!pulling) return;
    const distance = Math.abs(event.clientX - startX);
    maxPull = Math.max(maxPull, distance);
    cracker.style.setProperty("--pull", `${Math.min(distance, 130)}px`);
  });

  cracker.addEventListener("pointerup", endPull);
  cracker.addEventListener("pointercancel", endPull);

  snowmanCall.addEventListener("click", () => {
    if (opened) return;
    if (throwing) {
      skipThrow();
      return;
    }
    requestOpen();
  });

  cracker.addEventListener("keydown", (event) => {
    if (opened) return;
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    if (throwing) {
      skipThrow();
      return;
    }
    tensionThenOpen();
  });
}

let tugTimer = 0;
function armIdleTug() {
  if (reduced) return;
  const play = () => {
    if (opened || pulling || throwing || cracker.classList.contains("dragging") || cracker.classList.contains("is-open")) return;
    cracker.classList.add("is-tugging");
    window.setTimeout(() => cracker.classList.remove("is-tugging"), 1200);
  };
  window.setTimeout(play, 1600);
  tugTimer = window.setInterval(play, 4600);
}
armIdleTug();

let throwing = false;
let throwToken = 0;
let throwStartedAt = 0;

function shutCracker() {
  cracker.classList.add("snap-shut");
  cracker.style.setProperty("--pull", "0px");
  void cracker.offsetWidth;
  cracker.classList.remove("snap-shut");
}

function requestOpen() {
  if (opened) return;
  if (!throwing) shutCracker();
  startCarol();
  if (reduced) {
    parkSnowman();
    openCracker();
    return;
  }
  if (throwing) {
    skipThrow();
    return;
  }
  startThrow();
}

function startThrow() {
  throwing = true;
  throwStartedAt = performance.now();
  const token = ++throwToken;
  const man = document.getElementById("snowman");
  const spot = cracker.getBoundingClientRect();
  const top = Math.max(8, spot.top + spot.height / 2 - 90);
  man.style.top = `${top}px`;
  man.style.left = `${spot.left - 240}px`;
  document.body.classList.add("is-throwing");
  requestAnimationFrame(() => {
    man.style.left = `${Math.max(8, spot.left - 120)}px`;
  });
  window.setTimeout(() => {
    if (token !== throwToken) return;
    document.body.classList.add("windup");
  }, 420);
  window.setTimeout(() => {
    if (token !== throwToken) return;
    launchSnowball();
    document.body.classList.add("release");
  }, 860);
  window.setTimeout(() => {
    if (token !== throwToken) return;
    cracker.classList.add("is-struck");
  }, 1320);
  window.setTimeout(() => {
    if (token !== throwToken) return;
    finishThrow();
  }, 1500);
}

function finishThrow() {
  throwing = false;
  document.body.classList.remove("is-throwing", "windup", "release");
  parkSnowman();
  openCracker();
}

function skipThrow() {
  if (performance.now() - throwStartedAt < 500) return;
  throwToken += 1;
  throwing = false;
  document.body.classList.remove("is-throwing", "windup", "release");
  document.getElementById("snowball").classList.remove("fly");
  parkSnowman();
  openCracker();
}

function parkSnowman() {
  const man = document.getElementById("snowman");
  man.style.left = "";
  man.style.top = "";
  document.body.classList.add("snowman-rest");
}

function launchSnowball() {
  const man = document.getElementById("snowman").getBoundingClientRect();
  const target = cracker.getBoundingClientRect();
  const ball = document.getElementById("snowball");
  const x = man.right - 12;
  const y = man.top + man.height * 0.46;
  ball.style.left = `${x}px`;
  ball.style.top = `${y}px`;
  ball.style.setProperty("--dx", `${target.left + target.width / 2 - x}px`);
  ball.style.setProperty("--dy", `${target.top + target.height / 2 - y}px`);
  ball.classList.remove("fly");
  void ball.offsetWidth;
  ball.classList.add("fly");
}

const carol = document.getElementById("carol");
const muteBtn = document.getElementById("mute");
let carolOn = false;

function mutedPref() {
  try {
    return localStorage.getItem("aa-xmas-muted") === "1";
  } catch {
    return false;
  }
}

function setMutedPref(muted) {
  try {
    localStorage.setItem("aa-xmas-muted", muted ? "1" : "0");
  } catch {
    /* private mode */
  }
}

function showMute(muted) {
  muteBtn.setAttribute("aria-pressed", muted ? "true" : "false");
  muteBtn.setAttribute("aria-label", muted ? "Unmute music" : "Mute music");
  muteBtn.classList.toggle("is-muted", muted);
}

function fadeCarol() {
  carol.volume = 0;
  const started = performance.now();
  function step(now) {
    if (carol.muted) return;
    const t = Math.min(1, (now - started) / 1200);
    carol.volume = 0.18 * t;
    if (t < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

function startCarol() {
  if (carolOn) return;
  carolOn = true;
  const muted = mutedPref();
  carol.muted = muted;
  showMute(muted);
  carol.play().then(() => {
    if (!muted) fadeCarol();
  }).catch(() => {});
}

showMute(mutedPref());
muteBtn.addEventListener("click", () => {
  const next = muteBtn.getAttribute("aria-pressed") !== "true";
  setMutedPref(next);
  carol.muted = next;
  showMute(next);
  if (!next) {
    carolOn = true;
    carol.play().then(() => fadeCarol()).catch(() => {});
  }
});

function endPull() {
  if (!pulling) return;
  pulling = false;
  cracker.classList.remove("dragging");
  const pulled = maxPull;
  if (pulled < 10) {
    shutCracker();
    requestOpen();
    return;
  }
  if (pulled >= 56) {
    openByStretch();
    return;
  }
  cracker.style.setProperty("--pull", "0px");
}

function tensionThenOpen() {
  if (opened) return;
  requestOpen();
}

function openByStretch() {
  if (opened || throwing) return;
  startCarol();
  openCracker();
}

function openCracker() {
  if (opened) return;
  opened = true;
  window.clearInterval(tugTimer);
  cracker.classList.remove("dragging", "is-tugging");
  cracker.classList.add("is-struck", "is-open");
  if (!reduced) {
    const current = parseFloat(cracker.style.getPropertyValue("--pull")) || 0;
    if (current < 12) cracker.style.setProperty("--pull", "0px");
    cracker.classList.add("is-pop");
    document.body.classList.add("is-shaking");
    window.setTimeout(() => document.body.classList.remove("is-shaking"), 420);
  }
  mainEl.classList.add("is-open");
  cracker.setAttribute("aria-expanded", "true");
  cracker.tabIndex = -1;
  cues.hidden = true;
  crackSound();
  burstScraps();
  const reveal = () => {
    prize.hidden = false;
  };
  if (reduced) reveal();
  else window.setTimeout(reveal, 260);
  const coarse = window.matchMedia("(pointer: coarse)").matches;
  if (!coarse) {
    window.setTimeout(() => {
      document.getElementById("name").focus({ preventScroll: true });
    }, reduced ? 0 : 700);
  }
}

function burstScraps() {
  if (reduced) return;
  const layer = cracker.querySelector(".scraps");
  layer.replaceChildren();
  const colors = ["#071835", "#ff6a1a", "#1b2152", "#f15f22", "#e85a0c", "#f6f7fa"];
  for (let i = 0; i < 18; i += 1) {
    const scrap = document.createElement("i");
    const angle = (Math.PI * 2 * i) / 18 + (Math.random() - 0.5) * 0.45;
    const dist = 78 + Math.random() * 120;
    scrap.style.setProperty("--dx", `${Math.cos(angle) * dist}px`);
    scrap.style.setProperty("--dy", `${Math.sin(angle) * dist - 16}px`);
    scrap.style.setProperty("--rot", `${Math.random() * 220 - 110}deg`);
    scrap.style.background = colors[i % colors.length];
    scrap.style.width = `${5 + Math.random() * 7}px`;
    scrap.style.height = `${8 + Math.random() * 12}px`;
    scrap.style.borderRadius = Math.random() > 0.65 ? "50%" : "1px";
    layer.appendChild(scrap);
  }
}

function wireRadios(group, { allowOff, onChange }) {
  const radios = () => [...group.querySelectorAll('[role="radio"]')];

  group.addEventListener("click", (event) => {
    const button = event.target.closest('[role="radio"]');
    if (!button || !group.contains(button)) return;
    const wasOn = button.getAttribute("aria-checked") === "true";
    if (wasOn && allowOff) {
      button.setAttribute("aria-checked", "false");
    } else {
      for (const radio of radios()) {
        radio.setAttribute("aria-checked", radio === button ? "true" : "false");
      }
    }
    moveRovingTab(group, wasOn && allowOff ? radios()[0] : button);
    if (onChange) onChange();
    const field = group.closest("[data-field]");
    if (field) clearError(field.dataset.field);
  });

  group.addEventListener("keydown", (event) => {
    if (!["ArrowRight", "ArrowLeft", "ArrowDown", "ArrowUp"].includes(event.key)) return;
    const items = radios();
    const current = items.indexOf(document.activeElement);
    if (current < 0) return;
    event.preventDefault();
    const direction = event.key === "ArrowRight" || event.key === "ArrowDown" ? 1 : -1;
    const next = items[(current + direction + items.length) % items.length];
    for (const radio of items) radio.setAttribute("aria-checked", radio === next ? "true" : "false");
    moveRovingTab(group, next);
    next.focus();
    if (onChange) onChange();
  });
}

function moveRovingTab(group, active) {
  for (const radio of group.querySelectorAll('[role="radio"]')) {
    radio.tabIndex = radio === active ? 0 : -1;
  }
}

function syncPlus() {
  const selected = document.querySelector('#plus-chips [aria-checked="true"]');
  const open = selected?.dataset.value === "Yes, +1";
  document.getElementById("plus-fold").classList.toggle("open", Boolean(open));
}

function wireEnvelope() {
  const button = document.getElementById("envelope");
  const field = button.closest(".note-field");
  const letter = document.getElementById("note-card");
  const notes = document.getElementById("notes");
  const closeBtn = document.getElementById("letter-close");
  let timer = 0;
  let generation = 0;

  function measure() {
    const sheet = letter.querySelector(".letter-sheet");
    const height = Math.max(140, Math.ceil(sheet.getBoundingClientRect().height));
    field.style.setProperty("--letter-h", `${height}px`);
    field.style.setProperty("--rise-h", `${height + 76}px`);
  }

  function open() {
    const token = ++generation;
    measure();
    field.classList.remove("is-closing");
    button.setAttribute("aria-expanded", "true");
    button.tabIndex = -1;
    letter.inert = false;
    field.classList.add("is-rising");
    window.clearTimeout(timer);
    timer = window.setTimeout(() => {
      if (token !== generation) return;
      field.classList.add("is-open");
      notes.focus();
    }, reduced ? 0 : 880);
  }

  function close() {
    const token = ++generation;
    window.clearTimeout(timer);
    button.setAttribute("aria-expanded", "false");
    if (reduced) {
      field.classList.remove("is-open", "is-rising", "is-closing");
      letter.inert = true;
      button.tabIndex = 0;
      button.focus();
      return;
    }
    field.classList.add("is-closing");
    timer = window.setTimeout(() => {
      if (token !== generation) return;
      field.classList.remove("is-open", "is-rising", "is-closing");
      letter.inert = true;
      button.tabIndex = 0;
      button.focus();
    }, 1200);
  }

  button.addEventListener("click", () => {
    if (button.getAttribute("aria-expanded") === "true") return;
    open();
  });
  closeBtn.addEventListener("click", close);
  letter.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      event.preventDefault();
      close();
    }
  });
}

function firstName(full) {
  return String(full || "").trim().split(/\s+/)[0] || "";
}

function readSaved() {
  try {
    const data = JSON.parse(localStorage.getItem(RSVP_KEY) || "null");
    if (!data || !data.name || !OPTIONS.coming.includes(data.coming)) return null;
    return { name: String(data.name), coming: data.coming };
  } catch {
    return null;
  }
}

function writeSaved(fullName, coming) {
  const name = firstName(fullName);
  if (!name || !OPTIONS.coming.includes(coming)) return;
  try {
    localStorage.setItem(RSVP_KEY, JSON.stringify({ name, coming }));
  } catch {
    /* private mode */
  }
}

function clearSaved() {
  try {
    localStorage.removeItem(RSVP_KEY);
  } catch {
    /* private mode */
  }
}

function returningCopy(saved) {
  const declined = saved.coming === "Sorry, can't make it";
  return declined
    ? `Thanks for letting us know, ${saved.name}`
    : `You're already on the list, ${saved.name}!`;
}

function showReturning(saved) {
  document.getElementById("scene").hidden = true;
  document.getElementById("returning-title").textContent = returningCopy(saved);
  document.getElementById("returning-note").hidden = !preview;
  document.getElementById("returning").hidden = false;
  mainEl.classList.add("is-open");
}

function showForm(prefill) {
  document.getElementById("returning").hidden = true;
  document.getElementById("scene").hidden = false;
  cracker.hidden = true;
  cues.hidden = true;
  prize.hidden = false;
  form.hidden = false;
  thanks.hidden = true;
  document.getElementById("thanks-change").hidden = true;
  mainEl.classList.add("is-open");
  mainEl.classList.remove("is-done");
  opened = true;
  if (prefill?.name) document.getElementById("name").value = prefill.name;
  if (prefill?.coming) {
    const chip = document.querySelector(`#coming-chips [data-value="${CSS.escape(prefill.coming)}"]`);
    if (chip && chip.getAttribute("aria-checked") !== "true") chip.click();
  }
  document.getElementById("name").focus();
}

function changeAnswer() {
  const saved = readSaved();
  clearSaved();
  showForm(saved);
}

function wireRemembered() {
  if (preview && params.get("reset") === "1") clearSaved();
  const saved = readSaved();
  if (saved) showReturning(saved);
  document.getElementById("change-answer").addEventListener("click", changeAnswer);
  document.getElementById("thanks-change").addEventListener("click", changeAnswer);
}

function checkedValue(selector) {
  return document.querySelector(`${selector} [aria-checked="true"]`)?.dataset.value || "";
}

function readValues() {
  return {
    name: document.getElementById("name").value,
    coming: checkedValue("#coming-chips"),
    plusOne: checkedValue("#plus-chips"),
    plusOneName: document.getElementById("plus-name").value,
    contact: document.getElementById("contact").value,
    notes: document.getElementById("notes").value,
  };
}

function clearErrors() {
  for (const node of document.querySelectorAll("[data-error]")) {
    node.hidden = true;
    node.textContent = "";
  }
  for (const field of document.querySelectorAll(".field")) field.classList.remove("has-error", "shake");
  formError.hidden = true;
  formError.textContent = "";
}

function clearError(name) {
  const node = document.querySelector(`[data-error="${name}"]`);
  if (node) {
    node.hidden = true;
    node.textContent = "";
  }
  document.querySelector(`[data-field="${name}"]`)?.classList.remove("has-error");
}

function showErrors(errors) {
  const names = Object.keys(errors);
  for (const name of names) {
    const node = document.querySelector(`[data-error="${name}"]`);
    const field = document.querySelector(`[data-field="${name}"]`) || node?.closest(".field");
    if (node) {
      node.hidden = false;
      node.textContent = errors[name];
    }
    if (field) {
      field.classList.add("has-error", "shake");
      window.setTimeout(() => field.classList.remove("shake"), 400);
    }
  }
  const first = document.querySelector(".field.has-error input, .field.has-error .chip, .field.has-error textarea");
  first?.focus();
}

async function onSubmit(event) {
  event.preventDefault();
  clearErrors();
  const result = buildSubmission(readValues());
  if (!result.ok) {
    showErrors(result.errors);
    return;
  }

  const pairs = [...result.body.entries()];
  window.__RSVP_LAST_PAYLOAD__ = pairs;
  console.info(preview ? "[rsvp] preview — not sent" : "[rsvp] payload", pairs);

  submitBtn.disabled = true;
  submitBtn.textContent = "Sending…";

  try {
    if (!preview) {
      await fetch(FORM_ACTION, {
        method: "POST",
        mode: "no-cors",
        body: result.body,
      });
    }
    const coming = checkedValue("#coming-chips");
    const fullName = document.getElementById("name").value;
    writeSaved(fullName, coming);
    showThanks(coming, fullName);
  } catch (error) {
    console.error("[rsvp] send failed", error);
    submitBtn.disabled = false;
    submitBtn.textContent = "Send RSVP";
    formError.hidden = false;
    formError.textContent = "That didn't send. Try once more.";
  }
}

function showThanks(coming, fullName) {
  form.hidden = true;
  thanks.hidden = false;
  mainEl.classList.add("is-done");
  const first = firstName(fullName);
  const declined = coming === "Sorry, can't make it";
  thanksTitle.textContent = declined ? `We'll miss you, ${first}` : `See you there, ${first}! 🎄`;
  document.getElementById("thanks-change").hidden = !preview;
  confettiBurst();
  if (!reduced && !declined) cheer();
}

function crackSound() {
  if (reduced) return;
  tone((ctx) => {
    const duration = 0.16;
    const length = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i += 1) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / length) ** 2.2;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = "highpass";
    filter.frequency.value = 900;
    const gain = ctx.createGain();
    gain.gain.value = 0.16;
    noise.connect(filter).connect(gain).connect(ctx.destination);
    noise.start();

    const thump = ctx.createOscillator();
    thump.type = "triangle";
    thump.frequency.setValueAtTime(210, ctx.currentTime);
    thump.frequency.exponentialRampToValueAtTime(48, ctx.currentTime + 0.12);
    const thumpGain = ctx.createGain();
    thumpGain.gain.setValueAtTime(0.2, ctx.currentTime);
    thumpGain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.14);
    thump.connect(thumpGain).connect(ctx.destination);
    thump.start();
    thump.stop(ctx.currentTime + 0.15);
  });
}

function cheer() {
  tone((ctx) => {
    [523, 659, 784].forEach((freq, index) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = freq;
      const start = ctx.currentTime + index * 0.07;
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.07, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.28);
      osc.connect(gain).connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.3);
    });
  });
}

let audioCtx;
function tone(play) {
  try {
    audioCtx = audioCtx || new AudioContext();
    if (audioCtx.state === "suspended") audioCtx.resume();
    play(audioCtx);
  } catch {
    /* Autoplay or audio construction can fail. The animation still runs. */
  }
}

function confettiBurst() {
  if (reduced) return;
  const canvas = document.getElementById("confetti");
  const ctx = canvas.getContext("2d");
  const dpr = window.devicePixelRatio || 1;
  canvas.width = window.innerWidth * dpr;
  canvas.height = window.innerHeight * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const rect = thanks.getBoundingClientRect();
  const originX = rect.left + rect.width / 2;
  const originY = rect.top + rect.height / 2;
  const colors = ["#071835", "#ff6a1a", "#1b2152", "#f15f22", "#0a1a30", "#e85a0c"];
  const pieces = Array.from({ length: 64 }, () => ({
    x: originX,
    y: originY,
    vx: (Math.random() - 0.5) * 13,
    vy: Math.random() * -11 - 3,
    g: 0.26 + Math.random() * 0.08,
    w: 6 + Math.random() * 6,
    h: 8 + Math.random() * 8,
    rot: Math.random() * 6,
    vr: (Math.random() - 0.5) * 0.28,
    color: colors[Math.floor(Math.random() * colors.length)],
  }));

  const started = performance.now();
  function frame(now) {
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    let alive = false;
    for (const piece of pieces) {
      piece.vy += piece.g;
      piece.x += piece.vx;
      piece.y += piece.vy;
      piece.vx *= 0.99;
      piece.rot += piece.vr;
      if (piece.y < window.innerHeight + 30) alive = true;
      ctx.save();
      ctx.translate(piece.x, piece.y);
      ctx.rotate(piece.rot);
      ctx.fillStyle = piece.color;
      ctx.fillRect(-piece.w / 2, -piece.h / 2, piece.w, piece.h);
      ctx.restore();
    }
    if (alive && now - started < 2600) requestAnimationFrame(frame);
    else ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
  }
  requestAnimationFrame(frame);
}
