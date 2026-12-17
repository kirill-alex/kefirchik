globalThis.kefirText = (() => {
  const messages = {
    ru: {
      checking: "Проверяю вкладку…",
      unavailable: "Откройте страницу попытки в СДО Московского Политеха.",
      ready: "Откройте рекомендации SyncShare или запустите автозаполнение.",
      searching: "Проверяю рекомендации SyncShare…",
      navigating: "Перехожу на следующую страницу…",
      navigationFailed:
        "СДО не открыла следующую страницу. Попробуйте ещё раз.",
      missing:
        "Палочки SyncShare не найдены. Проверьте, доступны ли рекомендации.",
      unresolved: ({ filled, remaining }) =>
        `Заполнено: ${filled}. Проверьте вручную: ${remaining}.`,
      complete: ({ filled }) =>
        `Страница обработана. Заполнено вопросов: ${filled}.`,
      finalPage:
        "Последняя страница обработана. Можно проверить ответы и завершить попытку.",
      finalWithSkipped: ({ remaining }) =>
        `Проход завершён. Вопросов на ручную проверку: ${remaining}. Список в окне расширения.`,
      skippedHeading: "На проверку",
      progressHeading: "Прогресс",
      progressCount: ({ done, total }) => `${done} из ${total}`,
      progressUnknown: ({ done }) => `Пройдено: ${done}`,
      progressFilled: ({ filled }) => `Заполнено: ${filled}`,
      progressSkipped: ({ skipped }) => `Пропущено: ${skipped}`,
      jumpQuestion: ({ number }) => `Перейти к вопросу ${number}`,
      jumpUnavailable:
        "СДО не разрешает вернуться к этому вопросу. Проверьте режим навигации теста.",
      stopped: "Автозаполнение остановлено.",
      failed: "Не удалось обработать эту страницу. Проверьте меню SyncShare.",
      fill: "Заполнить страницу",
      start: "Заполнить и листать",
      stop: "Остановить",
      settings: "Настройки",
      language: "Язык интерфейса",
      close: "Закрыть настройки",
      pausedTitle: "Заполнение на паузе",
      finishedTitle: "Заполнение завершено",
      stoppedTitle: "Заполнение остановлено",
    },
    en: {
      checking: "Checking this tab…",
      unavailable: "Open a quiz attempt in the Moscow Polytech LMS.",
      ready: "Open the SyncShare suggestions or start autofill.",
      searching: "Checking SyncShare suggestions…",
      navigating: "Opening the next page…",
      navigationFailed: "The LMS did not open the next page. Try again.",
      missing:
        "No SyncShare wands were found. Check if suggestions are available.",
      unresolved: ({ filled, remaining }) =>
        `Filled: ${filled}. Check manually: ${remaining}.`,
      complete: ({ filled }) => `Page complete. Questions filled: ${filled}.`,
      finalPage:
        "Last page complete. You can review your answers and finish the attempt.",
      finalWithSkipped: ({ remaining }) =>
        `Pass complete. Questions to review: ${remaining}. Open the extension to see the list.`,
      skippedHeading: "To review",
      progressHeading: "Progress",
      progressCount: ({ done, total }) => `${done} of ${total}`,
      progressUnknown: ({ done }) => `Processed: ${done}`,
      progressFilled: ({ filled }) => `Filled: ${filled}`,
      progressSkipped: ({ skipped }) => `Skipped: ${skipped}`,
      jumpQuestion: ({ number }) => `Go to question ${number}`,
      jumpUnavailable:
        "The LMS does not allow returning to this question. Check the quiz navigation mode.",
      stopped: "Autofill stopped.",
      failed: "Could not process this page. Check the SyncShare menu.",
      fill: "Fill this page",
      start: "Fill and advance",
      stop: "Stop",
      settings: "Settings",
      language: "Interface language",
      close: "Close settings",
      pausedTitle: "Autofill paused",
      finishedTitle: "Autofill complete",
      stoppedTitle: "Autofill stopped",
    },
  };

  return (language, key, details = {}) => {
    const label = (messages[language] || messages.ru)[key];
    return typeof label === "function" ? label(details) : label || "";
  };
})();
