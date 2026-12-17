const status = document.getElementById("status");
const startButton = document.getElementById("start");
const fillButton = document.getElementById("fill");
const stopButton = document.getElementById("stop");
const settings = document.getElementById("settings");
const preferences = document.getElementById("preferences");
const closeSettings = document.getElementById("close-settings");
const languageSelect = document.getElementById("language");
const state = document.getElementById("state");
const skippedSection = document.getElementById("skipped");
const skippedList = document.getElementById("skipped-list");
const jumpMessage = document.getElementById("jump-message");
const progressSection = document.getElementById("progress");
const progressCount = document.getElementById("progress-count");
const progressFilled = document.getElementById("progress-filled");
const progressSkipped = document.getElementById("progress-skipped");
const filledCount = document.getElementById("filled-count");
const skippedCount = document.getElementById("skipped-count");
const pausedKeys = [
  "missing",
  "unresolved",
  "navigationFailed",
  "failed",
  "stopped",
];
const doneKeys = ["complete", "finalPage", "finalWithSkipped"];
let unavailable = 0;
let language = "ru";
let current = { status: { key: "checking" } };
let listSignature = "";

function request(command, key) {
  chrome.tabs.query({ active: true, currentWindow: true }, ([tab] = []) => {
    if (chrome.runtime.lastError || tab?.id === undefined) {
      render();
      return;
    }
    chrome.tabs.sendMessage(tab.id, { command, key }, (result) => {
      if (chrome.runtime.lastError) {
        if (++unavailable >= 3 || stopButton.hidden) render();
        return;
      }
      unavailable = 0;
      render(result);
      if (command === "jump") {
        if (result?.jumped) window.close();
        else jumpMessage.textContent = kefirText(language, "jumpUnavailable");
      }
    });
  });
}

function renderProgress(progress) {
  progressSection.hidden = !progress;
  if (!progress) return;
  const { filled, skipped, total } = progress;
  const done = filled + skipped;
  progressCount.textContent = kefirText(
    language,
    total ? "progressCount" : "progressUnknown",
    { done, total },
  );
  progressFilled.style.width = total ? `${(filled / total) * 100}%` : "0%";
  progressSkipped.style.width = total ? `${(skipped / total) * 100}%` : "0%";
  filledCount.textContent = kefirText(language, "progressFilled", { filled });
  skippedCount.textContent = kefirText(language, "progressSkipped", {
    skipped,
  });
}

function render(result) {
  current = result;
  const { key, details } = result?.status || { key: "unavailable" };
  const message = kefirText(language, key, details);
  if (status.textContent !== message) status.textContent = message;
  state.dataset.tone = result?.busy
    ? "busy"
    : pausedKeys.includes(key)
      ? "paused"
      : doneKeys.includes(key)
        ? "done"
        : "neutral";
  startButton.disabled = !result || result.busy;
  fillButton.disabled = !result || result.busy;
  stopButton.hidden = !result?.busy;
  renderProgress(result?.progress);
  const skipped = result?.busy ? [] : result?.skipped || [];
  skippedSection.hidden = skipped.length === 0;
  const signature = JSON.stringify([language, skipped]);
  if (signature === listSignature) return;
  listSignature = signature;
  jumpMessage.textContent = "";
  skippedList.replaceChildren(
    ...skipped.map((question) => {
      const number =
        question.number || `${question.page + 1}.${question.index + 1}`;
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = number;
      button.setAttribute(
        "aria-label",
        kefirText(language, "jumpQuestion", { number }),
      );
      button.addEventListener("click", () => request("jump", question.key));
      return button;
    }),
  );
}

function changeLanguage(value) {
  language = value === "en" ? "en" : "ru";
  document.documentElement.lang = language;
  languageSelect.value = language;
  for (const element of document.querySelectorAll("[data-text]")) {
    element.textContent = kefirText(language, element.dataset.text);
  }
  settings.title = kefirText(language, "settings");
  settings.setAttribute("aria-label", settings.title);
  closeSettings.setAttribute("aria-label", kefirText(language, "close"));
  render(current);
}

function showSettings(show) {
  preferences.hidden = !show;
  settings.setAttribute("aria-expanded", String(show));
  if (show) languageSelect.focus();
  else settings.focus();
}

startButton.addEventListener("click", () => request("start"));
fillButton.addEventListener("click", () => request("fill"));
stopButton.addEventListener("click", () => request("stop"));
settings.addEventListener("click", () => showSettings(preferences.hidden));
closeSettings.addEventListener("click", () => showSettings(false));
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !preferences.hidden) {
    event.preventDefault();
    showSettings(false);
  }
});
languageSelect.addEventListener("change", () => {
  changeLanguage(languageSelect.value);
  chrome.storage.local.set({ language });
});
chrome.storage.local.get({ language: "ru" }, ({ language: savedLanguage }) => {
  changeLanguage(savedLanguage);
  request("status");
  setInterval(() => request("status"), 600);
});
