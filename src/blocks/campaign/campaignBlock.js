const POS_PATTERN = ["pos-left", "pos-center", "pos-right", "pos-center"];

function calcOscars(correctCount, hintUsed) {
  let osc = correctCount >= 4 ? 3 : correctCount >= 2 ? 2 : 1;
  if (hintUsed) osc = Math.max(1, osc - 1);
  return osc;
}

export function renderCampaignBlock({
  container,
  stories = [],
  storyId = "story_1_cosmos",
  playerState = {},
  lang = "ru",
  totalLevels = 10,
  buildLevelQuestions,
  getStoryById,
  getStoryOscarsSummary,
  isStoryUnlocked,
  onSelectStory,
  onLevelComplete,
  onBack,
  onOpenSettings
}) {
  if (!container) return;

  let currentStoryId = storyId;
  let viewMode = "map"; // "map" | "play" | "result"
  let activeLevelIdx = 0;
  let questions = [];
  let qIndex = 0;
  let correctCount = 0;
  let hintUsed = false;
  let eliminatedOptions = [];
  let lockedAnswer = null;
  let earnedOscars = 1;

  function startLevel(levelIdx) {
    activeLevelIdx = levelIdx;
    questions = typeof buildLevelQuestions === "function"
      ? buildLevelQuestions(currentStoryId, levelIdx, lang)
      : [];
    qIndex = 0;
    correctCount = 0;
    hintUsed = false;
    eliminatedOptions = [];
    lockedAnswer = null;
    viewMode = "play";
    draw();
  }

  function finishLevel() {
    earnedOscars = calcOscars(correctCount, hintUsed);
    if (typeof onLevelComplete === "function") {
      onLevelComplete(currentStoryId, activeLevelIdx, earnedOscars);
    }
    viewMode = "result";
    draw();
  }

  function draw() {
    const story = typeof getStoryById === "function"
      ? getStoryById(currentStoryId)
      : stories[0] || { id: "story_1_cosmos", index: 1, title: { ru: "Кампания" }, subtitle: { ru: "" } };

    const summary = typeof getStoryOscarsSummary === "function"
      ? getStoryOscarsSummary(story.id, playerState, totalLevels)
      : { passedLevels: 0 };

    const levelsMap = playerState?.campaignProgress?.[story.id]?.levels || {};

    if (viewMode === "play") {
      const q = questions[qIndex];
      const liveOscars = calcOscars(correctCount, hintUsed);

      container.innerHTML = `
        <div class="cb-camp-block">
          <div class="cb-top-bar">
            <button type="button" class="cb-back-btn" id="cb-cb-lvl-back">←</button>
            <div style="font-size:13px;font-weight:800;">${qIndex + 1} / ${questions.length || 5}</div>
            <div style="font-size:13px;font-weight:800;">${"🏆".repeat(liveOscars)}</div>
          </div>

          <div class="cb-camp-question-box">
            <div class="cb-panel-sub">${q?.universeLabel || ""}</div>
            <div class="cb-camp-question-text">${q?.question || ""}</div>
          </div>

          <div class="cb-camp-options">
            ${(q?.options || [])
              .map((opt, idx) => {
                const isElim = eliminatedOptions.includes(idx);
                let cls = "cb-camp-option";
                if (isElim) cls += " is-eliminated";
                if (lockedAnswer !== null) {
                  if (idx === q.correctIndex) cls += " is-correct";
                  else if (idx === lockedAnswer) cls += " is-wrong";
                }
                return `
                  <button type="button" class="${cls}" data-opt="${idx}" ${isElim || lockedAnswer !== null ? "disabled" : ""}>
                    ${idx + 1}. ${opt}
                  </button>
                `;
              })
              .join("")}
          </div>

          <button type="button" class="cb-hint-btn" id="cb-cb-hint" ${hintUsed || lockedAnswer !== null ? "disabled" : ""}>
            💡 50/50 (-1 🏆)
          </button>
        </div>
      `;

      container.querySelector("#cb-cb-lvl-back")?.addEventListener("click", () => {
        viewMode = "map";
        draw();
      });

      container.querySelector("#cb-cb-hint")?.addEventListener("click", () => {
        if (hintUsed || !q) return;
        hintUsed = true;
        eliminatedOptions = q.options.map((_, i) => i).filter((i) => i !== q.correctIndex).slice(0, 2);
        draw();
      });

      container.querySelectorAll("[data-opt]").forEach((btn) => {
        btn.addEventListener("click", () => {
          if (lockedAnswer !== null || !q) return;
          const chosen = Number(btn.dataset.opt);
          lockedAnswer = chosen;
          if (chosen === q.correctIndex) correctCount += 1;
          draw();
          setTimeout(() => {
            if (qIndex + 1 < questions.length) {
              qIndex += 1;
              eliminatedOptions = [];
              lockedAnswer = null;
              draw();
            } else {
              finishLevel();
            }
          }, 500);
        });
      });
      return;
    }

    if (viewMode === "result") {
      container.innerHTML = `
        <div class="cb-camp-block">
          <div class="cb-top-bar">
            <button type="button" class="cb-back-btn" id="cb-cb-res-back">←</button>
            <div>${"🏆".repeat(earnedOscars)}</div>
          </div>
          <div class="cb-panel-card" style="text-align:center;">
            <div class="cb-panel-title">${earnedOscars} / 3 🏆</div>
            <div class="cb-panel-sub" style="margin-top:8px;">
              <button type="button" class="cb-primary-btn" id="cb-cb-to-map">OK</button>
            </div>
          </div>
        </div>
      `;
      container.querySelector("#cb-cb-res-back")?.addEventListener("click", () => {
        viewMode = "map";
        draw();
      });
      container.querySelector("#cb-cb-to-map")?.addEventListener("click", () => {
        viewMode = "map";
        draw();
      });
      return;
    }

    const nextLevelIdx = Math.min(totalLevels - 1, Number(summary.passedLevels) || 0);
    const nodesHtml = Array.from({ length: totalLevels }, (_, idx) => {
      const osc = Number(levelsMap[idx]?.oscars) || 0;
      const passed = osc >= 1;
      const unlocked = idx === 0 || (Number(levelsMap[idx - 1]?.oscars) || 0) >= 1;
      const isCurrent = unlocked && !passed && idx === nextLevelIdx;
      const posClass = POS_PATTERN[idx % POS_PATTERN.length];
      const cls = passed ? "is-passed" : isCurrent ? "is-current" : !unlocked ? "is-locked" : "";
      const subBadge = passed ? "★".repeat(Math.min(3, osc)) : isCurrent ? "▶" : !unlocked ? "🔒" : "";

      return `
        <div class="cb-camp-node-wrap ${posClass}">
          <button type="button" class="cb-camp-circle ${cls}" data-lvl="${idx}" ${!unlocked ? "disabled" : ""}>
            <span>${idx + 1}</span>
            ${subBadge ? `<span class="cb-camp-circle__sub">${subBadge}</span>` : ""}
          </button>
        </div>
      `;
    }).join("");

    container.innerHTML = `
      <div class="cb-camp-block">
        <div class="cb-top-bar">
          <button type="button" class="cb-back-btn" id="cb-cb-back">←</button>
          <button type="button" class="cb-gear-btn" id="cb-cb-settings">⚙</button>
        </div>

        <div class="cb-camp-tabs">
          ${stories
            .map((st, idx) => {
              const unlocked = typeof isStoryUnlocked === "function" ? isStoryUnlocked(idx, playerState, totalLevels) : true;
              const active = st.id === story.id;
              return `
                <button type="button" class="cb-camp-tab ${active ? "is-active" : ""}" data-story="${st.id}" ${!unlocked ? "disabled" : ""}>
                  ${unlocked ? "" : "🔒 "}#${st.index}
                </button>
              `;
            })
            .join("")}
        </div>

        <div class="cb-camp-banner">
          <div>
            <div class="cb-camp-banner__title">${story.title?.[lang] || story.title?.ru || ""}</div>
            <div class="cb-camp-banner__sub">${story.subtitle?.[lang] || story.subtitle?.ru || ""}</div>
          </div>
          <div style="font-size:26px;">🎬</div>
        </div>

        <div class="cb-camp-map">${nodesHtml}</div>
      </div>
    `;

    container.querySelector("#cb-cb-back")?.addEventListener("click", () => {
      if (typeof onBack === "function") onBack();
    });
    container.querySelector("#cb-cb-settings")?.addEventListener("click", () => {
      if (typeof onOpenSettings === "function") onOpenSettings();
    });
    container.querySelectorAll("[data-story]").forEach((btn) => {
      btn.addEventListener("click", () => {
        currentStoryId = btn.dataset.story;
        if (typeof onSelectStory === "function") onSelectStory(currentStoryId);
        draw();
      });
    });
    container.querySelectorAll("[data-lvl]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (!btn.disabled) startLevel(Number(btn.dataset.lvl));
      });
    });
  }

  draw();
}