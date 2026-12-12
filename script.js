"use strict";

const services = [
  { name: "手部基礎保養", price: 500 },
  { name: "單色", price: 700 },
  { name: "跳色", price: 800 },
  { name: "貓眼", price: 900 },
  { name: "法式", price: 1000 },
  { name: "漸層", price: 1200 },
  { name: "當月設計", price: 1500 },
];

const recommendations = {
  soft: {
    title: "透亮日常・單色",
    description: "以乾淨透色和細膩光澤為主，日常好搭，也能保留輕盈感。",
    service: "單色",
    price: 700,
    image: "精選美甲作品圖片1.jpg",
    alt: "淡粉色系日常美甲作品",
  },
  flower: {
    title: "春日花草・當月設計",
    description: "手繪花朵與自然色系，保留細節，也讓整體看起來清新耐看。",
    service: "當月設計",
    price: 1500,
    image: "美甲風格配對圖片1.jpg",
    alt: "手繪花朵甲片設計",
  },
  color: {
    title: "繽紛跳色・自由搭配",
    description:
      "挑兩到三個喜歡的顏色，透過跳色組合做出活潑但有整體感的設計。",
    service: "跳色",
    price: 800,
    image: "美甲風格配對圖片2.jpg",
    alt: "繽紛跳色格紋甲片",
  },
  art: {
    title: "個性手繪・指定款式",
    description:
      "從喜歡的圖案開始討論，請至少提前三天提供參考圖，細節依設計議價。",
    service: "指定款式",
    price: null,
    image: "品牌首頁圖片1.jpg",
    alt: "黑白金箔手繪美甲",
  },
};

const occasionLabels = {
  daily: "日常通勤",
  date: "約會聚會",
  event: "節日活動",
  free: "想做就做",
};

const moodLabels = {
  soft: "清透溫柔",
  flower: "花草自然",
  color: "繽紛有趣",
  art: "個性手繪",
};

const reduceMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)",
);
const revealItems = document.querySelectorAll("[data-reveal]");
const progressBar = document.querySelector("#reading-progress");
let activeArtworkButton = null;

function updateReadingProgress() {
  const scrollableHeight =
    document.documentElement.scrollHeight - window.innerHeight;
  const progress =
    scrollableHeight > 0
      ? Math.min(window.scrollY / scrollableHeight, 1)
      : 0;
  progressBar.style.width = `${progress * 100}%`;
}

function setupScrollEffects() {
  if ("IntersectionObserver" in window && !reduceMotion.matches) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.18 },
    );

    revealItems.forEach((item) => revealObserver.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add("is-visible"));
  }

  window.addEventListener("scroll", updateReadingProgress, {
    passive: true,
  });
  window.addEventListener("resize", updateReadingProgress);
  updateReadingProgress();
}

function setupActiveNavigation() {
  const sections = document.querySelectorAll("main section[id]");
  const links = document.querySelectorAll(".main-nav a");
  if (!("IntersectionObserver" in window)) return;

  const navObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        links.forEach((link) => {
          if (link.hash === `#${entry.target.id}`) {
            link.setAttribute("aria-current", "location");
          } else {
            link.removeAttribute("aria-current");
          }
        });
      });
    },
    { rootMargin: "-30% 0px -60% 0px" },
  );

  sections.forEach((section) => navObserver.observe(section));
}

function setupGalleryFilters() {
  const filterButtons = document.querySelectorAll(".filter-button");
  const artworks = document.querySelectorAll(".artwork");
  const count = document.querySelector("#gallery-count");

  function applyFilter(filter) {
    let visibleCount = 0;
    artworks.forEach((artwork) => {
      const categories = artwork.dataset.category.split(" ");
      const shouldShow = filter === "all" || categories.includes(filter);
      artwork.hidden = !shouldShow;
      if (shouldShow) {
        visibleCount += 1;
        artwork.classList.add("is-visible");
      }
    });
    count.textContent = `目前顯示 ${visibleCount} 件作品`;
  }

  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      filterButtons.forEach((item) =>
        item.setAttribute("aria-pressed", String(item === button)),
      );
      applyFilter(button.dataset.filter);
    });
  });

  applyFilter("all");
}

