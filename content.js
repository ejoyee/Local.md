(() => {
  const markdownPathPattern = /\.(md|markdown|mdown|mkdn)(?:$|[?#])/i;
  const contentWidthStorageKey = "local-md-content-width";
  const defaultContentWidth = 920;
  const minContentWidth = 560;
  const allowedHtmlTags = new Set([
    "a",
    "abbr",
    "b",
    "blockquote",
    "br",
    "caption",
    "cite",
    "code",
    "col",
    "colgroup",
    "dd",
    "del",
    "details",
    "div",
    "dl",
    "dt",
    "em",
    "figcaption",
    "figure",
    "h1",
    "h2",
    "h3",
    "h4",
    "h5",
    "h6",
    "hr",
    "i",
    "img",
    "ins",
    "kbd",
    "li",
    "mark",
    "ol",
    "p",
    "pre",
    "s",
    "samp",
    "small",
    "span",
    "strong",
    "style",
    "sub",
    "summary",
    "sup",
    "table",
    "tbody",
    "td",
    "tfoot",
    "th",
    "thead",
    "tr",
    "u",
    "ul",
    "var"
  ]);
  const allowedHtmlAttributes = new Set([
    "align",
    "alt",
    "class",
    "colspan",
    "height",
    "href",
    "id",
    "open",
    "rowspan",
    "src",
    "style",
    "title",
    "width"
  ]);
  const blockHtmlTags = new Set([
    "blockquote",
    "details",
    "div",
    "dl",
    "figure",
    "h1",
    "h2",
    "h3",
    "h4",
    "h5",
    "h6",
    "hr",
    "ol",
    "p",
    "pre",
    "style",
    "table",
    "ul"
  ]);
  const voidHtmlTags = new Set(["br", "col", "hr", "img"]);

  if (!markdownPathPattern.test(decodeURIComponent(window.location.pathname))) {
    return;
  }

  const originalText = getOriginalText();
  if (!originalText.trim()) {
    return;
  }

  const state = {
    rendered: true,
    title: decodeURIComponent(window.location.pathname.split(/[\\/]/).pop() || "Markdown")
  };

  document.documentElement.classList.add("lmv-active");
  document.title = state.title;
  renderShell();

  function getOriginalText() {
    const pre = document.querySelector("body > pre");
    if (pre) {
      return pre.textContent || "";
    }

    return document.body ? document.body.innerText || document.body.textContent || "" : "";
  }

  function renderShell() {
    const app = document.createElement("div");
    app.className = "lmv-app";

    const toolbar = document.createElement("header");
    toolbar.className = "lmv-toolbar";

    const title = document.createElement("div");
    title.className = "lmv-title";
    title.textContent = state.title;

    const actions = document.createElement("div");
    actions.className = "lmv-actions";

    const toggle = document.createElement("button");
    toggle.className = "lmv-button";
    toggle.type = "button";
    toggle.textContent = "Raw";
    toggle.addEventListener("click", () => {
      state.rendered = !state.rendered;
      toggle.textContent = state.rendered ? "Raw" : "Render";
      content.className = state.rendered ? "lmv-content markdown-body" : "lmv-content lmv-raw";
      content.innerHTML = "";

      if (state.rendered) {
        content.append(...parseMarkdown(originalText));
      } else {
        const pre = document.createElement("pre");
        pre.textContent = originalText;
        content.append(pre);
      }
    });

    const print = document.createElement("button");
    print.className = "lmv-button";
    print.type = "button";
    print.textContent = "Print";
    print.addEventListener("click", () => window.print());

    actions.append(toggle, print);
    toolbar.append(title, actions);

    const contentFrame = document.createElement("div");
    contentFrame.className = "lmv-content-frame";
    setContentFrameWidth(contentFrame, getStoredContentWidth());

    const leftHandle = document.createElement("div");
    leftHandle.className = "lmv-resize-handle lmv-resize-handle-left";
    leftHandle.title = "Drag to resize";

    const rightHandle = document.createElement("div");
    rightHandle.className = "lmv-resize-handle lmv-resize-handle-right";
    rightHandle.title = "Drag to resize";

    const content = document.createElement("main");
    content.className = "lmv-content markdown-body";
    content.append(...parseMarkdown(originalText));

    contentFrame.append(leftHandle, content, rightHandle);
    initializeResizableContentFrame(contentFrame);
    app.append(toolbar, contentFrame);
    document.body.replaceChildren(app);
  }

  function initializeResizableContentFrame(frame) {
    frame.addEventListener("dblclick", (event) => {
      if (!event.target.classList.contains("lmv-resize-handle")) {
        return;
      }

      setContentFrameWidth(frame, defaultContentWidth);
      saveContentWidth(defaultContentWidth);
    });

    frame.querySelectorAll(".lmv-resize-handle").forEach((handle) => {
      handle.addEventListener("pointerdown", (event) => {
        event.preventDefault();
        handle.setPointerCapture(event.pointerId);
        document.documentElement.classList.add("lmv-resizing");

        const side = handle.classList.contains("lmv-resize-handle-left") ? "left" : "right";
        const onPointerMove = (moveEvent) => {
          const rect = frame.getBoundingClientRect();
          const width = side === "left" ? rect.right - moveEvent.clientX : moveEvent.clientX - rect.left;
          setContentFrameWidth(frame, width);
        };
        const onPointerUp = () => {
          document.documentElement.classList.remove("lmv-resizing");
          saveContentWidth(frame.getBoundingClientRect().width);
          handle.removeEventListener("pointermove", onPointerMove);
          handle.removeEventListener("pointerup", onPointerUp);
          handle.removeEventListener("pointercancel", onPointerUp);
        };

        handle.addEventListener("pointermove", onPointerMove);
        handle.addEventListener("pointerup", onPointerUp);
        handle.addEventListener("pointercancel", onPointerUp);
      });
    });
  }

  function setContentFrameWidth(frame, width) {
    const maxWidth = Math.max(minContentWidth, window.innerWidth - 32);
    const nextWidth = Math.min(Math.max(width, minContentWidth), maxWidth);
    frame.style.width = `${Math.round(nextWidth)}px`;
  }

  function getStoredContentWidth() {
    try {
      const stored = Number(window.localStorage.getItem(contentWidthStorageKey));
      return Number.isFinite(stored) && stored > 0 ? stored : defaultContentWidth;
    } catch (error) {
      return defaultContentWidth;
    }
  }

  function saveContentWidth(width) {
    try {
      window.localStorage.setItem(contentWidthStorageKey, String(Math.round(width)));
    } catch (error) {
      // Ignore storage failures on restricted file pages.
    }
  }

  function parseMarkdown(source) {
    const lines = source.replace(/\r\n?/g, "\n").split("\n");
    const nodes = [];
    let paragraph = [];
    let list = null;
    let blockquote = [];
    let table = [];
    let i = 0;

    const flushParagraph = () => {
      if (!paragraph.length) return;
      const p = document.createElement("p");
      appendInline(p, paragraph.join(" ").trim());
      nodes.push(p);
      paragraph = [];
    };

    const flushList = () => {
      if (!list) return;
      nodes.push(list.element);
      list = null;
    };

    const flushBlockquote = () => {
      if (!blockquote.length) return;
      const quote = document.createElement("blockquote");
      parseMarkdown(blockquote.join("\n")).forEach((node) => quote.append(node));
      nodes.push(quote);
      blockquote = [];
    };

    const flushTable = () => {
      if (table.length < 2 || !isTableDivider(table[1])) {
        paragraph.push(...table);
        table = [];
        return;
      }

      const tableElement = document.createElement("table");
      const thead = document.createElement("thead");
      const tbody = document.createElement("tbody");
      const headerRow = document.createElement("tr");

      splitTableRow(table[0]).forEach((cell) => {
        const th = document.createElement("th");
        appendInline(th, cell.trim());
        headerRow.append(th);
      });

      thead.append(headerRow);

      table.slice(2).forEach((row) => {
        const tr = document.createElement("tr");
        splitTableRow(row).forEach((cell) => {
          const td = document.createElement("td");
          appendInline(td, cell.trim());
          tr.append(td);
        });
        tbody.append(tr);
      });

      tableElement.append(thead, tbody);
      nodes.push(tableElement);
      table = [];
    };

    const flushAll = () => {
      flushTable();
      flushParagraph();
      flushList();
      flushBlockquote();
    };

    while (i < lines.length) {
      const line = lines[i];
      const trimmed = line.trim();

      if (table.length && (!trimmed.includes("|") || isHorizontalRule(trimmed))) {
        flushTable();
      }

      const fence = trimmed.match(/^(```|~~~)\s*([\w.+-]*)\s*$/);
      if (fence) {
        flushAll();
        const fenceToken = fence[1];
        const language = fence[2];
        const code = [];
        i += 1;

        while (i < lines.length && !lines[i].trim().startsWith(fenceToken)) {
          code.push(lines[i]);
          i += 1;
        }

        const pre = document.createElement("pre");
        const codeElement = document.createElement("code");
        if (language) codeElement.className = `language-${language}`;
        codeElement.textContent = code.join("\n");
        highlightCodeElement(codeElement, language);
        pre.append(codeElement);
        nodes.push(pre);
        i += 1;
        continue;
      }

      if (!trimmed) {
        flushAll();
        i += 1;
        continue;
      }

      if (isHorizontalRule(trimmed)) {
        flushAll();
        nodes.push(document.createElement("hr"));
        i += 1;
        continue;
      }

      if (isHtmlBlockStart(trimmed)) {
        flushAll();
        const block = collectHtmlBlock(lines, i);
        nodes.push(...htmlToNodes(block.html));
        i = block.nextIndex;
        continue;
      }

      if (trimmed.includes("|") && (table.length || isPotentialTableStart(lines, i))) {
        flushParagraph();
        flushList();
        flushBlockquote();
        table.push(trimmed);
        i += 1;
        continue;
      }

      const heading = trimmed.match(/^(#{1,6})\s+(.+)$/);
      if (heading) {
        flushAll();
        const h = document.createElement(`h${heading[1].length}`);
        appendInline(h, heading[2].replace(/\s+#+$/, ""));
        nodes.push(h);
        i += 1;
        continue;
      }

      const quote = trimmed.match(/^>\s?(.*)$/);
      if (quote) {
        flushParagraph();
        flushList();
        blockquote.push(quote[1]);
        i += 1;
        continue;
      }

      const unordered = line.match(/^\s*[-*+]\s+(.+)$/);
      const ordered = line.match(/^\s*\d+[.)]\s+(.+)$/);
      if (unordered || ordered) {
        flushParagraph();
        flushBlockquote();
        const type = ordered ? "ol" : "ul";
        if (!list || list.type !== type) {
          flushList();
          list = { type, element: document.createElement(type) };
        }

        const li = document.createElement("li");
        appendInline(li, (unordered || ordered)[1]);
        list.element.append(li);
        i += 1;
        continue;
      }

      flushList();
      flushBlockquote();
      paragraph.push(trimmed);
      i += 1;
    }

    flushAll();
    return nodes;
  }

  function appendInline(parent, text) {
    const pattern = /(!?\[[^\]]+\]\([^)]+\)|`[^`]+`|\*\*[^*]+\*\*|__[^_]+__|\*[^*]+\*|_[^_]+_|~~[^~]+~~)/g;
    let lastIndex = 0;
    let match;

    while ((match = pattern.exec(text)) !== null) {
      appendText(parent, text.slice(lastIndex, match.index));
      appendInlineToken(parent, match[0]);
      lastIndex = pattern.lastIndex;
    }

    appendText(parent, text.slice(lastIndex));
  }

  function appendText(parent, text) {
    if (text) parent.append(...htmlToNodes(text));
  }

  function appendInlineToken(parent, token) {
    const link = token.match(/^(!?)\[([^\]]+)\]\(([^)]+)\)$/);
    if (link) {
      const isImage = Boolean(link[1]);
      const label = link[2];
      const url = link[3].trim();

      if (!isSafeUrl(url)) {
        appendText(parent, label);
        return;
      }

      if (isImage) {
        const img = document.createElement("img");
        img.alt = label;
        img.src = url;
        parent.append(img);
        return;
      }

      const a = document.createElement("a");
      a.href = url;
      a.textContent = label;
      a.rel = "noopener noreferrer";
      parent.append(a);
      return;
    }

    const wrappers = [
      [/^`([^`]+)`$/, "code"],
      [/^\*\*([^*]+)\*\*$/, "strong"],
      [/^__([^_]+)__$/, "strong"],
      [/^\*([^*]+)\*$/, "em"],
      [/^_([^_]+)_$/, "em"],
      [/^~~([^~]+)~~$/, "s"]
    ];

    for (const [regex, tag] of wrappers) {
      const matched = token.match(regex);
      if (matched) {
        const element = document.createElement(tag);
        element.textContent = matched[1];
        parent.append(element);
        return;
      }
    }

    appendText(parent, token);
  }

  function htmlToNodes(html) {
    if (!html) {
      return [];
    }

    const template = document.createElement("template");
    template.innerHTML = html;
    sanitizeHtml(template.content);
    return Array.from(template.content.childNodes);
  }

  function sanitizeHtml(root) {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT);
    const elements = [];

    while (walker.nextNode()) {
      elements.push(walker.currentNode);
    }

    elements.forEach((element) => {
      const tagName = element.localName.toLowerCase();

      if (!allowedHtmlTags.has(tagName)) {
        element.replaceWith(document.createTextNode(element.textContent || ""));
        return;
      }

      Array.from(element.attributes).forEach((attribute) => {
        const name = attribute.name.toLowerCase();
        const value = attribute.value;

        if (name.startsWith("on") || !allowedHtmlAttributes.has(name)) {
          element.removeAttribute(attribute.name);
          return;
        }

        if ((name === "href" || name === "src") && !isSafeUrl(value)) {
          element.removeAttribute(attribute.name);
          return;
        }

        if (name === "style") {
          const safeStyle = sanitizeCss(value);
          if (safeStyle) {
            element.setAttribute("style", safeStyle);
          } else {
            element.removeAttribute(attribute.name);
          }
        }
      });

      if (tagName === "a") {
        element.setAttribute("rel", "noopener noreferrer");
      }

      if (tagName === "style") {
        element.textContent = sanitizeCss(element.textContent || "");
      }
    });
  }

  function sanitizeCss(css) {
    return css
      .replace(/@import[^;]+;?/gi, "")
      .replace(/expression\s*\([^)]*\)/gi, "")
      .replace(/url\s*\(\s*(['"]?)\s*(?:javascript|data|vbscript):[^)]*\1\s*\)/gi, "");
  }

  function highlightCodeElement(codeElement, language) {
    if (!window.hljs) {
      return;
    }

    try {
      if (language && window.hljs.getLanguage(language)) {
        window.hljs.highlightElement(codeElement);
      } else {
        const result = window.hljs.highlightAuto(codeElement.textContent || "");
        codeElement.innerHTML = result.value;
        codeElement.classList.add("hljs");
      }
    } catch (error) {
      codeElement.textContent = codeElement.textContent || "";
    }
  }

  function isSafeUrl(url) {
    const trimmed = url.trim();

    if (/^(javascript|data|vbscript):/i.test(trimmed)) {
      return false;
    }

    return /^(https?:|file:|mailto:|#|\.{0,2}\/|[A-Za-z]:[\\/]|[^:]+$)/i.test(trimmed);
  }

  function isHtmlBlockStart(line) {
    const matched = line.match(/^<\/?([A-Za-z][A-Za-z0-9:-]*)(?:\s|>|\/>)/);
    return Boolean(matched && blockHtmlTags.has(matched[1].toLowerCase()));
  }

  function collectHtmlBlock(lines, index) {
    const firstLine = lines[index].trim();
    const matched = firstLine.match(/^<([A-Za-z][A-Za-z0-9:-]*)(?:\s|>|\/>)/);
    if (!matched) {
      return { html: firstLine, nextIndex: index + 1 };
    }

    const tagName = matched[1].toLowerCase();
    const html = [lines[index]];
    let nextIndex = index + 1;

    if (voidHtmlTags.has(tagName) || firstLine.endsWith("/>") || firstLine.match(new RegExp(`</${tagName}>`, "i"))) {
      return { html: html.join("\n"), nextIndex };
    }

    while (nextIndex < lines.length) {
      html.push(lines[nextIndex]);
      if (lines[nextIndex].match(new RegExp(`</${tagName}>`, "i"))) {
        nextIndex += 1;
        break;
      }
      nextIndex += 1;
    }

    return { html: html.join("\n"), nextIndex };
  }

  function isHorizontalRule(line) {
    return /^([-*_])(?:\s*\1){2,}$/.test(line);
  }

  function isPotentialTableStart(lines, index) {
    return index + 1 < lines.length && isTableDivider(lines[index + 1].trim());
  }

  function isTableDivider(line) {
    return /^\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)+\|?$/.test(line);
  }

  function splitTableRow(line) {
    return line.replace(/^\|/, "").replace(/\|$/, "").split("|");
  }
})();
