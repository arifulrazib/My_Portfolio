// Opening intro, shared by index.html (work) and about.html.
// Load it right after the #intro markup. It plays once per visit (each new
// tab or browser session); add ?intro to the address to see it again.
(function () {
  var intro = document.getElementById("intro");
  if (!intro) return;
  var body = document.body;

  var seen = false, force = /[?&]intro\b/.test(location.search);
  try { seen = sessionStorage.getItem("ai-intro-seen") === "1"; } catch (e) {}
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if ((seen && !force) || reduce) { intro.parentNode.removeChild(intro); return; }

  // show the curtain at once (hides the page), but hold the motion until the font is ready
  intro.hidden = false;
  body.classList.add("intro-on");

  // split the name into letters so each one can rise in turn
  var nm = document.getElementById("iName");
  var text = nm.textContent;
  nm.setAttribute("aria-label", text);
  nm.innerHTML = text.split("").map(function (ch, i) {
    return '<span style="--i:' + i + '">' + (ch === " " ? "&nbsp;" : ch) + "</span>";
  }).join("");

  var DUR = 2400, t0, done = false, started = false, raf;
  var bar = document.getElementById("iBar"), cnt = document.getElementById("iCount");
  function ease(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function step(now) {
    var p = Math.min(1, Math.max(0, (now - t0 - 250) / (DUR - 250)));
    var v = ease(p);
    bar.style.transform = "scaleX(" + v + ")";
    cnt.textContent = ("00" + Math.round(v * 100)).slice(-3);
    if (p < 1) raf = requestAnimationFrame(step); else finish();
  }

  function start() {
    if (started) return; started = true;
    intro.classList.add("go");
    t0 = performance.now();
    raf = requestAnimationFrame(step);
    // backup in case animation frames are paused (background tab, power saving)
    setTimeout(finish, DUR + 400);
  }
  // wait for the font so the name rises in its real shape, but never longer than 700ms
  try { if (document.fonts && document.fonts.ready) document.fonts.ready.then(start); } catch (e) {}
  setTimeout(start, 700);

  function finish() {
    if (done) return; done = true;
    cancelAnimationFrame(raf);
    try { sessionStorage.setItem("ai-intro-seen", "1"); } catch (e) {}
    intro.classList.add("out");
    // the page starts rising while the intro zooms away
    setTimeout(function () { body.classList.remove("intro-on"); }, 260);
    setTimeout(function () { if (intro.parentNode) intro.parentNode.removeChild(intro); }, 1000);
  }

  // safety net: the page is never left behind the intro
  setTimeout(function () { finish(); body.classList.remove("intro-on"); if (intro.parentNode) intro.parentNode.removeChild(intro); }, 5000);

  intro.addEventListener("click", finish);
  addEventListener("keydown", function (e) { if (e.key === "Escape" || e.key === "Enter") finish(); });
})();
