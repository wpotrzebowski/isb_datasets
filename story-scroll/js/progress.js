(function () {
  var track = document.getElementById("rail-track");
  var mark = document.getElementById("rail-mark");
  var bar = document.getElementById("top-bar");

  function update() {
    var max = document.documentElement.scrollHeight - window.innerHeight;
    var p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    if (track && mark) {
      var travel = Math.max(0, track.clientHeight - mark.offsetHeight);
      mark.style.transform = "translateY(" + p * travel + "px)";
    }
    if (bar) {
      bar.style.transform = "scaleX(" + p + ")";
    }
  }

  update();
  window.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", update);
})();
