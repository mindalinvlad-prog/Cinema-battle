const DEFAULT_PLAYERS = [
  { id: "p1", name: "Игрок 1", points: 0 },
  { id: "p2", name: "Игрок 2", points: 0 },
  { id: "p3", name: "Игрок 3", points: 0 }
];

export function renderOfflineTournamentBlock({
  container,
  players: initialPlayers,
  onBack,
  onOpenSettings
} = {}) {
  if (!container) return;

  let role = "host"; // "host" | "player"
  let activePlayerIdx = 0;
  let buzzedPlayerId = null;
  let players =
    Array.isArray(initialPlayers) && initialPlayers.length > 0
      ? initialPlayers.map((p, idx) => ({
          id: p.id || `p_${idx + 1}`,
          name: p.name || `Игрок ${idx + 1}`,
          points: Number(p.points) || 0
        }))
      : DEFAULT_PLAYERS.map((p) => ({ ...p }));

  function adjustPoints(playerId, delta) {
    players = players.map((p) =>
      p.id === playerId ? { ...p, points: Math.max(0, p.points + delta) } : p
    );
    draw();
  }

  function triggerBuzz(playerId) {
    buzzedPlayerId = buzzedPlayerId === playerId ? null : playerId;
    draw();
  }

  function draw() {
    const activePlayer = players[activePlayerIdx] || players[0];

    const rosterHtml = players
      .map((p) => {
        const isBuzzed = buzzedPlayerId === p.id;
        return `
          <div class="cb-tourn-row ${isBuzzed ? "is-buzzed" : ""}">
            <div>
              <div class="cb-tourn-title">${p.name} ${isBuzzed ? "🔔" : ""}</div>
              <div class="cb-tourn-sub">${isBuzzed ? "Нажал баззер первым" : "Ожидает раунд"}</div>
            </div>
            <div class="cb-tourn-pts-ctrl">
              <button type="button" class="cb-tourn-step" data-pts-dec="${p.id}" aria-label="Минус очко">−</button>
              <span class="cb-tourn-pts-val">${p.points}</span>
              <button type="button" class="cb-tourn-step" data-pts-inc="${p.id}" aria-label="Плюс очко">+</button>
            </div>
          </div>
        `;
      })
      .join("");

    container.innerHTML = `
      <div class="cb-tourn-block">
        <div class="cb-top-bar">
          <button type="button" class="cb-back-btn" id="cb-tb-back">←</button>
          <div class="cb-tourn-role-switch" role="group" aria-label="Роль">
            <button
              type="button"
              class="cb-tourn-role-btn ${role === "host" ? "is-active" : ""}"
              data-tourn-role="host"
            >
              Ведущий
            </button>
            <button
              type="button"
              class="cb-tourn-role-btn ${role === "player" ? "is-active" : ""}"
              data-tourn-role="player"
            >
              Игрок
            </button>
          </div>
          <button type="button" class="cb-gear-btn" id="cb-tb-settings">⚙</button>
        </div>

        <div class="cb-tourn-card">
          <div class="cb-tourn-title">🏅 Вечеринка на одном экране</div>
          <div class="cb-tourn-sub">
            ${
              role === "host"
                ? "Режим ведущего: начисляйте очки и следите за сигналом баззера."
                : `Режим игрока (${activePlayer.name}): жмите баззер при ответе.`
            }
          </div>
          <ul class="cb-tourn-rules">
            <li>Первый нажавший баззер подсвечивается в списке игроков.</li>
            <li>Ведущий добавляет или снимает очки кнопками «+» и «−».</li>
            <li>Повторное нажатие на активный баззер сбрасывает сигнал.</li>
          </ul>
        </div>

        <button
          type="button"
          class="cb-tourn-buzzer-btn"
          id="cb-tb-buzzer"
        >
          ${buzzedPlayerId === activePlayer.id ? "🔔 БАЗЗЕР АКТИВЕН — СБРОСИТЬ" : `⚡ БАЗЗЕР (${activePlayer.name})`}
        </button>

        <div class="cb-tourn-card">
          <div class="cb-tourn-title">Счёт игроков</div>
          <div class="cb-tourn-roster">
            ${rosterHtml}
          </div>
        </div>
      </div>
    `;

    container.querySelector("#cb-tb-back")?.addEventListener("click", () => {
      if (typeof onBack === "function") onBack();
    });

    container.querySelector("#cb-tb-settings")?.addEventListener("click", () => {
      if (typeof onOpenSettings === "function") onOpenSettings();
    });

    container.querySelectorAll("[data-tourn-role]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const nextRole = btn.getAttribute("data-tourn-role");
        if (nextRole === "host" || nextRole === "player") {
          role = nextRole;
          draw();
        }
      });
    });

    container.querySelector("#cb-tb-buzzer")?.addEventListener("click", () => {
      triggerBuzz(activePlayer.id);
    });

    container.querySelectorAll("[data-pts-dec]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-pts-dec");
        if (id) adjustPoints(id, -1);
      });
    });

    container.querySelectorAll("[data-pts-inc]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-pts-inc");
        if (id) adjustPoints(id, 1);
      });
    });
  }

  draw();
}