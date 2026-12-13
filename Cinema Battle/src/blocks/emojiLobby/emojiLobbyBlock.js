const DAILY_LIMIT = 3;

const DEFAULT_DAILY_PUZZLES = [
  {
    id: "daily_1",
    clues: ["🦁", "👑", "🌅"],
    options: ["Король Лев", "Мадагаскар", "Хроники Нарнии", "Зверополис"],
    correctIndex: 0,
    hint: "Анимация • Саванна • Наследие"
  },
  {
    id: "daily_2",
    clues: ["🧙‍♂️", "💍", "🌋"],
    options: ["Гарри Поттер", "Властелин колец", "Хроники спайдервика", "Дюна"],
    correctIndex: 1,
    hint: "Фэнтези • Кольцо • Путь к горе"
  },
  {
    id: "daily_3",
    clues: ["🚀", "🕳️", "⏳"],
    options: ["Марсианин", "Гравитация", "Интерстеллар", "Пассажиры"],
    correctIndex: 2,
    hint: "Космос • Время • Глубокий полёт"
  },
  {
    id: "daily_4",
    clues: ["🦖", "🏝️", "🧬"],
    options: ["Парк Юрского периода", "Кинг-Конг", "Годзилла", "Аватар"],
    correctIndex: 0,
    hint: "Остров • Древний мир • Приключения"
  },
  {
    id: "daily_5",
    clues: ["🕵️", "🧩", "🌧️"],
    options: ["Семь", "Остров проклятых", "Достать ножи", "Начало"],
    correctIndex: 1,
    hint: "Триллер • Остров • Загадка прошлого"
  },
  {
    id: "daily_6",
    clues: ["🤖", "🌱", "🌌"],
    options: ["ВАЛЛ-И", "Робот по имени Чаппи", "Терминатор", "Бегущий по лезвию"],
    correctIndex: 0,
    hint: "Космос • Росток • Маленький герой"
  }
];

function getTodayKey() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function getStorageKey(dateKey) {
  return `cb_daily_lobby_${dateKey}`;
}

function loadTodayState(dateKey, playerState = {}) {
  try {
    const raw = localStorage.getItem(getStorageKey(dateKey));
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        solvedIds: Array.isArray(parsed.solvedIds) ? parsed.solvedIds : [],
        attemptsUsed: Number(parsed.attemptsUsed) || 0
      };
    }
  } catch (_) {}

  const fallbackRemaining =
    typeof playerState?.dailyEmojiLeft === "number"
      ? Math.max(0, Math.min(DAILY_LIMIT, Math.floor(playerState.dailyEmojiLeft)))
      : DAILY_LIMIT;

  return {
    solvedIds: [],
    attemptsUsed: DAILY_LIMIT - fallbackRemaining
  };
}

function saveTodayState(dateKey, state) {
  try {
    localStorage.setItem(getStorageKey(dateKey), JSON.stringify(state));
  } catch (_) {}
}

function pickDailyPuzzles(puzzles = DEFAULT_DAILY_PUZZLES, dateKey = getTodayKey()) {
  const pool = Array.isArray(puzzles) && puzzles.length > 0 ? puzzles : DEFAULT_DAILY_PUZZLES;
  let seed = 0;
  for (let i = 0; i < dateKey.length; i += 1) {
    seed = (seed * 31 + dateKey.charCodeAt(i)) >>> 0;
  }

  const copy = [...pool];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const j = seed % (i + 1);
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }

  return copy.slice(0, DAILY_LIMIT);
}

