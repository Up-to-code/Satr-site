const get = (s) => document.querySelector(s);
const ar = document.documentElement.lang === "ar";
const label = (a, b) => (ar ? a : b);
function change(button, icon, name) {
  button.querySelector("use").setAttribute("href", "/media/icons.svg#" + icon);
  if (name) {
    button.title = name;
    button.setAttribute("aria-label", name);
  }
}
const menu = get(".menu"),
  nav = get("#links");
function toggleMenu(open) {
  menu.setAttribute("aria-expanded", String(open));
  nav.classList.toggle("open", open);
  change(menu, open ? "X" : "Menu");
}
const styled =
  getComputedStyle(document.documentElement)
    .getPropertyValue("--satr-controls")
    .trim() === "ready";
if (styled) {
  menu.hidden = false;
  document.documentElement.classList.add("js");
}
menu.onclick = (event) => {
  toggleMenu(!nav.classList.contains("open"));
  if (nav.classList.contains("open") && event.detail === 0)
    nav.querySelector("a").focus();
};
document.addEventListener("click", (e) => {
  if (!menu.contains(e.target)) toggleMenu(false);
});
document.addEventListener("focusin", (e) => {
  if (!e.target.closest("header")) toggleMenu(false);
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && nav.classList.contains("open")) {
    toggleMenu(false);
    menu.focus();
  }
});
const locale = get(".locale"),
  path = locale.pathname;
function syncLanguage() {
  locale.href = path + location.hash;
}
syncLanguage();
window.addEventListener("hashchange", syncLanguage);
function initPlayer() {
  const v = get("video"),
    box = get(".player"),
    toggle = get(".toggle"),
    start = get(".start"),
    mute = get(".mute"),
    cc = get(".cc"),
    full = get(".full"),
    seek = get(".controls input");
  const track = Array.from(v.textTracks).find(
    (t) => t.language === document.documentElement.lang,
  );
  const clock = (s) =>
    Math.floor(s / 60) + ":" + String(Math.floor(s % 60)).padStart(2, "0");
  function update() {
    const stopped = v.paused || v.ended;
    start.hidden = !stopped;
    change(
      toggle,
      stopped ? "Play" : "Pause",
      stopped ? label("تشغيل", "Play") : label("إيقاف مؤقت", "Pause"),
    );
    change(
      mute,
      v.muted ? "VolumeX" : "Volume2",
      v.muted ? label("تشغيل الصوت", "Unmute") : label("كتم الصوت", "Mute"),
    );
    cc.setAttribute("aria-pressed", String(track?.mode === "showing"));
    const expanded =
      document.fullscreenElement || box.classList.contains("theater");
    change(
      full,
      expanded ? "Minimize" : "Maximize",
      expanded
        ? label("إنهاء ملء الشاشة", "Exit full screen")
        : label("ملء الشاشة", "Full screen"),
    );
  }
  function timeline() {
    if (!Number.isFinite(v.duration)) return;
    seek.max = v.duration;
    seek.value = v.currentTime;
    seek.style.setProperty(
      "--played",
      (100 * v.currentTime) / v.duration + "%",
    );
    get(".controls time").textContent = clock(v.currentTime);
    get(".length").textContent = clock(v.duration);
    seek.setAttribute(
      "aria-valuetext",
      clock(v.currentTime) + " / " + clock(v.duration),
    );
  }
  function fallback() {
    v.controls = true;
    get(".controls").hidden = true;
    start.hidden = true;
    box.classList.remove("enhanced");
    v.onclick = null;
  }
  toggle.onclick =
    start.onclick =
    v.onclick =
      () => {
        if (v.paused) {
          if (document.activeElement === start)
            toggle.focus({ preventScroll: true });
          v.play().catch(fallback);
        } else v.pause();
      };
  mute.onclick = () => {
    v.muted = !v.muted;
  };
  if (track) {
    track.mode = ar ? "disabled" : "showing";
    cc.onclick = () => {
      track.mode = track.mode === "showing" ? "disabled" : "showing";
      update();
    };
  } else cc.hidden = true;
  // Embedded browsers can reject fullscreen even when they advertise it.
  function theater(open) {
    box.classList.toggle("theater", open);
    document
      .querySelectorAll(
        "header,footer, main > :not(.hero), .hero > :not(.cinema)",
      )
      .forEach((el) => (el.inert = open));
    full.focus({ preventScroll: true });
    update();
  }
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && box.classList.contains("theater"))
      theater(false);
  });
  full.onclick = async () => {
    try {
      if (box.classList.contains("theater")) theater(false);
      else if (document.fullscreenElement) await document.exitFullscreen();
      else if (document.fullscreenEnabled) await box.requestFullscreen();
      else if (v.webkitEnterFullscreen) v.webkitEnterFullscreen();
      else theater(true);
    } catch {
      theater(true);
    }
  };
  seek.oninput = () => {
    v.currentTime = Number(seek.value);
    timeline();
  };
  for (const event of ["play", "pause", "ended", "volumechange"])
    v.addEventListener(event, update);
  for (const event of ["timeupdate", "loadedmetadata", "durationchange"])
    v.addEventListener(event, timeline);
  document.addEventListener("fullscreenchange", update);
  v.addEventListener("error", fallback);
  if (v.error) return;
  v.controls = false;
  get(".controls").hidden = false;
  box.classList.add("enhanced");
  update();
  timeline();
}
if (styled && get(".player")) initPlayer();
