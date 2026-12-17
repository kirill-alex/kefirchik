(() => {
  const titles = new Map([
    ["navigationFailed", "pausedTitle"],
    ["failed", "pausedTitle"],
    ["complete", "finishedTitle"],
    ["finalPage", "finishedTitle"],
    ["finalWithSkipped", "finishedTitle"],
    ["stopped", "stoppedTitle"],
  ]);

  chrome.runtime.onInstalled.addListener(() => {
    chrome.storage.local.remove("provider", () => {
      void chrome.runtime.lastError;
    });
  });

  chrome.runtime.onMessage.addListener((message, sender) => {
    if (
      sender.id !== chrome.runtime.id ||
      sender.tab?.id === undefined ||
      message?.event !== "run-finished" ||
      !titles.has(message.status?.key)
    )
      return;
    const { key, details } = message.status;
    chrome.storage.local.get({ language: "ru" }, ({ language }) => {
      chrome.notifications.create(
        "kefir-run-" + sender.tab.id,
        {
          type: "basic",
          iconUrl: chrome.runtime.getURL("icons/kefir-128.png"),
          title: "Кефирчик · " + kefirText(language, titles.get(key)),
          message: kefirText(language, key, details),
        },
        () => {
          void chrome.runtime.lastError;
        },
      );
    });
  });
})();
