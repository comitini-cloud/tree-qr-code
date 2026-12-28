(function () {
  var LANG_KEY = "comitini-lang";
  var isEn = document.documentElement.lang === "en";
  var home = isEn ? "../" : "./";
  var enHome = isEn ? "./" : "en/";

  function saveLang(lang) {
    try {
      localStorage.setItem(LANG_KEY, lang);
    } catch (e) {}
  }

  function storedLang() {
    try {
      return localStorage.getItem(LANG_KEY);
    } catch (e) {
      return null;
    }
  }

  function queryLang() {
    var params = new URLSearchParams(location.search);
    var lang = (params.get("lang") || "").toLowerCase();
    return lang === "it" || lang === "en" ? lang : null;
  }

  function preferredLang() {
    var fromQuery = queryLang();
    if (fromQuery) {
      saveLang(fromQuery);
      return fromQuery;
    }
    var stored = storedLang();
    if (stored === "it" || stored === "en") return stored;
    var nav = (navigator.language || "it").toLowerCase();
    return nav.indexOf("en") === 0 ? "en" : "it";
  }

  var pref = preferredLang();
  if (!storedLang() && pref === "en" && !isEn) {
    location.replace(enHome + location.search + location.hash);
    return;
  }
  if (storedLang() === "en" && !isEn) {
    location.replace(enHome + location.search + location.hash);
    return;
  }
  if (storedLang() === "it" && isEn) {
    location.replace(home + location.search + location.hash);
    return;
  }

  document.querySelectorAll("[data-set-lang]").forEach(function (link) {
    link.addEventListener("click", function () {
      saveLang(link.getAttribute("data-set-lang"));
    });
  });

  var toggle = document.querySelector(".nav-toggle");
  var nav = document.querySelector(".site-nav");
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    nav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        nav.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  var hero = document.querySelector(".hero");
  var video = document.querySelector(".hero-video");
  if (hero && video) {
    video.muted = true;
    video.playsInline = true;
    video.loop = true;
    function hideHeroVideo() {
      video.hidden = true;
      hero.classList.remove("has-video");
    }
    video.addEventListener("error", hideHeroVideo);
    var videoSource = video.querySelector("source");
    if (videoSource) videoSource.addEventListener("error", hideHeroVideo);
    video.addEventListener("loadeddata", function () {
      video.hidden = false;
      var playAttempt = video.play();
      if (playAttempt && playAttempt.then) {
        playAttempt.then(function () {
          hero.classList.add("has-video");
        }).catch(function () {
          video.hidden = true;
        });
      } else {
        hero.classList.add("has-video");
      }
    });
    video.load();
  }

  var lightbox = document.querySelector(".lightbox");
  var lightboxImg = lightbox ? lightbox.querySelector("img") : null;
  var lightboxCaption = lightbox ? lightbox.querySelector(".lightbox-caption") : null;
  var lightboxCount = lightbox ? lightbox.querySelector(".lightbox-count") : null;
  var galleryItems = Array.prototype.map.call(
    document.querySelectorAll(".gallery [data-lightbox] img"),
    function (img) {
      var figure = img.closest("figure");
      var caption = figure ? figure.querySelector("figcaption") : null;
      return {
        src: img.getAttribute("src"),
        alt: img.getAttribute("alt") || "",
        caption: caption ? caption.textContent : ""
      };
    }
  );
  var galleryIndex = 0;
  var touchStartX = 0;

  function showLightboxItem(index) {
    if (!lightbox || !lightboxImg || !galleryItems.length) return;
    galleryIndex = (index + galleryItems.length) % galleryItems.length;
    var item = galleryItems[galleryIndex];
    lightboxImg.src = item.src;
    lightboxImg.alt = item.alt;
    if (lightboxCaption) lightboxCaption.textContent = item.caption;
    if (lightboxCount) lightboxCount.textContent = galleryIndex + 1 + " / " + galleryItems.length;
  }

  function openLightbox(src, alt, caption, asGallery, index) {
    if (!lightbox || !lightboxImg) return;
    if (asGallery) {
      lightbox.classList.add("is-gallery");
      showLightboxItem(index || 0);
    } else {
      lightbox.classList.remove("is-gallery");
      lightboxImg.src = src;
      lightboxImg.alt = alt || "";
      if (lightboxCaption) lightboxCaption.textContent = caption || "";
      if (lightboxCount) lightboxCount.textContent = "";
    }
    lightbox.classList.add("is-open");
    document.body.style.overflow = "hidden";
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove("is-open");
    lightbox.classList.remove("is-gallery");
    document.body.style.overflow = "";
  }

  function stepGallery(direction) {
    if (!lightbox || !lightbox.classList.contains("is-gallery")) return;
    showLightboxItem(galleryIndex + direction);
  }

  document.querySelectorAll("[data-lightbox]").forEach(function (trigger) {
    trigger.addEventListener("click", function () {
      if (nav) {
        nav.classList.remove("is-open");
        if (toggle) toggle.setAttribute("aria-expanded", "false");
      }
      var img = trigger.querySelector("img") || trigger;
      var inGallery = !!trigger.closest(".gallery");
      var index = 0;
      if (inGallery) {
        var buttons = document.querySelectorAll(".gallery [data-lightbox]");
        index = Array.prototype.indexOf.call(buttons, trigger);
      }
      var figure = trigger.closest("figure");
      var caption = figure ? figure.querySelector("figcaption") : null;
      openLightbox(
        img.getAttribute("src"),
        img.getAttribute("alt"),
        caption ? caption.textContent : "",
        inGallery,
        index
      );
    });
  });

  if (lightbox) {
    var prevBtn = lightbox.querySelector("[data-lightbox-prev]");
    var nextBtn = lightbox.querySelector("[data-lightbox-next]");
    if (prevBtn) {
      prevBtn.addEventListener("click", function (event) {
        event.stopPropagation();
        stepGallery(-1);
      });
    }
    if (nextBtn) {
      nextBtn.addEventListener("click", function (event) {
        event.stopPropagation();
        stepGallery(1);
      });
    }
    lightbox.addEventListener("click", function (event) {
      if (event.target === lightbox || event.target.closest("[data-close-lightbox]")) {
        closeLightbox();
      }
    });
    lightbox.addEventListener("touchstart", function (event) {
      if (!event.changedTouches.length) return;
      touchStartX = event.changedTouches[0].clientX;
    }, { passive: true });
    lightbox.addEventListener("touchend", function (event) {
      if (!lightbox.classList.contains("is-gallery") || !event.changedTouches.length) return;
      var delta = event.changedTouches[0].clientX - touchStartX;
      if (Math.abs(delta) < 40) return;
      stepGallery(delta < 0 ? 1 : -1);
    }, { passive: true });
    document.addEventListener("keydown", function (event) {
      if (!lightbox.classList.contains("is-open")) return;
      if (event.key === "Escape") closeLightbox();
      if (event.key === "ArrowRight") stepGallery(1);
      if (event.key === "ArrowLeft") stepGallery(-1);
    });
  }
})();
