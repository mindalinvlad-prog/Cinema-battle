export const CAMPAIGN_STORIES = [
  {
    id: "story_1_cosmos",
    index: 1,
    title: {
      ru: "История 1 • Межзвёздная сага",
      uk: "Історія 1 • Міжзоряна сага",
      pl: "Historia 1 • Saga międzygwiezdna",
      en: "Story 1 • Interstellar Saga",
      de: "Geschichte 1 • Interstellare Saga",
      fr: "Histoire 1 • Saga interstellaire",
      es: "Historia 1 • Saga interestelar"
    },
    subtitle: {
      ru: "10 уровней истории • Космические вселенные",
      uk: "10 рівнів історії • Космічні всесвіти",
      pl: "10 poziomów historii • Kosmiczne uniwersa",
      en: "10 story levels • Space universes",
      de: "10 Geschichtslevel • Weltraum-Universen",
      fr: "10 niveaux d'histoire • Univers spatiaux",
      es: "10 niveles de historia • Universos espaciales"
    },
    universeTag: {
      ru: "КОСМИЧЕСКАЯ ФРАНШИЗА",
      uk: "КОСМІЧНА ФРАНШИЗА",
      pl: "FRANCZYZA KOSMICZNA",
      en: "SPACE FRANCHISE",
      de: "WELTRAUM-FRANCHISE",
      fr: "FRANCHISE SPATIALE",
      es: "FRANQUICIA ESPACIAL"
    }
  },
  {
    id: "story_2_animation",
    index: 2,
    title: {
      ru: "История 2 • Сказочная анимация",
      uk: "Історія 2 • Казкова анімація",
      pl: "Historia 2 • Bajkowa animacja",
      en: "Story 2 • Fairytale Animation",
      de: "Geschichte 2 • Märchenhafte Animation",
      fr: "Histoire 2 • Animation féerique",
      es: "Historia 2 • Animación de cuento"
    },
    subtitle: {
      ru: "10 уровней истории • Миры мультфильмов",
      uk: "10 рівнів історії • Світи мультфільмів",
      pl: "10 poziomów historii • Światy animacji",
      en: "10 story levels • Animated worlds",
      de: "10 Geschichtslevel • Animationswelten",
      fr: "10 niveaux d'histoire • Mondes animés",
      es: "10 niveles de historia • Mundos animados"
    },
    universeTag: {
      ru: "АНИМАЦИОННАЯ ВСЕЛЕННАЯ",
      uk: "АНІМАЦІЙНИЙ ВСЕСВІТ",
      pl: "UNIWERSUM ANIMACJI",
      en: "ANIMATION UNIVERSE",
      de: "ANIMATIONS-UNIVERSUM",
      fr: "UNIVERS D'ANIMATION",
      es: "UNIVERSO DE ANIMACIÓN"
    }
  },
  {
    id: "story_3_series",
    index: 3,
    title: {
      ru: "История 3 • Тайны сериалов",
      uk: "Історія 3 • Таємниці серіалів",
      pl: "Historia 3 • Tajemnice seriali",
      en: "Story 3 • Series Mysteries",
      de: "Geschichte 3 • Seriengeheimnisse",
      fr: "Histoire 3 • Mystères de séries",
      es: "Historia 3 • Misterios de series"
    },
    subtitle: {
      ru: "10 уровней истории • Культовые сезоны",
      uk: "10 рівнів історії • Культові сезони",
      pl: "10 poziomów historii • Kultowe sezony",
      en: "10 story levels • Iconic seasons",
      de: "10 Geschichtslevel • Kultige Staffeln",
      fr: "10 niveaux d'histoire • Saisons cultes",
      es: "10 niveles de historia • Temporadas de culto"
    },
    universeTag: {
      ru: "СЕРИАЛЬНАЯ ВСЕЛЕННАЯ",
      uk: "СЕРІАЛЬНИЙ ВСЕСВІТ",
      pl: "UNIWERSUM SERIALOWE",
      en: "SERIES UNIVERSE",
      de: "SERIEN-UNIVERSUM",
      fr: "UNIVERS DE SÉRIES",
      es: "UNIVERSO DE SERIES"
    }
  }
];

