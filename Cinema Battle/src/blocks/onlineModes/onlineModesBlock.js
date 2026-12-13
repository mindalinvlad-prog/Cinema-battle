import { renderTicketIcon } from "../../ui-engine/components/ticketIcon.js";

const FALLBACK_LEAGUES = [
  { id: "lg_1", rankNum: 1, name: "Зритель", icon: "🎟️", min: 0, max: 299 },
  { id: "lg_2", rankNum: 2, name: "Киноман", icon: "🍿", min: 300, max: 599 },
  { id: "lg_3", rankNum: 3, name: "Критик", icon: "🎬", min: 600, max: 899 },
  { id: "lg_4", rankNum: 4, name: "Сценарист", icon: "✍️", min: 900, max: 1199 },
  { id: "lg_5", rankNum: 5, name: "Режиссёр", icon: "🎥", min: 1200, max: 1499 },
  { id: "lg_6", rankNum: 6, name: "Продюсер", icon: "💼", min: 1500, max: 1799 },
  { id: "lg_7", rankNum: 7, name: "Монтажёр", icon: "🎞️", min: 1800, max: 2099 },
  { id: "lg_8", rankNum: 8, name: "Оператор", icon: "📷", min: 2100, max: 2399 },
  { id: "lg_9", rankNum: 9, name: "Мастер кадра", icon: "🏅", min: 2400, max: 2699 },
  { id: "lg_10", rankNum: 10, name: "Легенда кино", icon: "🏆", min: 2700, max: null }
];

const MOCK_BOTS = [
  { id: "bot_de", nickname: "FilmFanDE", countryCode: "DE", ratingPoints: 1350 },
  { id: "bot_pl", nickname: "WroclawCine", countryCode: "PL", ratingPoints: 820 },
  { id: "bot_ru", nickname: "KinoGuru", countryCode: "RU", ratingPoints: 410 },
  { id: "bot_uk", nickname: "КіноГлядач_UA", countryCode: "UA", ratingPoints: 240 },
  { id: "bot_es", nickname: "Cinefila_ES", countryCode: "ES", ratingPoints: 150 }
];

const DUEL_QUESTIONS = [
  {
    tag: "1vs1 • Франшизы",
    question: "Какая фантастическая франшиза известна фразой «Да пребудет с тобой Сила»?",
    options: ["Звёздные войны", "Звёздный путь", "Интерстеллар", "Хроники Риддика"],
    correct: 0
  },
  {
    tag: "1vs1 • Режиссёры",
    question: "Кто снял фильм «Криминальное чтиво» (1994)?",
    options: ["Мартин Скорсезе", "Квентин Тарантино", "Дэвид Финчер", "Гай Ричи"],
    correct: 1
  }
];

const TOURNAMENT_QUESTIONS = [
  {
    tag: "Турнир • Раунд 1",
    question: "Какой фильм открыл эпоху звукового кино в 1927 году?",
    options: ["Певец джаза", "Огни большого города", "Метрополис", "Путешествие на Луну"],
    correct: 0
  },
  {
    tag: "Турнир • Раунд 2",
    question: "Какой мультфильм Pixar первым вышел в 1995 году?",
    options: ["В поисках Немо", "История игрушек", "Корпорация монстров", "Тачки"],
    correct: 1
  }
];

const STAKE_PRESETS = [20, 50, 100, 200];
const SWIPE_COMMIT_PX = 68;
const SWIPE_LOCK_PX = 10;
const SWIPE_AXIS_RATIO = 1.2;
const SWIPE_ANIM_MS = 280;

function getAvailableTickets(playerState = {}) {
  const raw =
    playerState?.tickets ??
    playerState?.ticketBalance ??
    playerState?.onlineTickets ??
    0;
  return Math.max(0, Number(raw) || 0);
}

function resolveLeagueLocal(points, leagues) {
  for (let i = leagues.length - 1; i >= 0; i -= 1) {
    if (points >= leagues[i].min) {
      return { league: leagues[i], index: i };
    }
  }
  return { league: leagues[0], index: 0 };
}

