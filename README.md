# Local Markdown Viewer

Chrome extension that renders local Markdown files when they are opened with a `file:///.../*.md` URL.

## Install

1. Open `chrome://extensions`.
2. Enable `Developer mode`.
3. Click `Load unpacked`.
4. Select the repository root folder: `Local.md` (the folder containing `manifest.json`).
5. The welcome page opens on first installation. Click the settings button and enable `Allow access to file URLs` in Chrome. Chrome reloads the extension when file access changes. After you enable access from the setup flow, the ready page reopens automatically.
   - Unpacked installations may already have access; in that case the welcome page shows that you are ready.
   - Click the extension toolbar icon to reopen this guide at any time.
   - Normal updates or reloads do not open a welcome tab. A pending setup flow can resume after file access is granted.

After that, drag a `.md` or `.markdown` file into Chrome. The file will render as Markdown, with `Raw` and `Print` buttons at the top.
Drag either side of the rendered page to resize the reading width. Double-click a resize handle to reset it.

## Notes

- Chrome blocks extensions from reading `file:///` pages until `Allow access to file URLs` is enabled.
- The renderer supports common Markdown: headings, paragraphs, links, images, lists, blockquotes, code fences, inline code, tables, horizontal rules, and sanitized inline/block HTML.
- Common HTML formatting such as `<br>`, `<span style="...">`, `<details>`, `<table>`, `<div>`, and `<style>` is rendered. Unsafe tags, event handlers, imports, and script-like URLs are stripped.
- Code fences are highlighted with bundled `highlight.js`. Language labels like `js`, `ts`, `json`, `python`, `html`, `css`, `java`, `shell`, `yaml`, and `markdown` work when supported by the bundled build; unlabeled blocks use automatic detection.
- Code fences and inline code still render their contents as text, so HTML examples inside code blocks are not executed.

---

- Syntax highlighting powered by highlight.js.

## Try the setup flow locally

Load this repository with `Load unpacked` in `chrome://extensions`. If it is already loaded, click Reload, then click the Local.md toolbar icon to open the guide. To test the setup flow, turn file URL access off, reopen the guide from the toolbar icon, click its settings button, then enable file URL access: the ready page should reopen automatically. With access enabled, drag a local `.md` file into Chrome; refresh any file tabs that were open before granting access.

The `storage` permission saves only whether the file-access setup is in progress, so it can resume after Chrome reloads the extension. It does not store document contents.

## Project structure

```text
Local.md/
├── manifest.json
├── README.md
├── PRIVACY.md
├── LICENSES.md
├── .gitignore
├── background.js
├── viewer/
│   ├── content.js
│   └── style.css
├── welcome/
│   ├── welcome.html
│   ├── welcome.css
│   └── welcome.js
├── assets/
│   └── md_preview.png
└── vendor/
    ├── highlight.min.js
    └── github-dark.min.css
```

Load and package the repository root, keeping `manifest.json` at the ZIP root. The `viewer`, `welcome`, `assets`, and `vendor` folders must retain their relative paths.

See [PRIVACY.md](PRIVACY.md) for document processing and local settings storage details.