const QUESTION_TEMPLATES = [
  {
    q: {
      ru: "Какой элемент чаще всего запускает главный конфликт в этой вселенной?",
      uk: "Який елемент найчастіше запускає головний конфлікт у цьому всесвіті?",
      pl: "Jaki element najczęściej uruchamia główny konflikt w tym uniwersum?",
      en: "Which element most often triggers the main conflict in this universe?",
      de: "Welches Element löst in diesem Universum meist den Hauptkonflikt aus?",
      fr: "Quel élément déclenche le plus souvent le conflit principal dans cet univers ?",
      es: "¿Qué elemento suele desencadenar el conflicto principal en este universo?"
    },
    options: {
      ru: ["Древний артефакт или тайный код", "Обычный городской светофор", "Почтовая марка", "Кухонный таймер"],
      uk: ["Давній артефакт або таємний код", "Звичайний міський світлофор", "Поштова марка", "Кухонний таймер"],
      pl: ["Starożytny artefakt lub tajny kod", "Zwykłe światła drogowe", "Znaczek pocztowy", "Minutnik kuchenny"],
      en: ["Ancient artifact or secret code", "Ordinary city traffic light", "Postage stamp", "Kitchen timer"],
      de: ["Antikes Artefakt oder Geheimcode", "Gewöhnliche Ampel", "Briefmarke", "Küchentimer"],
      fr: ["Artefact ancien ou code secret", "Feu tricolore ordinaire", "Timbre postal", "Minuteur de cuisine"],
      es: ["Artefacto antiguo o código secreto", "Semáforo urbano común", "Sello postal", "Temporizador de cocina"]
    },
    correctIndex: 0
  },
  {
    q: {
      ru: "Как обычно развивается переломный момент второго акта в подобных историях?",
      uk: "Як зазвичай розвивається переломний момент другого акту в подібних історіях?",
      pl: "Jak zwykle rozwija się punkt zwrotny drugiego aktu w takich historiach?",
      en: "How does the second-act turning point usually unfold in such stories?",
      de: "Wie entwickelt sich der Wendepunkt des zweiten Akts in solchen Geschichten?",
      fr: "Comment se déroule généralement le tournant du deuxième acte dans ces histoires ?",
      es: "¿Cómo suele desarrollarse el giro del segundo acto en este tipo de historias?"
    },
    options: {
      ru: ["Неожиданный союзник меняет расклад сил", "Персонажи забывают цель пути", "Сюжет возвращается к титрам", "Все герои уходят в отпуск"],
      uk: ["Несподіваний союзник змінює розклад сил", "Персонажі забувають мету шляху", "Сюжет повертається до титрів", "Усі герої йдуть у відпустку"],
      pl: ["Nieoczekiwany sojusznik zmienia układ sił", "Bohaterowie zapominają cel", "Fabuła wraca do napisów", "Wszyscy idą na urlop"],
      en: ["An unexpected ally shifts the balance", "Characters forget their goal", "Plot jumps to credits", "Everyone goes on vacation"],
      de: ["Ein unerwarteter Verbündeter ändert die Lage", "Figuren vergessen ihr Ziel", "Handlung springt zum Abspann", "Alle gehen in Urlaub"],
      fr: ["Un allié inattendu change la donne", "Les personnages oublient leur but", "L'intrigue passe au générique", "Tout le monde part en vacances"],
      es: ["Un aliado inesperado cambia el equilibrio", "Los personajes olvidan su meta", "La trama salta a los créditos", "Todos se van de vacaciones"]
    },
    correctIndex: 0
  },
  {
    q: {
      ru: "Какая деталь помогает зрителям узнать мир с первых кадров?",
      uk: "Яка деталь допомагає глядачам упізнати світ із перших кадрів?",
      pl: "Jaki detal pomaga widzom rozpoznać świat od pierwszych ujęć?",
      en: "What detail helps viewers recognize the world from the opening shots?",
      de: "Welches Detail lässt Zuschauer die Welt ab den ersten Szenen erkennen?",
      fr: "Quel détail aide à reconnaître l'univers dès les premières scènes ?",
      es: "¿Qué detalle permite reconocer el mundo desde las primeras escenas?"
    },
    options: {
      ru: ["Фирменный визуальный стиль и музыкальная тема", "Случайный номер телефона на стене", "Пустой экран без звука", "Список титров в начале"],
      uk: ["Фірмовий візуальний стиль і музична тема", "Випадковий номер телефону на стіні", "Порожній екран без звуку", "Список титрів на початку"],
      pl: ["Charakterystyczny styl wizualny i motyw muzyczny", "Losowy numer na ścianie", "Pusty ekran bez dźwięku", "Napisy końcowe na początku"],
      en: ["Signature visual style and musical theme", "Random phone number on a wall", "Blank silent screen", "End credits at the start"],
      de: ["Markanter Stil und musikalisches Thema", "Zufällige Nummer an der Wand", "Leerer Bildschirm ohne Ton", "Abspann am Anfang"],
      fr: ["Style visuel signature et thème musical", "Numéro aléatoire sur un mur", "Écran vide sans son", "Générique de fin au début"],
      es: ["Estilo visual distintivo y tema musical", "Número aleatorio en una pared", "Pantalla vacía sin sonido", "Créditos finales al inicio"]
    },
    correctIndex: 0
  },
  {
    q: {
      ru: "Что проверяет знание всей франшизы, а не только одной серии?",
      uk: "Що перевіряє знання всієї франшизи, а не лише однієї серії?",
      pl: "Co sprawdza znajomość całej franczyzy, a nie tylko jednego odcinka?",
      en: "What tests knowledge of the whole franchise rather than a single episode?",
      de: "Was prüft das Wissen über das gesamte Franchise statt nur einer Folge?",
      fr: "Qu'est-ce qui teste la connaissance de toute la franchise plutôt que d'un épisode ?",
      es: "¿Qué evalúa el conocimiento de toda la franquicia y no solo de un episodio?"
    },
    options: {
      ru: ["Связь событий и персонажей между частями", "Цвет обложки пульта дистанционного управления", "Длительность рекламной паузы", "Порядок кнопок на клавиатуре"],
      uk: ["Зв'язок подій і персонажів між частинами", "Колір пульта дистанційного керування", "Тривалість рекламної паузи", "Порядок клавіш на клавіатурі"],
      pl: ["Powiązania wydarzeń i postaci między częściami", "Kolor pilota do telewizora", "Długość przerwy reklamowej", "Układ klawiszy na klawiaturze"],
      en: ["Connections of events and characters across entries", "Remote control color", "Commercial break length", "Keyboard layout"],
      de: ["Zusammenhänge zwischen den Teilen", "Farbe der Fernbedienung", "Dauer der Werbepause", "Tastaturlayout"],
      fr: ["Liens entre les volets de la saga", "Couleur de la télécommande", "Durée de la coupure pub", "Disposition du clavier"],
      es: ["Conexiones entre entregas de la saga", "Color del control remoto", "Duración de la pausa comercial", "Disposición del teclado"]
    },
    correctIndex: 0
  },
  {
    q: {
      ru: "Какое условие необходимо для перехода на следующую историю после прохождения всех 10 уровней?",
      uk: "Яка умова потрібна для переходу до наступної історії після проходження всіх 10 рівнів?",
      pl: "Jaki warunek trzeba spełnić, aby przejść do kolejnej historii po 10 poziomach?",
      en: "What condition is required to advance to the next story after all 10 levels?",
      de: "Welche Bedingung gilt für den Wechsel zur nächsten Geschichte nach 10 Leveln?",
      fr: "Quelle condition faut-il remplir pour passer à l'histoire suivante après 10 niveaux ?",
      es: "¿Qué condición se necesita para pasar a la siguiente historia tras 10 niveles?"
    },
    options: {
      ru: ["Минимум 1 оскар на каждом из 10 уровней", "Ровно 0 очков на всех уровнях", "Пропуск всех пяти вопросов", "Отключение звука в настройках"],
      uk: ["Мінімум 1 оскар на кожному з 10 рівнів", "Рівно 0 очок на всіх рівнях", "Пропуск усіх п'яти запитань", "Вимкнення звуку в налаштуваннях"],
      pl: ["Minimum 1 Oscar na każdym z 10 poziomów", "Dokładnie 0 punktów na każdym poziomie", "Pominięcie wszystkich pięciu pytań", "Wyłączenie dźwięku"],
      en: ["At least 1 Oscar on every single one of the 10 levels", "Zero points on all levels", "Skipping all five questions", "Muting sound in settings"],
      de: ["Mindestens 1 Oscar auf jedem der 10 Level", "Null Punkte in allen Leveln", "Alle fünf Fragen überspringen", "Ton stummschalten"],
      fr: ["Au moins 1 Oscar sur chacun des 10 niveaux", "Zéro point à chaque niveau", "Passer les cinq questions", "Couper le son"],
      es: ["Al menos 1 Óscar en cada uno de los 10 niveles", "Cero puntos en todos los niveles", "Saltar las cinco preguntas", "Silenciar el audio"]
    },
    correctIndex: 0
  }
];

