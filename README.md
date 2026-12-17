# Кефирчик

[Русский](#русский) · [English](#english)

## Русский

Кефирчик — расширение для Firefox и Chrome для работы с рекомендациями SyncShare.

### Установка

Скачайте архив для своего браузера в [Releases](https://github.com/kirill-alex/kefirchik/releases) и распакуйте его.

- **Firefox.** Откройте `about:debugging#/runtime/this-firefox`, нажмите «Загрузить временное дополнение» и выберите `manifest.json`. Повторите загрузку после перезапуска Firefox.
- **Chrome.** Откройте `chrome://extensions/`, включите режим разработчика и выберите распакованную папку через «Загрузить распакованное расширение».

### Использование

Установите и настройте SyncShare, откройте попытку теста и нажмите «Заполнить страницу» или «Заполнить и листать». В окне расширения виден прогресс и список пропущенных вопросов. Переход по номеру работает, когда это разрешает навигация СДО. Финальную отправку подтверждает пользователь.

Язык интерфейса и уведомлений меняется в настройках расширения.

## English

Kefirchik is a Firefox and Chrome extension for working with SyncShare suggestions.

### Installation

Download your browser's ZIP from [Releases](https://github.com/kirill-alex/kefirchik/releases) and extract it.

- **Firefox.** Open `about:debugging#/runtime/this-firefox`, choose **Load Temporary Add-on**, and select `manifest.json`. Reload the add-on after restarting Firefox.
- **Chrome.** Open `chrome://extensions/`, enable **Developer mode**, and select the extracted directory via **Load unpacked**.

### Usage

Install and configure SyncShare, open a quiz attempt, and choose **Fill this page** or **Fill and advance**. The popup shows progress and the list of skipped questions. Clicking a question number opens it when quiz navigation permits. Final submission requires user confirmation.

Change the interface and notification language in the extension settings.