function openArtworkModal(artwork, opener) {
  const modal = document.querySelector("#artwork-modal");
  const image = document.querySelector("#modal-image");
  activeArtworkButton = opener;
  image.src = artwork.dataset.image;
  image.alt = artwork.querySelector("img").alt;
  document.querySelector("#modal-title").textContent =
    artwork.dataset.title;
  document.querySelector("#modal-description").textContent =
    artwork.dataset.description;
  document.querySelector("#modal-price").textContent =
    artwork.dataset.price;
  modal.hidden = false;
  document.body.classList.add("modal-open");
  requestAnimationFrame(() => {
    modal.classList.add("is-open");
    modal.querySelector(".modal-close").focus();
  });
}

function closeArtworkModal() {
  const modal = document.querySelector("#artwork-modal");
  if (modal.hidden) return;
  modal.classList.remove("is-open");
  document.body.classList.remove("modal-open");
  window.setTimeout(
    () => {
      modal.hidden = true;
      if (activeArtworkButton) activeArtworkButton.focus();
    },
    reduceMotion.matches ? 0 : 210,
  );
}

function setupArtworkModal() {
  const modal = document.querySelector("#artwork-modal");
  document.querySelectorAll(".artwork").forEach((artwork) => {
    artwork
      .querySelector(".artwork-button")
      .addEventListener("click", (event) => {
        openArtworkModal(artwork, event.currentTarget);
      });
  });

  modal
    .querySelector(".modal-close")
    .addEventListener("click", closeArtworkModal);
  modal.addEventListener("click", (event) => {
    if (event.target === modal) closeArtworkModal();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeArtworkModal();
    if (event.key === "Tab" && !modal.hidden) {
      const focusable = modal.querySelectorAll("button, a[href]");
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  });
  document
    .querySelector("#modal-booking-link")
    .addEventListener("click", closeArtworkModal);
}

function renderRecommendation(recommendation, occasion, mood) {
  const result = document.querySelector("#match-result");
  const priceText =
    recommendation.price === null
      ? "指定款式・議價"
      : `參考價格 NT$${recommendation.price.toLocaleString("zh-TW")}`;

  result.innerHTML = "";
  const article = document.createElement("article");
  article.className = "recommendation";
  article.innerHTML = `
  <img src="${recommendation.image}" alt="${recommendation.alt}" loading="lazy">
  <div>
    <p class="eyebrow">Your match</p>
    <h3>${recommendation.title}</h3>
    <p>${recommendation.description}</p>
    <p>場合：${occasionLabels[occasion]}<br>偏好：${moodLabels[mood]}</p>
    <p class="recommendation-price">${priceText}</p>
    <button class="button small" type="button" data-select-service="${recommendation.service}">帶入預約服務</button>
  </div>`;
  result.append(article);

  article
    .querySelector("[data-select-service]")
    .addEventListener("click", () => {
      const serviceSelect = document.querySelector("#booking-service");
      const option = Array.from(serviceSelect.options).find((item) =>
        item.value.startsWith(recommendation.service),
      );
      if (option) serviceSelect.value = option.value;
      document.querySelector("#booking").scrollIntoView({
        behavior: reduceMotion.matches ? "auto" : "smooth",
      });
    });
}

function setupStyleMatch() {
  const form = document.querySelector("#match-form");
  const status = document.querySelector("#match-status");
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const formData = new FormData(form);
    const occasion = formData.get("occasion");
    const mood = formData.get("mood");
    if (!occasion || !mood) {
      status.classList.add("error");
      status.textContent = "請先選擇場合與喜歡的感覺，再開始配對。";
      document.querySelector("#match-result").replaceChildren();
      return;
    }
    status.classList.remove("error");
    status.textContent = "配對完成，這是依照你的選擇整理的靈感。";
    renderRecommendation(recommendations[mood], occasion, mood);
  });

  form.addEventListener("change", () => {
    status.classList.remove("error");
    status.textContent = "";
  });
}