function deterministicShuffle(list, seed) {
  const arr = [...list];
  let s = seed * 9301 + 49297;
  for (let i = arr.length - 1; i > 0; i -= 1) {
    s = (s * 9301 + 49297) % 233280;
    const j = Math.floor((s / 233280) * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function getStoryById(storyId) {
  return CAMPAIGN_STORIES.find((s) => s.id === storyId) || CAMPAIGN_STORIES[0];
}

export function isStoryUnlocked(storyIndex, playerState, totalLevels = 10) {
  if (storyIndex <= 0) return true;
  const prevStory = CAMPAIGN_STORIES[storyIndex - 1];
  if (!prevStory) return true;
  const levelsMap = playerState?.campaignProgress?.[prevStory.id]?.levels || {};
  return Array.from({ length: totalLevels }, (_, idx) => idx).every(
    (idx) => (Number(levelsMap[idx]?.oscars) || 0) >= 1
  );
}

export function getStoryOscarsSummary(storyId, playerState, totalLevels = 10) {
  const levelsMap = playerState?.campaignProgress?.[storyId]?.levels || {};
  let totalOscars = 0;
  let passedLevels = 0;
  for (let i = 0; i < totalLevels; i += 1) {
    const osc = Math.max(0, Math.min(3, Number(levelsMap[i]?.oscars) || 0));
    totalOscars += osc;
    if (osc >= 1) passedLevels += 1;
  }
  return {
    totalOscars,
    maxOscars: totalLevels * 3,
    passedLevels,
    totalLevels,
    canAdvanceNextStory: passedLevels >= totalLevels
  };
}

export function buildLevelQuestions(storyId, levelIndex, lang = "ru") {
  const story = getStoryById(storyId);
  const safeLang = ["ru", "uk", "pl", "en", "de", "fr", "es"].includes(lang) ? lang : "ru";
  const universeLabel = story.universeTag[safeLang] || story.universeTag.ru;
  const storyTitle = story.title[safeLang] || story.title.ru;

  return QUESTION_TEMPLATES.map((tpl, qIdx) => {
    const qText = tpl.q[safeLang] || tpl.q.ru;
    const rawOpts = tpl.options[safeLang] || tpl.options.ru;
    const indexedOpts = rawOpts.map((text, idx) => ({ text, isCorrect: idx === tpl.correctIndex }));
    const shuffled = deterministicShuffle(indexedOpts, story.index * 31 + levelIndex * 7 + qIdx + 1);
    const correctIndex = shuffled.findIndex((o) => o.isCorrect);

    return {
      index: qIdx + 1,
      total: 5,
      universeLabel,
      storyTitle,
      levelNumber: levelIndex + 1,
      question: qText,
      options: shuffled.map((o) => o.text),
      correctIndex
    };
  });
}