(function () {
  var scenes = Array.prototype.slice.call(document.querySelectorAll(".scene"));
  var live = document.getElementById("live");
  var count = document.getElementById("count");
  var back = document.querySelector(".nav-back");
  var next = document.querySelector(".nav-next");
  var dots = Array.prototype.slice.call(document.querySelectorAll(".dot"));
  var index = 0;

  function plain(el) {
    return (el.innerText || "").replace(/\s+/g, " ").trim();
  }

  function labelsOf(scene) {
    var el = scene.querySelector("[data-labels]");
    return el ? el.getAttribute("data-labels").split("|") : null;
  }

  function syncAdvance(scene) {
    var labels = labelsOf(scene);
    if (!labels) return;
    var step = Number(scene.getAttribute("data-step") || "0");
    var max = labels.length - 1;
    var text = labels[Math.min(step, max)];
    scene.querySelectorAll("button.action[data-act='advance']").forEach(function (btn) {
      btn.textContent = text;
      btn.disabled = step >= max;
    });
    scene.querySelectorAll(".hotspot[data-act='advance']").forEach(function (hot) {
      if (step >= max) hot.hidden = true;
      else {
        hot.hidden = false;
        hot.setAttribute("aria-label", text);
      }
    });
    scene.querySelectorAll("[data-at]").forEach(function (el) {
      el.hidden = Number(el.getAttribute("data-at")) > step;
    });
  }

  function syncRead(scene) {
    var reads = Number(scene.getAttribute("data-reads") || "0");
    var btn = scene.querySelector("button.action[data-act='read']");
    var hot = scene.querySelector(".hotspot[data-act='read']");
    var message = scene.querySelector(".message");
    var twice = scene.querySelector(".read-twice");
    var added = scene.querySelector(".added");
    if (message) message.hidden = reads < 1;
    if (twice) twice.hidden = reads < 2;
    if (added) added.hidden = reads < 3;
    var labels = [
      "Read her message",
      "Read it again",
      "Add her to the follow-up plan",
      "Added to the follow-up plan"
    ];
    var label = labels[Math.min(reads, 3)];
    if (btn) {
      btn.textContent = label;
      btn.disabled = reads >= 3;
    }
    if (hot) {
      if (reads >= 3) hot.hidden = true;
      else {
        hot.hidden = false;
        hot.setAttribute("aria-label", label);
      }
    }
  }

  function syncDisk(scene) {
    var done = scene.getAttribute("data-disk") === "1";
    var btn = scene.querySelector("button.action[data-act='disk']");
    var hot = scene.querySelector(".hotspot[data-act='disk']");
    if (btn) {
      btn.disabled = done;
      btn.textContent = done ? "Disk space requested" : "Request more disk space";
    }
    if (hot) {
      hot.hidden = done;
      if (!done) hot.setAttribute("aria-label", "Request more disk space");
    }
  }

  function syncScene(scene) {
    if (scene.id === "scene-8") {
      syncRead(scene);
      syncDisk(scene);
    } else {
      syncAdvance(scene);
    }
  }

  function show(i, announce) {
    index = Math.max(0, Math.min(scenes.length - 1, i));
    scenes.forEach(function (scene, n) {
      scene.hidden = n !== index;
    });
    dots.forEach(function (dot, n) {
      if (n === index) dot.setAttribute("aria-current", "step");
      else dot.removeAttribute("aria-current");
    });
    back.disabled = index === 0;
    next.disabled = index === scenes.length - 1;
    document.body.setAttribute("data-scene", String(index + 1));
    count.textContent = (index + 1) + " / " + scenes.length;
    if (announce) {
      var name = scenes[index].getAttribute("data-name") || "";
      live.textContent = "Scene " + (index + 1) + " of " + scenes.length + ". " + name;
    }
    window.scrollTo(0, 0);
  }

  function focusAfter(btn, scene) {
    if (!btn.hidden && !btn.disabled) return;
    var fallback = scene.querySelector("button.action:not(:disabled)");
    if (fallback) fallback.focus();
    else if (!next.disabled) next.focus();
    else if (!back.disabled) back.focus();
  }

  document.addEventListener("click", function (event) {
    var btn = event.target.closest("[data-act]");
    if (!btn || btn.disabled) return;
    var scene = btn.closest(".scene");
    if (!scene) return;
    var act = btn.getAttribute("data-act");
    if (act === "advance") {
      var labels = labelsOf(scene);
      if (!labels) return;
      var step = Number(scene.getAttribute("data-step") || "0");
      var max = labels.length - 1;
      if (step >= max) return;
      var nextStep = step + 1;
      scene.setAttribute("data-step", String(nextStep));
      syncAdvance(scene);
      var fresh = scene.querySelector("[data-at='" + nextStep + "']");
      if (fresh) live.textContent = plain(fresh);
    } else if (act === "read") {
      var reads = Number(scene.getAttribute("data-reads") || "0");
      if (reads >= 3) return;
      var nextReads = reads + 1;
      scene.setAttribute("data-reads", String(nextReads));
      syncRead(scene);
      var bit = scene.querySelector("[data-read-at='" + nextReads + "']");
      if (bit) live.textContent = plain(bit);
    } else if (act === "disk") {
      scene.setAttribute("data-disk", "1");
      syncDisk(scene);
      var note = scene.querySelector(".disk-ok");
      if (note) live.textContent = plain(note);
    }
    focusAfter(btn, scene);
  });

  back.addEventListener("click", function () { show(index - 1, true); });
  next.addEventListener("click", function () { show(index + 1, true); });
  dots.forEach(function (dot, n) {
    dot.addEventListener("click", function () {
      show(n, true);
      dot.focus();
    });
  });

  document.addEventListener("keydown", function (event) {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    var tag = document.activeElement && document.activeElement.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA") return;
    if (event.key === "ArrowRight") {
      event.preventDefault();
      show(index + 1, true);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      show(index - 1, true);
    } else if (event.key === "Home") {
      event.preventDefault();
      show(0, true);
    } else if (event.key === "End") {
      event.preventDefault();
      show(scenes.length - 1, true);
    }
  });

  scenes.forEach(syncScene);
  var params = new URLSearchParams(window.location.search);
  var requested = Number(params.get("at") || "1");
  if (!requested || requested < 1) requested = 1;
  show(Math.min(scenes.length, requested) - 1, false);
})();
