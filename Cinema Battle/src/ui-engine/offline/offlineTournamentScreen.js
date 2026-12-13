import { renderHeader, bindHeader } from "../components/header.js";
import { renderStoryBanner } from "../components/campaignCard.js";
import { renderPrimaryButton } from "../components/primaryButton.js";

const MODIFIERS_POOL = [
  { id: "double_pts", label: "⚡ Двойные очки (+200)", mult: 2, bonus: 0 },
  { id: "speed_rush", label: "🔥 Бонус за скорость (+50)", mult: 1, bonus: 50 },
  { id: "high_stakes", label: "💎 Высокие ставки (+150 / -50)", mult: 1.5, bonus: 0 },
  { id: "classic", label: "🎬 Классический раунд (+100)", mult: 1, bonus: 0 }
];

const TOURNAMENT_QUESTIONS = [
  { q: "Какой фильм стал первым в истории полнометражным звуковым фильмом в 1927 году?", answer: "Певец джаза" },
  { q: "Какой студией создан мультфильм «История игрушек» (1995)?", answer: "Pixar" },
  { q: "Как называется вымышленная страна в «Чёрной Пантере»?", answer: "Ваканда" },
  { q: "В каком фильме звучит фраза «Я твой отец»?", answer: "Звёздные войны: Эпизод V — Империя наносит ответный удар" },
  { q: "Какой цвет таблетки выбирает Нео в «Матрице»?", answer: "Красную" }
];