export function renderEmojiLobbyBlock({
  container,
  playerState = {},
  puzzles = DEFAULT_DAILY_PUZZLES,
  onBack,
  onOpenSettings,
  onDailyProgressChange
} = {}) {
  if (!container) return;

  const dateKey = getTodayKey();
  const dailySet = pickDailyPuzzles(puzzles, dateKey);
  let todayState = loadTodayState(dateKey, playerState);

  let mode = "lobby"; // "lobby" | "play" | "result"
  let activeIndex = 0;
  let selectedOption = null;
  let showHint = false;
  let lastRoundWon = false;

  function getRemaining() {
    return Math.max(0, DAILY_LIMIT - todayState.attemptsUsed);
  }

  function notifyProgress() {
    const remaining = getRemaining();
    if (typeof onDailyProgressChange === "function") {
      onDailyProgressChange({
        dateKey,
        remaining,
        solvedCount: todayState.solvedIds.length,
        attemptsUsed: todayState.attemptsUsed
      });
    }
  }

  function startPuzzle(idx) {
    const remaining = getRemaining();
    if (remaining <= 0) return;
    const puzzle = dailySet[idx];
    if (!puzzle || todayState.solvedIds.includes(puzzle.id)) return;

    activeIndex = idx;
    selectedOption = null;
    showHint = false;
    lastRoundWon = false;
    mode = "play";
    draw();
  }

  function startNextAvailable() {
    if (getRemaining() <= 0) return;
    const nextIdx = dailySet.findIndex((p) => !todayState.solvedIds.includes(p.id));
    if (nextIdx >= 0) {
      startPuzzle(nextIdx);
    }
  }

  function submitAnswer(optionIdx) {
    if (selectedOption !== null) return;
    const puzzle = dailySet[activeIndex];
    if (!puzzle) return;

    selectedOption = optionIdx;
    const isCorrect = optionIdx === puzzle.correctIndex;
    lastRoundWon = isCorrect;

    todayState = {
      solvedIds:
        isCorrect && !todayState.solvedIds.includes(puzzle.id)
          ? [...todayState.solvedIds, puzzle.id]
          : [...todayState.solvedIds],
      attemptsUsed: Math.min(DAILY_LIMIT, todayState.attemptsUsed + 1)
    };

    saveTodayState(dateKey, todayState);
    notifyProgress();
    draw();

    setTimeout(() => {
      mode = "result";
      draw();
    }, 650);
  }

  function draw() {
    const remaining = getRemaining();
    const solvedCount = todayState.solvedIds.length;

    if (mode === "play") {
      const puzzle = dailySet[activeIndex] || dailySet[0];

      container.innerHTML = `
        <div class="cb-emoji-lobby">
          <div class="cb-top-bar">
            <button type="button" class="cb-back-btn" id="cb-el-back-lobby">←</button>
            <div class="cb-emoji-lobby__status cb-accent-tag">РЕБУС ${activeIndex + 1} / ${dailySet.length} • ОСТАЛОСЬ: ${remaining}</div>
            <button type="button" class="cb-gear-btn" id="cb-el-settings">⚙</button>
          </div>

          <div class="cb-emoji-stage-card">
            <div class="cb-emoji-stage-card__clues" aria-hidden="true">
              ${(puzzle.clues || []).map((c) => `<span class="cb-emoji-stage-card__clue">${c}</span>`).join("")}
            </div>
            ${
              showHint && puzzle.hint
                ? `<div class="cb-emoji-stage-card__hint">${puzzle.hint}</div>`
                : `<button type="button" class="cb-emoji-hint-btn" id="cb-el-hint-btn">💡 Подсказка</button>`
            }
          </div>

          <div class="cb-emoji-options">
            ${(puzzle.options || [])
              .map((opt, idx) => {
                let stateCls = "";
                if (selectedOption !== null) {
                  if (idx === puzzle.correctIndex) stateCls = "is-correct";
                  else if (idx === selectedOption) stateCls = "is-wrong";
                }
                return `
                  <button
                    type="button"
                    class="cb-emoji-option cb-interactive-card ${stateCls}"
                    data-emoji-opt="${idx}"
                    ${selectedOption !== null ? "disabled" : ""}
                  >
                    <span class="cb-emoji-option__num cb-accent-tag">${idx + 1}</span>
                    <span class="cb-emoji-option__label">${opt}</span>
                  </button>
                `;
              })
              .join("")}
          </div>
        </div>
      `;

      container.querySelector("#cb-el-back-lobby")?.addEventListener("click", () => {
        mode = "lobby";
        draw();
      });

      container.querySelector("#cb-el-settings")?.addEventListener("click", () => {
        if (typeof onOpenSettings === "function") onOpenSettings();
      });

      container.querySelector("#cb-el-hint-btn")?.addEventListener("click", () => {
        showHint = true;
        draw();
      });

      container.querySelectorAll("[data-emoji-opt]").forEach((btn) => {
        btn.addEventListener("click", () => {
          submitAnswer(Number(btn.dataset.emojiOpt));
        });
      });
      return;
    }

    if (mode === "result") {
      const puzzle = dailySet[activeIndex] || dailySet[0];
      const answerTitle = puzzle.options[puzzle.correctIndex] || "";
      const canPlayMore = getRemaining() > 0 && dailySet.some((p) => !todayState.solvedIds.includes(p.id));

      container.innerHTML = `
        <div class="cb-emoji-lobby">
          <div class="cb-top-bar">
            <button type="button" class="cb-back-btn" id="cb-el-res-back">←</button>
            <div class="cb-emoji-lobby__status cb-accent-tag">ДОСТУПНО: ${getRemaining()}</div>
            <button type="button" class="cb-gear-btn" id="cb-el-settings">⚙</button>
          </div>

          <div class="cb-emoji-result-card">
            <div class="cb-emoji-result-card__badge cb-accent-tag ${lastRoundWon ? "is-win" : "is-miss"}">
              ${lastRoundWon ? "ВЕРНО" : "МИМО"}
            </div>
            <div class="cb-emoji-result-card__clues" aria-hidden="true">
              ${(puzzle.clues || []).map((c) => `<span>${c}</span>`).join("")}
            </div>
            <div class="cb-emoji-result-card__answer">${answerTitle}</div>
            <div class="cb-emoji-result-card__meta">Решено сегодня: ${todayState.solvedIds.length} из ${DAILY_LIMIT}</div>

            <div class="cb-emoji-result-actions">
              ${
                canPlayMore
                  ? `<button type="button" class="cb-primary-btn" id="cb-el-next-puzzle">Следующий ребус</button>`
                  : ""
              }
              <button type="button" class="cb-emoji-secondary-btn" id="cb-el-to-lobby">В лобби</button>
            </div>
          </div>
        </div>
      `;

      container.querySelector("#cb-el-res-back")?.addEventListener("click", () => {
        mode = "lobby";
        draw();
      });
      container.querySelector("#cb-el-to-lobby")?.addEventListener("click", () => {
        mode = "lobby";
        draw();
      });
      container.querySelector("#cb-el-next-puzzle")?.addEventListener("click", startNextAvailable);
      container.querySelector("#cb-el-settings")?.addEventListener("click", () => {
        if (typeof onOpenSettings === "function") onOpenSettings();
      });
      return;
    }

    const slotsHtml = dailySet
      .map((puzzle, idx) => {
        const isSolved = todayState.solvedIds.includes(puzzle.id);
        const isLocked = remaining <= 0 && !isSolved;
        const statusText = isSolved ? "✓" : isLocked ? "🔒" : `#${idx + 1}`;

        return `
          <button
            type="button"
            class="cb-emoji-slot ${!isSolved && !isLocked ? "cb-interactive-card" : ""} ${isSolved ? "is-solved" : ""} ${isLocked ? "is-locked" : ""}"
            data-slot-idx="${idx}"
            ${isSolved || isLocked ? "disabled" : ""}
          >
            <div class="cb-emoji-slot__clues" aria-hidden="true">
              ${(puzzle.clues || []).map((c) => `<span>${c}</span>`).join("")}
            </div>
            <span class="cb-emoji-slot__tag cb-accent-tag">${statusText}</span>
          </button>
        `;
      })
      .join("");

    container.innerHTML = `
      <div class="cb-emoji-lobby">
        <div class="cb-top-bar">
          <button type="button" class="cb-back-btn" id="cb-el-home-back">←</button>
          <div class="cb-emoji-lobby__brand cb-styled-label">ЕЖЕДНЕВНОЕ ЗАДАНИЕ</div>
          <button type="button" class="cb-gear-btn" id="cb-el-settings">⚙</button>
        </div>

        <div class="cb-emoji-summary-card">
          <div class="cb-emoji-summary-card__top">
            <span class="cb-emoji-summary-card__title">Лобби дня</span>
            <span class="cb-emoji-summary-card__counter cb-accent-tag">Доступно: ${remaining}</span>
          </div>
          <div class="cb-emoji-summary-card__sub">3 ребуса в день • Решено: ${solvedCount} / ${DAILY_LIMIT}</div>
        </div>

        <div class="cb-emoji-slots-list">
          ${slotsHtml}
        </div>

        ${
          remaining > 0 && solvedCount < DAILY_LIMIT
            ? `<button type="button" class="cb-primary-btn" id="cb-el-start-btn">Начать ребус</button>`
            : `<div class="cb-emoji-done-note">Лимит на сегодня исчерпан — возвращайся завтра</div>`
        }
      </div>
    `;

    container.querySelector("#cb-el-home-back")?.addEventListener("click", () => {
      if (typeof onBack === "function") onBack();
    });

    container.querySelector("#cb-el-settings")?.addEventListener("click", () => {
      if (typeof onOpenSettings === "function") onOpenSettings();
    });

    container.querySelectorAll("[data-slot-idx]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (!btn.disabled) {
          startPuzzle(Number(btn.dataset.slotIdx));
        }
      });
    });

    container.querySelector("#cb-el-start-btn")?.addEventListener("click", startNextAvailable);
  }

  draw();
}