function setupBudgetMatcher() {
  const form = document.querySelector("#budget-form");
  const input = document.querySelector("#budget-input");
  const status = document.querySelector("#budget-status");
  const result = document.querySelector("#budget-result");

  function clearBudgetResult() {
    result.replaceChildren();
    status.classList.remove("error");
    status.textContent = "";
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const rawValue = input.value.trim();
    const budget = Number(rawValue);
    clearBudgetResult();

    if (!rawValue || !Number.isFinite(budget)) {
      status.classList.add("error");
      status.textContent = "請輸入有效的預算金額。";
      input.focus();
      return;
    }
    if (!Number.isInteger(budget)) {
      status.classList.add("error");
      status.textContent = "預算請輸入整數金額。";
      input.focus();
      return;
    }
    if (budget < 500 || budget > 5000) {
      status.classList.add("error");
      status.textContent = "預算範圍為 NT$500–5,000，請調整金額後再試。";
      input.focus();
      return;
    }

    const matches = services.filter((service) => service.price <= budget);
    status.textContent = `NT$${budget.toLocaleString("zh-TW")} 預算內可參考 ${matches.length} 項服務。`;
    const list = document.createElement("ul");
    list.className = "budget-results-list";
    matches.forEach((service) => {
      const item = document.createElement("li");
      item.className = "budget-result-item";
      item.innerHTML = `<span>${service.name}</span><strong>NT$${service.price.toLocaleString("zh-TW")}</strong>`;
      const selectButton = document.createElement("button");
      selectButton.className = "button secondary small";
      selectButton.type = "button";
      selectButton.textContent = "選擇";
      selectButton.setAttribute(
        "aria-label",
        `選擇${service.name}並帶入預約`,
      );
      selectButton.addEventListener("click", () => {
        const serviceSelect = document.querySelector("#booking-service");
        serviceSelect.value = `${service.name}｜NT$${service.price.toLocaleString("zh-TW")}`;
        document.querySelector("#booking").scrollIntoView({
          behavior: reduceMotion.matches ? "auto" : "smooth",
        });
        document
          .querySelector("#booking-name")
          .focus({ preventScroll: true });
      });
      item.append(selectButton);
      list.append(item);
    });
    result.append(list);
  });

  document
    .querySelector("#budget-reset")
    .addEventListener("click", () => {
      input.value = "";
      clearBudgetResult();
      input.focus();
    });

  input.addEventListener("input", () => {
    if (status.classList.contains("error")) clearBudgetResult();
  });
}

function formatBookingSummary(form) {
  const formData = new FormData(form);
  const name = String(formData.get("name") || "").trim();
  const service = String(formData.get("service") || "").trim();
  const date = String(formData.get("date") || "").trim();
  const note = String(formData.get("note") || "").trim();
  const lines = [
    "一指獨秀｜預約需求",
    `稱呼：${name}`,
    `服務：${service}`,
    `方便日期：${date || "彈性安排，請協助確認"}`,
  ];
  if (note) lines.push(`款式想法：${note}`);
  return lines.join("\n");
}

function setupBookingDraft() {
  const form = document.querySelector("#booking-form");
  const output = document.querySelector("#booking-output");
  const status = document.querySelector("#booking-status");
  const copyButton = document.querySelector("#copy-booking");
  let summary = "";

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    status.classList.remove("error");
    const name = document.querySelector("#booking-name").value.trim();
    const service = document.querySelector("#booking-service").value;
    if (!name) {
      status.classList.add("error");
      status.textContent = "請填寫稱呼，方便整理預約需求。";
      document.querySelector("#booking-name").focus();
      return;
    }
    if (!service) {
      status.classList.add("error");
      status.textContent = "請先選擇想預約的服務。";
      document.querySelector("#booking-service").focus();
      return;
    }
    summary = formatBookingSummary(form);
    output.textContent = summary;
    copyButton.disabled = false;
    status.textContent =
      "摘要已整理完成；尚未送出預約，請自行貼至聯絡管道。";
  });

  form.addEventListener("reset", () => {
    window.setTimeout(() => {
      summary = "";
      output.textContent = "完成表單後，摘要會顯示在這裡。";
      copyButton.disabled = true;
      status.classList.remove("error");
      status.textContent = "表單與摘要已重設。";
    }, 0);
  });

  copyButton.addEventListener("click", async () => {
    if (!summary) return;
    try {
      await navigator.clipboard.writeText(summary);
      status.classList.remove("error");
      status.textContent = "摘要已複製。";
    } catch (error) {
      const range = document.createRange();
      range.selectNodeContents(output);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      status.classList.add("error");
      status.textContent =
        "瀏覽器未授權自動複製；摘要已選取，請使用複製指令。";
    }
  });
}

function setupDateMinimum() {
  const dateInput = document.querySelector("#booking-date");
  const today = new Date();
  const localDate = new Date(
    today.getTime() - today.getTimezoneOffset() * 60000,
  )
    .toISOString()
    .slice(0, 10);
  dateInput.min = localDate;
}

document.querySelector("#current-year").textContent = String(
  new Date().getFullYear(),
);
setupScrollEffects();
setupActiveNavigation();
setupGalleryFilters();
setupArtworkModal();
setupStyleMatch();
setupBudgetMatcher();
setupBookingDraft();
setupDateMinimum();
