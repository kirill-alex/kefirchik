(() => {
  const form = document.getElementById("responseform");
  const attempt = new URL(location.href).searchParams.get("attempt");
  if (!form || !attempt || !location.pathname.endsWith("/mod/quiz/attempt.php"))
    return;

  const resumeKey = "kefir-autofill:" + attempt;
  const skippedKey = "kefir-skipped:" + attempt;
  const filledKey = "kefir-filled:" + attempt;
  const jumpKey = "kefir-jump:" + attempt;
  const quizQuestions = [...form.querySelectorAll(".que")];
  const page = Number(new URL(location.href).searchParams.get("page") || 0);
  const questionList = quizQuestions.map((element, index) => {
    const number = element.querySelector(".qno")?.textContent.trim();
    return {
      element,
      key: element.id || `${page}:${index}`,
      number,
      page,
      index,
    };
  });
  const skipped = new Map();
  const completed = new Set();
  try {
    const saved = JSON.parse(sessionStorage.getItem(skippedKey) || "[]");
    for (const question of saved) skipped.set(question.key, question);
  } catch {
    sessionStorage.removeItem(skippedKey);
  }
  try {
    for (const key of JSON.parse(sessionStorage.getItem(filledKey) || "[]")) {
      if (!skipped.has(key)) completed.add(key);
    }
  } catch {
    sessionStorage.removeItem(filledKey);
  }
  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  const nextLabels = ["следующая страница", "далее", "next page", "next"];
  const finishLabels = [
    "закончить попытку",
    "завершить попытку",
    "finish attempt",
  ];
  const fieldsSelector =
    ".formulation :is(input[type=radio], input[type=checkbox], input[type=text], input[type=number], textarea, select)";
  let activeRun;
  let status = { key: "ready" };
  const pageButton =
    location.hostname === "online-edu.mirea.ru"
      ? document.createElement("button")
      : null;
  const english = document.documentElement.lang.toLowerCase().startsWith("en");

  function updatePageButton() {
    if (!pageButton) return;
    pageButton.textContent = activeRun
      ? english
        ? "Stop Kefirchik"
        : "Остановить Кефирчик"
      : english
        ? "Kefirchik: Fill and advance"
        : "Кефирчик: заполнить и листать";
  }

  function shadow(element) {
    return (
      element &&
      (element.shadowRoot ||
        element.openOrClosedShadowRoot ||
        chrome.dom?.openOrClosedShadowRoot(element))
    );
  }

  function answerFields(question) {
    return [...question.querySelectorAll(fieldsSelector)].filter(
      (field) => !field.disabled && !field.readOnly,
    );
  }

  function isAnswered(fields) {
    if (fields.length === 0) return false;
    const radioGroups = new Map();
    const checkboxes = [];
    for (const field of fields) {
      if (field.type === "radio") {
        radioGroups.set(
          field.name,
          Boolean(radioGroups.get(field.name)) ||
            (field.checked && field.value !== "-1"),
        );
      } else if (field.type === "checkbox") {
        checkboxes.push(field);
      } else if (
        !field.value.trim() ||
        (field.tagName === "SELECT" &&
          field.selectedIndex === 0 &&
          field.value === "0")
      ) {
        return false;
      }
    }
    return (
      [...radioGroups.values()].every(Boolean) &&
      (checkboxes.length === 0 || checkboxes.some((field) => field.checked))
    );
  }

  function saveProgress() {
    sessionStorage.setItem(skippedKey, JSON.stringify([...skipped.values()]));
    sessionStorage.setItem(filledKey, JSON.stringify([...completed]));
  }

  function recordPage(remaining, pageDone) {
    const unfinished = new Set(remaining);
    for (const { element, ...question } of questionList) {
      if (!unfinished.has(element)) {
        skipped.delete(question.key);
        completed.add(question.key);
      } else {
        completed.delete(question.key);
        if (pageDone) skipped.set(question.key, question);
      }
    }
    saveProgress();
  }

  function progress() {
    const numbers = [
      ...document.querySelectorAll("#mod_quiz_navblock .qnbutton"),
    ]
      .map((button) => Number(button.textContent.match(/\d+/)?.[0]))
      .filter((number) => Number.isInteger(number) && number > 0);
    const processed = completed.size + skipped.size;
    const total = numbers.length ? Math.max(...numbers) : 0;
    return {
      filled: completed.size,
      skipped: skipped.size,
      total: total >= processed && total > 0 ? total : null,
    };
  }

  function questionLink(question) {
    const number = Number(question.number);
    if (!Number.isInteger(number) || number < 1) return null;
    const link = [
      ...document.querySelectorAll("#mod_quiz_navblock .qnbutton"),
    ].find((button) => Number(button.textContent.match(/\d+/)?.[0]) === number);
    if (link?.tagName !== "A" || link.getAttribute("aria-disabled") === "true")
      return null;
    const url = new URL(link.href);
    return url.origin === location.origin &&
      url.pathname === location.pathname &&
      url.searchParams.get("attempt") === attempt &&
      Number(url.searchParams.get("page") || 0) === question.page
      ? link
      : null;
  }

  function scrollToQuestion(question) {
    const target = questionList.find(({ key }) => key === question.key);
    if (!target) return false;
    target.element.scrollIntoView({ block: "start" });
    return true;
  }

  function jumpToQuestion(key) {
    const question = skipped.get(key);
    if (!question || activeRun) return false;
    if (scrollToQuestion(question)) return true;
    const link = questionLink(question);
    if (!link) return false;
    sessionStorage.setItem(jumpKey, question.key);
    setTimeout(() => link.click(), 0);
    return true;
  }

  form.addEventListener("change", (event) => {
    if (!event.isTrusted) return;
    const element = event.target.closest(".que");
    const question = questionList.find((entry) => entry.element === element);
    if (!question) return;
    const fields = answerFields(element);
    if (!fields.includes(event.target)) return;
    if (isAnswered(fields)) {
      skipped.delete(question.key);
      completed.add(question.key);
      saveProgress();
    } else if (completed.delete(question.key)) {
      saveProgress();
    }
  });

  function widgets(question) {
    return [
      question,
      ...question.querySelectorAll("div, span, p, label, td, fieldset"),
    ].flatMap((element) => {
      const root = shadow(element);
      if (!root?.querySelector(":scope > slot") && !root?.querySelector("slot"))
        return [];
      return [...root.querySelectorAll(".icon")].filter(
        (icon) =>
          icon.parentNode === root &&
          icon.style.cursor === "pointer" &&
          icon.querySelector("svg") &&
          icon.getClientRects().length > 0,
      );
    });
  }

  function displayedMenus() {
    const host = document.getElementById("syncshare-root");
    return [shadow(document.body), shadow(host), host, document]
      .filter(Boolean)
      .flatMap((root) => [
        ...root.querySelectorAll(".syncshare-cm:not([hidden])"),
      ])
      .filter(
        (menu, index, list) =>
          list.indexOf(menu) === index &&
          menu.getClientRects().length > 0 &&
          getComputedStyle(menu).visibility !== "hidden",
      );
  }

  function recommendation(menu) {
    const categories = [
      "рекомендации",
      "suggestions",
      "статистика",
      "submissions",
      "statistics",
    ];
    const items = [...menu.querySelectorAll(":scope > .menu-item")];
    for (const category of categories) {
      const ranked = items
        .filter(
          (item) =>
            item
              .querySelector(":scope > .item-label")
              ?.textContent.trim()
              .toLowerCase() === category,
        )
        .flatMap((item) => [
          ...item.querySelectorAll(":scope > .sub-menu > .menu-item"),
        ])
        .flatMap((item) => {
          if (
            item.querySelector(":scope > .sub-menu") ||
            item.querySelector("a, button")
          )
            return [];
          const badge = item.querySelector(":scope > .postfix > .content");
          const score = badge?.textContent
            .trim()
            .match(/^(\d+(?:[.,]\d+)?)\s*(%?)$/);
          const color = badge?.style.color.replaceAll(" ", "").toLowerCase();
          const confirmed = color === "rgb(39,153,58)" || color === "#27993a";
          return score &&
            confirmed &&
            item.querySelector(":scope > .item-label")?.textContent.trim()
            ? [{ item, score: Number(score[1].replace(",", ".")) }]
            : [];
        })
        .sort((left, right) => right.score - left.score);
      if (
        ranked.length === 1 ||
        (ranked.length > 1 && ranked[0].score > ranked[1].score)
      ) {
        return ranked[0].item;
      }
    }
    return null;
  }

  async function applyPage(run) {
    let filled = 0;
    let detected = 0;
    const deadline = Date.now() + 7000;
    let remaining = questionList
      .filter(
        ({ element, key }) =>
          skipped.has(key) || !isAnswered(answerFields(element)),
      )
      .map(({ element }) => element);
    recordPage(remaining, false);
    const attempted = new WeakSet();

    while (remaining.length && activeRun === run && Date.now() < deadline) {
      for (const question of remaining) {
        if (activeRun !== run) return;
        const available = widgets(question).filter(
          (icon) => !attempted.has(icon),
        );
        for (const icon of available) {
          if (activeRun !== run) return;
          attempted.add(icon);
          detected++;
          const previous = displayedMenus();
          icon.click();
          const menu = displayedMenus().find(
            (element) => !previous.includes(element),
          );
          const pick = menu && recommendation(menu);
          if (pick) {
            pick.click();
            run.applied.set(question, (run.applied.get(question) || 0) + 1);
          } else if (menu) {
            document.body.click();
          }
        }
      }
      const previousCount = remaining.length;
      remaining = remaining.filter((question) => {
        const fields = answerFields(question);
        const checkboxCount = fields.filter(
          (field) => field.type === "checkbox",
        ).length;
        if (
          !isAnswered(fields) ||
          (checkboxCount > 0 &&
            (run.applied.get(question) || 0) < checkboxCount)
        ) {
          return true;
        }
        filled++;
        return false;
      });
      if (remaining.length !== previousCount) recordPage(remaining, false);
      if (remaining.length) await sleep(250);
    }
    if (activeRun !== run) return;
    const unresolved = remaining.length;
    recordPage(remaining, true);
    const next = form.querySelector("#mod_quiz-next-nav[name=next]");
    const nextLabel = (next?.value || next?.textContent || "")
      .trim()
      .replace(/[.…]+$/, "")
      .toLowerCase();
    if (
      run.advance &&
      quizQuestions.length > 0 &&
      next &&
      !next.disabled &&
      nextLabels.includes(nextLabel)
    ) {
      status = { key: "navigating" };
      await sleep(250);
      if (activeRun !== run) return;
      next.click();
      setTimeout(() => {
        if (activeRun !== run) return;
        finish("navigationFailed");
      }, 6000);
      return;
    }

    const key = run.advance
      ? quizQuestions.length > 0 && finishLabels.includes(nextLabel)
        ? skipped.size
          ? "finalWithSkipped"
          : "finalPage"
        : "navigationFailed"
      : unresolved > 0
        ? detected === 0
          ? "missing"
          : "unresolved"
        : "complete";
    finish(key, { filled, remaining: run.advance ? skipped.size : unresolved });
  }

  function finish(key, details) {
    if (!activeRun) return;
    activeRun = undefined;
    updatePageButton();
    sessionStorage.removeItem(resumeKey);
    status = { key, details };
    if (key === "missing" || key === "unresolved") return;
    chrome.runtime.sendMessage({ event: "run-finished", status }, () => {
      void chrome.runtime.lastError;
    });
  }

  function start(advance) {
    if (activeRun) return;
    if (advance) sessionStorage.setItem(resumeKey, "advance");
    const run = { advance, applied: new WeakMap() };
    activeRun = run;
    updatePageButton();
    status = { key: "searching" };
    applyPage(run).catch(() => {
      if (activeRun !== run) return;
      finish("failed");
    });
  }

  chrome.runtime.onMessage.addListener((message, sender, respond) => {
    if (
      sender.id !== chrome.runtime.id ||
      !["fill", "start", "stop", "status", "jump"].includes(message?.command)
    )
      return;
    if (message.command === "fill") start(false);
    if (message.command === "start") start(true);
    if (message.command === "stop") finish("stopped");
    const jumped =
      message.command === "jump" ? jumpToQuestion(message.key) : undefined;
    respond({
      busy: Boolean(activeRun),
      status,
      jumped,
      progress: progress(),
      skipped: [...skipped.values()].sort(
        (a, b) => a.page - b.page || a.index - b.index,
      ),
    });
  });

  if (pageButton) {
    pageButton.type = "button";
    pageButton.className = "btn btn-secondary mb-3";
    pageButton.addEventListener("click", () => {
      if (activeRun) finish("stopped");
      else start(true);
    });
    updatePageButton();
    form.prepend(pageButton);
  }

  const requested = skipped.get(sessionStorage.getItem(jumpKey));
  if (requested && scrollToQuestion(requested))
    sessionStorage.removeItem(jumpKey);
  if (sessionStorage.getItem(resumeKey) === "advance") start(true);
})();
