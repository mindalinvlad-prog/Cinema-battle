import { renderTicketIcon } from "../../ui-engine/components/ticketIcon.js";
import { renderEmojiLobbyBlock } from "../emojiLobby/emojiLobbyBlock.js";

const DEFAULT_STORIES = [
  {
    id: "story_1_cosmos",
    title: "Кампания",
    subtitle: "Погружайся в культовые франшизы и сериалы",
    icon: "🏰",
    levelsCount: 10
  }
];

const DAILY_REBUS_PREVIEW = ["🦁", "👑", "🌅"];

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
  return "Зритель";
}

function getDailyRebusRemaining(playerState = {}) {
  const raw =
    playerState?.dailyEmojiLeft ??
    playerState?.dailyRiddlesLeft ??
    playerState?.dailyTask?.remaining;
  if (typeof raw === "number" && Number.isFinite(raw)) {
    return Math.max(0, Math.min(3, Math.floor(raw)));
  }
  return 3;
}

function setCarouselState(carouselEl, targetMode) {
  if (!carouselEl) return;
  const offlineBar = carouselEl.querySelector('[data-carousel-mode="offline"]');
  const onlineBar = carouselEl.querySelector('[data-carousel-mode="online"]');
  if (offlineBar) offlineBar.classList.toggle("is-active", targetMode === "offline");
  if (onlineBar) onlineBar.classList.toggle("is-active", targetMode === "online");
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

export function renderHomeBlock(props = {}) {
  const {
    container,
    playerState = {},
    i18n,
    stories = DEFAULT_STORIES,
    onOpenCampaign,
    onOpenEmojiLobby,
    onOpenAlias,
    onOpenTournament,
    onOpenLeagues,
    onSwitchToOnline,
    onOpenSettings
  } = props;

  if (!container) return;

  const nick = playerState?.nickname || "Player_01";
  const avatar = playerState?.avatar || "🎬";
  const tickets = getTicketBalance(playerState);
  const leagueName = getLeagueName(i18n, playerState?.leagueId);
  const dailyLeft = getDailyRebusRemaining(playerState);

  const freeBadge = getText(i18n, "freeBadge", "FREE");
  const campaignHeader = getText(i18n, "home.continueTitle", "Кампания");
  const campaignDesc = getText(
    i18n,
    "home.continueSub",
    "Погружайся в культовые франшизы и сериалы"
  );
  const dailyHeader = getText(i18n, "home.dailyTitle", "Ежедневное задание");
  const dailyCardTitle = getText(i18n, "home.dailyCardTitle", "Угадай фильм по эмодзи");
  const dailySub = getText(
    i18n,
    "home.dailySub",
    "Увлекательные ребусы о кино каждый день"
  );
  const modesHeader = getText(i18n, "home.modesTitle", "Режимы игры");
  const aliasTitle = getText(i18n, "home.aliasTitle", "Элиас");
  const aliasDesc = getText(i18n, "home.aliasDesc", "Объясняй фильмы на скорость");
  const tournamentTitle = getText(i18n, "home.tournamentTitle", "Турнир");
  const tournamentDesc = getText(i18n, "home.tournamentDesc", "Вечеринка на одном экране");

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
    <div class="cb-home-stage cb-fullscreen-mode">
      <div class="cb-online-peek-layer" id="cb-home-online-peek" aria-hidden="true">
        <span class="cb-online-peek-layer__badge">ONLINE LOBBY</span>
        <div class="cb-online-peek-layer__card">
          <div class="cb-online-peek-layer__title">Онлайн-арена</div>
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

        <section class="cb-section-block" aria-label="${campaignHeader}">
          <div class="cb-section-heading">${campaignHeader}</div>
          <div class="cb-campaign-card cb-interactive-card" id="cb-home-campaign-card" role="button" tabindex="0">
            <div class="cb-campaign-card__grid">
              <div class="cb-campaign-card__art">
                <span class="cb-campaign-card__art-icon">${activeStory.icon || "🏰"}</span>
              </div>
              <div class="cb-campaign-card__body">
                <div class="cb-campaign-card__title cb-card-glow-title">${activeStory.title}</div>
                <div class="cb-campaign-card__sub">${activeStory.subtitle || campaignDesc}</div>
                <div class="cb-campaign-card__pills">${stepPills}</div>
                <div class="cb-campaign-card__stat">🏆 ${completedCount} / ${levelsCount} раундов</div>
              </div>
            </div>
          </div>
        </section>

        <section class="cb-section-block" aria-label="${dailyHeader}">
          <div class="cb-section-heading">${dailyHeader}</div>
          <div class="cb-daily-card cb-interactive-card" id="cb-home-daily-card" role="button" tabindex="0">
            <div class="cb-daily-card__row">
              <div class="cb-daily-card__rebus" aria-hidden="true">
                ${DAILY_REBUS_PREVIEW.map((em) => `<span>${em}</span>`).join("")}
              </div>
              <div class="cb-daily-card__content">
                <div class="cb-daily-card__title cb-card-glow-title">${dailyCardTitle}</div>
                <div class="cb-daily-card__sub">${dailySub}</div>
                <div class="cb-daily-card__meta">
                  <span class="cb-daily-card__counter">Доступно: ${dailyLeft}</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section class="cb-section-block" aria-label="${modesHeader}">
          <div class="cb-section-heading">${modesHeader}</div>
          <div class="cb-home-modes-grid">
            <button type="button" class="cb-home-mode-tile cb-interactive-card" id="cb-home-alias-btn">
              <span class="cb-home-mode-tile__badge" aria-hidden="true">💬⚡</span>
              <span class="cb-home-mode-tile__title cb-card-glow-title">${aliasTitle}</span>
              <span class="cb-home-mode-tile__desc">${aliasDesc}</span>
            </button>

            <button type="button" class="cb-home-mode-tile cb-interactive-card" id="cb-home-tournament-btn">
              <span class="cb-home-mode-tile__badge" aria-hidden="true">🏅👑</span>
              <span class="cb-home-mode-tile__title cb-card-glow-title">${tournamentTitle}</span>
              <span class="cb-home-mode-tile__desc">${tournamentDesc}</span>
            </button>
          </div>
        </section>
      </div>

      <div class="cb-mode-carousel" id="cb-home-carousel" aria-hidden="true">
        <span class="cb-mode-carousel__bar is-active" data-carousel-mode="offline"></span>
        <span class="cb-mode-carousel__bar" data-carousel-mode="online"></span>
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

  container.querySelector("#cb-home-league-btn")?.addEventListener("click", (e) => {
    e.stopPropagation();
    if (typeof onOpenLeagues === "function") {
      onOpenLeagues();
    }
  });

  container.querySelector("#cb-home-settings")?.addEventListener("click", (e) => {
    e.stopPropagation();
    if (typeof onOpenSettings === "function") onOpenSettings();
  });

  container.querySelector("#cb-home-campaign-card")?.addEventListener("click", () => {
    if (typeof onOpenCampaign === "function") onOpenCampaign(activeStory.id);
  });

  container.querySelector("#cb-home-daily-card")?.addEventListener("click", () => {
    if (typeof onOpenEmojiLobby === "function") {
      onOpenEmojiLobby({ remaining: dailyLeft });
      return;
    }
    renderEmojiLobbyBlock({
      container,
      playerState,
      onBack: () => renderHomeBlock(props),
      onOpenSettings,
      onDailyProgressChange: ({ remaining }) => {
        playerState.dailyEmojiLeft = remaining;
      }
    });
  });

  container.querySelector("#cb-home-alias-btn")?.addEventListener("click", () => {
    if (typeof onOpenAlias === "function") onOpenAlias();
  });

  container.querySelector("#cb-home-tournament-btn")?.addEventListener("click", () => {
    if (typeof onOpenTournament === "function") onOpenTournament();
  });
}