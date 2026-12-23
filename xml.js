"use strict";
/*
 * File: xml.js
 * Desc: Standalone XML.view. No runtime dependencies.
 * Deps: None.
 * Copyright (c) 2026 Andrés Trujillo [Mateus] @byUwUr
 *
 * https://github.com/byuwur/xml.view
 * MIT License (see LICENSE).
 */
(function (global) {
  // ===== INITIALIZATION =====
  if (global.byXMLviewer?.initialized) return;

  // ===== METADATA =====
  byXMLviewer.VERSION = "2.9"; // 2026-12-22
  // Mirrored helpers are checked by code.view/.github/scripts/check-family.mjs.
  const COMPONENT_NAME = "XML.view";
  const THEME_FILE = "xml";
  const DOCUMENT_CLASS = "byXMLdocument";
  const CONTENT_SELECTOR = ":scope > .byVIEWcontent";

  // ===== STATE =====
  const instances = new WeakMap();
  // ===== HELPERS =====
  /** Create a detached element with optional classes and plain text. */
  const node = (tag, className = "", text) => {
    const element = document.createElement(tag);
    element.className = className;
    if (text !== undefined) element.textContent = String(text);
    return element;
  };
  const button = (parent, text, label, action) => {
    const control = node("button", "", text);
    control.type = "button";
    control.title = label;
    control.setAttribute("aria-label", label);
    control.addEventListener("click", action);
    parent.appendChild(control);
    return control;
  };
  const copyButton = (parent, getText, label = "Copy source", text = "Copy") => {
    const control = button(parent, text, label, async () => {
      control.disabled = true;
      try {
        await navigator.clipboard.writeText(getText());
        control.textContent = "Copied!";
        control.dataset.state = "success";
      } catch {
        control.textContent = "Failed";
        control.dataset.state = "error";
        control.title = "Copy failed. Check clipboard access.";
      } finally {
        control.disabled = false;
      }
    });
    control.setAttribute("aria-live", "polite");
    const reset = () => {
      if (control.dataset.state === "error") return;
      delete control.dataset.state;
      control.textContent = text;
      control.title = label;
    };
    control.addEventListener("mouseleave", reset);
    control.addEventListener("focusout", reset);
    return control;
  };
  // Yield at a chunk boundary so input events and replacement renders can run.
  const pause = () => new Promise((resolve) => setTimeout(resolve, 0));

  // ===== APPEARANCE =====
  const EXTRA_PALETTES = new Set([
    "dracula",
    "darcula",
    "nord",
    "catppuccin",
    "catppuccin-frappe",
    "catppuccin-macchiato",
    "rose-pine",
    "rose-pine-moon",
    "gruvbox",
    "gruvbox-material",
    "tokyo-night",
    "tokyo-storm",
    "tokyo-moon",
    "one",
    "material",
    "material-ocean",
    "night-owl",
    "synthwave",
    "ayu",
    "everforest",
    "kanagawa",
    "selenized",
    "vscode",
    "monokai-dimmed",
    "discord",
    "slack",
    "bonyur",
    "sakura",
    "bubblegum",
    "candy",
    "rose-gold",
    "lavender",
    "cyberpunk",
    "sunset",
    "volcano",
    "amber",
    "terminal",
    "paper",
    "ink",
    "ocean",
    "forest",
    "mint",
    "ice",
    "sepia"
  ]);
  const warnedPalettes = new Set();
  /** Warn once per optional palette missing its stylesheet in the target document. */
  const warnMissingThemes = (element, palette = element.dataset.theme) => {
    if (!EXTRA_PALETTES.has(palette) || warnedPalettes.has(palette)) return;
    const document = element.ownerDocument;
    if (document.defaultView.getComputedStyle(document.documentElement).getPropertyValue(`--by-${THEME_FILE}-themes-loaded`).trim() === "1") return;
    warnedPalettes.add(palette);
    console.warn(`${COMPONENT_NAME}: Palette "${palette}" requires ${THEME_FILE}.themes.css. Import it after ${THEME_FILE}.css. https://${THEME_FILE}.byuwur.co/`);
  };

  /** Read the explicit mode first. A palette without a mode defaults to light. */
  const getLocalTheme = (target) => {
    if (["light", "dark"].includes(target.dataset.theme)) return target.dataset.theme;
    if (target.classList.contains("dark")) return "dark";
    if (target.classList.contains("light")) return "light";
    return target.dataset.theme ? "light" : null;
  };

  /** Switch the instance mode without replacing its named palette unless one is supplied. */
  const setLocalTheme = (element, mode, palette) => {
    element.removeAttribute("data-by-view-capture");
    element.classList.toggle("light", mode === "light");
    element.classList.toggle("dark", mode === "dark");
    if (palette != null) element.dataset.theme = palette;
    else if (["light", "dark"].includes(element.dataset.theme)) element.dataset.theme = mode;
  };

  /**
   * Validate appearance before changing the container's theme or palette.
   * Return a font size limited to 0.5rem to 3rem, or an empty string to keep the current size.
   * @throws {RangeError} If a supplied theme, palette or font size is invalid.
   */
  const applyAppearance = (element, options) => {
    const { theme, palette, fontSize } = options;
    if (theme != null && !["light", "dark"].includes(theme)) throw new RangeError("Theme must be light or dark.");
    if (palette != null && (typeof palette !== "string" || !/^[a-z][\w-]*$/i.test(palette) || ["light", "dark"].includes(palette))) throw new RangeError("Palette must be a CSS theme name; use theme for light or dark.");
    warnMissingThemes(element, palette ?? element.dataset.theme);
    let size = "";
    if (Number.isFinite(fontSize)) size = `${Math.max(0.5, Math.min(3, fontSize))}rem`;
    if (typeof fontSize === "string") {
      const cssSize = `clamp(0.5rem, ${fontSize}, 3rem)`;
      if (CSS.supports("font-size", cssSize)) size = cssSize;
    }
    if (fontSize != null && !size) throw new RangeError("Font size must be a finite multiplier or a CSS size.");
    // Keep palette identity in data-theme while light/dark classes select its mode.
    if (theme != null || palette != null) setLocalTheme(element, theme ?? getLocalTheme(element) ?? "light", palette);
    return size;
  };

  /** Carry the current text size and its reset value across renders unless fontSize overrides both. */
  const applyContentAppearance = (element, options, content) => {
    const size = applyAppearance(element, options);
    const previous = element.querySelector(CONTENT_SELECTOR);
    content.style.fontSize = size || previous?.style.fontSize || "";
    content.dataset.byViewDefaultFontSize = size || previous?.dataset.byViewDefaultFontSize || "";
  };

  /** Update motion classes and return whether this render should animate its entrance. */
  const syncMotion = (element, { animations = true, appearAnimation = false }) => {
    const appear = animations && appearAnimation;
    element.classList.toggle("byVIEWmotion", animations);
    element.classList.toggle("byVIEWappear", appear);
    return appear;
  };

  // ===== CONTROLS =====
  // Mirrored across the family so each viewer can run without a shared runtime.
  /** Fade one snapshot of this instance while its controls stay live. */
  const fadeTheme = (element, button, apply) => {
    // Two clicks before capture cancel each other.
    if (element.hasAttribute("data-by-view-capture")) {
      element.removeAttribute("data-by-view-capture");
      return;
    }
    let scope = element;
    if (!scope.startViewTransition) scope = element.ownerDocument;
    if (!scope.startViewTransition || scope.activeViewTransition || !CSS.supports("selector(:active-view-transition-type(by-view-theme))")) return apply();
    if (!parseFloat(getComputedStyle(element).getPropertyValue("--by-view-switch-duration"))) return apply();

    element.setAttribute("data-by-view-capture", "");
    const transition = scope.startViewTransition({
      types: ["by-view-theme"],
      update() {
        if (!element.hasAttribute("data-by-view-capture")) return;
        element.removeAttribute("data-by-view-capture");
        if (element.contains(button)) apply();
      }
    });
    transition.ready.catch(() => {
      // A skipped capture still runs the update.
    });
  };

  /** Build the theme button. Its owner binds events and synchronizes the current mode. */
  const createThemeButton = () => {
    const button = node("button", "byVIEWthemeToggle");
    button.type = "button";
    button.innerHTML = /* HTML */ `
      <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <path d="M21 12.8A9 9 0 0 1 11.2 3 9 9 0 1 0 21 12.8Z" />
      </svg>
      <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2m0 16v2M2 12h2m16 0h2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4m0-14.2-1.4 1.4M6.3 17.7l-1.4 1.4" />
      </svg>
    `;
    return button;
  };

  /**
   * Create the theme toggle, retaining legacy stylesheet links as a fallback.
   * @param {HTMLElement} element Viewer container and theme owner.
   * @returns {{button: HTMLButtonElement, sync: Function}} Theme control and label update.
   */
  const createThemeToggle = (element) => {
    // Capture the legacy stylesheet directory, light/dark mode and query or fragment separately so toggling replaces only the mode.
    const THEME_PATTERN = new RegExp(`^([^?#]*/)?${THEME_FILE}\\.(light|dark)\\.css([?#].*)?$`, "i");
    const stylesheet = [document.getElementById("byVIEWtheme"), ...document.querySelectorAll('link[rel~="stylesheet"]')].find((link) => link && THEME_PATTERN.test(link.getAttribute("href") || ""));
    const legacyTheme = () => (stylesheet?.isConnected ? (stylesheet.getAttribute("href") || "").match(THEME_PATTERN) : null);
    const getTheme = () => getLocalTheme(element) || legacyTheme()?.[2].toLowerCase() || "light";
    const button = createThemeButton();
    const sync = () => {
      const next = getTheme() === "dark" ? "light" : "dark";
      const toggles = !getLocalTheme(element) && legacyTheme() ? [button, ...document.querySelectorAll(`.${DOCUMENT_CLASS} > .byVIEWtoolbar > .byVIEWcontrols > .byVIEWthemeToggle`)] : [button];
      for (const toggle of toggles) {
        // A legacy link must not change the controls of independently themed viewers.
        if (toggle !== button && getLocalTheme(toggle.closest(`.${DOCUMENT_CLASS}`))) continue;
        toggle.title = `Switch to ${next} theme`;
        toggle.setAttribute("aria-label", toggle.title);
      }
    };
    button.addEventListener("click", () => {
      const next = getTheme() === "dark" ? "light" : "dark";
      if (!getLocalTheme(element) && legacyTheme()) {
        const href = stylesheet.getAttribute("href");
        stylesheet.setAttribute(
          "href",
          href.replace(THEME_PATTERN, (_, path = "", theme, suffix = "") => `${path}${THEME_FILE}.${next}.css${suffix}`)
        );
        sync();
        return;
      }
      fadeTheme(element, button, () => {
        // Preserve attribute-only themes and keep existing mode classes in sync.
        const palette = element.dataset.theme;
        if (!element.matches(".light, .dark") && (!palette || ["light", "dark"].includes(palette))) element.dataset.theme = next;
        else setLocalTheme(element, next, palette === "" ? next : undefined);
        sync();
      });
    });
    button.addEventListener("focus", sync);
    button.addEventListener("pointerenter", sync);
    sync();
    return { button, sync };
  };

  /**
   * Create text size controls for a renderer.
   * @param {HTMLElement} element - Renderer whose font size is changed.
   * @return {{group: HTMLElement, sync: Function}} Size controls and button state update.
   */
  const createFontSizeControls = (element) => {
    const sizes = document.createElement("div");
    sizes.className = "byVIEWfontSizes";
    const getSize = () => (parseFloat(getComputedStyle(element).fontSize) || 16) / (parseFloat(getComputedStyle(document.documentElement).fontSize) || 16);
    const decrease = document.createElement("button");
    const increase = document.createElement("button");
    const reset = document.createElement("button");
    reset.textContent = "A";
    decrease.textContent = "A-";
    increase.textContent = "A+";
    for (const [button, title] of [
      [decrease, "Decrease text size"],
      [reset, "Reset text size"],
      [increase, "Increase text size"]
    ]) {
      button.type = "button";
      button.className = "byVIEWfontSize";
      button.title = title;
      button.setAttribute("aria-label", title);
      sizes.appendChild(button);
    }
    const sync = () => {
      const size = getSize();
      decrease.disabled = size <= 0.5;
      increase.disabled = size >= 3;
    };
    for (const [button, step] of [
      [decrease, -0.125],
      [increase, 0.125]
    ]) {
      button.addEventListener("click", () => {
        const size = Math.max(0.5, Math.min(3, getSize() + step));
        element.style.fontSize = `${size}rem`;
        sync();
      });
    }
    reset.addEventListener("click", () => {
      element.style.fontSize = element.dataset.byViewDefaultFontSize;
      sync();
    });
    sync();
    return { group: sizes, sync };
  };

  /**
   * Create a copy action for the complete source, including content outside the visible rendered chunk.
   * @param {Function} getText Callback that returns the text to copy.
   * @param {string} label Human-readable label.
   * @param {Function} canCopy Whether the source is available.
   * @returns {HTMLButtonElement}
   */
  const createCopyButton = (getText, label, canCopy) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "byVIEWcopy";
    button.disabled = !canCopy();
    button.innerHTML = /* HTML */ `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640" aria-hidden="true" focusable="false">
        <!--!Font Awesome Free 7.3.1 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.-->
        <path
          d="M288 64C252.7 64 224 92.7 224 128L224 384C224 419.3 252.7 448 288 448L480 448C515.3 448 544 419.3 544 384L544 183.4C544 166 536.9 149.3 524.3 137.2L466.6 81.8C454.7 70.4 438.8 64 422.3 64L288 64zM160 192C124.7 192 96 220.7 96 256L96 512C96 547.3 124.7 576 160 576L352 576C387.3 576 416 547.3 416 512L416 496L352 496L352 512L160 512L160 256L176 256L176 192L160 192z" />
      </svg>
    `;
    const caption = document.createElement("span");
    caption.setAttribute("aria-live", "polite");
    button.appendChild(caption);
    const reset = () => {
      if (button.dataset.state === "error") return;
      delete button.dataset.state;
      caption.textContent = "Copy";
      button.title = label;
      button.setAttribute("aria-label", label);
    };
    reset();
    button.addEventListener("mouseleave", reset);
    button.addEventListener("focusout", reset);
    button.addEventListener("click", async (event) => {
      if (button.disabled) return;
      button.disabled = true;
      let message = "Copied!";
      try {
        await navigator.clipboard.writeText(getText(event));
        caption.textContent = message;
        button.dataset.state = "success";
      } catch {
        caption.textContent = "Failed";
        button.dataset.state = "error";
        message = "Copy failed. Check clipboard access.";
      } finally {
        button.disabled = !canCopy();
        button.title = `${message} ${label}`;
        button.setAttribute("aria-label", button.title);
      }
    });
    return button;
  };

  // Keep the toolbar mounted while the current renderer applies option changes.
  const mountControls = (element, content, initialOptions, getText, version, copyLabel = "Copy source") => {
    const toolbar = node("div", "byVIEWtoolbar");
    const controls = node("div", "byVIEWcontrols");
    controls.setAttribute("role", "group");
    controls.setAttribute("aria-label", "Viewer controls");
    const info = node("small", "byVIEWinfo");
    for (const [text, href] of [
      [COMPONENT_NAME, `https://github.com/byuwur/${THEME_FILE}.view`],
      ["@byUwUr", "https://byuwur.co"]
    ]) {
      const link = node("a", "", text);
      link.href = href;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      if (info.childNodes.length) info.append(` · v${version} · `);
      info.appendChild(link);
    }
    let theme, sizes, copy;
    let copyReady = false;
    const update = (options, changes = {}) => {
      const rebuild = ["toolbar", "credits", "themeToggle", "fontSizeControls", "copyButton"].some((key) => key in changes && changes[key] !== options[key]);
      if ("fontSize" in changes || "theme" in changes || "palette" in changes) {
        applyContentAppearance(element, changes, content);
        theme?.sync();
        sizes?.sync();
      }
      Object.assign(options, changes);
      const { toolbar: showToolbar = true, credits = true, themeToggle = true, fontSizeControls = true, copyButton = true, controlsCompact = true, controlsPosition, controlsSize } = options;
      if ("animations" in changes || "appearAnimation" in changes) syncMotion(element, options);
      element.classList.toggle("byVIEWcompact", controlsCompact);
      const bottom = controlsPosition === "bottom";
      toolbar.dataset.size = ["xs", "small", "regular", "large", "xl"].includes(controlsSize) ? controlsSize : "regular";
      if (showToolbar && (!toolbar.childElementCount || rebuild)) {
        controls.replaceChildren();
        if (themeToggle) {
          theme ??= createThemeToggle(element);
          controls.appendChild(theme.button);
        }
        if (fontSizeControls) {
          sizes ??= createFontSizeControls(content);
          controls.appendChild(sizes.group);
        }
        if (copyButton) {
          copy ??= createCopyButton(getText, copyLabel, () => copyReady);
          const slot = node("div", "byVIEWcopySlot");
          slot.appendChild(copy);
          controls.appendChild(slot);
        }
        toolbar.replaceChildren();
        if (credits) toolbar.appendChild(info);
        if (controls.childElementCount) toolbar.appendChild(controls);
      }
      const visible = showToolbar && toolbar.childElementCount > 0;
      element.classList.toggle("byVIEWbottom", visible && bottom);
      if (!visible) toolbar.remove();
      else if (bottom && toolbar !== element.lastElementChild) element.appendChild(toolbar);
      else if (!bottom && toolbar !== element.firstElementChild) element.prepend(toolbar);
    };
    update.setCopyReady = (ready) => {
      if (copyReady === ready) return;
      copyReady = ready;
      if (copy) copy.disabled = !ready;
    };
    update(initialOptions);
    return update;
  };

  // ===== RENDERING =====
  const xmlRecords = (document, options) => {
    const { showWhitespace = false } = options;
    if (!document) return [];
    const records = [],
      stack = [];
    // Push siblings in reverse so the stack emits records in document order without recursive traversal.
    for (let child = document.lastChild; child; child = child.previousSibling) stack.push({ value: child, parent: null });
    while (stack.length) {
      const record = stack.pop(),
        value = record.value;
      if (value.nodeType === 3 && !showWhitespace && !value.nodeValue.trim()) continue;
      record.index = records.length;
      // Index names, text, and attributes once; filtering can then retain the ancestor path of each match.
      record.search = [value.nodeName, value.nodeValue ?? "", ...Array.from(value.attributes || [], (attribute) => `${attribute.name}=${attribute.value}`)].join(" ").toLowerCase();
      records.push(record);
      for (let child = value.lastChild; child; child = child.previousSibling) stack.push({ value: child, parent: record });
    }
    return records;
  };

  // ===== LIFECYCLE =====
  // Replace the previous owner and return its cancellable state. Only the current owner may clear the host.
  const mount = (element, options, getText, previous) => {
    const { displayContainer = true } = options;
    if (!(element instanceof HTMLElement)) throw new TypeError("byXMLviewer: element must be an HTMLElement.");
    // Validate appearance before disposing the current instance, so invalid options leave it usable.
    const content = node("div", "byVIEWcontent");
    if (!previous) applyContentAppearance(element, options, content);
    const painted = element.classList.contains("byVIEWready");
    if (previous) {
      previous.active = false;
      cancelAnimationFrame(previous.motionFrame);
    } else instances.get(element)?.destroy();
    const state = { active: true, getText, content, mountedContent: previous?.mountedContent ?? content, api: previous?.api ?? {} };
    state.destroy = () => {
      if (!state.active) return;
      state.active = false;
      state.request?.abort();
      cancelAnimationFrame(state.motionFrame);
      // An old controller must not clear a replacement mounted on the same element.
      if (instances.get(element) === state) {
        instances.delete(element);
        element.replaceChildren();
        element.classList.remove(DOCUMENT_CLASS, "byVIEWplain", "byVIEWcompact", "byVIEWbottom", "byVIEWmotion", "byVIEWappear", "byVIEWready");
        element.removeAttribute("aria-busy");
      }
    };
    instances.set(element, state);
    state.error = (error) => {
      if (!state.active) return;
      state.updateControls.setCopyReady(false);
      element.setAttribute("aria-busy", "false");
      const message = node("p", "byVIEWerror", error.message);
      message.setAttribute("role", "alert");
      state.content.replaceChildren(message);
    };
    if (previous) {
      element.classList.add("byVIEWready");
      state.updateControls = previous.updateControls;
      state.updateControls.setCopyReady(false);
      return state;
    }
    element.replaceChildren();
    element.classList.add(DOCUMENT_CLASS);
    element.classList.toggle("byVIEWplain", !displayContainer);
    const appear = syncMotion(element, options);
    if (painted && !appear) element.classList.add("byVIEWready");
    else {
      // Paint opacity 0 before starting each requested fade.
      element.classList.remove("byVIEWready");
      state.motionFrame = requestAnimationFrame(() => {
        state.motionFrame = requestAnimationFrame(() => {
          if (state.active) element.classList.add("byVIEWready");
        });
      });
    }
    element.appendChild(content);
    state.updateControls = mountControls(element, content, options, (event) => instances.get(element).getText(event), byXMLviewer.VERSION);
    return state;
  };

  const sourceURL = (input, options) => {
    if (options?.sourceType === "text") return;
    // Recognize whitespace-free HTTP(S) URLs and explicit paths. Excluding // and /* from the root-path case keeps source comments from triggering a fetch.
    if (typeof input === "string") return /^(?:https?:\/\/|\.{1,2}\/|\/(?![/*]))[^\s]+$/i.test(input) ? input : undefined;
    if (input && Object.hasOwn(input, "url") && typeof input.url === "string" && Object.keys(input).length === 1) return input.url.trim() || undefined;
  };
  /**
   * Decode a response as UTF-8 and enforce limitMiB on the bytes read.
   * Compressed or missing headers cannot establish the decoded body size.
   */
  const readSource = async (response, limitMiB) => {
    if (!response.ok) {
      response.body?.cancel().catch(() => {});
      throw new Error(`Unable to load source: HTTP ${response.status}.`);
    }
    if (!response.body) return "";
    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let bytes = 0;
    let text = "";
    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) return text + decoder.decode();
        bytes += value.byteLength;
        if (bytes > limitMiB * 1024 * 1024) {
          reader.cancel().catch(() => {});
          throw new RangeError(`Source exceeds ${limitMiB} MiB.`);
        }
        text += decoder.decode(value, { stream: true });
      }
    } finally {
      reader.releaseLock();
    }
  };
  const fetchSource = async (url, signal) => {
    const response = await fetch(url, { signal });
    return readSource(response, 6);
  };

  // ===== PUBLIC API =====
  // Parse an inert XML document and render elements/attributes as text, with cancellable chunked DOM creation.
  function byXMLviewer(element, source, options = {}) {
    return renderViewer(element, source, options, undefined, sourceURL(source, options));
  }

  function renderViewer(element, source, options, previous, url) {
    if (source === undefined) source = element?.textContent ?? "";
    options = { ...options };
    const { search: showSearch = false, copyNodes = false, copyValues = false, expandCollapse = false, collapsible = true } = options;
    const state = mount(element, options, () => source, previous);
    if (url) {
      state.request = previous?.request ?? new AbortController();
      state.sourceText = previous?.sourceText ?? fetchSource(url, state.request.signal);
    }
    const actions = node("div", "byVIEWactions");
    const search = node("input");
    search.type = "search";
    search.placeholder = "Search XML";
    search.setAttribute("aria-label", "Search XML");
    if (showSearch) actions.appendChild(search);
    const status = node("p", "byVIEWstatus", "Parsing...");
    status.setAttribute("role", "status");
    const tree = node("div", "byXMLtree");
    if (expandCollapse && collapsible)
      button(actions, "Expand all", "Expand all XML nodes", () =>
        tree.querySelectorAll("details").forEach((details) => {
          details.open = true;
        })
      );
    if (expandCollapse && collapsible)
      button(actions, "Collapse all", "Collapse all XML nodes", () =>
        tree.querySelectorAll("details").forEach((details) => {
          details.open = false;
        })
      );
    const panel = node("div", "byVIEWpanel");
    panel.append(status, tree);
    state.content.append(actions, panel);
    const serializer = new XMLSerializer();
    let records = [],
      generation = 0,
      savedBranches;
    // ===== RENDERING =====
    const render = async () => {
      const version = ++generation;
      element.setAttribute("aria-busy", "true");
      const query = search.value.toLowerCase(),
        included = new Set();
      // The complete tree is rebuilt in document order. Search opens only its temporary paths.
      if (query && !savedBranches) savedBranches = Array.from(tree.querySelectorAll("details"), (branch) => branch.open);
      let branchIndex = 0;
      let matches = 0;
      for (let i = 0; i < records.length; i++) {
        const record = records[i];
        if (!query || record.search.includes(query)) {
          matches++;
          // Keep ancestor paths so matching descendants remain navigable in the filtered tree.
          for (let current = record; current && !included.has(current); current = current.parent) included.add(current);
        }
        if (i % 1000 === 0) {
          await pause();
          if (!state.active || version !== generation) return false;
        }
      }
      const root = document.createDocumentFragment(),
        containers = new Map();
      // Capture the opening XML declaration after any BOM or whitespace so the viewer can display it alongside the parsed tree.
      const declaration = typeof source === "string" ? source.match(/^\uFEFF?\s*(<\?xml\s[\s\S]*?\?>)/)?.[1] : null;
      if (declaration && !query) root.appendChild(node("div", "byXMLpi", declaration));
      let count = 0;
      for (const record of records) {
        if (!included.has(record)) continue;
        const value = record.value;
        const parent = record.parent ? containers.get(record.parent) : root;
        if (value.nodeType === 1) {
          // Native details/summary provide keyboard disclosure behavior; a noncollapsible tree uses plain containers.
          const details = node(!collapsible ? "div" : "details", "byXMLnode");
          details.open = Boolean(query) || (savedBranches?.[branchIndex++] ?? !options.collapsed);
          const summary = node(!collapsible ? "div" : "summary", "byXMLheader");
          summary.appendChild(node("span", "byXMLtag", `<${value.nodeName}`));
          for (const attribute of value.attributes) {
            summary.append(" ", node("span", "byXMLattribute", attribute.name), "=", node("span", "byXMLvalue", JSON.stringify(attribute.value)));
          }
          summary.appendChild(node("span", "byXMLtag", value.childNodes.length ? ">" : " />"));
          if (copyNodes) {
            copyButton(summary, () => serializer.serializeToString(value), "Copy XML node", "Copy node");
          }
          if (copyValues) copyButton(summary, () => value.textContent, "Copy XML value", "Copy value");
          const children = node("div", "byXMLchildren");
          details.append(summary, children);
          if (value.childNodes.length) details.appendChild(node("div", "byXMLtag", `</${value.nodeName}>`));
          parent.appendChild(details);
          containers.set(record, children);
        } else {
          const line = node("div", "byXMLleaf");
          let text = value.nodeValue ?? "",
            className = "byXMLvalue";
          if (value.nodeType === 8) {
            text = `<!--${text}-->`;
            className = "byXMLcomment";
          } else if (value.nodeType === 4) {
            text = `<![CDATA[${text}]]>`;
            className = "byXMLcdata";
          } else if (value.nodeType === 7) {
            text = `<?${value.nodeName}${text ? ` ${text}` : ""}?>`;
            className = "byXMLpi";
          }
          line.appendChild(node("span", className, text));
          if (copyValues) copyButton(line, () => value.nodeValue ?? "", "Copy XML value", "Copy value");
          parent.appendChild(line);
        }
        if (++count % 100 === 0) {
          await pause();
          if (!state.active || version !== generation) return false;
        }
      }
      if (!state.active || version !== generation) return false;
      // Publish the complete fragment only after cancellation checks; stale searches cannot replace it.
      tree.replaceChildren(root);
      if (!query) savedBranches = undefined;
      state.syncStatus = () => {
        const { statusBar = true } = options;
        status.hidden = !statusBar && records.length > 0 && (!query || matches > 0);
      };
      state.syncStatus();
      let message = "No XML document.";
      if (records.length) {
        const count = query ? matches : records.length;
        const unit = count === 1 ? "node" : "nodes";
        message = query ? `${count} matching ${unit}` : `${count} ${unit}`;
      }
      status.textContent = message;
      element.setAttribute("aria-busy", "false");
      return true;
    };
    search.addEventListener("input", () => render().catch(state.error));
    element.setAttribute("aria-busy", "true");
    state.ready = (async () => {
      try {
        if (state.sourceText) source = await state.sourceText;
        if (!state.active) return false;
        await pause();
        if (!state.active) return false;
        records = xmlRecords(byXMLviewer.parse(source), options);
        state.updateControls.setCopyReady(true);
        return await render();
      } catch (error) {
        state.error(error);
        return false;
      }
    })();
    if (previous) {
      // Publish the replacement together so the current document stays visible while rendering.
      state.ready = state.ready.then((result) => {
        if (!state.active) return false;
        const current = state.mountedContent.querySelector(".byXMLtree");
        const left = current?.scrollLeft ?? 0;
        const top = current?.scrollTop ?? 0;
        state.mountedContent.replaceChildren(...state.content.childNodes);
        state.content = state.mountedContent;
        state.content.querySelector(".byXMLtree")?.scrollTo(left, top);
        return result;
      });
    }
    Object.assign(state.api, {
      ready: state.ready,
      destroy: state.destroy,
      setOptions(changes) {
        if (!state.active) return;
        const redraw = ["collapsible", "showWhitespace", "search", "copyNodes", "expandCollapse", "copyValues"].some((key) => key in changes && changes[key] !== options[key]);
        state.updateControls(options, changes);
        if ("displayContainer" in changes) {
          const { displayContainer = true } = changes;
          element.classList.toggle("byVIEWplain", !displayContainer);
        }
        if (Object.hasOwn(changes, "statusBar")) state.syncStatus?.();
        if ("collapsed" in changes) {
          savedBranches = undefined;
          for (const branch of tree.querySelectorAll("details")) branch.open = Boolean(search.value) || !options.collapsed;
        }
        if (redraw) {
          return renderViewer(element, source, options, state, url).ready;
        }
      }
    });
    return state.api;
  }

  /**
   * Parse a string into a detached XML document. Empty input returns null.
   * Reject invalid markup and DTDs, and enforce the input, node and depth limits.
   */
  byXMLviewer.parse = (source) => {
    if (typeof source !== "string") throw new TypeError("XML input must be a string.");
    if (source.length > 2000000) throw new RangeError("XML exceeds 2 million characters.");
    if (!source.trim()) return null;
    // Reject DTDs before parsing, including external entities, but allow declaration-like text in comments/CDATA.
    for (let i = source.indexOf("<"); i !== -1; i = source.indexOf("<", i + 1)) {
      let end;
      if (source.startsWith("<!--", i)) end = "-->";
      if (source.startsWith("<![CDATA[", i)) end = "]]>";
      if (source.startsWith("<?", i)) end = "?>";
      if (end) {
        const close = source.indexOf(end, i + 2);
        i = close < 0 ? source.length : close + end.length - 1;
      } else if (/^<!DOCTYPE\b/i.test(source.slice(i, i + 10))) throw new SyntaxError("DTD/DOCTYPE declarations are not supported. External resources are never loaded.");
    }
    // This document stays detached. Only its text/attributes are copied into viewer-owned HTML.
    const document = new DOMParser().parseFromString(source, "application/xml");
    // Firefox replaces the root. Chromium and WebKit insert an XHTML error report into the partial tree.
    const root = document.documentElement;
    if (root.localName === "parsererror" && root.namespaceURI === "http://www.mozilla.org/newlayout/xml/parsererror.xml") throw new SyntaxError(root.textContent.trim());
    for (const error of document.getElementsByTagNameNS("http://www.w3.org/1999/xhtml", "parsererror")) {
      if (error.firstElementChild?.localName === "h3" && error.children[1]?.localName === "div") throw new SyntaxError(error.textContent.trim());
    }
    // Enforce depth and node budgets before building viewer records or HTML.
    const stack = [{ value: document, depth: 0 }];
    let count = 0;
    while (stack.length) {
      const { value, depth } = stack.pop();
      if (++count > 50000) throw new RangeError("XML exceeds 50,000 nodes.");
      if (depth > 256) throw new RangeError("XML exceeds 256 nesting levels.");
      for (let child = value.lastChild; child; child = child.previousSibling) stack.push({ value: child, depth: depth + 1 });
    }
    return document;
  };

  // ===== EXPORT =====
  global.byXMLviewer = byXMLviewer;
  byXMLviewer.initialized = true;
})(typeof window !== "undefined" ? window : this);
