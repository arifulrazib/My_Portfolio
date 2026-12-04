// First-visit intro, shared by index.html (work) and about.html.
// Load it right after the #intro markup. It plays once per browser;
// add ?intro to the address to see it again.
(function () {
  var intro = document.getElementById("intro");
  if (!intro) return;
  var body = document.body;

  var seen = false, force = /[?&]intro\b/.test(location.search);
  try { seen = localStorage.getItem("ai-intro-seen") === "1"; } catch (e) {}
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if ((seen && !force) || reduce) { intro.parentNode.removeChild(intro); return; }

  intro.hidden = false;
  body.classList.add("intro-on");

  // split the name into letters so each one can rise in turn
  var nm = document.getElementById("iName");
  var text = nm.textContent;
  nm.setAttribute("aria-label", text);
  nm.innerHTML = text.split("").map(function (ch, i) {
    return '<span style="--i:' + i + '">' + (ch === " " ? "&nbsp;" : ch) + "</span>";
  }).join("");

  var DUR = 2200, t0 = performance.now(), done = false, raf;
  var bar = document.getElementById("iBar"), cnt = document.getElementById("iCount");
  function ease(t) { return 1 - Math.pow(1 - t, 3); }
  function step(now) {
    var p = Math.min(1, Math.max(0, (now - t0 - 350) / (DUR - 350)));
    var v = ease(p);
    bar.style.transform = "scaleX(" + v + ")";
    cnt.textContent = ("00" + Math.round(v * 100)).slice(-3);
    if (p < 1) raf = requestAnimationFrame(step); else finish();
  }
  raf = requestAnimationFrame(step);

  function finish() {
    if (done) return; done = true;
    cancelAnimationFrame(raf);
    try { localStorage.setItem("ai-intro-seen", "1"); } catch (e) {}
    intro.classList.add("out");
    // the page starts rising while the intro zooms away
    setTimeout(function () { body.classList.remove("intro-on"); }, 260);
    setTimeout(function () { if (intro.parentNode) intro.parentNode.removeChild(intro); }, 1000);
  }

  // backup in case animation frames are paused (background tab, power saving)
  setTimeout(finish, DUR + 300);
  // safety net: the page is never left behind the intro
  setTimeout(function () { finish(); body.classList.remove("intro-on"); if (intro.parentNode) intro.parentNode.removeChild(intro); }, 5000);

  intro.addEventListener("click", finish);
  addEventListener("keydown", function (e) { if (e.key === "Escape" || e.key === "Enter") finish(); });
})();