const TOURN_TEXTS = {
  ru: {
    hostRole: "Ведущий",
    playerRole: "Игрок",
    playerBadge: "ТУРНИР • ИГРОК",
    inGameStatus: "Игрок в игре",
    pointsPrefix: "Очки:",
    queueOpen: "Очередь ответа открыта • Жми первым!",
    queueLocked: "Сигнал отправлен • Ожидание ведущего",
    buzzBtn: "ОТВЕТИТЬ",
    buzzHint: "Нажмите, чтобы подать сигнал ведущему",
    prepBannerTitle: "ТУРНИР • ПОДГОТОВКА К ИГРЕ",
    prepBannerSub: "Игра по точке доступа • 4–12 игроков",
    rulesHeading: "ПРАВИЛА И СТРУКТУРА ИГРЫ",
    prepRules: [
      "Ведущий читает вопрос вслух. Игроки жмут «ОТВЕТИТЬ» — отвечает нажавший первым.",
      "За правильный ответ: +5 очков. За неправильный ответ: -5 очков.",
      "Если очки игрока падают ниже 0, он выбывает из игры.",
      "Игра длится 4 раунда по 10 вопросов. Все выжившие игроки проходят в 5-й раунд.",
      "Раунд 5 (Финальный): Всего 1 вопрос! Игроки делают тайную ставку от 1 очка до ва-банка (всех своих очков). Побеждает тот, у кого в конце больше всего очков."
    ],
    modifiersHeading: "МОДИФИКАТОРЫ (СЛУЧАЙНЫЕ СОБЫТИЯ)",
    connHeading: "ПОДКЛЮЧЕНИЕ К КОМНАТЕ",
    connText: "Ведущий включает Wi-Fi точку доступа (Hotspot). Игроки подключаются к сети и входят в турнир.",
    roomCodeLabel: "КОД КОМНАТЫ",
    connectedStatus: "Подключено: 0 / 12 игроков (ожидание участников...)",
    startBtn: "СТАРТ ТУРНИРА",
    questionPrefix: "Вопрос",
    inProgressBadge: "ИГРА В ПРОЦЕССЕ • ВОПРОС {n}",
    answerLabel: "ПРАВИЛЬНЫЙ ОТВЕТ",
    rosterHeading: "УЧАСТНИКИ И ОЧКИ",
    buzzedFirstLabel: "Ответил первым!",
    nextQBtn: "СЛЕДУЮЩИЙ ВОПРОС",
    finishBtn: "Завершить турнир",
    resetBuzzBtn: "Сбросить очередь"
  },
  uk: {
    hostRole: "Ведучий",
    playerRole: "Гравець",
    playerBadge: "ТУРНІР • ГРАВЕЦЬ",
    inGameStatus: "Гравець у грі",
    pointsPrefix: "Очки:",
    queueOpen: "Черга відповіді відкрита • Тисни першим!",
    queueLocked: "Сигнал надіслано • Очікування ведучого",
    buzzBtn: "ВІДПОВІСТИ",
    buzzHint: "Натисніть, щоб подати сигнал ведучому",
    prepBannerTitle: "ТУРНІР • ПІДГОТОВКА ДО ГРИ",
    prepBannerSub: "Гра через точку доступу • 4–12 гравців",
    rulesHeading: "ПРАВИЛА ТА СТРУКТУРА ГРИ",
    prepRules: [
      "Ведучий читає запитання вголос. Гравці тиснуть «ВІДПОВІСТИ» — відповідає той, хто натиснув першим.",
      "За правильну відповідь: +5 очок. За неправильну відповідь: -5 очок.",
      "Якщо очки гравця падають нижче 0, він вибуває з гри.",
      "Гра триває 4 раунди по 10 запитань. Усі гравці, що вижили, проходять у 5-й раунд.",
      "Раунд 5 (Фінальний): Лише 1 запитання! Гравці роблять таємну ставку від 1 очка до ва-банку. Перемагає той, у кого більше очок."
    ],
    modifiersHeading: "МОДИФІКАТОРИ (ВИПАДКОВІ ПОДІЇ)",
    connHeading: "ПІДКЛЮЧЕННЯ ДО КІМНАТИ",
    connText: "Ведучий вмикає Wi-Fi точку доступу (Hotspot). Гравці підключаються до мережі та входять у турнір.",
    roomCodeLabel: "КОД КІМНАТИ",
    connectedStatus: "Підключено: 0 / 12 гравців (очікування учасників...)",
    startBtn: "СТАРТ ТУРНІРУ",
    questionPrefix: "Питання",
    inProgressBadge: "ГРА ТРИВАЄ • ПИТАННЯ {n}",
    answerLabel: "ПРАВИЛЬНА ВІДПОВІДЬ",
    rosterHeading: "УЧАСНИКИ ТА ОЧКИ",
    buzzedFirstLabel: "Відповів першим!",
    nextQBtn: "НАСТУПНЕ ПИТАННЯ",
    finishBtn: "Завершити турнір",
    resetBuzzBtn: "Скинути чергу"
  },
  pl: {
    hostRole: "Prowadzący",
    playerRole: "Gracz",
    playerBadge: "TURNIEJ • GRACZ",
    inGameStatus: "Gracz w grze",
    pointsPrefix: "Punkty:",
    queueOpen: "Kolejka otwarta • Kliknij jako pierwszy!",
    queueLocked: "Sygnał wysłany • Oczekiwanie na prowadzącego",
    buzzBtn: "ODPOWIEDZ",
    buzzHint: "Kliknij, aby wysłać sygnał do prowadzącego",
    prepBannerTitle: "TURNIEJ • PRZYGOTOWANIE DO GRY",
    prepBannerSub: "Tryb hotspot • 4–12 graczy",
    rulesHeading: "ZASADY I STRUKTURA GRY",
    prepRules: [
      "Prowadzący czyta pytanie na głos. Gracze klikają «ODPOWIEDZ» — odpowiada najszybszy.",
      "Poprawna odpowiedź: +5 pkt. Błędna odpowiedź: -5 pkt.",
      "Gdy punkty gracza spadną poniżej 0, odpada z gry.",
      "Gra trwa 4 rundy po 10 pytań. Wszyscy gracze, którzy przetrwali, przechodzą do 5. rundy.",
      "Runda 5 (Finałowa): Tylko 1 pytanie! Gracze składają tajny zakład od 1 pkt do all-in. Wygrywa osoba z największą liczbą punktów."
    ],
    modifiersHeading: "MODYFIKATORY (LOSOWE ZDARZENIA)",
    connHeading: "POŁĄCZENIE Z POKOJEM",
    connText: "Prowadzący uruchamia hotspot Wi-Fi. Gracze łączą się z siecią i dołączają do turnieju.",
    roomCodeLabel: "KOD POKOJU",
    connectedStatus: "Połączono: 0 / 12 graczy (oczekiwanie na graczy...)",
    startBtn: "START TURNIEJU",
    questionPrefix: "Pytanie",
    inProgressBadge: "W TRAKCIE • PYTANIE {n}",
    answerLabel: "POPRAWNA ODPOWIEDŹ",
    rosterHeading: "UCZESTNICY I PUNKTY",
    buzzedFirstLabel: "Zgłosił się pierwszy!",
    nextQBtn: "NASTĘPNE PYTANIE",
    finishBtn: "Zakończ turniej",
    resetBuzzBtn: "Resetuj kolejkę"
  },
  en: {
    hostRole: "Host",
    playerRole: "Player",
    playerBadge: "TOURNAMENT • PLAYER",
    inGameStatus: "Player in game",
    pointsPrefix: "Points:",
    queueOpen: "Buzzer open • Press first!",
    queueLocked: "Signal sent • Waiting for host",
    buzzBtn: "ANSWER",
    buzzHint: "Press to send a signal to the host",
    prepBannerTitle: "TOURNAMENT • GAME SETUP",
    prepBannerSub: "Hotspot party mode • 4–12 players",
    rulesHeading: "GAME RULES & STRUCTURE",
    prepRules: [
      "The host reads the question aloud. Players press «ANSWER» — first to buzz answers.",
      "Correct answer: +5 pts. Wrong answer: -5 pts.",
      "If a player's score drops below 0, they are eliminated.",
      "4 rounds of 10 questions. All surviving players advance to Round 5.",
      "Round 5 (Final): 1 question! Secret bet from 1 pt to all-in. Highest final score wins."
    ],
    modifiersHeading: "MODIFIERS (RANDOM EVENTS)",
    connHeading: "ROOM CONNECTION",
    connText: "Host enables a Wi-Fi hotspot. Players join the network and enter the room.",
    roomCodeLabel: "ROOM CODE",
    connectedStatus: "Connected: 0 / 12 players (waiting for players...)",
    startBtn: "START TOURNAMENT",
    questionPrefix: "Question",
    inProgressBadge: "IN PROGRESS • QUESTION {n}",
    answerLabel: "CORRECT ANSWER",
    rosterHeading: "PLAYERS & SCORES",
    buzzedFirstLabel: "Buzzed first!",
    nextQBtn: "NEXT QUESTION",
    finishBtn: "Finish tournament",
    resetBuzzBtn: "Reset queue"
  },
  de: {
    hostRole: "Spielleiter",
    playerRole: "Spieler",
    playerBadge: "TURNIER • SPIELER",
    inGameStatus: "Spieler im Spiel",
    pointsPrefix: "Punkte:",
    queueOpen: "Buzzer offen • Als Erster drücken!",
    queueLocked: "Signal gesendet • Warte auf Spielleiter",
    buzzBtn: "ANTWORTEN",
    buzzHint: "Drücken, um dem Spielleiter ein Signal zu senden",
    prepBannerTitle: "TURNIER • SPIELVORBEREITUNG",
    prepBannerSub: "Hotspot-Modus • 4–12 Spieler",
    rulesHeading: "REGELN & SPIELSTRUKTUR",
    prepRules: [
      "Der Spielleiter liest die Frage vor. Spieler drücken «ANTWORTEN» — der Schnellste antwortet.",
      "Richtige Antwort: +5 Pkt. Falsche Antwort: -5 Pkt.",
      "Sinkt die Punktzahl unter 0, scheidet der Spieler aus.",
      "4 Runden mit je 10 Fragen. Alle verbleibenden Spieler erreichen Runde 5.",
      "Runde 5 (Finale): Nur 1 Frage! Geheimer Einsatz von 1 Pkt bis All-in. Höchste Punktzahl gewinnt."
    ],
    modifiersHeading: "MODIFIKATOREN (ZUFALLSEREIGNISSE)",
    connHeading: "RAUMVERBINDUNG",
    connText: "Der Spielleiter aktiviert einen WLAN-Hotspot. Spieler verbinden sich und treten dem Turnier bei.",
    roomCodeLabel: "RAUMCODE",
    connectedStatus: "Verbunden: 0 / 12 Spieler (warte auf Teilnehmer...)",
    startBtn: "TURNIER STARTEN",
    questionPrefix: "Frage",
    inProgressBadge: "LÄUFT • FRAGE {n}",
    answerLabel: "RICHTIGE ANTWORT",
    rosterHeading: "SPIELER & PUNKTE",
    buzzedFirstLabel: "Zuerst gebuzzert!",
    nextQBtn: "NÄCHSTE FRAGE",
    finishBtn: "Turnier beenden",
    resetBuzzBtn: "Warteschlange zurücksetzen"
  },
  fr: {
    hostRole: "Animateur",
    playerRole: "Joueur",
    playerBadge: "TOURNOI • JOUEUR",
    inGameStatus: "Joueur en jeu",
    pointsPrefix: "Points :",
    queueOpen: "Buzzer ouvert • Appuie en premier !",
    queueLocked: "Signal envoyé • En attente de l'animateur",
    buzzBtn: "RÉPONDRE",
    buzzHint: "Appuyez pour envoyer un signal à l'animateur",
    prepBannerTitle: "TOURNOI • PRÉPARATION",
    prepBannerSub: "Mode point d'accès • 4–12 joueurs",
    rulesHeading: "RÈGLES ET STRUCTURE DU JEU",
    prepRules: [
      "L'animateur lit la question à voix haute. Les joueurs appuient sur «RÉPONDRE» — le premier répond.",
      "Bonne réponse : +5 pts. Mauvaise réponse : -5 pts.",
      "Si le score passe sous 0, le joueur est éliminé.",
      "4 manches de 10 questions. Tous les joueurs survivants passent à la 5e manche.",
      "Manche 5 (Finale) : 1 seule question ! Mise secrète de 1 pt à tapis. Le plus haut score gagne."
    ],
    modifiersHeading: "MODIFICATEURS (ÉVÉNEMENTS ALÉATOIRES)",
    connHeading: "CONNEXION AU SALON",
    connText: "L'animateur active un point d'accès Wi-Fi. Les joueurs rejoignent le réseau et le tournoi.",
    roomCodeLabel: "CODE DU SALON",
    connectedStatus: "Connectés : 0 / 12 joueurs (en attente des joueurs...)",
    startBtn: "LANCER LE TOURNOI",
    questionPrefix: "Question",
    inProgressBadge: "EN COURS • QUESTION {n}",
    answerLabel: "BONNE RÉPONSE",
    rosterHeading: "JOUEURS ET SCORES",
    buzzedFirstLabel: "A buzzé en premier !",
    nextQBtn: "QUESTION SUIVANTE",
    finishBtn: "Terminer le tournoi",
    resetBuzzBtn: "Réinitialiser la file"
  },
  es: {
    hostRole: "Presentador",
    playerRole: "Jugador",
    playerBadge: "TORNEO • JUGADOR",
    inGameStatus: "Jugador en partida",
    pointsPrefix: "Puntos:",
    queueOpen: "Turno abierto • ¡Pulsa primero!",
    queueLocked: "Señal enviada • Esperando al presentador",
    buzzBtn: "RESPONDER",
    buzzHint: "Pulsa para enviar una señal al presentador",
    prepBannerTitle: "TORNEO • PREPARACIÓN",
    prepBannerSub: "Modo punto de acceso • 4–12 jugadores",
    rulesHeading: "REGLAS Y ESTRUCTURA",
    prepRules: [
      "El presentador lee la pregunta en voz alta. Los jugadores pulsan «RESPONDER» — responde el más rápido.",
      "Respuesta correcta: +5 pts. Respuesta incorrecta: -5 pts.",
      "Si los puntos bajan de 0, el jugador queda eliminado.",
      "4 rondas de 10 preguntas. Todos los supervivientes pasan a la 5.ª ronda.",
      "Ronda 5 (Final): ¡Solo 1 pregunta! Apuesta secreta de 1 pt hasta todo o nada. Gana quien tenga más puntos."
    ],
    modifiersHeading: "MODIFICADORES (EVENTOS ALEATORIOS)",
    connHeading: "CONEXIÓN A LA SALA",
    connText: "El presentador activa un punto Wi-Fi. Los jugadores se conectan y entran al torneo.",
    roomCodeLabel: "CÓDIGO DE SALA",
    connectedStatus: "Conectados: 0 / 12 jugadores (esperando jugadores...)",
    startBtn: "INICIAR TORNEO",
    questionPrefix: "Pregunta",
    inProgressBadge: "EN CURSO • PREGUNTA {n}",
    answerLabel: "RESPUESTA CORRECTA",
    rosterHeading: "JUGADORES Y PUNTOS",
    buzzedFirstLabel: "¡Pulsó primero!",
    nextQBtn: "SIGUIENTE PREGUNTA",
    finishBtn: "Finalizar torneo",
    resetBuzzBtn: "Reiniciar cola"
  }
};

