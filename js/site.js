/* Taurtirith Photography: слайдер головної сторінки і лайтбокс галерей. Без залежностей. */
(function () {
  "use strict";

  /* ---------- слайдер (плавна зміна кадрів, як у WOW Slider) ---------- */
  var slider = document.getElementById("slider");
  if (slider) {
    var names = [];
    try { names = JSON.parse(slider.getAttribute("data-slides") || "[]"); } catch (e) {}
    var base = slider.getAttribute("data-path") || "";
    var fade = +slider.getAttribute("data-duration") || 3600;
    var delay = +slider.getAttribute("data-delay") || 2200;
    var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    slider.style.setProperty("--fade", fade + "ms");

    if (names.length > 1 && !reduce) {
      var index = 0;
      var current = slider.querySelector("img");
      var load = function (i) {
        return new Promise(function (resolve) {
          var img = new Image();
          img.alt = "Landscape photograph by Taurtirith";
          img.decoding = "async";
          img.onload = img.onerror = function () { resolve(img); };
          img.src = base + names[i];
        });
      };
      var step = function () {
        if (document.hidden) { setTimeout(step, delay); return; }
        var next = (index + 1) % names.length;
        load(next).then(function (img) {
          img.className = "is-in";
          slider.appendChild(img);
          // примусовий reflow, щоб запустити перехід
          void img.offsetWidth;
          img.classList.add("is-visible");
          setTimeout(function () {
            if (current.parentNode) current.parentNode.removeChild(current);
            img.className = "";
            current = img;
            index = next;
            setTimeout(step, delay);
          }, fade + 50);
        });
      };
      // перший кадр уже в HTML; наступні вантажаться по одному, коли потрібні
      setTimeout(step, delay);
    }
  }

  /* ---------- лайтбокс на <dialog> ---------- */
  var links = document.querySelectorAll("a[data-lightbox]");
  if (!links.length || typeof HTMLDialogElement === "undefined") return;

  var dlg = document.createElement("dialog");
  dlg.className = "lb";
  dlg.setAttribute("aria-label", "Photo viewer");
  dlg.innerHTML =
    '<figure class="lb-fig"><img class="lb-img" alt="">' +
    '<figcaption class="lb-count" aria-live="polite"></figcaption></figure>' +
    '<button type="button" class="lb-prev" aria-label="Previous photo"></button>' +
    '<button type="button" class="lb-next" aria-label="Next photo"></button>' +
    '<button type="button" class="lb-close" aria-label="Close"></button>';
  document.body.appendChild(dlg);

  var big = dlg.querySelector(".lb-img");
  var count = dlg.querySelector(".lb-count");
  var group = [];
  var pos = 0;

  function preload(i) {
    if (!group.length) return;
    var j = (i + group.length) % group.length;
    new Image().src = group[j].getAttribute("href");
  }
  function show(i) {
    pos = (i + group.length) % group.length;
    var a = group[pos];
    var thumb = a.querySelector("img");
    big.alt = thumb ? thumb.alt : "";
    big.src = a.getAttribute("href");
    count.textContent = "Image " + (pos + 1) + " of " + group.length;
    preload(pos + 1);
    preload(pos - 1);
  }
  function open(a) {
    var name = a.getAttribute("data-lightbox");
    group = Array.prototype.filter.call(links, function (l) { return l.getAttribute("data-lightbox") === name; });
    dlg.classList.toggle("lb-single", group.length < 2);
    show(group.indexOf(a));
    if (!dlg.open) dlg.showModal();
  }
  function close() { if (dlg.open) dlg.close(); }

  Array.prototype.forEach.call(links, function (a) {
    a.addEventListener("click", function (e) {
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.button) return; // дозволяємо «відкрити в новій вкладці»
      e.preventDefault();
      open(a);
    });
  });

  dlg.querySelector(".lb-prev").addEventListener("click", function () { show(pos - 1); });
  dlg.querySelector(".lb-next").addEventListener("click", function () { show(pos + 1); });
  dlg.querySelector(".lb-close").addEventListener("click", close);
  // клік по темному фону закриває
  dlg.addEventListener("click", function (e) { if (e.target === dlg) close(); });
  dlg.addEventListener("close", function () { big.removeAttribute("src"); });
  dlg.addEventListener("keydown", function (e) {
    if (e.key === "ArrowLeft") { e.preventDefault(); show(pos - 1); }
    else if (e.key === "ArrowRight") { e.preventDefault(); show(pos + 1); }
  });

  // свайп на сенсорних екранах
  var sx = null, sy = 0;
  dlg.addEventListener("touchstart", function (e) { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
  dlg.addEventListener("touchend", function (e) {
    if (sx === null) return;
    var dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
    sx = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) show(pos + (dx < 0 ? 1 : -1));
  }, { passive: true });
})();
