(function () {
  var scenes = Array.prototype.slice.call(document.querySelectorAll(".scene"));
  var live = document.getElementById("live");
  var count = document.getElementById("count");
  var progress = document.getElementById("progress");
  var fill = document.getElementById("progress-fill");
  var prev = document.getElementById("prev");
  var next = document.getElementById("next");
  var toggle = document.getElementById("toggle");
  var index = 0;
  var elapsed = 0;
  var playing = true;
  var finished = false;
  var last = 0;

  function duration(i) {
    var ms = Number(scenes[i].getAttribute("data-ms"));
    return ms > 0 ? ms : 16000;
  }

  function total() {
    var sum = 0;
    for (var i = 0; i < scenes.length; i++) sum += duration(i);
    return sum;
  }

  function plain(scene) {
    var copy = scene.querySelector(".copy");
    return ((copy && copy.innerText) || "").replace(/\s+/g, " ").trim();
  }

  function updateToggle() {
    var label = playing ? "Pause" : "Play";
    toggle.textContent = label;
    if (finished) toggle.setAttribute("aria-label", "Play from the beginning");
    else toggle.setAttribute("aria-label", label);
  }

  function updateProgress() {
    var done = 0;
    for (var i = 0; i < index; i++) done += duration(i);
    done += Math.min(elapsed, duration(index));
    var pct = total() === 0 ? 0 : Math.max(0, Math.min(100, (done / total()) * 100));
    fill.style.width = pct + "%";
    progress.setAttribute("aria-valuenow", String(Math.round(pct)));
  }

  function render(announce) {
    scenes.forEach(function (scene, n) {
      if (n === index) scene.removeAttribute("hidden");
      else scene.setAttribute("hidden", "");
    });
    var name = scenes[index].getAttribute("data-name") || "";
    count.textContent = (index + 1) + " of " + scenes.length;
    prev.disabled = index === 0;
    next.disabled = index === scenes.length - 1;
    progress.setAttribute(
      "aria-valuetext",
      "Scene " + (index + 1) + " of " + scenes.length + ", " + name
    );
    document.body.setAttribute("data-scene", String(index + 1));
    updateToggle();
    updateProgress();
    if (announce) {
      live.textContent = "Scene " + (index + 1) + " of " + scenes.length + ". " + plain(scenes[index]);
    }
  }

  function go(n, announce) {
    var dest = Math.max(0, Math.min(scenes.length - 1, n));
    if (dest === index && !finished) return;
    index = dest;
    elapsed = 0;
    finished = false;
    last = 0;
    render(announce);
  }

  function replay() {
    index = 0;
    elapsed = 0;
    finished = false;
    playing = true;
    last = 0;
    render(true);
  }

  function onToggle() {
    if (finished) {
      replay();
      return;
    }
    playing = !playing;
    last = 0;
    updateToggle();
  }

  function tick(now) {
    if (!last) last = now;
    var dt = now - last;
    last = now;
    if (dt > 200) dt = 200;
    if (playing && !finished) {
      elapsed += dt;
      if (elapsed >= duration(index)) {
        if (index < scenes.length - 1) {
          index += 1;
          elapsed = 0;
          render(true);
        } else {
          elapsed = duration(index);
          finished = true;
          playing = false;
          updateToggle();
          updateProgress();
          live.textContent = "End of the walkthrough.";
        }
      } else {
        updateProgress();
      }
    }
    window.requestAnimationFrame(tick);
  }

  prev.addEventListener("click", function () { go(index - 1, true); });
  next.addEventListener("click", function () { go(index + 1, true); });
  toggle.addEventListener("click", onToggle);

  document.addEventListener("keydown", function (event) {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    var tag = document.activeElement && document.activeElement.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA") return;
    if (event.key === "ArrowRight") {
      event.preventDefault();
      go(index + 1, true);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      go(index - 1, true);
    } else if (event.key === "Home") {
      event.preventDefault();
      go(0, true);
    } else if (event.key === "End") {
      event.preventDefault();
      go(scenes.length - 1, true);
    } else if (event.key === " " || event.key === "Spacebar") {
      event.preventDefault();
      onToggle();
    }
  });

  document.addEventListener("visibilitychange", function () { last = 0; });

  var params = new URLSearchParams(window.location.search);
  var requested = Number(params.get("at") || "1");
  if (!requested || requested < 1) requested = 1;
  index = Math.min(scenes.length, requested) - 1;
  if (params.get("paused") === "1") playing = false;
  render(false);
  window.requestAnimationFrame(tick);
})();
