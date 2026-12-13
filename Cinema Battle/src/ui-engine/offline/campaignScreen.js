import {
  CAMPAIGN_STORIES,
  buildLevelQuestions,
  getStoryById,
  getStoryOscarsSummary,
  isStoryUnlocked
} from "../../game-engine/campaignData.js";
import { renderHeader, bindHeader } from "../components/header.js";
import { renderStoryBanner } from "../components/campaignCard.js";
import { renderCampaignMap, bindCampaignMap } from "../components/campaignMap.js";

const UI_TEXT = {
  ru: {
    levelPrefix: "Уровень",
    levelsCountText: "10 уровней истории",
    questionOf: "Вопрос {n} из {total}",
    oscarsShort: "Оскары: {n}/3",
    hintBtn: "💡 Использовать подсказку (-1 оскар)",
    hintUsed: "Подсказка использована",
    resultTitle: "Уровень пройден!",
    resultSub: "Вы заработали оскаров: {oscars} из 3",
    nextLevel: "Следующий уровень",
    backToMap: "К карте уровней"
  },
  uk: {
    levelPrefix: "Рівень",
    levelsCountText: "10 рівнів історії",
    questionOf: "Питання {n} з {total}",
    oscarsShort: "Оскари: {n}/3",
    hintBtn: "💡 Використати підказку (-1 оскар)",
    hintUsed: "Підказку використано",
    resultTitle: "Рівень пройдено!",
    resultSub: "Ви здобули оскарів: {oscars} з 3",
    nextLevel: "Наступний рівень",
    backToMap: "До карти рівнів"
  },
  pl: {
    levelPrefix: "Poziom",
    levelsCountText: "10 poziomów historii",
    questionOf: "Pytanie {n} z {total}",
    oscarsShort: "Oscary: {n}/3",
    hintBtn: "💡 Użyj podpowiedzi (-1 Oscar)",
    hintUsed: "Podpowiedź użyta",
    resultTitle: "Poziom ukończony!",
    resultSub: "Zdobyte Oscary: {oscars} z 3",
    nextLevel: "Następny poziom",
    backToMap: "Powrót do mapy"
  },
  en: {
    levelPrefix: "Level",
    levelsCountText: "10 story levels",
    questionOf: "Question {n} of {total}",
    oscarsShort: "Oscars: {n}/3",
    hintBtn: "💡 Use hint (-1 Oscar)",
    hintUsed: "Hint used",
    resultTitle: "Level Complete!",
    resultSub: "Oscars earned: {oscars} of 3",
    nextLevel: "Next level",
    backToMap: "Back to level map"
  },
  de: {
    levelPrefix: "Level",
    levelsCountText: "10 Story-Level",
    questionOf: "Frage {n} von {total}",
    oscarsShort: "Oscars: {n}/3",
    hintBtn: "💡 Hinweis nutzen (-1 Oscar)",
    hintUsed: "Hinweis verwendet",
    resultTitle: "Level geschafft!",
    resultSub: "Gewonnene Oscars: {oscars} von 3",
    nextLevel: "Nächstes Level",
    backToMap: "Zur Levelkarte"
  },
  fr: {
    levelPrefix: "Niveau",
    levelsCountText: "10 niveaux d'histoire",
    questionOf: "Question {n} sur {total}",
    oscarsShort: "Oscars : {n}/3",
    hintBtn: "💡 Utiliser l'indice (-1 Oscar)",
    hintUsed: "Indice utilisé",
    resultTitle: "Niveau terminé !",
    resultSub: "Oscars gagnés : {oscars} sur 3",
    nextLevel: "Niveau suivant",
    backToMap: "Retour à la carte"
  },
  es: {
    levelPrefix: "Nivel",
    levelsCountText: "10 niveles de historia",
    questionOf: "Pregunta {n} de {total}",
    oscarsShort: "Óscar: {n}/3",
    hintBtn: "💡 Usar pista (-1 Óscar)",
    hintUsed: "Pista usada",
    resultTitle: "¡Nivel completado!",
    resultSub: "Óscar obtenidos: {oscars} de 3",
    nextLevel: "Siguiente nivel",
    backToMap: "Volver al mapa"
  }
};

function playTone(freq = 520, duration = 0.12, soundEnabled = true) {
  if (!soundEnabled) return;
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.value = freq;
    gain.gain.value = 0.08;
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + duration);
    setTimeout(() => ctx.close().catch(() => {}), (duration + 0.05) * 1000);
  } catch {
    // Ignore audio context autoplay block
  }
}

function calcOscars(correctCount, hintUsed) {
  let osc = correctCount >= 4 ? 3 : correctCount >= 2 ? 2 : 1;
  if (hintUsed) osc = Math.max(1, osc - 1);
  return osc;
}

