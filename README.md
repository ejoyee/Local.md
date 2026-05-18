# Local Markdown Viewer

Chrome extension that renders local Markdown files when they are opened with a `file:///.../*.md` URL.

## Install

1. Open `chrome://extensions`.
2. Enable `Developer mode`.
3. Click `Load unpacked`.
4. Select this folder: `local-markdown-viewer`.
5. On the extension card, enable `Allow access to file URLs`.

After that, drag a `.md` or `.markdown` file into Chrome. The file will render as Markdown, with `Raw` and `Print` buttons at the top.

## Notes

- Chrome blocks extensions from reading `file:///` pages until `Allow access to file URLs` is enabled.
- The renderer supports common Markdown: headings, paragraphs, links, images, lists, blockquotes, code fences, inline code, tables, and horizontal rules.
- Code fences are highlighted with bundled `highlight.js`. Language labels like `js`, `ts`, `json`, `python`, `html`, `css`, `java`, `shell`, `yaml`, and `markdown` work when supported by the bundled build; unlabeled blocks use automatic detection.
- Raw HTML inside Markdown is escaped instead of executed.

---

- Syntax highlighting powered by highlight.js.
