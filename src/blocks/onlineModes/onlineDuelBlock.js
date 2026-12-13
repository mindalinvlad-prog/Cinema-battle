import { renderTicketIcon } from "../../ui-engine/components/ticketIcon.js";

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

const DUEL_WIN_TICKETS = 25;
const DUEL_LOSS_TICKETS = 20;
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

export function renderOnlineDuelBlock({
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
  const canPlayDuel = ticketBalance >= DUEL_LOSS_TICKETS;

  let view = "lobby"; // "lobby" | "play"
  let lives = 3;
  let timeLeft = 24;
  let qIdx = 0;
  let timerId = null;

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

  function finishDuel(won) {
    stopTimer();
    const delta = won ? DUEL_WIN_TICKETS : -DUEL_LOSS_TICKETS;
    if (typeof onStartMatch === "function") {
      onStartMatch("online_1v1", {
        won,
        stake: 0,
        ticketDelta: delta
      });
    }
    view = "lobby";
    draw();
  }

  function startDuel() {
    if (!canPlayDuel) {
      draw();
      return;
    }
    stopTimer();
    lives = 3;
    timeLeft = 24;
    qIdx = 0;
    view = "play";
    draw();

    timerId = setInterval(() => {
      timeLeft -= 1;
      const el = container.querySelector("#cb-duel-timer");
      if (el) el.textContent = `⏱ ${Math.max(0, timeLeft)} сек`;
      if (timeLeft <= 0) {
        finishDuel(false);
      }
    }, 1000);
  }

  function draw() {
    if (view === "play") {
      const q = DUEL_QUESTIONS[qIdx % DUEL_QUESTIONS.length];

      container.innerHTML = `
        <div class="cb-onl-block">
          <div class="cb-top-bar">
            <button type="button" class="cb-back-btn" id="cb-duel-back">←</button>
            <div id="cb-duel-timer" class="cb-onl-timer">⏱ ${Math.max(0, timeLeft)} сек</div>
            <div class="cb-onl-lives">❤️ ${lives}</div>
          </div>

          <div class="cb-onl-vs-box">
            <strong>${nick}</strong>
            <span class="cb-onl-vs-mid">VS</span>
            <strong>KinoGuru</strong>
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
        </div>
      `;

      container.querySelector("#cb-duel-back")?.addEventListener("click", () => {
        stopTimer();
        view = "lobby";
        draw();
      });

      container.querySelectorAll("[data-ans]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const picked = Number(btn.dataset.ans);
          if (picked === q.correct) {
            finishDuel(true);
          } else {
            lives = Math.max(0, lives - 1);
            if (lives <= 0) {
              finishDuel(false);
            } else {
              qIdx += 1;
              draw();
            }
          }
        });
      });
      return;
    }

    container.innerHTML = `
      <div class="cb-onl-block" id="cb-duel-swipe-root">
        <div class="cb-top-bar">
          <button type="button" class="cb-back-btn" id="cb-duel-lobby-back">←</button>
          <div class="cb-onl-bar-title">Дуэль 1 vs 1</div>
          <button type="button" class="cb-gear-btn" id="cb-duel-settings">⚙</button>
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
                  <button type="button" class="cb-onl-league-btn" id="cb-duel-open-leagues">
                    ${currentLeague.icon} #${currentLeague.rankNum} ${currentLeague.name} ›
                  </button>
                  ${nextLeague ? `<span class="cb-onl-next-step">До следующей лиги: +${toNext}</span>` : ""}
                </div>
              `
              : ""
          }
        </div>

        <div class="cb-onl-card">
          <div class="cb-onl-title">Награда за матч</div>
          <div class="cb-onl-duel-rewards">
            <div class="cb-onl-reward-pill is-win">
              <span>Победа</span>
              ${renderGoldTicketAmount(DUEL_WIN_TICKETS, 16, "+")}
            </div>
            <div class="cb-onl-reward-pill is-loss">
              <span>Поражение</span>
              ${renderGoldTicketAmount(DUEL_LOSS_TICKETS, 16, "-")}
            </div>
          </div>
          ${
            !canPlayDuel
              ? `<div class="cb-onl-sub" style="color:#fca5a5;margin-top:8px;">Для дуэли нужно минимум ${DUEL_LOSS_TICKETS} билетов (сейчас: ${ticketBalance}).</div>`
              : ""
          }
        </div>

        <button type="button" class="cb-primary-btn" id="cb-duel-start-btn" ${!canPlayDuel ? "disabled" : ""}>
          ▶ Найти соперника
        </button>
      </div>
    `;

    attachAnimatedSwipeRight(container.querySelector("#cb-duel-swipe-root") || container, handleSwipeBack);

    container.querySelector("#cb-duel-lobby-back")?.addEventListener("click", () => {
      stopTimer();
      if (typeof onBack === "function") onBack();
    });
    container.querySelector("#cb-duel-settings")?.addEventListener("click", () => {
      stopTimer();
      if (typeof onOpenSettings === "function") onOpenSettings();
    });
    container.querySelector("#cb-duel-open-leagues")?.addEventListener("click", () => {
      stopTimer();
      if (typeof onOpenLeagues === "function") onOpenLeagues();
    });
    container.querySelector("#cb-duel-start-btn")?.addEventListener("click", startDuel);
  }

  draw();
}