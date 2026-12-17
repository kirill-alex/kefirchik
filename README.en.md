# Kefirchik

[Русский](README.md)

Kefirchik is a Firefox and Chrome extension for working with SyncShare suggestions.

## Installation

Download your browser's ZIP from [Releases](https://github.com/kirill-alex/kefirchik/releases) and extract it.

- **Firefox.** Open `about:debugging#/runtime/this-firefox`, choose **Load Temporary Add-on**, and select `manifest.json`. Reload the add-on after restarting Firefox.
- **Chrome.** Open `chrome://extensions/`, enable **Developer mode**, and select the extracted directory via **Load unpacked**.

## Usage

Install and configure SyncShare, open a quiz attempt, and choose **Fill this page** or **Fill and advance**. The popup shows progress and the list of skipped questions. Clicking a question number opens it when quiz navigation permits. Final submission requires user confirmation.

Change the interface and notification language in the extension settings.

## Releasing a version

Push a tag such as `v0.3.6` for the desired commit. GitHub Actions creates the release and attaches ZIPs for Firefox and Chrome. The extension version in both ZIPs comes from the tag.