function renderGoldTicketAmount(amount, size = 16) {
  return `
    <span class="cb-onl-ticket-amt">
      ${renderTicketIcon({ size })}
      <span>${Number(amount) || 0}</span>
    </span>
  `;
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

function attachAnimatedSwipeRight(rootEl, carouselEl, onSwipeRight) {
  if (!rootEl || typeof onSwipeRight !== "function") return;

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
    const width = rootEl.clientWidth || 360;
    const progress = Math.min(1, Math.max(0, offsetX / Math.max(120, width * 0.45)));
    const ease = animated
      ? `transform ${SWIPE_ANIM_MS}ms cubic-bezier(0.16, 1, 0.3, 1), opacity ${SWIPE_ANIM_MS}ms ease`
      : "none";

    rootEl.style.transition = ease;
    rootEl.style.transform = offsetX === 0 ? "" : `translate3d(${offsetX}px, 0, 0)`;
    rootEl.style.opacity = String(Math.max(0.68, 1 - progress * 0.25));
    setCarouselState(carouselEl, progress >= 0.35 ? "offline" : "online");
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
    rootEl.style.transition = "none";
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
      const pulled = dx > 0 ? Math.min(240, dx * 0.78) : Math.max(-28, dx * 0.15);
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
      dx >= SWIPE_COMMIT_PX && Math.abs(dx) > Math.abs(dy) * SWIPE_AXIS_RATIO;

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
      const width = rootEl.clientWidth || 360;
      applyFrame(width * 0.72, true);
      setTimeout(() => {
        onSwipeRight();
      }, SWIPE_ANIM_MS - 35);
    } else if (currentOffsetX !== 0) {
      applyFrame(0, true);
    }
  }

  rootEl.addEventListener(
    "click",
    (e) => {
      if (!suppressNextClick) return;
      e.preventDefault();
      e.stopPropagation();
      suppressNextClick = false;
    },
    true
  );

  rootEl.addEventListener(
    "touchstart",
    (e) => {
      if (!e.touches || e.touches.length !== 1) return;
      const t = e.touches[0];
      begin(t.clientX, t.clientY);
    },
    { passive: true }
  );

  rootEl.addEventListener(
    "touchmove",
    (e) => {
      if (!tracking || !e.touches || e.touches.length !== 1) return;
      const t = e.touches[0];
      move(t.clientX, t.clientY);
    },
    { passive: true }
  );

  rootEl.addEventListener(
    "touchend",
    (e) => {
      if (!e.changedTouches || e.changedTouches.length === 0) return;
      const t = e.changedTouches[0];
      end(t.clientX, t.clientY);
    },
    { passive: true }
  );

  rootEl.addEventListener("mousedown", (e) => {
    if (e.button !== 0) return;
    begin(e.clientX, e.clientY);
  });

  rootEl.addEventListener("mousemove", (e) => {
    if (!tracking) return;
    if ((e.buttons & 1) !== 1) {
      end(e.clientX, e.clientY);
      return;
    }
    move(e.clientX, e.clientY);
  });

  rootEl.addEventListener("mouseup", (e) => {
    if (!tracking) return;
    end(e.clientX, e.clientY);
  });
}

function renderOnlineCarousel(onGoOffline) {
  return `
    <div class="cb-mode-carousel" id="cb-online-carousel">
      <button type="button" class="cb-mode-carousel__rect" data-carousel-mode="offline">
        Офлайн
      </button>
      <button type="button" class="cb-mode-carousel__rect is-active" data-carousel-mode="online">
        Онлайн
      </button>
    </div>
  `;
}