const AVATARS = ["🧑🏻", "🧒🏽", "👩🏻", "🧑🏼", "👨🏻", "👩🏽"];

export function renderOfflineTournamentScreen({
  container,
  playerState,
  lang = "ru",
  onChangeLang,
  onOpenSettings,
  onBack
}) {
  if (!container) return;

  const t = TOURN_TEXTS[lang] || TOURN_TEXTS.ru;
  const roomCode = "CB-409";
  let stage = "prep"; // "prep" | "host_game" | "player_game"
  let role = "host"; // "host" | "player"
  let questionIndex = 2; // 0-based -> Вопрос 3 как на референсе
  let buzzedPlayerId = "p_self";
  let editingPlayerId = null;

  let players = [
    { id: "p_self", name: playerState?.nickname || "Киноман", score: 90, avatar: "🧑🏻", isSelf: true },
    { id: "p_2", name: "Дубль2", score: 60, avatar: "🧒🏽", isSelf: false },
    { id: "p_3", name: "Мария", score: 40, avatar: "👩🏻", isSelf: false },
    { id: "p_4", name: "Фильмофил", score: 30, avatar: "🧑🏼", isSelf: false }
  ];

  function getActiveModifier() {
    return MODIFIERS_POOL[(questionIndex + players.length) % MODIFIERS_POOL.length];
  }

  function switchRole(nextRole) {
    role = nextRole;
    editingPlayerId = null;
    if (stage !== "prep") {
      stage = nextRole === "host" ? "host_game" : "player_game";
    }
    draw();
  }

  function draw() {
    const qItem = TOURNAMENT_QUESTIONS[questionIndex % TOURNAMENT_QUESTIONS.length];
    const mod = getActiveModifier();
    const selfPlayer = players[0];
    const isBuzzedBySelf = buzzedPlayerId === selfPlayer.id;

    container.innerHTML = `
      <div class="cb-tourn-screen">
        ${renderHeader({
          lang,
          showBack: true,
          showLang: false,
          showSettings: true,
          backId: "cb-tourn-back",
          langId: "cb-tourn-lang",
          settingsId: "cb-tourn-settings",
          rightMetaHtml:
            stage !== "prep"
              ? `<span class="cb-panel-sub" style="font-weight:700;color:#c7ddd4;margin:0;text-align:right;">${t.questionPrefix}<br/>${questionIndex + 1} из 10</span>`
              : ""
        })}

        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
          <div class="cb-role-switch">
            <button type="button" class="cb-role-btn ${role === "host" ? "is-active" : ""}" id="cb-role-host">${t.hostRole}</button>
            <button type="button" class="cb-role-btn ${role === "player" ? "is-active" : ""}" id="cb-role-player">${t.playerRole}</button>
          </div>
          ${
            stage !== "prep"
              ? `<button type="button" class="cb-link-btn" id="cb-tourn-setup-link">${t.prepBannerTitle}</button>`
              : ""
          }
        </div>

        ${
          stage === "prep"
            ? `
              ${renderStoryBanner({
                title: t.prepBannerTitle,
                subtitle: t.prepBannerSub,
                badgeIcon: "🏆"
              })}

              <div class="cb-panel-card">
                <div class="cb-panel-title">📜 ${t.rulesHeading}</div>
                <ul class="cb-rules-list">
                  ${t.prepRules.map((rule) => `<li>${rule}</li>`).join("")}
                </ul>
              </div>

              <div class="cb-panel-card">
                <div class="cb-panel-title">✨ ${t.modifiersHeading}</div>
                <ul class="cb-rules-list">
                  <li>🟢 <b>Положительные модификаторы</b> (случайно на любом вопросе):
                    <br/>- Случайный бонус очков к правильному ответу
                    <br/>- Подсказка от ведущего
                    <br/>- Приблизительный ответ (засчитывается близкая версия)
                  </li>
                  <li>🔴 <b>Отрицательный модификатор</b> (всего один, выпадает случайно):
                    <br/>- Штраф: отнимает случайное количество очков
                  </li>
                </ul>
              </div>

              <div class="cb-panel-card">
                <div class="cb-panel-title">📶 ${t.connHeading}</div>
                <div class="cb-panel-sub" style="margin-top:6px;line-height:1.45;">
                  ${t.connText}
                </div>
                <div style="margin-top:10px;display:inline-block;padding:6px 12px;border-radius:10px;background:rgba(255,255,255,0.06);border:1px solid var(--border-subtle);font-size:12px;font-weight:800;letter-spacing:0.6px;color:#e6f4ee;">
                  ${t.roomCodeLabel}: ${roomCode}
                </div>
                <div class="cb-panel-sub" style="margin-top:10px;color:#4ade80;font-weight:700;">
                  ● ${t.connectedStatus}
                </div>
              </div>

              ${renderPrimaryButton({
                id: "cb-tourn-start",
                label: `▶ ${t.startBtn}`,
                variant: "primary"
              })}
            `
            : stage === "host_game"
              ? `
                <div class="cb-question-hero">
                  <div class="cb-question-hero__art" style="text-align:center;">
                    <span class="cb-question-hero__badge">${t.inProgressBadge.replace("{n}", questionIndex + 1)}</span>
                    <div class="cb-question-hero__text">${qItem.q}</div>
                    <div style="margin-top:14px;display:inline-flex;align-items:center;gap:6px;padding:7px 14px;border-radius:999px;background:rgba(22,101,52,0.55);border:1px solid var(--neon-green);color:#86efac;font-size:13px;font-weight:800;">
                      ✓ ${t.answerLabel}: ${qItem.answer}
                    </div>
                  </div>
                </div>

                <div class="cb-section">
                  <div class="cb-section__title">👥 ${t.rosterHeading}</div>
                  <div style="display:flex;flex-direction:column;gap:8px;">
                    ${players
                      .map((p, idx) => {
                        const isFirst = buzzedPlayerId === p.id;
                        const isEditing = editingPlayerId === p.id;
                        return `
                          <div class="cb-tourn-roster-row ${isFirst ? "is-active" : ""}">
                            <div style="display:flex;align-items:center;gap:10px;min-width:0;">
                              <span style="font-size:12px;font-weight:800;color:var(--text-muted);">#${idx + 1}</span>
                              <span class="cb-profile-avatar" style="width:36px;height:36px;font-size:18px;">${p.avatar || AVATARS[idx % AVATARS.length]}</span>
                              <div style="min-width:0;">
                                <div style="font-size:14px;font-weight:800;color:#ffffff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${p.name}</div>
                                ${
                                  isFirst
                                    ? `<div style="font-size:11px;font-weight:700;color:#4ade80;">● ${t.buzzedFirstLabel}</div>`
                                    : ""
                                }
                              </div>
                            </div>

                            <div style="display:flex;align-items:center;gap:6px;flex-shrink:0;">
                              ${
                                isEditing
                                  ? `
                                    <input type="number" class="alias-input" id="cb-score-input-${p.id}" value="${p.score}" style="width:74px;padding:5px 8px;font-size:13px;" />
                                    <button type="button" class="cb-play-inline-btn" style="padding:6px 10px;font-size:12px;" data-save-score="${p.id}">✓</button>
                                  `
                                  : `
                                    <span style="padding:5px 10px;border-radius:10px;background:rgba(255,255,255,0.06);border:1px solid var(--border-subtle);font-size:13px;font-weight:800;color:#ffffff;">
                                      ${p.score} pts
                                    </span>
                                    <button type="button" class="cb-gear-btn" style="width:30px;height:30px;font-size:13px;" data-edit-score="${p.id}" aria-label="Edit score">✎</button>
                                  `
                              }
                            </div>
                          </div>
                        `;
                      })
                      .join("")}
                  </div>
                </div>

                ${renderPrimaryButton({
                  id: "cb-tourn-next",
                  label: `▶ ${t.nextQBtn}`,
                  variant: "primary"
                })}
                <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
                  ${renderPrimaryButton({
                    id: "cb-tourn-reset-buzz",
                    label: t.resetBuzzBtn,
                    variant: "secondary"
                  })}
                  ${renderPrimaryButton({
                    id: "cb-tourn-finish",
                    label: t.finishBtn,
                    variant: "secondary"
                  })}
                </div>
              `
              : `
                <div class="cb-tourn-player-card">
                  <div class="cb-tourn-player-card__top">
                    <div style="display:flex;align-items:center;gap:12px;">
                      <span class="cb-profile-avatar">${selfPlayer.avatar || "🧑🏻"}</span>
                      <div>
                        <div class="cb-profile-name">${selfPlayer.name}</div>
                        <div class="cb-tourn-player-card__pts">${t.pointsPrefix} ${selfPlayer.score} pts</div>
                      </div>
                    </div>
                    <span class="cb-tourn-status-pill">
                      <span class="cb-status-dot"></span>
                      <span>${t.inGameStatus}</span>
                    </span>
                  </div>
                  <div class="cb-tourn-player-card__mode">${t.playerBadge} • ${mod.label}</div>
                </div>

                <div class="cb-tourn-queue-banner ${isBuzzedBySelf ? "is-locked" : ""}">
                  <span class="cb-status-dot"></span>
                  <span>${isBuzzedBySelf ? t.queueLocked : t.queueOpen}</span>
                </div>

                <div class="cb-tourn-buzzer-wrap">
                  <button
                    type="button"
                    class="cb-tourn-big-buzzer ${isBuzzedBySelf ? "is-buzzed" : ""}"
                    id="cb-tourn-buzz"
                    ${buzzedPlayerId && !isBuzzedBySelf ? "disabled" : ""}
                  >
                    <span class="cb-tourn-big-buzzer__tri">▶</span>
                    <span>${t.buzzBtn}</span>
                  </button>
                  <div class="cb-panel-sub" style="text-align:center;margin-top:12px;">${t.buzzHint}</div>
                </div>
              `
        }

        <div class="cb-footer-powered">Powered by Netlify</div>
      </div>
    `;

    bindHeader({
      container,
      backId: "cb-tourn-back",
      langId: "cb-tourn-lang",
      settingsId: "cb-tourn-settings",
      onBack,
      onChangeLang,
      onOpenSettings
    });

    container.querySelector("#cb-role-host")?.addEventListener("click", () => switchRole("host"));
    container.querySelector("#cb-role-player")?.addEventListener("click", () => switchRole("player"));

    container.querySelector("#cb-tourn-setup-link")?.addEventListener("click", () => {
      stage = "prep";
      editingPlayerId = null;
      draw();
    });

    container.querySelector("#cb-tourn-start")?.addEventListener("click", () => {
      stage = role === "player" ? "player_game" : "host_game";
      buzzedPlayerId = role === "host" ? players[0]?.id || null : null;
      editingPlayerId = null;
      draw();
    });

    container.querySelectorAll("[data-edit-score]").forEach((btn) => {
      btn.addEventListener("click", () => {
        editingPlayerId = btn.dataset.editScore;
        draw();
      });
    });

    container.querySelectorAll("[data-save-score]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const pid = btn.dataset.saveScore;
        const input = container.querySelector(`#cb-score-input-${pid}`);
        const nextVal = Number(input?.value);
        if (Number.isFinite(nextVal)) {
          players = players.map((p) => (p.id === pid ? { ...p, score: nextVal } : p));
        }
        editingPlayerId = null;
        draw();
      });
    });

    container.querySelector("#cb-tourn-buzz")?.addEventListener("click", () => {
      if (!buzzedPlayerId) {
        buzzedPlayerId = selfPlayer.id;
        draw();
      }
    });

    container.querySelector("#cb-tourn-reset-buzz")?.addEventListener("click", () => {
      buzzedPlayerId = null;
      draw();
    });

    container.querySelector("#cb-tourn-next")?.addEventListener("click", () => {
      questionIndex += 1;
      buzzedPlayerId = players[questionIndex % players.length]?.id || null;
      editingPlayerId = null;
      draw();
    });

    container.querySelector("#cb-tourn-finish")?.addEventListener("click", () => {
      stage = "prep";
      questionIndex = 0;
      buzzedPlayerId = null;
      editingPlayerId = null;
      draw();
    });
  }

  draw();
}