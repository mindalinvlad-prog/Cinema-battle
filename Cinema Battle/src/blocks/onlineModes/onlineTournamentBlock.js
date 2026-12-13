import { renderTicketIcon } from "../../ui-engine/components/ticketIcon.js";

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
const MIN_STAKE = 10;
const STAKE_STEP = 10;
const SWIPE_COMMIT_PX = 68;
const SWIPE_LOCK_PX = 10;
const SWIPE_AXIS_RATIO = 1.2;
const SWIPE_ANIM_MS = 280;

function getAvailableTickets(playerState = {}) {
  const raw =
    playerState?.tickets ??
    playerState?.ticketBalance ??
    playerState?.onlineTickets ??
    playerState?.ratingPoints ??
    0;
  return Math.max(0, Number(raw) || 0);
}

function clampStake(value, maxBalance) {
  const numeric = Math.max(MIN_STAKE, Number(value) || MIN_STAKE);
  if (maxBalance < MIN_STAKE) return numeric;
  return Math.min(numeric, maxBalance);
}

function renderGoldTicketAmount(amount, size = 16, prefix = "") {
  return `
    <span class="cb-onl-ticket-amt">
      ${renderTicketIcon({ size })}
      <span>${prefix}${Number(amount) || 0}</span>
    </span>
  `;
}

