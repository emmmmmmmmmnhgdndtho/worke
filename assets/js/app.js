/* 蜀遗图谱 — 交互脚本 */
(function () {
  "use strict";

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* 移动端导航 */
  const navToggle = document.querySelector(".nav-toggle");
  const navList = document.getElementById("primary-nav");
  if (navToggle && navList) {
    const setNav = (open) => {
      navToggle.setAttribute("aria-expanded", String(open));
      navList.classList.toggle("is-open", open);
    };
    navToggle.addEventListener("click", () => {
      setNav(navToggle.getAttribute("aria-expanded") !== "true");
    });
    navList.addEventListener("click", (event) => {
      if (event.target.closest("a")) setNav(false);
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") setNav(false);
    });
    window.addEventListener("resize", () => {
      if (window.innerWidth > 860) setNav(false);
    });
  }

  /* 首页背景轮播 */
  const carousel = document.querySelector("[data-carousel]");
  if (carousel) {
    const slides = Array.from(carousel.querySelectorAll("[data-carousel-slide]"));
    const dots = Array.from(carousel.querySelectorAll("[data-carousel-dot]"));
    const status = carousel.querySelector("[data-carousel-status]");
    let current = 0;
    let timer = null;

    const show = (index) => {
      if (!slides.length) return;
      current = (index + slides.length) % slides.length;
      slides.forEach((slide, i) => slide.classList.toggle("is-active", i === current));
      dots.forEach((dot, i) => dot.setAttribute("aria-pressed", String(i === current)));
      if (status) status.textContent = "第 " + (current + 1) + " 张背景图片";
    };

    const stop = () => {
      if (timer) {
        window.clearInterval(timer);
        timer = null;
      }
    };

    const start = () => {
      stop();
      if (!prefersReducedMotion.matches && slides.length > 1) {
        timer = window.setInterval(() => show(current + 1), 6000);
      }
    };

    const prev = carousel.querySelector("[data-carousel-prev]");
    const next = carousel.querySelector("[data-carousel-next]");
    if (prev) prev.addEventListener("click", () => { show(current - 1); start(); });
    if (next) next.addEventListener("click", () => { show(current + 1); start(); });
    dots.forEach((dot, i) => dot.addEventListener("click", () => { show(i); start(); }));

    carousel.addEventListener("mouseenter", stop);
    carousel.addEventListener("mouseleave", start);
    carousel.addEventListener("focusin", stop);
    carousel.addEventListener("focusout", (event) => {
      if (!carousel.contains(event.relatedTarget)) start();
    });
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) stop();
      else start();
    });

    const onMotionChange = () => {
      if (prefersReducedMotion.matches) stop();
      else start();
    };
    if (typeof prefersReducedMotion.addEventListener === "function") {
      prefersReducedMotion.addEventListener("change", onMotionChange);
    } else if (typeof prefersReducedMotion.addListener === "function") {
      prefersReducedMotion.addListener(onMotionChange);
    }

    start();
  }

  /* 美食 Banner 背景图片轮播（圆点切换） */
  const inkCarousel = document.querySelector("[data-ink-carousel]");
  if (inkCarousel) {
    const inkSlides = Array.from(inkCarousel.querySelectorAll("[data-ink-slide]"));
    const inkDots = Array.from(inkCarousel.querySelectorAll(".ink-dot"));
    const inkStatus = inkCarousel.querySelector("[data-ink-status]");
    let inkCurrent = 0;
    let inkTimer = null;

    const inkShow = (index) => {
      if (!inkSlides.length) return;
      inkCurrent = (index + inkSlides.length) % inkSlides.length;
      inkSlides.forEach((slide, i) => slide.classList.toggle("is-active", i === inkCurrent));
      if (inkDots.length) {
        const lit = Math.round((inkCurrent / Math.max(inkSlides.length - 1, 1)) * (inkDots.length - 1));
        inkDots.forEach((dot, i) => dot.classList.toggle("is-active", i === lit));
      }
      if (inkStatus) {
        const label = inkSlides[inkCurrent].getAttribute("data-ink-label") || "";
        inkStatus.textContent = "第 " + (inkCurrent + 1) + " / " + inkSlides.length + " 张 · " + label;
      }
    };
    const inkStop = () => {
      if (inkTimer) { window.clearInterval(inkTimer); inkTimer = null; }
    };
    const inkStart = () => {
      inkStop();
      if (!prefersReducedMotion.matches && inkSlides.length > 1) {
        inkTimer = window.setInterval(() => inkShow(inkCurrent + 1), 5200);
      }
    };


    document.addEventListener("visibilitychange", () => {
      if (document.hidden) inkStop();
      else inkStart();
    });
    const inkMotionChange = () => {
      if (prefersReducedMotion.matches) inkStop();
      else inkStart();
    };
    if (typeof prefersReducedMotion.addEventListener === "function") {
      prefersReducedMotion.addEventListener("change", inkMotionChange);
    } else if (typeof prefersReducedMotion.addListener === "function") {
      prefersReducedMotion.addListener(inkMotionChange);
    }
    inkStart();
  }

  /* 传统表演 Banner 斜向切牌式自动轮播（双层卡片） */
  const cutCarousel = document.querySelector("[data-cut-carousel]");
  if (cutCarousel) {
    const dataNode = cutCarousel.querySelector("[data-cut-data]");
    let cutItems = [];
    try { cutItems = JSON.parse(dataNode ? dataNode.textContent : "[]"); } catch (error) { cutItems = []; }
    const cutStage = cutCarousel.querySelector(".cut-stage");
    const currentImg = cutCarousel.querySelector("[data-cut-current]");
    const incomingImg = cutCarousel.querySelector("[data-cut-incoming]");
    const cutDots = Array.from(cutCarousel.querySelectorAll(".cut-dot"));
    const cutStatus = cutCarousel.querySelector("[data-cut-status]");
    let cutIndex = 0;
    let cutTimer = null;
    let cutting = false;

    const cutPaint = () => {
      if (!cutItems.length) return;
      const current = cutItems[cutIndex];
      const next = cutItems[(cutIndex + 1) % cutItems.length];
      if (currentImg) { currentImg.src = current.src; currentImg.alt = current.label + "非遗照片"; }
      if (incomingImg) { incomingImg.src = next.src; incomingImg.alt = next.label + "非遗照片"; }
      if (cutDots.length) {
        const lit = Math.round((cutIndex / Math.max(cutItems.length - 1, 1)) * (cutDots.length - 1));
        cutDots.forEach((dot, i) => dot.classList.toggle("is-active", i === lit));
      }
      if (cutStatus) {
        cutStatus.textContent = "第 " + (cutIndex + 1) + " / " + cutItems.length + " 张 · " + current.label;
      }
    };

    const cutNext = () => {
      if (cutting || cutItems.length < 2) return;
      cutting = true;
      if (cutStage) cutStage.classList.add("is-cutting");
      window.setTimeout(() => {
        // 切牌完成后，瞬间复位并更新为下一张
        if (cutStage) {
          cutStage.classList.remove("is-cutting");
          cutStage.classList.add("no-anim");
        }
        cutIndex = (cutIndex + 1) % cutItems.length;
        cutPaint();
        // 强制重排后再恢复过渡，避免复位被动画化
        void cutStage.offsetWidth;
        if (cutStage) cutStage.classList.remove("no-anim");
        cutting = false;
      }, prefersReducedMotion.matches ? 0 : 1200);
    };

    const cutStop = () => {
      if (cutTimer) { window.clearInterval(cutTimer); cutTimer = null; }
    };
    const cutStart = () => {
      cutStop();
      if (!prefersReducedMotion.matches && cutItems.length > 1) {
        cutTimer = window.setInterval(cutNext, 5600);
      }
    };
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) cutStop();
      else cutStart();
    });
    const cutMotionChange = () => {
      if (prefersReducedMotion.matches) cutStop();
      else cutStart();
    };
    if (typeof prefersReducedMotion.addEventListener === "function") {
      prefersReducedMotion.addEventListener("change", cutMotionChange);
    } else if (typeof prefersReducedMotion.addListener === "function") {
      prefersReducedMotion.addListener(cutMotionChange);
    }
    cutPaint();
    cutStart();
  }

  /* 分类筛选 */
  document.querySelectorAll("[data-filter-control]").forEach((control) => {
    const targetId = control.getAttribute("data-filter-target");
    const target = targetId ? document.getElementById(targetId) : null;
    if (!target) return;

    const status = document.querySelector('[data-filter-status="' + targetId + '"]');
    control.addEventListener("click", (event) => {
      const button = event.target.closest(".filter-btn");
      if (!button || !control.contains(button)) return;

      const filter = button.getAttribute("data-filter") || "all";
      control.querySelectorAll(".filter-btn").forEach((item) => {
        item.setAttribute("aria-pressed", String(item === button));
      });

      target.querySelectorAll(".project-card").forEach((card) => {
        const cats = (card.getAttribute("data-cats") || "").split(/\s+/).filter(Boolean);
        card.hidden = filter !== "all" && !cats.includes(filter);
      });

      if (status) {
        status.textContent = "当前筛选：" + button.textContent.trim();
      }
    });
  });

  /* 地域标签 */
  document.querySelectorAll("[data-region-control]").forEach((group) => {
    const detail = document.querySelector("[data-region-detail]");
    if (!detail) return;
    const titleEl = detail.querySelector("[data-region-title]");
    const textEl = detail.querySelector("[data-region-text]");

    const activate = (chip) => {
      group.querySelectorAll(".region-chip").forEach((item) => {
        item.setAttribute("aria-pressed", String(item === chip));
      });
      if (titleEl) titleEl.textContent = chip.getAttribute("data-region") || "地域";
      if (textEl) textEl.textContent = chip.getAttribute("data-summary") || "";
    };

    group.addEventListener("click", (event) => {
      const chip = event.target.closest(".region-chip");
      if (chip && group.contains(chip)) activate(chip);
    });

    const first = group.querySelector('.region-chip[aria-pressed="true"]') || group.querySelector(".region-chip");
    if (first) activate(first);
  });

  /* 对话框：大图查看 / 影音资料说明 */
  const dialog = document.getElementById("site-dialog");
  const dialogTitle = dialog ? dialog.querySelector("[data-dialog-title]") : null;
  const dialogBody = dialog ? dialog.querySelector("[data-dialog-body]") : null;
  const dialogNote = dialog ? dialog.querySelector("[data-dialog-note]") : null;
  const dialogClose = dialog ? dialog.querySelector("[data-dialog-close]") : null;
  let lastFocused = null;

  function openDialog(options) {
    if (!dialog || !dialogTitle || !dialogBody) return;
    lastFocused = document.activeElement;
    dialogTitle.textContent = options.title || "资料查看";
    dialogBody.replaceChildren();

    if (options.kind === "image" && options.src) {
      const img = document.createElement("img");
      img.src = options.src;
      img.alt = options.alt || options.title || "非遗项目图片";
      dialogBody.appendChild(img);
    }

    if (options.kind === "video" && options.src) {
      const video = document.createElement("video");
      video.className = "dialog-video";
      video.src = options.src;
      video.controls = true;
      video.autoplay = true;
      video.playsInline = true;
      video.setAttribute("aria-label", options.title || "非遗视频");
      if (options.poster) video.poster = options.poster;
      const playPromise = video.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(() => {});
      }
      dialogBody.appendChild(video);
    }

    if (options.kind === "media") {
      const isVideo = options.mediaType === "视频";
      const placeholder = document.createElement("div");
      placeholder.className = "media-placeholder " + (isVideo ? "media-placeholder--video" : "media-placeholder--audio");
      placeholder.setAttribute("role", "img");
      placeholder.setAttribute("aria-label", (isVideo ? "视频" : "音频") + "占位，暂无可播放文件");

      if (isVideo) {
        if (options.src) {
          const poster = document.createElement("img");
          poster.className = "media-poster";
          poster.src = options.src;
          poster.alt = "";
          placeholder.appendChild(poster);
        }
        const play = document.createElement("span");
        play.className = "media-play";
        play.setAttribute("aria-hidden", "true");
        placeholder.appendChild(play);
        const label = document.createElement("span");
        label.className = "media-placeholder-label";
        label.textContent = "视频占位 · 待接入";
        placeholder.appendChild(label);
      } else {
        const row = document.createElement("div");
        row.className = "media-audio-row";
        const play = document.createElement("span");
        play.className = "media-play media-play--audio";
        play.setAttribute("aria-hidden", "true");
        row.appendChild(play);
        const wave = document.createElement("div");
        wave.className = "wave";
        wave.setAttribute("aria-hidden", "true");
        for (let i = 0; i < 24; i += 1) wave.appendChild(document.createElement("i"));
        row.appendChild(wave);
        placeholder.appendChild(row);
        const label = document.createElement("span");
        label.className = "media-placeholder-label";
        label.textContent = "音频占位 · 待接入";
        placeholder.appendChild(label);
      }
      dialogBody.appendChild(placeholder);
    }

    if (options.description) {
      const p = document.createElement("p");
      p.textContent = options.description;
      dialogBody.appendChild(p);
    }

    if (dialogNote) {
      dialogNote.textContent = options.note || "资料展示仅用于非遗科普；图片区域为预留位。";
      dialogNote.hidden = false;
    }

    if (typeof dialog.showModal === "function") {
      dialog.showModal();
    } else {
      dialog.setAttribute("open", "");
    }
    if (dialogClose) dialogClose.focus();
  }

  function closeDialog() {
    if (!dialog) return;
    if (dialogBody) {
      dialogBody.querySelectorAll("video").forEach((video) => {
        video.pause();
        video.removeAttribute("src");
        video.load();
      });
    }
    if (typeof dialog.close === "function") dialog.close();
    else dialog.removeAttribute("open");
  }

  document.addEventListener("click", (event) => {
    const lightbox = event.target.closest(".js-lightbox");
    if (lightbox) {
      openDialog({
        kind: "image",
        title: lightbox.getAttribute("data-title") || "大图查看",
        src: lightbox.getAttribute("data-image"),
        alt: lightbox.getAttribute("data-alt"),
        description: lightbox.getAttribute("data-description"),
        note: lightbox.getAttribute("data-note") || "图片为预留位，当前未放置正式图片。"
      });
      return;
    }

    const media = event.target.closest(".js-media");
    if (media) {
      const type = media.getAttribute("data-media-type") || "影音";
      openDialog({
        kind: "media",
        mediaType: type,
        title: media.getAttribute("data-title") || "影音资料",
        src: media.getAttribute("data-image"),
        description: media.getAttribute("data-description"),
        note: type + "资料占位：本站未接入该项目的" + type + "文件，当前仅展示" + (type === "音频" ? "波形示意" : "项目图片") + "与文字说明。"
      });
      return;
    }

    const videoBtn = event.target.closest(".js-video");
    if (videoBtn) {
      openDialog({
        kind: "video",
        title: videoBtn.getAttribute("data-title") || "视频",
        src: videoBtn.getAttribute("data-video"),
        poster: videoBtn.getAttribute("data-poster"),
        description: videoBtn.getAttribute("data-description"),
        note: "视频演示：当前接入蜀绣.mp4 示例影像。"
      });
    }
  });

  if (dialogClose) dialogClose.addEventListener("click", closeDialog);
  if (dialog) {
    dialog.addEventListener("close", () => {
      if (lastFocused && typeof lastFocused.focus === "function") lastFocused.focus();
    });
    dialog.addEventListener("click", (event) => {
      if (event.target === dialog) closeDialog();
    });
  }

  /* 返回顶部 */
  const toTop = document.querySelector(".to-top");
  if (toTop) {
    const update = () => toTop.classList.toggle("is-visible", window.scrollY > 560);
    window.addEventListener("scroll", update, { passive: true });
    update();
    toTop.addEventListener("click", () => {
      window.scrollTo({
        top: 0,
        behavior: prefersReducedMotion.matches ? "auto" : "smooth"
      });
    });
  }

  /* 观看预约表单：静态演示，只做本地校验提示，不发送或保存数据 */
  const bookingForm = document.querySelector("[data-booking-form]");
  if (bookingForm) {
    const bookingStatus = bookingForm.querySelector("[data-booking-status]");
    bookingForm.addEventListener("submit", (event) => {
      event.preventDefault();
      if (bookingStatus) {
        bookingStatus.textContent = "预约信息已通过本地校验；本站为静态演示，未发送或保存任何信息。";
      }
      bookingForm.reset();
    });
  }

  /* 工艺预约表单：体验 / 购买切换，静态演示不发送或保存数据 */
  const craftForm = document.querySelector("[data-craft-booking-form]");
  if (craftForm) {
    const typeInputs = craftForm.querySelectorAll("[data-craft-booking-type]");
    const quantityLabel = craftForm.querySelector("[data-craft-quantity-label]");
    const addressField = craftForm.querySelector("[data-craft-address-field]");
    const addressInput = craftForm.querySelector("[data-craft-address]");
    const submitButton = craftForm.querySelector("[data-craft-submit]");
    const status = craftForm.querySelector("[data-craft-booking-status]");

    const syncType = () => {
      const checked = craftForm.querySelector("[data-craft-booking-type]:checked");
      const isPurchase = checked && checked.value === "购买预约";
      if (quantityLabel) {
        quantityLabel.innerHTML = (isPurchase ? "购买数量" : "参与人数") + ' <span aria-hidden="true">*</span>';
      }
      if (addressField) addressField.classList.toggle("is-hidden", !isPurchase);
      if (addressInput) addressInput.required = Boolean(isPurchase);
      if (submitButton) submitButton.textContent = isPurchase ? "提交购买预约" : "提交体验预约";
    };

    typeInputs.forEach((input) => input.addEventListener("change", syncType));
    syncType();

    craftForm.addEventListener("submit", (event) => {
      event.preventDefault();
      if (status) {
        status.textContent = "预约信息已通过本地校验；本站为静态演示，未发送或保存任何信息。";
      }
      craftForm.reset();
      syncType();
    });
  }

  /* 腾讯地图：默认代理模式，前端不携带密钥 */
  function initMap() {
    const mapEl = document.getElementById("sichuan-map") || document.getElementById("folk-map");
    if (!mapEl) return;

    const fallback = document.querySelector(".map-fallback");
    const showFallback = () => {
      mapEl.classList.add("map-unavailable");
      if (fallback) fallback.hidden = false;
    };

    if (!window.TMap) {
      showFallback();
      return;
    }

    const regions = [
      { name: "成都", lat: 30.5728, lng: 104.0668 },
      { name: "自贡", lat: 29.5393, lng: 104.7105 },
      { name: "乐山", lat: 29.5522, lng: 103.7651 },
      { name: "宜宾", lat: 28.7682, lng: 104.6419 },
      { name: "泸州", lat: 28.8692, lng: 105.4432 },
      { name: "绵阳", lat: 31.4642, lng: 104.7411 },
      { name: "甘孜", lat: 30.0499, lng: 101.9637 },
      { name: "阿坝", lat: 31.8994, lng: 102.2244 },
      { name: "凉山", lat: 27.8865, lng: 102.2583 },
      { name: "雅安", lat: 29.9793, lng: 103.0122 },
      { name: "广元", lat: 32.4389, lng: 105.8387 },
      { name: "攀枝花", lat: 26.5807, lng: 101.7186 }
    ];

    const markerSvg =
      '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24">' +
      '<circle cx="12" cy="12" r="9" fill="#a72f27" stroke="#fffdf8" stroke-width="2"/>' +
      '<circle cx="12" cy="12" r="3" fill="#fffdf8"/></svg>';
    const markerUrl = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(markerSvg);

    try {
      const map = new window.TMap.Map(mapEl, {
        center: new window.TMap.LatLng(30.4, 103.6),
        zoom: 7,
        pitch: 0,
        rotation: 0
      });

      const markers = new window.TMap.MultiMarker({
        map: map,
        styles: {
          region: new window.TMap.MarkerStyle({
            width: 22,
            height: 22,
            src: markerUrl,
            anchor: { x: 11, y: 11 }
          })
        },
        geometries: regions.map((region, index) => ({
          id: region.name,
          styleId: "region",
          position: new window.TMap.LatLng(region.lat, region.lng),
          properties: { index: index }
        }))
      });

      new window.TMap.MultiLabel({
        map: map,
        styles: {
          label: new window.TMap.LabelStyle({
            color: "#202522",
            size: 12,
            offset: { x: 0, y: -16 },
            alignment: "center",
            verticalAlignment: "bottom"
          })
        },
        geometries: regions.map((region) => ({
          id: "label-" + region.name,
          styleId: "label",
          position: new window.TMap.LatLng(region.lat, region.lng),
          content: region.name
        }))
      });

      if (markers && typeof markers.on === "function") {
        markers.on("click", (event) => {
          const name = event && event.geometry && event.geometry.id;
          if (!name) return;
          const chip = document.querySelector('.region-chip[data-region="' + name + '"]');
          if (chip) chip.click();
        });
      }
    } catch (error) {
      showFallback();
    }
  }

  initMap();
})();
