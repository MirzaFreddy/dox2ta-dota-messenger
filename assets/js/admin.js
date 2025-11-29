(function () {
  function $(sel, el = document) {
    return el.querySelector(sel);
  }
  function on(el, ev, cb) {
    el && el.addEventListener(ev, cb);
  }

  function openModal(data) {
    const modal = document.getElementById("dmAdminModal");
    if (!modal) return;
    const img = modal.querySelector(".dm-admin-hero");
    const name = modal.querySelector(".dm-admin-name");
    const sub = modal.querySelector(".dm-admin-sub");
    const body = modal.querySelector(".dm-admin-body");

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

    modal.hidden = false;
    modal.classList.add("is-open");
    document.body.classList.add("dm-admin-modal-open");
  }

  function closeModal() {
    const modal = document.getElementById("dmAdminModal");
    if (!modal) return;
    modal.classList.remove("is-open");
    modal.hidden = true;
    document.body.classList.remove("dm-admin-modal-open");
  }

  document.addEventListener("click", function (e) {
    const btn = e.target.closest(".dm-admin-open");
    if (btn) {
      try {
        const data = JSON.parse(btn.getAttribute("data-dm"));
        openModal(data);
      } catch (err) {
        /* noop */
      }
    }
    if (e.target.closest(".dm-admin-close")) {
      closeModal();
    }
    const modal = document.getElementById("dmAdminModal");
    if (modal && e.target === modal.querySelector(".dm-admin-backdrop")) {
      closeModal();
    }

    // Save net score in admin list
    const saveBtn = e.target.closest(".dm-score-save");
    if (saveBtn) {
      const postId = Number(saveBtn.getAttribute("data-post"));
      const input = document.querySelector(
        '.dm-score-input[data-post="' + postId + '"]'
      );
      const val = Number(input && input.value ? input.value : 0);
      if (!postId) return;
      saveBtn.disabled = true;
      fetch((window.Dox2TADotaMessenger?.rest?.root || "") + "set-score", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-WP-Nonce": window.Dox2TADotaMessenger?.rest?.nonce || "",
        },
        body: JSON.stringify({ post_id: postId, score: val }),
      })
        .then((r) => r.ok)
        .then((ok) => {
          const notice = document.createElement("div");
          notice.className =
            "notice " +
            (ok ? "notice-success" : "notice-error") +
            " is-dismissible";
          notice.style.marginTop = "8px";
          notice.innerHTML =
            "<p>" + (ok ? "ذخیره شد" : "خطا در ذخیره") + "</p>";
          const anchor =
            document.getElementById("wpbody-content") || document.body;
          anchor.insertBefore(notice, anchor.firstChild);
          setTimeout(() => {
            notice.remove();
          }, 1800);
        })
        .finally(() => {
          saveBtn.disabled = false;
        });
    }
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeModal();
  });
})();
