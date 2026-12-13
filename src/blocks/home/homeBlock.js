import { renderTicketIcon } from "../../ui-engine/components/ticketIcon.js";

const DEFAULT_STORIES = [
  {
    id: "story_1_cosmos",
    title: "DreamWorks",
    subtitle: "Легендарная анимация в мире кино",
    badge: "DREAMWORKS",
    icon: "🏰",
    levelsCount: 10
  }
];

const SWIPE_COMMIT_PX = 68;
const SWIPE_LOCK_PX = 10;
const SWIPE_AXIS_RATIO = 1.2;
const SWIPE_ANIM_MS = 280;

function getText(i18n, key, fallback) {
  if (i18n && typeof i18n.t === "function") {
    const val = i18n.t(key);
    if (val && val !== key) return val;
  }
  return fallback;
}

function getTicketBalance(playerState = {}) {
  const raw =
    playerState?.tickets ??
    playerState?.ticketBalance ??
    playerState?.onlineTickets ??
    0;
  return Math.max(0, Number(raw) || 0);
}

function getLeagueName(i18n, leagueId) {
  if (leagueId && i18n && typeof i18n.t === "function") {
    const localized = i18n.t(`leagues.${leagueId}`);
    if (localized && !localized.startsWith("leagues.")) {
      return localized;
    }
  }
  return "Массовка";
}

function setCarouselState(carouselEl, targetMode) {
  if (!carouselEl) return;
  const offlineRect = carouselEl.querySelector('[data-carousel-mode="offline"]');
  const onlineRect = carouselEl.querySelector('[data-carousel-mode="online"]');
  if (offlineRect) {
    offlineRect.classList.toggle("is-active", targetMode === "offline");
  }
  if (onlineRect) {
    onlineRect.classList.toggle("is-active", targetMode === "online");
  }
}

