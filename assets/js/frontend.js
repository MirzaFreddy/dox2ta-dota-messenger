(function () {
  const $ = (sel, el = document) => el.querySelector(sel);
  const $$ = (sel, el = document) => Array.from(el.querySelectorAll(sel));
  function h(tag, attrs = {}, ...children) {
    const el = document.createElement(tag);
    Object.entries(attrs || {}).forEach(([k, v]) => {
      if (k === "class") el.className = v;
      else if (k === "html") el.innerHTML = v;
      else el.setAttribute(k, v);
    });
    children.flat().forEach((c) => {
      if (c == null) return;
      if (typeof c === "string") el.appendChild(document.createTextNode(c));
      else el.appendChild(c);
    });
    return el;
  }

  function fetchJSON(url, opts = {}) {
    return fetch(
      url,
      Object.assign(
        {
          headers: {
            "X-WP-Nonce": (Dox2TADotaMessenger || {}).rest?.nonce || "",
          },
        },
        opts
      )
    ).then((r) => r.json());
  }

  function init(root) {
    if (root.dataset.dmInited) return; // prevent double init
    root.dataset.dmInited = "1";
    const isSliderOnly = root.classList.contains("dox2ta-dm-slider-only");
    const nameInput = $(".dm-name", root);
    const msgInput = $(".dm-message", root);
    const heroInput = $(".dm-hero-input", root);
    const heroPanel = $(".dm-hero-panel", root);
    const heroSearch = $(".dm-hero-search", root);
    const heroList = $(".dm-hero-list", root);
    const submitBtn = $(".dm-submit", root);
    const feedback = $(".dm-feedback", root);
    const slider = $(".dox2ta-dm-slider", root);
    const track = $(".dm-track", root);
    const isBrowse = root.classList.contains("dox2ta-dm-browse");
    const browseGrid = $(".dm-browse-grid", root);
    const browseSearch = $(".dm-browse-search", root);
    const browseBtn = $(".dm-browse-btn", root);
    const browseFeedback = $(".dm-feedback", root);
    // Toast UI
    const toast = document.createElement("div");
    toast.className = "dm-toast";
    root.appendChild(toast);
    function showToast(text, type = "success") {
      toast.textContent = text;
      toast.classList.remove("is-error", "is-success", "is-show");
      toast.classList.add(type === "error" ? "is-error" : "is-success");
      // force reflow to restart animation
      void toast.offsetWidth;
      toast.classList.add("is-show");
      setTimeout(() => {
        toast.classList.remove("is-show");
      }, 2200);
    }

    // Front-end Modal (blur + minimal animation) - singleton
    let modal = document.querySelector(".dm-modal");
    if (!modal) {
      modal = document.createElement("div");
      modal.className = "dm-modal";
      modal.setAttribute("hidden", "");
      modal.innerHTML = `
          <div class="dm-backdrop"></div>
          <div class="dm-dialog" role="dialog" aria-modal="true" aria-labelledby="dmModalTitle">
            <button type="button" class="dm-close" aria-label="Close">×</button>
            <div class="dm-head">
              <img class="dm-hero" alt="" />
              <div class="dm-meta">
                <div class="dm-name" id="dmModalTitle"></div>
                <div class="dm-sub"></div>
              </div>
            </div>
            <div class="dm-body"></div>
            <div class="dm-toolbar">
              <button class="dm-tool dm-copy" type="button">کپی متن</button>
              <div class="dm-toolbar-card" style="margin-inline-start:auto">
                <button class="dm-vote dm-vote-up" type="button" data-modal>+</button>
                <span class="dm-score dm-score-modal">0</span>
                <button class="dm-vote dm-vote-down" type="button" data-modal>−</button>
              </div>
            </div>
          </div>`;
      document.body.appendChild(modal);
    }

    function abbreviate(n) {
      n = Number(n) || 0;
      if (n < 1000) return String(n);
      if (n < 1e6) return (n / 1e3).toFixed(n % 1e3 ? 1 : 0) + "k";
      if (n < 1e9) return (n / 1e6).toFixed(1) + "m";
      return (n / 1e9).toFixed(1) + "b";
    }

    async function vote(postId, value) {
      // value: +1 or -1
      try {
        const r = await fetch(Dox2TADotaMessenger.rest.root + "vote", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "X-WP-Nonce": Dox2TADotaMessenger.rest.nonce,
          },
          body: JSON.stringify({ post_id: postId, value }),
        });
        return await r.json();
      } catch (e) {
        return { score: 0, value: 0 };
      }
    }

    function closeModal() {
      modal.hidden = true;
      modal.classList.remove("is-open");
      document.body.classList.remove("dm-modal-open");
    }

    function openModal(data) {
      const img = modal.querySelector(".dm-hero");
      const name = modal.querySelector(".dm-name");
      const sub = modal.querySelector(".dm-sub");
      const body = modal.querySelector(".dm-body");
      const copyBtn = modal.querySelector(".dm-copy");
      const modalScoreEl = modal.querySelector(".dm-score-modal");
      const modalUp = modal.querySelector(".dm-vote.dm-vote-up[data-modal]");
      const modalDown = modal.querySelector(
        ".dm-vote.dm-vote-down[data-modal]"
      );
      if (img) {
        if (data.hero_img) {
          img.src = data.hero_img;
          img.style.display = "block";
        } else {
          img.removeAttribute("src");
          img.style.display = "none";
        }
        img.alt = data.hero || "";
      }
      if (name) name.textContent = data.name || "Anonymous";
      if (sub)
        sub.textContent = [data.hero || "", data.date || ""]
          .filter(Boolean)
          .join(" · ");
      if (body) body.textContent = data.content || "";
      if (copyBtn && navigator.clipboard) {
        copyBtn.onclick = () => {
          navigator.clipboard.writeText(data.content || "");
          const origText = copyBtn.textContent;
          copyBtn.textContent = "✓ کپی شد";
          copyBtn.style.color = "#22c55e";
          setTimeout(() => {
            copyBtn.textContent = origText;
            copyBtn.style.color = "#e7e7e7";
          }, 2000);
        };
      }
      if (modalScoreEl) {
        const scoreVal = String(Number(data.score || 0)).replace(
          /^-/,
          "\u200E-"
        );
        modalScoreEl.textContent = scoreVal;
        modalScoreEl.style.color = "#fff";
      }
      const applyVote = (val) => {
        vote(data.id, val).then((res) => {
          if (modalScoreEl && typeof res.score === "number") {
            const scoreVal = String(res.score).replace(/^-/, "\u200E-");
            modalScoreEl.textContent = scoreVal;
          }
          // also update card score if present
          const card = document.querySelector(
            '[data-card-id="' + data.id + '"]'
          );
          if (card) {
            const el = card.querySelector(".dm-score");
            if (el && typeof res.score === "number") {
              const scoreVal = String(res.score).replace(/^-/, "\u200E-");
              el.textContent = scoreVal;
            }
            card.setAttribute("data-score", String(res.score || 0));
            card.classList.remove(
              "dm-card--pos",
              "dm-card--neg",
              "dm-card--zero"
            );
            card.classList.add(
              res.score > 0
                ? "dm-card--pos"
                : res.score < 0
                ? "dm-card--neg"
                : "dm-card--zero"
            );
          }
        });
      };
      if (modalUp) modalUp.onclick = () => applyVote(1);
      if (modalDown) modalDown.onclick = () => applyVote(-1);
      modal.hidden = false;
      modal.classList.add("is-open");
      document.body.classList.add("dm-modal-open");
    }

    // Heroes data (for picker)
    let selectedHero = null;
    let heroes = [];
    function renderHeroes(list) {
      if (!heroList) return;
      heroList.innerHTML = "";
      (list || []).slice(0, 100).forEach((hd) => {
        const item = h(
          "div",
          { class: "dm-hero-item" },
          h("img", { src: hd.icon || hd.img || "", alt: hd.name || "" }),
          h("span", {}, hd.name || "")
        );
        item.addEventListener("click", () => {
          selectedHero = hd;
          if (heroInput) heroInput.value = hd.name || "";
          if (heroPanel) heroPanel.hidden = true;
        });
        heroList.appendChild(item);
      });
    }
    function loadHeroes() {
      fetchJSON((Dox2TADotaMessenger.rest.root || "") + "heroes")
        .then((data) => {
          heroes = (data && data.items) || [];
          renderHeroes(heroes);
        })
        .catch(() => {});
    }

    // Hero picker: input-driven dropdown
    if (heroInput && heroPanel) {
      const openPanel = () => {
        heroPanel.hidden = false;
      };
      const closePanel = () => {
        heroPanel.hidden = true;
      };
      const applyFilter = () => {
        const q = (heroInput.value || "").trim().toLowerCase();
        if (!q) {
          renderHeroes(heroes);
          return;
        }
        renderHeroes(
          heroes.filter((h) => (h.name || "").toLowerCase().includes(q))
        );
      };
      heroInput.addEventListener("focus", () => {
        openPanel();
        renderHeroes(heroes);
      });
      heroInput.addEventListener("click", () => {
        openPanel();
      });
      heroInput.addEventListener("input", () => {
        openPanel();
        selectedHero = null; // require explicit selection from list
        applyFilter();
      });
      heroInput.addEventListener("keydown", (e) => {
        if (e.key === "Escape") closePanel();
      });
      document.addEventListener("click", (e) => {
        if (!root.contains(e.target)) closePanel();
      });
    }

    if (submitBtn) {
      let submitting = false;
      submitBtn.addEventListener("click", () => {
        if (submitting) return;
        if (feedback) feedback.textContent = "";
        const nameVal = (nameInput && nameInput.value.trim()) || "";
        const msgVal = (msgInput && msgInput.value.trim()) || "";
        if (!nameVal) {
          if (feedback) feedback.textContent = "نام را وارد کنید.";
          showToast("نام را وارد کنید.", "error");
          return;
        }
        if (!msgVal) {
          if (feedback) feedback.textContent = "متن پیام را وارد کنید.";
          showToast("متن پیام را وارد کنید.", "error");
          return;
        }
        if (!selectedHero || !selectedHero.name) {
          if (feedback)
            feedback.textContent = "لطفا یک هیرو را از لیست انتخاب کنید.";
          showToast("یک هیرو را از لیست انتخاب کنید.", "error");
          return;
        }
        const payload = {
          name: nameVal,
          message: msgVal,
          hero: selectedHero.name,
        };
        submitting = true;
        const prevText = submitBtn.textContent;
        submitBtn.disabled = true;
        submitBtn.classList.add("is-loading");
        submitBtn.textContent = "در حال ارسال...";
        fetch(Dox2TADotaMessenger.rest.root + "submit", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "X-WP-Nonce": Dox2TADotaMessenger.rest.nonce,
          },
          body: JSON.stringify(payload),
        })
          .then(async (r) => {
            const j = await r.json();
            if (!r.ok) {
              throw j;
            }
            if (nameInput) nameInput.value = "";
            if (msgInput) msgInput.value = "";
            if (heroInput) heroInput.value = "";
            selectedHero = null;
            if (feedback) feedback.textContent = "";
            showToast("پیام شما ثبت شد.", "success");
            if (slider && track) loadLatest();
          })
          .catch((err) => {
            const code = (err && (err.code || err.data?.status)) || "";
            const serverMsg = (err && (err.message || err.data?.message)) || "";
            if (code === 403) {
              const m =
                serverMsg ||
                "متن شما حاوی کلمات توهین‌آمیز است و امکان ارسال وجود ندارد.";
              if (feedback) feedback.textContent = m;
              showToast(m, "error");
            } else {
              if (feedback)
                feedback.textContent = Dox2TADotaMessenger.i18n.error_generic;
              showToast(Dox2TADotaMessenger.i18n.error_generic, "error");
            }
          })
          .finally(() => {
            submitBtn.disabled = false;
            submitBtn.classList.remove("is-loading");
            submitBtn.textContent = prevText;
            submitting = false;
          });
      });
    }

    // Slider (CSS marquee loop, constant speed)
    const speed = 70; // px per second
    const isMobileViewport =
      window.matchMedia && window.matchMedia("(max-width: 768px)").matches;

    // Map hero image URLs and proxy externals to avoid CORS/taint
    function mapHeroImg(url) {
      if (!url) return "";
      let finalUrl = url;
      try {
        const u = new URL(url, window.location.origin);
        // remap old opendota host to steam cdn
        if ((u.host || "").includes("api.opendota.com")) {
          finalUrl =
            "https://cdn.cloudflare.steamstatic.com" + (u.pathname || "");
        }
        const f = new URL(finalUrl, window.location.origin);
        const sameOrigin = f.origin === window.location.origin;
        if (!sameOrigin) {
          // use plugin proxy endpoint to make images CORS-safe
          return (
            Dox2TADotaMessenger.rest.root +
            "img?url=" +
            encodeURIComponent(finalUrl)
          );
        }
      } catch (e) {
        // if URL ctor fails, try to proxy raw url
        return (
          Dox2TADotaMessenger.rest.root + "img?url=" + encodeURIComponent(url)
        );
      }
      return finalUrl;
    }

    function renderSkeleton(count = 8) {
      if (!track) return;
      track.innerHTML = "";
      const wrapper = document.createElement("div");
      wrapper.className = "dm-animate";
      const seq = document.createElement("div");
      seq.className = "dm-seq";
      const skelCard = () =>
        h(
          "div",
          { class: "dm-card dm-card-white dm-skeleton" },
          h(
            "div",
            { class: "dm-tag skel skel-pill" },
            h("span", { class: "skel skel-dot" }),
            h("span", { class: "skel skel-line sm" })
          ),
          h(
            "div",
            { class: "dm-card-message" },
            h("div", { class: "skel skel-line lg" }),
            h("div", { class: "skel skel-line md" }),
            h("div", { class: "skel skel-line sm" })
          ),
          h(
            "div",
            { class: "dm-musicbar" },
            h(
              "div",
              { class: "dm-music-left" },
              h("div", { class: "dm-cover skel" }),
              h(
                "div",
                { class: "dm-songmeta" },
                h("p", { class: "skel skel-line sm" }),
                h("p", { class: "skel skel-line md" })
              )
            ),
            h("span", { class: "dm-spotify skel skel-icon" })
          )
        );
      for (let i = 0; i < count; i++) seq.appendChild(skelCard());

      // Attach to DOM before measuring widths
      wrapper.appendChild(seq);
      track.appendChild(wrapper);

      // Ensure skeleton fills at least the viewport width, without animation
      const getContainerWidth = () =>
        (slider && slider.clientWidth) ||
        (track.parentElement && track.parentElement.clientWidth) ||
        root.clientWidth;

      const ensureFill = () => {
        const need = getContainerWidth() + 32; // small buffer
        // Top up skeleton cards until width is covered
        while (seq.scrollWidth < need) {
          for (let i = 0; i < count; i++) seq.appendChild(skelCard());
          if (seq.children.length > 600) break; // safety cap
        }
      };

      ensureFill();
      // Do NOT clone or apply marquee class for skeleton; it must remain static
    }

    function buildCards(items) {
      if (!track) return;
      track.innerHTML = "";
      const wrapper = document.createElement("div");
      wrapper.className = "dm-animate";
      const seq = document.createElement("div");
      seq.className = "dm-seq";
      const base = items.map((it) => {
        const heroTitle = it.hero || "";
        let img = mapHeroImg(it.hero_img || it.hero_icon || "");
        if (!img && heroes && heroes.length && heroTitle) {
          const h = heroes.find(
            (hh) => (hh.name || "").toLowerCase() === heroTitle.toLowerCase()
          );
          if (h) {
            img = mapHeroImg(h.icon || h.img || "");
          }
        }
        const toName = it.name || "Anonymous";
        const isFa = /[\u0600-\u06FF]/.test(it.message || "");
        const content = h(
          "div",
          {
            class:
              "dm-card dm-card-white " +
              ((it.score || 0) > 0
                ? "dm-card--pos"
                : (it.score || 0) < 0
                ? "dm-card--neg"
                : "dm-card--zero"),
            "data-card-id": it.id,
            "data-name": toName,
            "data-hero": heroTitle,
            "data-hero-img": img,
            "data-date": it.date || "",
            "data-message": it.message || "",
            "data-permalink": it.permalink || "",
            "data-score": String(it.score || 0),
          },
          // top tag
          h(
            "div",
            { class: "dm-tag" },
            h("span", { class: "dm-tag-label" }, "فرستنده :"),
            h("span", { class: "dm-tag-name" }, ` ${toName}`)
          ),
          // message body (handwritten only for Persian)
          h(
            "div",
            { class: "dm-card-message" + (isFa ? " dm-hand" : "") },
            it.message || ""
          ),
          // bottom music bar
          h(
            "div",
            { class: "dm-musicbar" },
            h(
              "div",
              { class: "dm-music-left" },
              h("img", {
                class: "dm-cover",
                src: img,
                alt: heroTitle,
                crossorigin: "anonymous",
              }),
              h(
                "div",
                { class: "dm-songmeta" },
                h("p", { class: "dm-title" }, "هیروی من"),
                h("p", { class: "dm-artist" }, heroTitle || "Dota 2")
              )
            ),
            h(
              "a",
              {
                class: "dm-spotify",
                href: it.permalink || "#",
                target: "_blank",
                rel: "noopener",
              },
              // minimal spotify glyph
              h(
                "svg",
                {
                  width: 28,
                  height: 28,
                  viewBox: "0 0 24 24",
                  fill: "none",
                  xmlns: "http://www.w3.org/2000/svg",
                },
                h("path", {
                  d: "M12 2C6.477 2 2 6.477 2 12s4.477 10 10 10 10-4.477 10-10S17.523 2 12 2Z",
                  fill: "#1DB954",
                }),
                h("path", {
                  d: "M7.8 10.6c2.7-1 5.7-.9 8.4.2",
                  stroke: "#fff",
                  "stroke-width": 1.4,
                  "stroke-linecap": "round",
                }),
                h("path", {
                  d: "M8.4 13.1c2.2-.7 4.6-.6 6.8.2",
                  stroke: "#fff",
                  "stroke-width": 1.2,
                  "stroke-linecap": "round",
                }),
                h("path", {
                  d: "M8.8 15.5c1.8-.5 3.7-.4 5.4.2",
                  stroke: "#fff",
                  "stroke-width": 1,
                  "stroke-linecap": "round",
                })
              )
            )
          ),
          // Toolbar (vote up/down with net score)
          h(
            "div",
            { class: "dm-toolbar-card" },
            h(
              "button",
              { class: "dm-vote dm-vote-up", type: "button", "data-id": it.id },
              "+"
            ),
            h(
              "span",
              { class: "dm-score", "data-score": it.id },
              String(it.score || 0).replace(/^-/, "\u200E-")
            ),
            h(
              "button",
              {
                class: "dm-vote dm-vote-down",
                type: "button",
                "data-id": it.id,
              },
              "−"
            )
          )
        );
        // listeners are delegated on track
        return content;
      });
      base.forEach((c) => seq.appendChild(c));

      const getContainerWidth = () =>
        (slider && slider.clientWidth) ||
        (track.parentElement && track.parentElement.clientWidth) ||
        root.clientWidth;

      function topUpToWidth() {
        const need = getContainerWidth() + 32; // ensure at least viewport width + buffer
        while (seq.scrollWidth < need) {
          base.forEach((c) => seq.appendChild(c.cloneNode(true)));
          if (seq.children.length > 600) break; // safety cap
        }
      }

      // Attach to DOM before measuring to ensure correct widths
      wrapper.appendChild(seq);
      track.appendChild(wrapper);

      if (isMobileViewport) {
        // On mobile: no marquee cloning, use native horizontal scroll (CSS adds touch scrolling)
        track.classList.add("dm-track-scroll");
        return;
      }

      topUpToWidth();
      // Create duplicate sequence and enable CSS marquee
      const cloneRef = seq.cloneNode(true);
      wrapper.appendChild(cloneRef);
      // compute duration so speed is constant in px/s
      const seqWidth = seq.scrollWidth; // width of one sequence
      const dur = seqWidth > 0 ? seqWidth / speed : 30; // seconds
      wrapper.classList.add("is-marquee");
      wrapper.style.setProperty("--dm-duration", dur + "s");
    }

    function loadLatest() {
      // show skeleton immediately to avoid layout shift
      renderSkeleton(8);
      fetchJSON(Dox2TADotaMessenger.rest.root + "latest?limit=200")
        .then((data) => {
          const items = (data && data.items) || [];
          try {
            buildCards(items);
          } catch (e) {
            /* keep skeleton on error */
          }
        })
        .catch(() => {
          /* keep skeleton if fetch fails */
        });
    }

    // Modal close handler
    if (modal) {
      modal.addEventListener("click", (e) => {
        if (e.target.closest(".dm-close") || e.target.closest(".dm-backdrop")) {
          closeModal();
        }
      });
    }

    loadHeroes();
    if (isBrowse && browseGrid) {
      // Build card element for grid
      const makeGridCard = (it) => {
        const heroTitle = it.hero || "";
        let img = mapHeroImg(it.hero_img || it.hero_icon || "");
        if (!img && heroes && heroes.length && heroTitle) {
          const hinfo = heroes.find(
            (hh) => (hh.name || "").toLowerCase() === heroTitle.toLowerCase()
          );
          if (hinfo) img = mapHeroImg(hinfo.icon || hinfo.img || "");
        }
        const toName = it.name || "Anonymous";
        const isFa = /[\u0600-\u06FF]/.test(it.message || "");
        const card = h(
          "div",
          {
            class:
              "dm-card dm-card-white " +
              ((it.score || 0) > 0
                ? "dm-card--pos"
                : (it.score || 0) < 0
                ? "dm-card--neg"
                : "dm-card--zero"),
            "data-card-id": it.id,
            "data-name": toName,
            "data-hero": heroTitle,
            "data-hero-img": img,
            "data-date": it.date || "",
            "data-message": it.message || "",
            "data-permalink": it.permalink || "",
            "data-score": String(it.score || 0),
          },
          h(
            "div",
            { class: "dm-tag" },
            h("span", { class: "dm-tag-label" }, "فرستنده :"),
            h("span", { class: "dm-tag-name" }, ` ${toName}`)
          ),
          h(
            "div",
            { class: "dm-card-message" + (isFa ? " dm-hand" : "") },
            it.message || ""
          ),
          h(
            "div",
            { class: "dm-musicbar" },
            h(
              "div",
              { class: "dm-music-left" },
              h("img", {
                class: "dm-cover",
                src: img,
                alt: heroTitle,
                crossorigin: "anonymous",
              }),
              h(
                "div",
                { class: "dm-songmeta" },
                h("p", { class: "dm-title" }, "هیروی من"),
                h("p", { class: "dm-artist" }, heroTitle || "Dota 2")
              )
            ),
            h(
              "a",
              {
                class: "dm-spotify",
                href: it.permalink || "#",
                target: "_blank",
                rel: "noopener",
              },
              h(
                "svg",
                {
                  width: 28,
                  height: 28,
                  viewBox: "0 0 24 24",
                  fill: "none",
                  xmlns: "http://www.w3.org/2000/svg",
                },
                h("path", {
                  d: "M12 2C6.477 2 2 6.477 2 12s4.477 10 10 10 10-4.477 10-10S17.523 2 12 2Z",
                  fill: "#1DB954",
                }),
                h("path", {
                  d: "M7.8 10.6c2.7-1 5.7-.9 8.4.2",
                  stroke: "#fff",
                  "stroke-width": 1.4,
                  "stroke-linecap": "round",
                }),
                h("path", {
                  d: "M8.4 13.1c2.2-.7 4.6-.6 6.8.2",
                  stroke: "#fff",
                  "stroke-width": 1.2,
                  "stroke-linecap": "round",
                }),
                h("path", {
                  d: "M8.8 15.5c1.8-.5 3.7-.4 5.4.2",
                  stroke: "#fff",
                  "stroke-width": 1,
                  "stroke-linecap": "round",
                })
              )
            )
          ),
          h(
            "div",
            { class: "dm-toolbar-card" },
            h(
              "button",
              { class: "dm-vote dm-vote-up", type: "button", "data-id": it.id },
              "+"
            ),
            h(
              "span",
              { class: "dm-score", "data-score": it.id },
              String(it.score || 0).replace(/^-/, "\u200E-")
            ),
            h(
              "button",
              {
                class: "dm-vote dm-vote-down",
                type: "button",
                "data-id": it.id,
              },
              "−"
            )
          )
        );
        return card;
      };

      // Skeleton for browse grid (glass cards)
      const renderBrowseSkeleton = (count = 12) => {
        browseGrid.innerHTML = "";
        const frag = document.createDocumentFragment();
        for (let i = 0; i < count; i++) {
          const sk = h(
            "div",
            { class: "dm-card dm-card-white dm-skeleton" },
            h(
              "div",
              { class: "dm-tag skel skel-pill" },
              h("span", { class: "skel skel-dot" }),
              h("span", { class: "skel skel-line sm" })
            ),
            h(
              "div",
              { class: "dm-card-message" },
              h("div", { class: "skel skel-line lg" }),
              h("div", { class: "skel skel-line md" }),
              h("div", { class: "skel skel-line sm" })
            ),
            h(
              "div",
              { class: "dm-musicbar" },
              h(
                "div",
                { class: "dm-music-left" },
                h("div", { class: "dm-cover skel" }),
                h(
                  "div",
                  { class: "dm-songmeta" },
                  h("p", { class: "skel skel-line sm" }),
                  h("p", { class: "skel skel-line md" })
                )
              ),
              h("span", { class: "dm-spotify skel skel-icon" })
            )
          );
          frag.appendChild(sk);
        }
        browseGrid.appendChild(frag);
      };

      // State for lazy rendering
      let cacheItems = [];
      let filteredItems = [];
      let renderedCount = 0;
      const pageSize = 10; // Load 10 cards at a time
      const sentinel = h("div", { class: "dm-browse-sentinel" });

      const clearGrid = () => {
        browseGrid.innerHTML = "";
        renderedCount = 0;
      };

      const renderNextPage = () => {
        const list = filteredItems.length ? filteredItems : cacheItems;
        if (renderedCount >= list.length) return false;
        const frag = document.createDocumentFragment();
        const end = Math.min(renderedCount + pageSize, list.length);
        for (let i = renderedCount; i < end; i++) {
          frag.appendChild(makeGridCard(list[i]));
        }
        browseGrid.appendChild(frag);
        renderedCount = end;

        // Move sentinel to end of grid for next batch
        if (sentinel.parentNode) {
          sentinel.remove();
        }
        browseGrid.appendChild(sentinel);

        // Update feedback
        if (browseFeedback) {
          if (renderedCount >= list.length) {
            browseFeedback.textContent = "به انتهای لیست رسیدید";
          } else {
            browseFeedback.textContent = "";
          }
        }
        return renderedCount < list.length;
      };

      const onIntersect = (entries) => {
        const entry = entries[0];
        if (!entry || !entry.isIntersecting) return;
        // Load next page without showing spinner
        const more = renderNextPage();
        if (!more) {
          // All items loaded, disconnect observer
          io.disconnect();
          if (browseFeedback) {
            browseFeedback.textContent = "به انتهای لیست رسیدید";
          }
        }
      };
      const io = new IntersectionObserver(onIntersect, { rootMargin: "200px" });

      const loadAll = () => {
        // Initial skeleton cards instead of empty
        renderBrowseSkeleton(12);
        fetchJSON(Dox2TADotaMessenger.rest.root + "latest?limit=1000")
          .then((data) => {
            cacheItems = (data && data.items) || [];
            filteredItems = [];
            clearGrid();
            const more = renderNextPage();
            if (more) {
              // Start observing sentinel for infinite scroll
              io.observe(sentinel);
            } else {
              io.disconnect();
            }
          })
          .catch(() => {
            if (browseFeedback)
              browseFeedback.textContent = "خطا در دریافت داده‌ها.";
          });
      };

      const applySearch = () => {
        const q = ((browseSearch && browseSearch.value) || "")
          .trim()
          .toLowerCase();
        if (!q) {
          filteredItems = [];
        } else {
          filteredItems = cacheItems.filter((it) =>
            (it.name || "").toLowerCase().includes(q)
          );
        }
        clearGrid();
        try {
          io.disconnect();
        } catch (e) {}
        clearGrid();
        const more = renderNextPage();
        if (more) {
          io.observe(sentinel);
        } else {
          io.disconnect();
        }
        // Remove feedback display
        if (browseFeedback) {
          browseFeedback.textContent = "";
        }
      };

      if (browseBtn) browseBtn.addEventListener("click", applySearch);
      if (browseSearch) {
        browseSearch.addEventListener("keydown", (e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            applySearch();
          }
        });
      }

      // Delegated interactions for grid (modal + vote)
      browseGrid.addEventListener("click", (e) => {
        const voteBtn = e.target.closest(".dm-vote");
        if (voteBtn) {
          e.stopPropagation();
          const card = voteBtn.closest(".dm-card");
          if (!card) return;
          const idAttr = card.getAttribute("data-card-id");
          const id = Number(idAttr || 0);
          const scoreEl = card.querySelector(".dm-score");
          if (!id || !scoreEl) return;
          const val = voteBtn.classList.contains("dm-vote-up") ? 1 : -1;
          vote(id, val).then((res) => {
            if (typeof res.score === "number") {
              const scoreVal = String(res.score).replace(/^-/, "\u200E-");
              scoreEl.textContent = scoreVal;
              card.setAttribute("data-score", String(res.score));
              card.classList.remove(
                "dm-card--pos",
                "dm-card--neg",
                "dm-card--zero"
              );
              card.classList.add(
                res.score > 0
                  ? "dm-card--pos"
                  : res.score < 0
                  ? "dm-card--neg"
                  : "dm-card--zero"
              );
            }
          });
          return;
        }
        const card = e.target.closest(".dm-card");
        if (card) {
          openModal({
            id: Number(card.getAttribute("data-card-id") || 0),
            name: card.getAttribute("data-name") || "",
            hero: card.getAttribute("data-hero") || "",
            hero_img: card.getAttribute("data-hero-img") || "",
            date: card.getAttribute("data-date") || "",
            content: card.getAttribute("data-message") || "",
            permalink: card.getAttribute("data-permalink") || "",
            score: Number(card.getAttribute("data-score") || 0),
          });
        }
      });

      loadAll();
    }

    if (slider && track) {
      loadLatest();
      // Delegated interactions: vote +/- and open modal work for original and cloned cards
      track.addEventListener("click", (e) => {
        const voteBtn = e.target.closest(".dm-vote");
        if (voteBtn) {
          e.stopPropagation();
          const card = voteBtn.closest(".dm-card");
          if (!card) return;
          const idAttr = card.getAttribute("data-card-id");
          const id = Number(idAttr || 0);
          const scoreEl = card.querySelector(".dm-score");
          if (!id || !scoreEl) return;
          const val = voteBtn.classList.contains("dm-vote-up") ? 1 : -1;
          vote(id, val).then((res) => {
            if (typeof res.score === "number") {
              const scoreVal = String(res.score).replace(/^-/, "\u200E-");
              scoreEl.textContent = scoreVal;
              card.setAttribute("data-score", String(res.score));
              card.classList.remove(
                "dm-card--pos",
                "dm-card--neg",
                "dm-card--zero"
              );
              card.classList.add(
                res.score > 0
                  ? "dm-card--pos"
                  : res.score < 0
                  ? "dm-card--neg"
                  : "dm-card--zero"
              );
            }
          });
          return;
        }
        const card = e.target.closest(".dm-card");
        if (card) {
          openModal({
            id: Number(card.getAttribute("data-card-id") || 0),
            name: card.getAttribute("data-name") || "",
            hero: card.getAttribute("data-hero") || "",
            hero_img: card.getAttribute("data-hero-img") || "",
            date: card.getAttribute("data-date") || "",
            content: card.getAttribute("data-message") || "",
            permalink: card.getAttribute("data-permalink") || "",
            score: Number(card.getAttribute("data-score") || 0),
          });
        }
      });
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    $$(".dox2ta-dm").forEach(init);
    // Observe DOM for dynamically injected shortcodes (e.g., Elementor)
    const mo = new MutationObserver((mutations) => {
      for (const m of mutations) {
        for (const n of m.addedNodes) {
          if (!(n instanceof HTMLElement)) continue;
          if (n.matches && n.matches(".dox2ta-dm")) init(n);
          $$(".dox2ta-dm", n).forEach(init);
        }
      }
    });
    mo.observe(document.body, { childList: true, subtree: true });
  });
})();
