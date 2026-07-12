# Local Markdown Viewer

Chrome extension that renders local Markdown files when they are opened with a `file:///.../*.md` URL.

## Install

1. Open `chrome://extensions`.
2. Enable `Developer mode`.
3. Click `Load unpacked`.
4. Select this folder: `local-markdown-viewer`.
5. On the extension card, enable `Allow access to file URLs`.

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