function attachSmoothOnlinePull(homeEl, peekEl, carouselEl, onSwitchToOnline) {
  if (!homeEl || typeof onSwitchToOnline !== "function") return;

  let startX = null;
  let startY = null;
  let tracking = false;
  let horizontalLocked = false;
  let suppressNextClick = false;
  let currentOffsetX = 0;
  let rafId = null;
  let pendingOffset = null;

  function applyFrame(offsetX, animated = false) {
    currentOffsetX = offsetX;
    const width = homeEl.clientWidth || 360;
    const progress = Math.min(1, Math.max(0, -offsetX / Math.max(120, width * 0.45)));
    const ease = animated
      ? `transform ${SWIPE_ANIM_MS}ms cubic-bezier(0.16, 1, 0.3, 1), opacity ${SWIPE_ANIM_MS}ms ease`
      : "none";

    homeEl.style.transition = ease;
    homeEl.style.transform = offsetX === 0 ? "" : `translate3d(${offsetX}px, 0, 0)`;
    homeEl.style.opacity = String(Math.max(0.68, 1 - progress * 0.25));

    if (peekEl) {
      const peekX = (1 - progress) * 48;
      const peekScale = 0.97 + progress * 0.03;
      peekEl.style.transition = ease;
      peekEl.style.opacity = String(progress);
      peekEl.style.transform = `translate3d(${peekX}px, 0, 0) scale(${peekScale})`;
    }

    setCarouselState(carouselEl, progress >= 0.35 ? "online" : "offline");
  }

  function scheduleOffset(offsetX) {
    pendingOffset = offsetX;
    if (rafId !== null) return;
    rafId = requestAnimationFrame(() => {
      rafId = null;
      if (pendingOffset !== null) {
        applyFrame(pendingOffset, false);
      }
    });
  }

  function begin(x, y) {
    startX = x;
    startY = y;
    tracking = true;
    horizontalLocked = false;
    currentOffsetX = 0;
    pendingOffset = null;
    homeEl.style.transition = "none";
    if (peekEl) peekEl.style.transition = "none";
  }

  function move(x, y) {
    if (!tracking || startX === null || startY === null) return;
    const dx = x - startX;
    const dy = y - startY;

    if (!horizontalLocked) {
      if (Math.abs(dx) > SWIPE_LOCK_PX && Math.abs(dx) > Math.abs(dy) * SWIPE_AXIS_RATIO) {
        horizontalLocked = true;
      } else if (Math.abs(dy) > SWIPE_LOCK_PX && Math.abs(dy) >= Math.abs(dx)) {
        tracking = false;
        applyFrame(0, true);
        return;
      }
    }

    if (horizontalLocked) {
      const pulled = dx < 0 ? Math.max(-240, dx * 0.78) : Math.min(28, dx * 0.15);
      scheduleOffset(pulled);
    }
  }

  function end(x, y) {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }

    if (!tracking || startX === null || startY === null) {
      tracking = false;
      horizontalLocked = false;
      applyFrame(0, true);
      return;
    }

    const dx = x - startX;
    const dy = y - startY;
    const shouldCommit =
      dx <= -SWIPE_COMMIT_PX && Math.abs(dx) > Math.abs(dy) * SWIPE_AXIS_RATIO;

    if (horizontalLocked && Math.abs(dx) > SWIPE_LOCK_PX) {
      suppressNextClick = true;
      setTimeout(() => {
        suppressNextClick = false;
      }, 70);
    }

    tracking = false;
    horizontalLocked = false;
    startX = null;
    startY = null;

    if (shouldCommit) {
      const width = homeEl.clientWidth || 360;
      applyFrame(-width * 0.72, true);
      setTimeout(() => {
        onSwitchToOnline();
      }, SWIPE_ANIM_MS - 35);
    } else if (currentOffsetX !== 0) {
      applyFrame(0, true);
    }
  }

  homeEl.addEventListener(
    "click",
    (e) => {
      if (!suppressNextClick) return;
      e.preventDefault();
      e.stopPropagation();
      suppressNextClick = false;
    },
    true
  );

  homeEl.addEventListener(
    "touchstart",
    (e) => {
      if (!e.touches || e.touches.length !== 1) return;
      const t = e.touches[0];
      begin(t.clientX, t.clientY);
    },
    { passive: true }
  );

  homeEl.addEventListener(
    "touchmove",
    (e) => {
      if (!tracking || !e.touches || e.touches.length !== 1) return;
      const t = e.touches[0];
      move(t.clientX, t.clientY);
    },
    { passive: true }
  );

  homeEl.addEventListener(
    "touchend",
    (e) => {
      if (!e.changedTouches || e.changedTouches.length === 0) return;
      const t = e.changedTouches[0];
      end(t.clientX, t.clientY);
    },
    { passive: true }
  );

  homeEl.addEventListener("mousedown", (e) => {
    if (e.button !== 0) return;
    begin(e.clientX, e.clientY);
  });

  homeEl.addEventListener("mousemove", (e) => {
    if (!tracking) return;
    if ((e.buttons & 1) !== 1) {
      end(e.clientX, e.clientY);
      return;
    }
    move(e.clientX, e.clientY);
  });

  homeEl.addEventListener("mouseup", (e) => {
    if (!tracking) return;
    end(e.clientX, e.clientY);
  });
}