export function renderOnlineModesBlock({
  container,
  playerState = {},
  leagues = FALLBACK_LEAGUES,
  leaderboardEntries = MOCK_BOTS,
  initialView = "arena",
  scope = "world",
  onChangeScope,
  onStartMatch,
  onSwitchToOffline,
  onBack,
  onOpenSettings,
  onRegisterCleanup
}) {
  if (!container) return;

  const listLeagues = Array.isArray(leagues) && leagues.length > 0 ? leagues : FALLBACK_LEAGUES;
  const points = Math.max(0, Number(playerState?.ratingPoints) || 0);
  const ticketBalance = getAvailableTickets(playerState);
  const { league: currentLeague, index: currentLeagueIdx } = resolveLeagueLocal(points, listLeagues);
  const nextLeague = listLeagues[currentLeagueIdx + 1] || null;
  const nick = playerState?.nickname || "Player_01";
  const country = playerState?.countryCode || "PL";

  const openedDirectlyInLeagues = initialView === "leagues";
  let view = openedDirectlyInLeagues ? "leagues" : "arena";
  let mode = "duel";
  let currentScope = scope;
  let stake = 50;
  let lives = 3;
  let timeLeft = 24;
  let qIdx = 0;
  let buzzed = true;
  let timerId = null;

  let tRoster = [
    { id: "self", name: nick, score: 3, lives: 3, buzzed: true },
    { id: "b1", name: "KinoGuru", score: 2, lives: 2, buzzed: false },
    { id: "b2", name: "FilmFanDE", score: 4, lives: 3, buzzed: false },
    { id: "b3", name: "WroclawCine", score: 1, lives: 1, buzzed: false },
    { id: "b4", name: "MovieStar", score: 2, lives: 3, buzzed: false }
  ];

  function stopTimer() {
    if (timerId !== null) {
      clearInterval(timerId);
      timerId = null;
    }
  }

  if (typeof onRegisterCleanup === "function") {
    onRegisterCleanup(stopTimer);
  }

  function handleGoOffline() {
    stopTimer();
    if (typeof onSwitchToOffline === "function") {
      onSwitchToOffline();
    } else if (typeof onBack === "function") {
      onBack();
    }
  }

  function finishSession(won) {
    stopTimer();
    if (typeof onStartMatch === "function") {
      const modeId = mode === "tournament" ? "online_tournament" : "online_1v1";
      onStartMatch(modeId, { won, stake });
    }
    view = mode === "tournament" ? "tournament_lobby" : "duel_lobby";
    draw();
  }

  function startSession(selectedMode) {
    stopTimer();
    mode = selectedMode;
    lives = 3;
    timeLeft = 24;
    qIdx = 0;
    buzzed = selectedMode === "tournament";
    view = "play";
    draw();

    timerId = setInterval(() => {
      timeLeft -= 1;
      const el = container.querySelector("#cb-onl-timer");
      if (el) el.textContent = `⏱ ${Math.max(0, timeLeft)}s`;
      if (timeLeft <= 0) {
        finishSession(false);
      }
    }, 1000);
  }

  function renderLeaderboard() {
    const selfRow = { id: "self", nickname: nick, countryCode: country, ratingPoints: points, isSelf: true };
    const merged = [...leaderboardEntries.map((x) => ({ ...x, isSelf: false })), selfRow];
    const filtered = currentScope === "country" ? merged.filter((x) => x.countryCode === country) : merged;
    const sorted = (filtered.length > 0 ? filtered : [selfRow]).sort(
      (a, b) => (Number(b.ratingPoints) || 0) - (Number(a.ratingPoints) || 0)
    );

    return `
      <div class="cb-onl-card">
        <div class="cb-onl-card-head">
          <div class="cb-onl-title">Leaderboard</div>
          <div class="cb-onl-tabs">
            <button type="button" class="cb-onl-tab ${currentScope === "world" ? "is-active" : ""}" data-scope="world">World</button>
            <button type="button" class="cb-onl-tab ${currentScope === "country" ? "is-active" : ""}" data-scope="country">${country}</button>
          </div>
        </div>
        <ul class="cb-onl-lb-list">
          ${sorted
            .map(
              (row, idx) => `
                <li class="cb-onl-lb-row ${row.isSelf ? "is-self" : ""}">
                  <span>#${idx + 1} ${row.nickname} (${row.countryCode || "—"})</span>
                  ${renderGoldTicketAmount(row.ratingPoints || 0, 15)}
                </li>
              `
            )
            .join("")}
        </ul>
      </div>
    `;
  }

  function renderStakeCard(label) {
    return `
      <div class="cb-onl-card">
        <div class="cb-onl-title">${label}</div>
        <div class="cb-onl-stakes">
          ${STAKE_PRESETS.map(
            (val) => `
              <button type="button" class="cb-onl-stake-btn ${stake === val ? "is-active" : ""}" data-stake="${val}">
                ${renderGoldTicketAmount(val, 15)}
              </button>
            `
          ).join("")}
        </div>
        <div class="cb-onl-stepper">
          <button type="button" class="cb-onl-step-btn" id="cb-onl-stake-minus">−</button>
          ${renderGoldTicketAmount(stake, 17)}
          <button type="button" class="cb-onl-step-btn" id="cb-onl-stake-plus">+</button>
        </div>
      </div>
    `;
  }

  function draw() {
    if (view === "leagues") {
      container.innerHTML = `
        <div class="cb-onl-block" id="cb-onl-swipe-root">
          <div class="cb-top-bar">
            <button type="button" class="cb-back-btn" id="cb-onl-back">←</button>
            <div class="cb-onl-bar-title">Leagues (${listLeagues.length})</div>
            <button type="button" class="cb-gear-btn" id="cb-onl-settings">⚙</button>
          </div>
          ${listLeagues
            .map((lg) => {
              const isCurr = lg.id === currentLeague.id;
              return `
                <div class="cb-onl-league-row ${isCurr ? "is-current" : ""}">
                  <div>
                    <div class="cb-onl-league-name">${lg.icon} #${lg.rankNum} ${lg.name}</div>
                    <div class="cb-onl-sub">${lg.min}${lg.max !== null ? ` — ${lg.max}` : "+"}</div>
                  </div>
                  ${isCurr ? `<span class="cb-onl-current-tag">CURRENT</span>` : ""}
                </div>
              `;
            })
            .join("")}
          ${renderOnlineCarousel()}
        </div>
      `;

      const swipeRoot = container.querySelector("#cb-onl-swipe-root") || container;
      const carouselEl = container.querySelector("#cb-online-carousel");
      attachAnimatedSwipeRight(swipeRoot, carouselEl, () => {
        if (openedDirectlyInLeagues) {
          handleGoOffline();
          return;
        }
        view = mode === "tournament" ? "tournament_lobby" : "duel_lobby";
        draw();
      });

      carouselEl?.querySelector('[data-carousel-mode="offline"]')?.addEventListener("click", handleGoOffline);
      container.querySelector("#cb-onl-back")?.addEventListener("click", () => {
        if (openedDirectlyInLeagues && typeof onBack === "function") {
          onBack();
          return;
        }
        view = mode === "tournament" ? "tournament_lobby" : "duel_lobby";
        draw();
      });
      container.querySelector("#cb-onl-settings")?.addEventListener("click", () => {
        if (typeof onOpenSettings === "function") onOpenSettings();
      });
      return;
    }

    if (view === "play") {
      const bank = mode === "tournament" ? TOURNAMENT_QUESTIONS : DUEL_QUESTIONS;
      const q = bank[qIdx % bank.length];

      container.innerHTML = `
        <div class="cb-onl-block">
          <div class="cb-top-bar">
            <button type="button" class="cb-back-btn" id="cb-onl-back">←</button>
            <div id="cb-onl-timer" class="cb-onl-timer">⏱ ${Math.max(0, timeLeft)}s</div>
            <div class="cb-onl-lives">❤️ ${lives}</div>
          </div>

          ${
            mode === "duel"
              ? `
                <div class="cb-onl-vs-box">
                  <strong>${nick}</strong>
                  <span class="cb-onl-vs-mid">VS</span>
                  <strong>KinoGuru</strong>
                </div>
              `
              : ""
          }

          <div class="cb-onl-question-box">
            <div class="cb-onl-q-tag">${q.tag}</div>
            <div class="cb-onl-q-text">${q.question}</div>
          </div>

          <div class="cb-onl-options">
            ${q.options
              .map(
                (opt, idx) => `
                  <button type="button" class="cb-onl-option" data-ans="${idx}">
                    <span>${idx + 1}.</span>
                    <span>${opt}</span>
                  </button>
                `
              )
              .join("")}
          </div>

          ${
            mode === "tournament"
              ? `
                <button type="button" class="cb-onl-buzz-btn" id="cb-onl-buzz">
                  🔔 ${buzzed ? "ANSWER NOW" : "BUZZ"}
                </button>
                <div class="cb-onl-card">
                  <div class="cb-onl-pot-row">
                    <span class="cb-onl-title">Players</span>
                    ${renderGoldTicketAmount(stake * 5, 16)}
                  </div>
                  <div class="cb-onl-roster">
                    ${tRoster
                      .map(
                        (p) => `
                          <div class="cb-onl-lb-row ${p.buzzed ? "is-self" : ""}">
                            <span>${p.name} (❤️ ${p.lives})</span>
                            <strong>★ ${p.score}</strong>
                          </div>
                        `
                      )
                      .join("")}
                  </div>
                </div>
              `
              : ""
          }
        </div>
      `;

      container.querySelector("#cb-onl-back")?.addEventListener("click", () => {
        stopTimer();
        view = mode === "tournament" ? "tournament_lobby" : "duel_lobby";
        draw();
      });
      container.querySelector("#cb-onl-buzz")?.addEventListener("click", () => {
        buzzed = true;
        tRoster = tRoster.map((p) => (p.id === "self" ? { ...p, buzzed: true } : p));
        draw();
      });
      container.querySelectorAll("[data-ans]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const picked = Number(btn.dataset.ans);
          if (picked === q.correct) {
            finishSession(true);
          } else {
            lives = Math.max(0, lives - 1);
            if (lives <= 0) {
              finishSession(false);
            } else {
              qIdx += 1;
              draw();
            }
          }
        });
      });
      return;
    }

    if (view === "duel_lobby" || view === "tournament_lobby") {
      const isTourn = view === "tournament_lobby";
      const toNext = nextLeague ? Math.max(0, nextLeague.min - points) : 0;

      container.innerHTML = `
        <div class="cb-onl-block" id="cb-onl-swipe-root">
          <div class="cb-top-bar">
            <button type="button" class="cb-back-btn" id="cb-onl-back">←</button>
            <div class="cb-onl-bar-title">${isTourn ? "Online Tournament" : "1 vs 1 Duel"}</div>
            <button type="button" class="cb-gear-btn" id="cb-onl-settings">⚙</button>
          </div>

          <div class="cb-onl-card">
            <div class="cb-onl-lobby-top">
              <div class="cb-onl-title">${nick}</div>
              ${renderGoldTicketAmount(ticketBalance, 17)}
            </div>
            <div class="cb-onl-league-meta">
              <button type="button" class="cb-onl-league-btn" id="cb-onl-open-leagues">
                ${currentLeague.icon} #${currentLeague.rankNum} ${currentLeague.name} ›
              </button>
              ${nextLeague ? `<span class="cb-onl-next-step">+${toNext}</span>` : ""}
            </div>
          </div>

          ${renderStakeCard(isTourn ? "Tournament Stake" : "Match Stake")}

          <button type="button" class="cb-primary-btn" id="cb-onl-start-btn">
            ▶ ${isTourn ? "Join Tournament" : "Find Opponent"}
          </button>
          ${renderOnlineCarousel()}
        </div>
      `;

      const swipeRoot = container.querySelector("#cb-onl-swipe-root") || container;
      const carouselEl = container.querySelector("#cb-online-carousel");
      attachAnimatedSwipeRight(swipeRoot, carouselEl, handleGoOffline);

      carouselEl?.querySelector('[data-carousel-mode="offline"]')?.addEventListener("click", handleGoOffline);
      container.querySelector("#cb-onl-back")?.addEventListener("click", () => {
        view = "arena";
        draw();
      });
      container.querySelector("#cb-onl-settings")?.addEventListener("click", () => {
        if (typeof onOpenSettings === "function") onOpenSettings();
      });
      container.querySelector("#cb-onl-open-leagues")?.addEventListener("click", () => {
        view = "leagues";
        draw();
      });
      container.querySelectorAll("[data-stake]").forEach((btn) => {
        btn.addEventListener("click", () => {
          stake = Number(btn.dataset.stake);
          draw();
        });
      });
      container.querySelector("#cb-onl-stake-minus")?.addEventListener("click", () => {
        stake = Math.max(10, stake - 10);
        draw();
      });
      container.querySelector("#cb-onl-stake-plus")?.addEventListener("click", () => {
        stake = stake + 10;
        draw();
      });
      container.querySelector("#cb-onl-start-btn")?.addEventListener("click", () => {
        startSession(isTourn ? "tournament" : "duel");
      });
      return;
    }

    container.innerHTML = `
      <div class="cb-onl-block" id="cb-onl-swipe-root">
        <div class="cb-top-bar">
          <button type="button" class="cb-back-btn" id="cb-onl-back">←</button>
          <div class="cb-onl-arena-title">🌐 Online Arena</div>
          <button type="button" class="cb-gear-btn" id="cb-onl-settings">⚙</button>
        </div>

        <div class="cb-onl-card">
          <div class="cb-onl-lobby-top">
            <div class="cb-onl-title">${nick}</div>
            ${renderGoldTicketAmount(ticketBalance, 17)}
          </div>
          <div class="cb-onl-league-meta">
            <button type="button" class="cb-onl-league-btn" id="cb-onl-arena-leagues">
              ${currentLeague.icon} #${currentLeague.rankNum} ${currentLeague.name} ›
            </button>
          </div>
        </div>

        <div class="cb-onl-modes-grid">
          <button type="button" class="cb-onl-mode-btn cb-onl-mode-btn--duel" id="cb-onl-go-duel">
            <span class="cb-onl-mode-btn__ico">⚔️</span>
            <span class="cb-onl-mode-btn__name">1 vs 1 Duel</span>
            <span class="cb-onl-mode-btn__desc">Head-to-head match</span>
          </button>
          <button type="button" class="cb-onl-mode-btn cb-onl-mode-btn--tourn" id="cb-onl-go-tourn">
            <span class="cb-onl-mode-btn__ico">🏆</span>
            <span class="cb-onl-mode-btn__name">Tournament</span>
            <span class="cb-onl-mode-btn__desc">5 players knockout</span>
          </button>
        </div>

        ${renderLeaderboard()}
        ${renderOnlineCarousel()}
      </div>
    `;

    const swipeRoot = container.querySelector("#cb-onl-swipe-root") || container;
    const carouselEl = container.querySelector("#cb-online-carousel");
    attachAnimatedSwipeRight(swipeRoot, carouselEl, handleGoOffline);

    carouselEl?.querySelector('[data-carousel-mode="offline"]')?.addEventListener("click", handleGoOffline);
    container.querySelector("#cb-onl-back")?.addEventListener("click", () => {
      stopTimer();
      if (typeof onBack === "function") onBack();
    });
    container.querySelector("#cb-onl-settings")?.addEventListener("click", () => {
      stopTimer();
      if (typeof onOpenSettings === "function") onOpenSettings();
    });
    container.querySelector("#cb-onl-arena-leagues")?.addEventListener("click", () => {
      view = "leagues";
      draw();
    });
    container.querySelector("#cb-onl-go-duel")?.addEventListener("click", () => {
      mode = "duel";
      view = "duel_lobby";
      draw();
    });
    container.querySelector("#cb-onl-go-tourn")?.addEventListener("click", () => {
      mode = "tournament";
      view = "tournament_lobby";
      draw();
    });
    container.querySelectorAll("[data-scope]").forEach((btn) => {
      btn.addEventListener("click", () => {
        currentScope = btn.dataset.scope;
        if (typeof onChangeScope === "function") onChangeScope(currentScope);
        draw();
      });
    });
  }

  draw();
}