export function renderCampaignScreen({
  container,
  playerState,
  storyId = "story_1_cosmos",
  lang = "ru",
  onSelectStory,
  onBack,
  onLevelComplete,
  onOpenSettings
}) {
  if (!container) return;

  const t = UI_TEXT[lang] || UI_TEXT.ru;
  const soundEnabled = playerState?.soundEnabled !== false;
  let currentStoryId = storyId || CAMPAIGN_STORIES[0]?.id || "story_1_cosmos";
  let viewMode = "map"; // "map" | "play" | "result"
  let activeLevelIdx = 0;
  let questions = [];
  let qIndex = 0;
  let correctCount = 0;
  let hintUsed = false;
  let eliminatedOptions = [];
  let earnedOscars = 1;
  let lockedAnswer = null;
  let advanceTimer = null;

  function clearAdvanceTimer() {
    if (advanceTimer !== null) {
      clearTimeout(advanceTimer);
      advanceTimer = null;
    }
  }

  function startLevel(levelIdx) {
    clearAdvanceTimer();
    activeLevelIdx = levelIdx;
    const built = buildLevelQuestions(currentStoryId, levelIdx, lang);
    questions = Array.isArray(built) ? built : [];
    qIndex = 0;
    correctCount = 0;
    hintUsed = false;
    eliminatedOptions = [];
    lockedAnswer = null;
    viewMode = "play";
    draw();
  }

  function finishLevel() {
    clearAdvanceTimer();
    earnedOscars = calcOscars(correctCount, hintUsed);
    if (typeof onLevelComplete === "function") {
      onLevelComplete(currentStoryId, activeLevelIdx, earnedOscars);
    }
    viewMode = "result";
    draw();
  }

  function draw() {
    const story = getStoryById(currentStoryId) || CAMPAIGN_STORIES[0];
    if (!story) return;

    const summary = getStoryOscarsSummary(story.id, playerState, 10);
    const levelsMap = playerState?.campaignProgress?.[story.id]?.levels || {};

    if (viewMode === "play") {
      const q = questions[qIndex];
      if (!q) {
        finishLevel();
        return;
      }

      const totalQuestions = q.total || questions.length || 1;
      const currentNum = q.index || qIndex + 1;
      const liveOscars = calcOscars(correctCount, hintUsed);
      const dotsHtml = questions
        .map((_, idx) => {
          const cls =
            idx < qIndex
              ? "cb-lvl-dot is-done"
              : idx === qIndex
                ? "cb-lvl-dot is-current"
                : "cb-lvl-dot";
          return `<span class="${cls}">${idx + 1}</span>`;
        })
        .join("");

      container.innerHTML = `
        <div class="cb-level-play">
          <div class="cb-top-bar">
            <button type="button" class="cb-back-btn" id="cb-lvl-back" aria-label="Back">←</button>
            <div>
              <div class="cb-lvl-q-counter">${t.questionOf.replace("{n}", currentNum).replace("{total}", totalQuestions)}</div>
              <div class="cb-lvl-dots">${dotsHtml}</div>
            </div>
            <div class="cb-lvl-oscars-box">
              <div class="cb-lvl-oscars-row">${"🏆".repeat(liveOscars)}</div>
              <div class="cb-lvl-oscars-sub">${t.oscarsShort.replace("{n}", liveOscars)}</div>
            </div>
          </div>

          <div class="cb-question-hero">
            <div class="cb-question-hero__art">
              <span class="cb-question-hero__badge">ИСТОРИЯ ${story.index} • ${t.levelPrefix.toUpperCase()} ${activeLevelIdx + 1} • ${q.universeLabel || ""}</span>
              <div class="cb-question-hero__text">${q.question || ""}</div>
            </div>
            <div class="cb-question-hero__foot">${q.storyTitle || ""} • ${totalQuestions} вопросов</div>
          </div>

          <div class="cb-options-list">
            ${(q.options || [])
              .map((opt, idx) => {
                const isElim = eliminatedOptions.includes(idx);
                let cls = "cb-num-option";
                if (isElim) cls += " is-eliminated";
                if (lockedAnswer !== null) {
                  if (idx === q.correctIndex) cls += " is-correct";
                  else if (idx === lockedAnswer && idx !== q.correctIndex) cls += " is-wrong";
                }
                return `
                  <button type="button" class="${cls}" data-opt-idx="${idx}" ${isElim || lockedAnswer !== null ? "disabled" : ""}>
                    <span class="cb-num-option__num">${idx + 1}</span>
                    <span>${opt}</span>
                  </button>
                `;
              })
              .join("")}
          </div>

          <button type="button" class="cb-hint-btn" id="cb-hint-5050" ${hintUsed || lockedAnswer !== null ? "disabled" : ""}>
            ${hintUsed ? t.hintUsed : t.hintBtn}
          </button>
          <div class="cb-footer-powered">Powered by Netlify</div>
        </div>
      `;

      container.querySelector("#cb-lvl-back")?.addEventListener("click", () => {
        clearAdvanceTimer();
        viewMode = "map";
        draw();
      });

      container.querySelector("#cb-hint-5050")?.addEventListener("click", () => {
        if (hintUsed) return;
        hintUsed = true;
        const wrongIndices = (q.options || [])
          .map((_, idx) => idx)
          .filter((idx) => idx !== q.correctIndex);
        eliminatedOptions = wrongIndices.slice(0, 2);
        playTone(440, 0.1, soundEnabled);
        draw();
      });

      container.querySelectorAll("[data-opt-idx]").forEach((btn) => {
        btn.addEventListener("click", () => {
          if (lockedAnswer !== null) return;
          const chosen = Number(btn.dataset.optIdx);
          lockedAnswer = chosen;
          if (chosen === q.correctIndex) {
            correctCount += 1;
            playTone(660, 0.14, soundEnabled);
          } else {
            playTone(240, 0.18, soundEnabled);
          }
          draw();

          clearAdvanceTimer();
          advanceTimer = setTimeout(() => {
            if (qIndex + 1 < questions.length) {
              qIndex += 1;
              eliminatedOptions = [];
              lockedAnswer = null;
              draw();
            } else {
              finishLevel();
            }
          }, 550);
        });
      });
      return;
    }

    if (viewMode === "result") {
      const starsText = "🏆".repeat(earnedOscars);
      container.innerHTML = `
        <div class="cb-campaign-view">
          ${renderHeader({
            lang,
            showBack: true,
            showLang: false,
            showSettings: false,
            backId: "cb-res-back",
            rightMetaHtml: `<div class="cb-lvl-oscars-row">${starsText}</div>`
          })}

          <div class="cb-alias-summary">
            <div class="cb-alias-summary__title">${t.resultTitle}</div>
            <div class="cb-alias-summary__stats">${t.resultSub.replace("{oscars}", earnedOscars)}</div>
            ${
              activeLevelIdx + 1 < 10
                ? `<button type="button" class="cb-primary-btn" id="cb-next-lvl-btn">${t.nextLevel}</button>`
                : ""
            }
            <button type="button" class="cb-secondary-action" id="cb-back-map-btn">${t.backToMap}</button>
          </div>
          <div class="cb-footer-powered">Powered by Netlify</div>
        </div>
      `;

      bindHeader({
        container,
        backId: "cb-res-back",
        onBack: () => {
          clearAdvanceTimer();
          viewMode = "map";
          draw();
        }
      });
      container.querySelector("#cb-back-map-btn")?.addEventListener("click", () => {
        clearAdvanceTimer();
        viewMode = "map";
        draw();
      });
      container.querySelector("#cb-next-lvl-btn")?.addEventListener("click", () => {
        startLevel(activeLevelIdx + 1);
      });
      return;
    }

    const nextLevelIdx = Math.min(9, summary.passedLevels);

    container.innerHTML = `
      <div class="cb-campaign-view">
        ${renderHeader({
          lang,
          showBack: true,
          showLang: false,
          showSettings: true,
          backId: "cb-camp-back",
          settingsId: "cb-camp-settings"
        })}

        <div class="cb-story-tabs">
          ${CAMPAIGN_STORIES.map((st, idx) => {
            const unlocked = isStoryUnlocked(idx, playerState, 10);
            const active = st.id === story.id;
            return `
              <button type="button" class="cb-story-tab ${active ? "is-active" : ""}" data-story-id="${st.id}" ${!unlocked ? "disabled" : ""}>
                ${unlocked ? "" : "🔒 "}#${st.index}
              </button>
            `;
          }).join("")}
        </div>

        ${renderStoryBanner({
          title: story.title?.[lang] || story.title?.ru || "",
          subtitle: `${t.levelsCountText} • ${story.subtitle?.[lang] || story.subtitle?.ru || ""}`,
          badgeIcon: "🎬"
        })}

        ${renderCampaignMap({
          totalLevels: 10,
          levelsMap,
          nextLevelIdx
        })}

        <div class="cb-footer-powered">Powered by Netlify</div>
      </div>
    `;

    bindHeader({
      container,
      backId: "cb-camp-back",
      settingsId: "cb-camp-settings",
      onBeforeNavigate: clearAdvanceTimer,
      onBack,
      onOpenSettings
    });

    container.querySelectorAll("[data-story-id]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const nextId = btn.dataset.storyId;
        currentStoryId = nextId;
        if (typeof onSelectStory === "function") onSelectStory(nextId);
        draw();
      });
    });

    bindCampaignMap({
      container,
      onSelectLevel: (levelIdx) => startLevel(levelIdx)
    });
  }

  draw();
}