export function renderHomeBlock({
  container,
  playerState = {},
  i18n,
  stories = DEFAULT_STORIES,
  onOpenCampaign,
  onOpenAlias,
  onOpenTournament,
  onOpenLeagues,
  onSwitchToOnline,
  onOpenSettings
}) {
  if (!container) return;

  const nick = playerState?.nickname || "Player_01";
  const avatar = playerState?.avatar || "🎬";
  const tickets = getTicketBalance(playerState);
  const leagueName = getLeagueName(i18n, playerState?.leagueId);

  const freeBadge = getText(i18n, "freeBadge", "FREE");
  const offlineLabel = getText(i18n, "offlineTab", "Офлайн");
  const onlineLabel = getText(i18n, "onlineTab", "Онлайн");
  const campaignTitle = getText(i18n, "home.continueTitle", "Кампания");
  const campaignDesc = getText(
    i18n,
    "home.continueSub",
    "Погружайся в культовые франшизы и сериалы"
  );
  const allStoriesLabel = getText(i18n, "home.allStories", "Все кампании ›");
  const playLabel = getText(i18n, "home.playBtn", "▶ Играть");
  const modesTitle = getText(i18n, "home.modesTitle", "Режимы игры");
  const aliasTitle = getText(i18n, "home.aliasTitle", "Элиас");
  const aliasDesc = getText(i18n, "home.aliasDesc", "Объясняй слова");
  const tournamentTitle = getText(i18n, "home.tournamentTitle", "Турнир");
  const tournamentDesc = getText(i18n, "home.tournamentDesc", "Игра по точке доступа");

  const list = Array.isArray(stories) && stories.length > 0 ? stories : DEFAULT_STORIES;
  const activeStory =
    list.find((s) => s.id === playerState?.activeStoryId) || list[0] || DEFAULT_STORIES[0];
  const storyLevels = playerState?.campaignProgress?.[activeStory.id]?.levels || {};
  const completedCount = Object.values(storyLevels).filter((lvl) => lvl?.completed).length;
  const levelsCount = Number(activeStory.levelsCount) || 10;

  const stepPills = Array.from({ length: 5 }, (_, idx) => {
    const done = Boolean(storyLevels[idx]?.completed);
    const isCurrent = !done && idx === completedCount;
    const cls = done
      ? "cb-mini-pill is-done"
      : isCurrent
        ? "cb-mini-pill is-next"
        : "cb-mini-pill";
    const label = done || isCurrent ? String(idx + 1) : "🔒";
    return `<span class="${cls}">${label}</span>`;
  }).join("");

  container.innerHTML = `
    <div class="cb-home-stage">
      <div class="cb-online-peek-layer" id="cb-home-online-peek" aria-hidden="true">
        <span class="cb-online-peek-layer__badge">ONLINE LOBBY</span>
        <div class="cb-online-peek-layer__card">
          <div class="cb-online-peek-layer__title">🌐 Онлайн-арена</div>
          <div class="cb-online-peek-layer__sub">Дуэль 1 vs 1 • Турнир на 5 игроков • Рейтинг</div>
        </div>
      </div>

      <div class="cb-home-wrap" id="cb-home-swipe-root">
        <div class="cb-top-bar">
          <div class="cb-top-brand">
            <span class="cb-top-brand__emoji">🎬</span>
            <span class="cb-top-brand__text">CINEMA <span class="cb-top-brand__accent">BATTLE</span></span>
          </div>
          <button type="button" class="cb-gear-btn" id="cb-home-settings" aria-label="Настройки">⚙</button>
        </div>

        <div class="cb-profile-card">
          <div class="cb-profile-avatar">
            <div class="cb-profile-avatar__inner">
              <span class="cb-profile-avatar__emoji">${avatar}</span>
            </div>
          </div>
          <div class="cb-profile-info">
            <div class="cb-profile-name">${nick}</div>
            <div class="cb-profile-sub">
              <span class="cb-profile-stats-line">
                <span class="cb-ticket-balance">${renderTicketIcon({ size: 14 })}<span>${tickets}</span></span>
                <span class="cb-profile-dot">•</span>
                <button type="button" class="cb-league-link-btn" id="cb-home-league-btn">${leagueName}</button>
              </span>
            </div>
          </div>
          <span class="cb-free-badge">${freeBadge}</span>
        </div>

        <div class="cb-home-section">
          <div class="cb-home-section__head">
            <div>
              <div class="cb-home-section__title">⭐ ${campaignTitle}</div>
              <div class="cb-home-section__sub">${campaignDesc}</div>
            </div>
            <button type="button" class="cb-link-btn" id="cb-home-all-stories">${allStoriesLabel}</button>
          </div>

          <div class="cb-campaign-hero" id="cb-home-campaign-card">
            <div class="cb-campaign-hero__art">
              <span class="cb-campaign-hero__art-icon">${activeStory.icon || "🏰"}</span>
              <span class="cb-campaign-hero__art-tag">${activeStory.badge || "CAMPAIGN"}</span>
            </div>
            <div class="cb-campaign-hero__body">
              <div>
                <div class="cb-campaign-hero__title">${activeStory.title}</div>
                <div class="cb-campaign-hero__sub">${activeStory.subtitle || ""}</div>
              </div>
              <div class="cb-campaign-hero__pills">${stepPills}</div>
              <div class="cb-campaign-hero__foot">
                <span class="cb-campaign-hero__stat">🏆 ${completedCount} / ${levelsCount} раундов</span>
                <button type="button" class="cb-play-inline-btn" id="cb-home-campaign-btn">${playLabel}</button>
              </div>
            </div>
          </div>
        </div>

        <div class="cb-home-section">
          <div class="cb-home-section__title">🎮 ${modesTitle}</div>
          <div class="cb-home-modes-grid">
            <button type="button" class="cb-home-mode-tile cb-online-mode-tile--duel" id="cb-home-alias-btn">
              <span class="cb-home-mode-tile__ico">🎭</span>
              <span class="cb-home-mode-tile__title">${aliasTitle}</span>
              <span class="cb-home-mode-tile__desc">${aliasDesc}</span>
              <span class="cb-online-mode-tile__arr">›</span>
            </button>

            <button type="button" class="cb-home-mode-tile cb-online-mode-tile--tourn" id="cb-home-tournament-btn">
              <span class="cb-home-mode-tile__ico">🏆</span>
              <span class="cb-home-mode-tile__title">${tournamentTitle}</span>
              <span class="cb-home-mode-tile__desc">${tournamentDesc}</span>
              <span class="cb-online-mode-tile__arr">›</span>
            </button>
          </div>
        </div>

        <div class="cb-footer-powered">Powered by Netlify</div>
      </div>

      <div class="cb-mode-carousel" id="cb-home-carousel">
        <button type="button" class="cb-mode-carousel__rect is-active" data-carousel-mode="offline">
          ${offlineLabel}
        </button>
        <button type="button" class="cb-mode-carousel__rect" data-carousel-mode="online">
          ${onlineLabel}
        </button>
      </div>
    </div>
  `;

  const homeEl = container.querySelector("#cb-home-swipe-root") || container;
  const peekEl = container.querySelector("#cb-home-online-peek");
  const carouselEl = container.querySelector("#cb-home-carousel");

  attachSmoothOnlinePull(homeEl, peekEl, carouselEl, () => {
    if (typeof onSwitchToOnline === "function") {
      onSwitchToOnline();
    }
  });

  carouselEl?.querySelector('[data-carousel-mode="online"]')?.addEventListener("click", () => {
    if (typeof onSwitchToOnline === "function") {
      onSwitchToOnline();
    }
  });

  container.querySelector("#cb-home-league-btn")?.addEventListener("click", () => {
    if (typeof onOpenLeagues === "function") {
      onOpenLeagues();
    }
  });

  container.querySelector("#cb-home-settings")?.addEventListener("click", () => {
    if (typeof onOpenSettings === "function") onOpenSettings();
  });

  container.querySelector("#cb-home-all-stories")?.addEventListener("click", () => {
    if (typeof onOpenCampaign === "function") onOpenCampaign(activeStory.id);
  });

  container.querySelector("#cb-home-campaign-card")?.addEventListener("click", () => {
    if (typeof onOpenCampaign === "function") onOpenCampaign(activeStory.id);
  });

  container.querySelector("#cb-home-campaign-btn")?.addEventListener("click", (e) => {
    e.stopPropagation();
    if (typeof onOpenCampaign === "function") onOpenCampaign(activeStory.id);
  });

  container.querySelector("#cb-home-alias-btn")?.addEventListener("click", () => {
    if (typeof onOpenAlias === "function") onOpenAlias();
  });

  container.querySelector("#cb-home-tournament-btn")?.addEventListener("click", () => {
    if (typeof onOpenTournament === "function") onOpenTournament();
  });
}