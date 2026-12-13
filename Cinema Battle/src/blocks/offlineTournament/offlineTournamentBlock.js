export function renderOfflineTournamentBlock({
  container,
  playerState = {},
  lang = "ru",
  onBack,
  onOpenSettings
}) {
  if (!container) return;

  const selfNick = playerState?.nickname || "Player_01";
  let role = "host"; // "host" | "player"
  let stage = "prep"; // "prep" | "live"
  let buzzQueue = [];

  let players = [
    { id: "p_self", name: selfNick, score: 0, isSelf: true },
    { id: "p_2", name: "Player_02", score: 0, isSelf: false },
    { id: "p_3", name: "Player_03", score: 0, isSelf: false },
    { id: "p_4", name: "Player_04", score: 0, isSelf: false }
  ];

  function adjustScore(id, delta) {
    players = players.map((p) => (p.id === id ? { ...p, score: Math.max(0, p.score + delta) } : p));
    draw();
  }

  function pushBuzz(id) {
    if (!buzzQueue.includes(id)) {
      buzzQueue = [...buzzQueue, id];
    }
    draw();
  }

  function clearBuzz() {
    buzzQueue = [];
    draw();
  }

  function draw() {
    const sorted = [...players].sort((a, b) => b.score - a.score);

    container.innerHTML = `
      <div class="cb-tourn-block">
        <div class="cb-top-bar">
          <button type="button" class="cb-back-btn" id="cb-tb-back">←</button>
          <div class="cb-tourn-role-switch">
            <button type="button" class="cb-tourn-role-btn ${role === "host" ? "is-active" : ""}" data-role="host">Host</button>
            <button type="button" class="cb-tourn-role-btn ${role === "player" ? "is-active" : ""}" data-role="player">Player</button>
          </div>
          <button type="button" class="cb-gear-btn" id="cb-tb-settings">⚙</button>
        </div>

        ${
          stage === "prep"
            ? `
              <div class="cb-tourn-card">
                <div class="cb-tourn-title">🏆 LAN / Hotspot Party Tournament</div>
                <div class="cb-tourn-sub">${players.length} players • Local table / hotspot</div>
                <ul class="cb-tourn-rules">
                  <li>Players press buzz when they know the answer.</li>
                  <li>Host awards +1 or deducts -1 point in order of buzz.</li>
                  <li>Highest score after all rounds wins the tournament.</li>
                </ul>
              </div>

              <div class="cb-tourn-card">
                <div class="cb-tourn-title">Roster (${players.length})</div>
                <div class="cb-tourn-roster">
                  ${players
                    .map(
                      (p) => `
                        <div class="cb-tourn-row">
                          <div>
                            <div style="font-size:13px;font-weight:800;">${p.name}</div>
                            <div class="cb-tourn-sub">${p.score} pts</div>
                          </div>
                          ${
                            role === "host"
                              ? `
                                <div class="cb-tourn-pts-ctrl">
                                  <button type="button" class="cb-tourn-step" data-delta="-1" data-id="${p.id}">−</button>
                                  <span class="cb-tourn-pts-val">${p.score}</span>
                                  <button type="button" class="cb-tourn-step" data-delta="1" data-id="${p.id}">+</button>
                                </div>
                              `
                              : `<span style="font-size:13px;font-weight:800;color:#fde047;">★ ${p.score}</span>`
                          }
                        </div>
                      `
                    )
                    .join("")}
                </div>
              </div>

              <button type="button" class="cb-primary-btn" id="cb-tb-start">▶ Start Tournament</button>
            `
            : `
              <div class="cb-tourn-card">
                <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
                  <div class="cb-tourn-title">Buzz Queue (${buzzQueue.length})</div>
                  ${
                    role === "host"
                      ? `<button type="button" class="cb-link-btn" id="cb-tb-clear-buzz">Reset Buzz</button>`
                      : ""
                  }
                </div>
                <div class="cb-tourn-sub">
                  ${
                    buzzQueue.length > 0
                      ? buzzQueue
                          .map((id, idx) => `#${idx + 1} ${players.find((x) => x.id === id)?.name || id}`)
                          .join(" • ")
                      : "Waiting for buzz..."
                  }
                </div>
              </div>

              ${
                role === "player"
                  ? `<button type="button" class="cb-tourn-buzzer-btn" id="cb-tb-self-buzz">🔔 BUZZ (${selfNick})</button>`
                  : ""
              }

              <div class="cb-tourn-card">
                <div class="cb-tourn-title">Scoreboard</div>
                <div class="cb-tourn-roster">
                  ${sorted
                    .map((p, idx) => {
                      const buzzPos = buzzQueue.indexOf(p.id);
                      return `
                        <div class="cb-tourn-row ${buzzPos >= 0 ? "is-buzzed" : ""}">
                          <div>
                            <div style="font-size:13px;font-weight:800;">#${idx + 1} ${p.name}</div>
                            <div class="cb-tourn-sub">${buzzPos >= 0 ? `Buzzed #${buzzPos + 1}` : "Ready"}</div>
                          </div>
                          <div class="cb-tourn-pts-ctrl">
                            ${
                              role === "host"
                                ? `<button type="button" class="cb-tourn-step" data-delta="-1" data-id="${p.id}">−</button>`
                                : ""
                            }
                            <span class="cb-tourn-pts-val">${p.score}</span>
                            ${
                              role === "host"
                                ? `<button type="button" class="cb-tourn-step" data-delta="1" data-id="${p.id}">+</button>`
                                : ""
                            }
                          </div>
                        </div>
                      `;
                    })
                    .join("")}
                </div>
              </div>

              <button type="button" class="cb-secondary-action" id="cb-tb-to-prep">← Back to Setup</button>
            `
        }
      </div>
    `;

    container.querySelector("#cb-tb-back")?.addEventListener("click", () => {
      if (typeof onBack === "function") onBack();
    });
    container.querySelector("#cb-tb-settings")?.addEventListener("click", () => {
      if (typeof onOpenSettings === "function") onOpenSettings();
    });
    container.querySelectorAll("[data-role]").forEach((btn) => {
      btn.addEventListener("click", () => {
        role = btn.dataset.role;
        draw();
      });
    });
    container.querySelectorAll("[data-delta]").forEach((btn) => {
      btn.addEventListener("click", () => {
        adjustScore(btn.dataset.id, Number(btn.dataset.delta));
      });
    });
    container.querySelector("#cb-tb-start")?.addEventListener("click", () => {
      buzzQueue = [];
      stage = "live";
      draw();
    });
    container.querySelector("#cb-tb-to-prep")?.addEventListener("click", () => {
      stage = "prep";
      draw();
    });
    container.querySelector("#cb-tb-clear-buzz")?.addEventListener("click", clearBuzz);
    container.querySelector("#cb-tb-self-buzz")?.addEventListener("click", () => pushBuzz("p_self"));
  }

  draw();
}