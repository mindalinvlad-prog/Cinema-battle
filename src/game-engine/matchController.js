export function createMatchController({
  modeId = "solo",
  deck = [],
  roundTimeSec = 15,
  basePoints = 100,
  speedBonusMax = 50,
  onStateChange = null,
  onTick = null,
  onMatchEnd = null
} = {}) {
  const safeDeck = Array.isArray(deck) ? deck : [];
  const totalRounds = safeDeck.length;
  const durationMs = Math.max(1, Number(roundTimeSec) || 15) * 1000;

  let status = "idle"; // "idle" | "playing" | "paused" | "finished"
  let currentIndex = 0;
  let score = 0;
  let correctCount = 0;
  let wrongCount = 0;
  let timeoutCount = 0;
  let remainingMs = durationMs;
  let questionStartedAt = null;
  let timerId = null;
  const history = [];

  function getCurrentItem() {
    return status === "playing" || status === "paused" ? safeDeck[currentIndex] || null : null;
  }

  function getSnapshot() {
    return {
      modeId,
      status,
      round: currentIndex + 1,
      totalRounds,
      score,
      correctCount,
      wrongCount,
      timeoutCount,
      remainingSec: Math.ceil(remainingMs / 1000),
      remainingMs,
      currentItem: getCurrentItem(),
      history: [...history]
    };
  }

  function clearTimer() {
    if (timerId !== null) {
      clearInterval(timerId);
      timerId = null;
    }
  }

  function emitState() {
    if (typeof onStateChange === "function") {
      onStateChange(getSnapshot());
    }
  }

  function finishMatch() {
    clearTimer();
    status = "finished";
    questionStartedAt = null;
    remainingMs = 0;
    const summary = {
      modeId,
      totalRounds,
      score,
      correctCount,
      wrongCount,
      timeoutCount,
      history: [...history]
    };
    emitState();
    if (typeof onMatchEnd === "function") {
      onMatchEnd(summary);
    }
    return summary;
  }

  function advanceOrFinish() {
    clearTimer();
    if (currentIndex + 1 < totalRounds) {
      currentIndex += 1;
      remainingMs = durationMs;
      questionStartedAt = Date.now();
      startTimer();
      emitState();
    } else {
      finishMatch();
    }
  }

  function handleTimeout() {
    const item = safeDeck[currentIndex] || null;
    timeoutCount += 1;
    history.push({
      round: currentIndex + 1,
      itemId: item?.id ?? null,
      result: "timeout",
      pointsEarned: 0
    });
    advanceOrFinish();
  }

  function startTimer() {
    clearTimer();
    timerId = setInterval(() => {
      if (status !== "playing") return;
      const elapsed = questionStartedAt ? Date.now() - questionStartedAt : 0;
      remainingMs = Math.max(0, durationMs - elapsed);

      if (typeof onTick === "function") {
        onTick({
          remainingMs,
          remainingSec: Math.ceil(remainingMs / 1000)
        });
      }

      if (remainingMs <= 0) {
        handleTimeout();
      }
    }, 100);
  }

  function start() {
    if (totalRounds === 0) {
      return finishMatch();
    }
    clearTimer();
    currentIndex = 0;
    score = 0;
    correctCount = 0;
    wrongCount = 0;
    timeoutCount = 0;
    remainingMs = durationMs;
    history.length = 0;
    status = "playing";
    questionStartedAt = Date.now();
    startTimer();
    emitState();
    return getSnapshot();
  }

  function pause() {
    if (status !== "playing") return getSnapshot();
    const elapsed = questionStartedAt ? Date.now() - questionStartedAt : 0;
    remainingMs = Math.max(0, remainingMs - elapsed);
    questionStartedAt = null;
    status = "paused";
    clearTimer();
    emitState();
    return getSnapshot();
  }

  function resume() {
    if (status !== "paused") return getSnapshot();
    status = "playing";
    questionStartedAt = Date.now() - (durationMs - remainingMs);
    startTimer();
    emitState();
    return getSnapshot();
  }

  function submitAnswer(isCorrect, penaltyPoints = 0) {
    if (status !== "playing") return getSnapshot();
    const item = safeDeck[currentIndex] || null;
    const elapsedMs = questionStartedAt ? Math.min(durationMs, Date.now() - questionStartedAt) : durationMs;
    const speedRatio = Math.max(0, 1 - elapsedMs / durationMs);

    let pointsEarned = 0;
    let result = "wrong";

    if (isCorrect) {
      result = "correct";
      correctCount += 1;
      pointsEarned = Math.round(basePoints + speedBonusMax * speedRatio);
      score += pointsEarned;
    } else {
      wrongCount += 1;
      pointsEarned = -Math.abs(Number(penaltyPoints) || 0);
      score = Math.max(0, score + pointsEarned);
    }

    history.push({
      round: currentIndex + 1,
      itemId: item?.id ?? null,
      result,
      pointsEarned,
      elapsedMs
    });

    advanceOrFinish();
    return getSnapshot();
  }

  function destroy() {
    clearTimer();
    status = "idle";
  }

  return {
    start,
    pause,
    resume,
    submitAnswer,
    getSnapshot,
    destroy
  };
}