function attachAnimatedSwipeRight(rootEl, onSwipeRight) {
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
    rootEl.style.transition = animated
      ? `transform ${SWIPE_ANIM_MS}ms cubic-bezier(0.16, 1, 0.3, 1), opacity ${SWIPE_ANIM_MS}ms ease`
      : "none";
    rootEl.style.transform = offsetX === 0 ? "" : `translate3d(${offsetX}px, 0, 0)`;
    rootEl.style.opacity = String(Math.max(0.68, 1 - progress * 0.25));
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

export function renderOnlineTournamentBlock({
  container,
  playerState = {},
  currentLeague,
  nextLeague = null,
  onStartMatch,
  onOpenLeagues,
  onSwitchToOffline,
  onBack,
  onOpenSettings,
  onRegisterCleanup
}) {
  if (!container) return;

  const points = Math.max(0, Number(playerState?.ratingPoints) || 0);
  const ticketBalance = getAvailableTickets(playerState);
  const nick = playerState?.nickname || "Игрок_01";
  const toNext = nextLeague ? Math.max(0, nextLeague.min - points) : 0;

  let view = "lobby"; // "lobby" | "play"
  let stake = ticketBalance >= MIN_STAKE ? clampStake(50, ticketBalance) : 50;
  let stakeError = "";
  let lives = 3;
  let timeLeft = 24;
  let qIdx = 0;
  let buzzed = true;
  let timerId = null;

  let roster = [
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

  function handleSwipeBack() {
    stopTimer();
    if (typeof onBack === "function") {
      onBack();
    } else if (typeof onSwitchToOffline === "function") {
      onSwitchToOffline();
    }
  }

  function hasEnoughForStake(nextStake) {
    return ticketBalance >= MIN_STAKE && nextStake >= MIN_STAKE && nextStake <= ticketBalance;
  }

  function selectPresetStake(val) {
    const preset = Number(val) || MIN_STAKE;
    if (preset > ticketBalance) {
      stake = ticketBalance >= MIN_STAKE ? ticketBalance : preset;
      stakeError = `Недостаточно билетов для ставки ${preset} (доступно: ${ticketBalance}).`;
    } else {
      stake = preset;
      stakeError = "";
    }
    draw();
  }

  function stepStake(delta) {
    if (ticketBalance < MIN_STAKE) {
      stakeError = `Недостаточно билетов для участия (нужно минимум ${MIN_STAKE}).`;
      draw();
      return;
    }
    const candidate = stake + delta;
    if (candidate < MIN_STAKE) {
      stake = MIN_STAKE;
      stakeError = `Минимальная ставка — ${MIN_STAKE} билетов.`;
    } else if (candidate > ticketBalance) {
      stake = ticketBalance;
      stakeError = `Максимальная ставка по балансу — ${ticketBalance} билетов.`;
    } else {
      stake = candidate;
      stakeError = "";
    }
    draw();
  }

  function finishTournament(won) {
    stopTimer();
    if (typeof onStartMatch === "function") {
      onStartMatch("online_tournament", { won, stake });
    }
    view = "lobby";
    draw();
  }

  function startTournament() {
    if (!hasEnoughForStake(stake)) {
      stakeError =
        ticketBalance < MIN_STAKE
          ? `Недостаточно билетов: нужно минимум ${MIN_STAKE}, у вас ${ticketBalance}.`
          : `Выбранная ставка (${stake}) превышает баланс (${ticketBalance}).`;
      draw();
      return;
    }
    stakeError = "";
    stopTimer();
    lives = 3;
    timeLeft = 24;
    qIdx = 0;
    buzzed = true;
    roster = roster.map((p) => (p.id === "self" ? { ...p, name: nick, buzzed: true } : p));
    view = "play";
    draw();

    timerId = setInterval(() => {
      timeLeft -= 1;
      const el = container.querySelector("#cb-tourn-timer");
      if (el) el.textContent = `⏱ ${Math.max(0, timeLeft)} сек`;
      if (timeLeft <= 0) {
        finishTournament(false);
      }
    }, 1000);
  }

  function renderStakeCard() {
    return `
      <div class="cb-onl-card">
        <div class="cb-onl-title">Ставка на турнир</div>
        <div class="cb-onl-stakes">
          ${STAKE_PRESETS.map((val) => {
            const tooHigh = val > ticketBalance;
            return `
              <button
                type="button"
                class="cb-onl-stake-btn ${stake === val ? "is-active" : ""}"
                data-stake="${val}"
                ${tooHigh ? 'aria-disabled="true"' : ""}
              >
                ${renderGoldTicketAmount(val, 15)}
              </button>
            `;
          }).join("")}
        </div>
        <div class="cb-onl-stepper">
          <button type="button" class="cb-onl-step-btn" id="cb-tourn-stake-minus" ${ticketBalance < MIN_STAKE ? "disabled" : ""}>−</button>
          ${renderGoldTicketAmount(stake, 17)}
          <button type="button" class="cb-onl-step-btn" id="cb-tourn-stake-plus" ${ticketBalance < MIN_STAKE ? "disabled" : ""}>+</button>
        </div>
        <div class="cb-onl-sub" style="margin-top:8px;">
          Призовой банк (5 игроков): ${stake * 5} билетов • Баланс: ${ticketBalance}
        </div>
        ${
          stakeError
            ? `<div class="cb-onl-sub" style="color:#fca5a5;margin-top:6px;">${stakeError}</div>`
            : ""
        }
      </div>
    `;
  }

  function draw() {
    if (view === "play") {
      const q = TOURNAMENT_QUESTIONS[qIdx % TOURNAMENT_QUESTIONS.length];

      container.innerHTML = `
        <div class="cb-onl-block">
          <div class="cb-top-bar">
            <button type="button" class="cb-back-btn" id="cb-tourn-back">←</button>
            <div id="cb-tourn-timer" class="cb-onl-timer">⏱ ${Math.max(0, timeLeft)} сек</div>
            <div class="cb-onl-lives">❤️ ${lives}</div>
          </div>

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

          <button type="button" class="cb-onl-buzz-btn" id="cb-tourn-buzz">
            🔔 ${buzzed ? "ОТВЕТИТЬ СЕЙЧАС" : "НАЖАТЬ КНОПКУ"}
          </button>

          <div class="cb-onl-card">
            <div class="cb-onl-pot-row">
              <span class="cb-onl-title">Игроки (5)</span>
              ${renderGoldTicketAmount(stake * 5, 16)}
            </div>
            <div class="cb-onl-roster">
              ${roster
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
        </div>
      `;

      container.querySelector("#cb-tourn-back")?.addEventListener("click", () => {
        stopTimer();
        view = "lobby";
        draw();
      });

      container.querySelector("#cb-tourn-buzz")?.addEventListener("click", () => {
        buzzed = true;
        roster = roster.map((p) => (p.id === "self" ? { ...p, buzzed: true } : p));
        draw();
      });

      container.querySelectorAll("[data-ans]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const picked = Number(btn.dataset.ans);
          if (picked === q.correct) {
            finishTournament(true);
          } else {
            lives = Math.max(0, lives - 1);
            if (lives <= 0) {
              finishTournament(false);
            } else {
              qIdx += 1;
              draw();
            }
          }
        });
      });
      return;
    }

    const canJoin = hasEnoughForStake(stake);

    container.innerHTML = `
      <div class="cb-onl-block" id="cb-tourn-swipe-root">
        <div class="cb-top-bar">
          <button type="button" class="cb-back-btn" id="cb-tourn-lobby-back">←</button>
          <div class="cb-onl-bar-title">Онлайн-турнир</div>
          <button type="button" class="cb-gear-btn" id="cb-tourn-settings">⚙</button>
        </div>

        <div class="cb-onl-card">
          <div class="cb-onl-lobby-top">
            <div class="cb-onl-title">${nick}</div>
            ${renderGoldTicketAmount(ticketBalance, 17)}
          </div>
          ${
            currentLeague
              ? `
                <div class="cb-onl-league-meta">
                  <button type="button" class="cb-onl-league-btn" id="cb-tourn-open-leagues">
                    ${currentLeague.icon} #${currentLeague.rankNum} ${currentLeague.name} ›
                  </button>
                  ${nextLeague ? `<span class="cb-onl-next-step">До следующей лиги: +${toNext}</span>` : ""}
                </div>
              `
              : ""
          }
        </div>

        ${renderStakeCard()}

        <button type="button" class="cb-primary-btn" id="cb-tourn-start-btn" ${!canJoin ? "disabled" : ""}>
          ▶ Войти в турнир
        </button>
      </div>
    `;

    attachAnimatedSwipeRight(container.querySelector("#cb-tourn-swipe-root") || container, handleSwipeBack);

    container.querySelector("#cb-tourn-lobby-back")?.addEventListener("click", () => {
      stopTimer();
      if (typeof onBack === "function") onBack();
    });
    container.querySelector("#cb-tourn-settings")?.addEventListener("click", () => {
      stopTimer();
      if (typeof onOpenSettings === "function") onOpenSettings();
    });
    container.querySelector("#cb-tourn-open-leagues")?.addEventListener("click", () => {
      stopTimer();
      if (typeof onOpenLeagues === "function") onOpenLeagues();
    });
    container.querySelectorAll("[data-stake]").forEach((btn) => {
      btn.addEventListener("click", () => {
        selectPresetStake(btn.dataset.stake);
      });
    });
    container.querySelector("#cb-tourn-stake-minus")?.addEventListener("click", () => {
      stepStake(-STAKE_STEP);
    });
    container.querySelector("#cb-tourn-stake-plus")?.addEventListener("click", () => {
      stepStake(STAKE_STEP);
    });
    container.querySelector("#cb-tourn-start-btn")?.addEventListener("click", startTournament);
  }

  draw();
}