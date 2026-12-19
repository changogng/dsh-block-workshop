window.__ModuleLoader__.load({
  id: "dsh-block-workshop",
  factory(require) {
    var module = { exports: {} };
    var exports = module.exports;
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/entry.jsx
var entry_exports = {};
__export(entry_exports, {
  default: () => entry_default
});
module.exports = __toCommonJS(entry_exports);

// src/client.jsx
var import_react6 = __toESM(require("react"), 1);

// src/client.css
var client_default = `:where(.pcl-root, .pcl-overlay) {
  --pcl-bg: var(--dsw-alias-bg-base);
  --pcl-surface: var(--dsw-alias-bg-layer-1);
  --pcl-surface-2: var(--dsw-alias-bg-layer-2);
  --pcl-popover: var(--dsw-alias-bg-overlay);
  --pcl-line: var(--dsw-alias-border-l1);
  --pcl-line-strong: var(--dsw-alias-border-l2);
  --pcl-text: var(--dsw-alias-label-primary);
  --pcl-muted: var(--dsw-alias-label-secondary);
  --pcl-accent: var(--dsw-alias-brand-primary);
  --pcl-success: var(--dsw-alias-state-success-primary);
  --pcl-warn: var(--dsw-alias-state-warn-primary);
  --pcl-danger: var(--dsw-alias-state-error-primary);
  --pcl-idle: var(--dsw-alias-state-idle-primary);
  --pcl-shadow-sm: 0 6px 18px -14px color-mix(in srgb, var(--pcl-text) 38%, transparent);
  --pcl-shadow: 0 18px 42px -30px color-mix(in srgb, var(--pcl-text) 46%, transparent);
  --pcl-shadow-lg: 0 28px 72px -32px rgba(0, 0, 0, 0.56);
  --pcl-highlight: inset 0 1px 0 color-mix(in srgb, var(--pcl-text) 6%, transparent);
  --pcl-mono: "Cascadia Code", "Cascadia Mono", "SFMono-Regular", Consolas, "Liberation Mono", monospace;
  --pcl-serif: "Palatino Linotype", "Book Antiqua", Palatino, Georgia, "Noto Serif SC", "Source Han Serif SC", "Songti SC", "STSong", "SimSun", serif;
}

.pcl-root,
.pcl-overlay,
.pcl-toast {
  box-sizing: border-box;
}
.pcl-root *,
.pcl-root *::before,
.pcl-root *::after,
.pcl-overlay *,
.pcl-overlay *::before,
.pcl-overlay *::after {
  box-sizing: border-box;
}

.pcl-root {
  position: relative;
  height: 100%;
  min-height: 0;
  overflow-y: auto;
  color: var(--pcl-text);
  background: var(--pcl-bg);
  font-family: inherit;
  font-size: 14px;
  line-height: 1.55;
  -webkit-font-smoothing: antialiased;
  text-rendering: optimizeLegibility;
  scrollbar-width: thin;
  scrollbar-color: var(--pcl-line-strong) transparent;
}
.pcl-root::-webkit-scrollbar,
.pcl-modalBody::-webkit-scrollbar { width: 7px; height: 7px; }
.pcl-root::-webkit-scrollbar-track,
.pcl-modalBody::-webkit-scrollbar-track { background: transparent; }
.pcl-root::-webkit-scrollbar-thumb,
.pcl-modalBody::-webkit-scrollbar-thumb { border-radius: 999px; background: color-mix(in srgb, var(--pcl-line-strong) 82%, transparent); }
.pcl-root::-webkit-scrollbar-thumb:hover,
.pcl-modalBody::-webkit-scrollbar-thumb:hover { background: var(--pcl-muted); }

.pcl-texture {
  position: absolute;
  inset: 0;
  pointer-events: none;
  background-image:
    radial-gradient(860px 420px at 88% -8%, color-mix(in srgb, var(--pcl-accent) 12%, transparent), transparent 68%),
    radial-gradient(500px 360px at -4% 26%, color-mix(in srgb, var(--pcl-warn) 7%, transparent), transparent 72%),
    linear-gradient(color-mix(in srgb, var(--pcl-line) 72%, transparent) 1px, transparent 1px),
    linear-gradient(90deg, color-mix(in srgb, var(--pcl-line) 72%, transparent) 1px, transparent 1px);
  background-size: auto, auto, 64px 64px, 64px 64px;
  opacity: 0.46;
  -webkit-mask-image: linear-gradient(to bottom, black 0, black 310px, transparent 760px);
  mask-image: linear-gradient(to bottom, black 0, black 310px, transparent 760px);
}

.pcl-shell {
  position: relative;
  z-index: 1;
  max-width: 1340px;
  margin: 0 auto;
  padding: 12px clamp(18px, 3.15vw, 44px) 34px;
}

.pcl-srOnly {
  position: absolute !important;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}

.pcl-icon { flex-shrink: 0; vertical-align: middle; }
.pcl-spin { animation: pcl-spin 1s linear infinite; }
.pcl-dotSeparator { color: var(--pcl-muted); }

:where(.pcl-root, .pcl-overlay) button,
:where(.pcl-root, .pcl-overlay) input,
:where(.pcl-root, .pcl-overlay) select,
:where(.pcl-root, .pcl-overlay) textarea {
  font-family: inherit;
}
:where(.pcl-root, .pcl-overlay) button { -webkit-tap-highlight-color: transparent; }
:where(.pcl-root, .pcl-overlay) :focus-visible {
  outline: 2px solid var(--pcl-accent);
  outline-offset: 2px;
}

/* Loading shell ---------------------------------------------------------------------------- */
.pcl-boot {
  min-height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 13px;
  padding: 40px;
  color: var(--pcl-muted);
  text-align: center;
}
.pcl-bootBrand {
  display: flex;
  align-items: center;
  gap: 10px;
  color: var(--pcl-text);
  font-family: var(--pcl-mono);
  font-size: 12px;
  letter-spacing: 0.16em;
}
.pcl-bootError { color: var(--pcl-danger); max-width: 480px; }

/* Top bar ---------------------------------------------------------------------------------- */
.pcl-topline {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  padding: 4px 0 15px;
  border-bottom: 1px solid var(--pcl-line);
}
.pcl-brand { display: flex; align-items: center; gap: 9px; min-width: 0; }
.pcl-brandName {
  font-family: var(--pcl-mono);
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.13em;
  color: var(--pcl-text);
  white-space: nowrap;
}
.pcl-vol {
  margin-left: 4px;
  padding: 2px 7px;
  border: 1px solid var(--pcl-line-strong);
  border-radius: 999px;
  color: var(--pcl-muted);
  font-family: var(--pcl-mono);
  font-size: 9px;
  letter-spacing: 0.08em;
  white-space: nowrap;
}
.pcl-topActions { display: flex; align-items: center; gap: 7px; }
.pcl-topLink {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 32px;
  padding: 5px 9px;
  border: 0;
  border-radius: 9px;
  background: transparent;
  color: var(--pcl-muted);
  font-size: 12px;
  font-weight: 550;
  cursor: pointer;
  transition: background-color 0.15s ease, color 0.15s ease;
}
.pcl-topLink:hover:not(:disabled) { background: var(--pcl-surface-2); color: var(--pcl-text); }
.pcl-topLink:disabled { opacity: 0.55; cursor: progress; }

/* Buttons & tiny controls ----------------------------------------------------------------- */
.pcl-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  min-height: 36px;
  padding: 8px 14px;
  border: 1px solid transparent;
  border-radius: 11px;
  background: transparent;
  color: var(--pcl-text);
  font-size: 13px;
  font-weight: 650;
  line-height: 1.2;
  white-space: nowrap;
  cursor: pointer;
  transition: background-color 0.15s ease, border-color 0.15s ease, color 0.15s ease, box-shadow 0.16s ease, opacity 0.15s ease, transform 0.12s ease;
}
.pcl-button:hover:not(:disabled) { transform: translateY(-0.5px); }
.pcl-button:active:not(:disabled) { transform: translateY(0); }
.pcl-button:disabled { opacity: 0.46; cursor: not-allowed; }
.pcl-button--ink { background: var(--pcl-text); color: var(--pcl-bg); box-shadow: var(--pcl-shadow-sm); }
.pcl-button--ink:hover:not(:disabled) { background: color-mix(in srgb, var(--pcl-text) 88%, var(--pcl-accent)); box-shadow: var(--pcl-shadow); }
.pcl-button--outline { border-color: var(--pcl-line-strong); background: transparent; color: var(--pcl-text); }
.pcl-button--outline:hover:not(:disabled) { background: var(--pcl-surface-2); border-color: var(--pcl-text); }
.pcl-button--quiet { color: var(--pcl-muted); }
.pcl-button--quiet:hover:not(:disabled) { background: var(--pcl-surface-2); color: var(--pcl-text); }
.pcl-button--sm { min-height: 32px; padding: 6px 11px; border-radius: 10px; font-size: 12px; }
.pcl-button--danger { background: var(--pcl-danger); color: var(--pcl-bg); }
.pcl-button--dangerQuiet { border-color: color-mix(in srgb, var(--pcl-danger) 26%, var(--pcl-line)); background: transparent; color: var(--pcl-danger); }
.pcl-button--dangerQuiet:hover:not(:disabled) { background: color-mix(in srgb, var(--pcl-danger) 11%, transparent); }
.pcl-textButton {
  align-self: flex-start;
  margin-top: 5px;
  padding: 4px 0;
  border: 0;
  background: transparent;
  color: var(--pcl-accent);
  font: inherit;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
}
.pcl-textButton:hover { text-decoration: underline; text-underline-offset: 3px; }
.pcl-textLink {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: var(--pcl-muted);
  font-size: 12px;
  text-decoration: none;
}
.pcl-textLink:hover { color: var(--pcl-text); text-decoration: underline; text-underline-offset: 3px; }
.pcl-iconButton {
  display: grid;
  place-items: center;
  flex-shrink: 0;
  width: 30px;
  height: 30px;
  padding: 0;
  border: 1px solid var(--pcl-line);
  border-radius: 9px;
  background: transparent;
  color: var(--pcl-muted);
  cursor: pointer;
  transition: background-color 0.15s ease, border-color 0.15s ease, color 0.15s ease;
}
.pcl-iconButton:hover:not(:disabled) { color: var(--pcl-text); border-color: var(--pcl-line-strong); background: var(--pcl-surface-2); }
.pcl-iconButton:disabled { opacity: 0.45; cursor: not-allowed; }
.pcl-iconButton--danger:hover:not(:disabled) { color: var(--pcl-danger); border-color: color-mix(in srgb, var(--pcl-danger) 35%, var(--pcl-line)); background: color-mix(in srgb, var(--pcl-danger) 8%, transparent); }

.pcl-pill {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  width: fit-content;
  padding: 3px 8px;
  border: 1px solid var(--pcl-line);
  border-radius: 999px;
  background: var(--pcl-surface-2);
  color: var(--pcl-muted);
  font-size: 10.5px;
  font-weight: 650;
  line-height: 1.35;
  white-space: nowrap;
}
.pcl-pill--success { border-color: color-mix(in srgb, var(--pcl-success) 30%, var(--pcl-line)); color: var(--pcl-success); background: color-mix(in srgb, var(--pcl-success) 9%, transparent); }
.pcl-pill--warn { border-color: color-mix(in srgb, var(--pcl-warn) 30%, var(--pcl-line)); color: var(--pcl-warn); background: color-mix(in srgb, var(--pcl-warn) 10%, transparent); }
.pcl-pill--danger { border-color: color-mix(in srgb, var(--pcl-danger) 30%, var(--pcl-line)); color: var(--pcl-danger); background: color-mix(in srgb, var(--pcl-danger) 9%, transparent); }

.pcl-spinnerWrap { display: inline-flex; align-items: center; justify-content: center; }
.pcl-spinner {
  display: inline-block;
  width: 16px;
  height: 16px;
  border: 2px solid color-mix(in srgb, currentColor 24%, transparent);
  border-top-color: currentColor;
  border-radius: 50%;
  animation: pcl-spin 0.8s linear infinite;
}

/* Hero ------------------------------------------------------------------------------------ */
.pcl-hero {
  display: grid;
  grid-template-columns: minmax(0, 1.25fr) minmax(310px, 0.82fr);
  gap: clamp(22px, 3.4vw, 52px);
  align-items: center;
  padding: clamp(30px, 4.1vw, 54px) 0 clamp(25px, 3.2vw, 40px);
}
.pcl-kicker {
  display: flex;
  align-items: center;
  gap: 10px;
  margin: 0 0 17px;
  color: var(--pcl-muted);
  font-family: var(--pcl-mono);
  font-size: 10.5px;
  font-weight: 600;
  letter-spacing: 0.14em;
}
.pcl-kickerDash { display: inline-block; width: 26px; height: 1px; background: var(--pcl-muted); opacity: 0.7; }
.pcl-heroTitle {
  margin: 0;
  color: var(--pcl-text);
  font-family: var(--pcl-serif);
  font-size: clamp(39px, 4.55vw, 64px);
  font-weight: 600;
  line-height: 1.12;
  letter-spacing: -0.035em;
}
.pcl-heroTitle span, .pcl-heroTitle em { display: block; text-wrap: balance; }
.pcl-heroTitle em {
  margin-top: 3px;
  color: var(--pcl-accent);
  font-weight: 500;
  font-style: italic;
  text-decoration: underline;
  text-decoration-color: color-mix(in srgb, var(--pcl-accent) 28%, transparent);
  text-decoration-thickness: 1px;
  text-underline-offset: 9px;
}
:lang(zh) .pcl-heroTitle em { font-style: normal; letter-spacing: -0.045em; }
.pcl-heroSub {
  max-width: 530px;
  margin: 25px 0 16px;
  color: var(--pcl-muted);
  font-size: 15px;
  line-height: 1.75;
  text-wrap: pretty;
}
.pcl-proofRow { display: flex; flex-wrap: wrap; gap: 7px; }
.pcl-proofRow span {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 4px 8px;
  border: 1px solid var(--pcl-line);
  border-radius: 7px;
  background: color-mix(in srgb, var(--pcl-surface) 66%, transparent);
  color: var(--pcl-muted);
  font-size: 10.5px;
  line-height: 1.4;
}
.pcl-onboardCard {
  display: flex;
  align-items: center;
  gap: 11px;
  width: min(100%, 590px);
  margin-top: 21px;
  padding: 12px 14px;
  border: 1px solid var(--pcl-line-strong);
  border-radius: 15px;
  background: var(--pcl-surface);
  color: var(--pcl-text);
  text-align: left;
  cursor: pointer;
  transition: border-color 0.16s ease, transform 0.16s ease, box-shadow 0.16s ease;
}
.pcl-onboardCard:hover { transform: translateY(-2px); border-color: var(--pcl-accent); box-shadow: var(--pcl-shadow); }
.pcl-onboardGlyph {
  display: grid;
  place-items: center;
  width: 37px;
  height: 37px;
  flex-shrink: 0;
  border: 1px solid color-mix(in srgb, var(--pcl-warn) 30%, var(--pcl-line));
  border-radius: 11px;
  color: var(--pcl-warn);
  background: color-mix(in srgb, var(--pcl-warn) 10%, transparent);
}
.pcl-onboardCopy { display: flex; flex-direction: column; gap: 2px; min-width: 0; flex: 1; }
.pcl-onboardCopy strong { font-size: 12.5px; font-weight: 650; }
.pcl-onboardCopy small { color: var(--pcl-muted); font-size: 11px; line-height: 1.45; }
.pcl-onboardCta {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  flex-shrink: 0;
  color: var(--pcl-accent);
  font-size: 12px;
  font-weight: 650;
}

/* Target card ----------------------------------------------------------------------------- */
.pcl-targetCard {
  position: relative;
  overflow: hidden;
  padding: 18px 20px 18px;
  border: 1px solid var(--pcl-line);
  border-radius: 24px;
  background:
    radial-gradient(240px 200px at 104% 2%, color-mix(in srgb, var(--pcl-accent) 10%, transparent), transparent 70%),
    linear-gradient(142deg, color-mix(in srgb, var(--pcl-accent) 4%, var(--pcl-surface)), var(--pcl-surface) 64%);
  box-shadow: var(--pcl-highlight), var(--pcl-shadow);
}
.pcl-targetCard::before {
  content: "";
  position: absolute;
  top: 11px;
  right: 18px;
  width: 52px;
  height: 52px;
  border-top: 1px solid color-mix(in srgb, var(--pcl-line-strong) 75%, transparent);
  border-right: 1px solid color-mix(in srgb, var(--pcl-line-strong) 75%, transparent);
  border-radius: 0 10px 0 0;
  pointer-events: none;
  opacity: 0.8;
}
.pcl-targetTop { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
.pcl-microEyebrow {
  margin: 0;
  color: var(--pcl-muted);
  font-family: var(--pcl-mono);
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 0.13em;
  text-transform: uppercase;
}
.pcl-targetMain { display: flex; align-items: center; justify-content: space-between; gap: 10px; min-height: 144px; }
.pcl-targetCopy { min-width: 0; position: relative; z-index: 1; }
.pcl-targetKicker {
  display: block;
  margin-top: 7px;
  color: var(--pcl-muted);
  font-family: var(--pcl-mono);
  font-size: 9.5px;
  font-weight: 600;
  letter-spacing: 0.13em;
}
.pcl-targetVersion {
  margin: 2px 0 7px;
  color: var(--pcl-text);
  font-family: var(--pcl-serif);
  font-size: clamp(38px, 3.5vw, 50px);
  font-weight: 600;
  line-height: 1;
  letter-spacing: -0.045em;
  white-space: nowrap;
}
.pcl-targetLoader { display: flex; align-items: center; flex-wrap: wrap; gap: 6px; color: var(--pcl-muted); font-size: 12px; }
.pcl-targetLoader span:first-child { color: var(--pcl-text); font-weight: 650; }
.pcl-blockScene {
  width: clamp(140px, 15.5vw, 186px);
  height: auto;
  flex-shrink: 0;
  margin: -4px -24px -22px 0;
  pointer-events: none;
}
.pcl-targetEmptyTitle {
  margin: 8px 0 7px;
  color: var(--pcl-text);
  font-family: var(--pcl-serif);
  font-size: clamp(22px, 2vw, 27px);
  font-weight: 600;
  line-height: 1.15;
  letter-spacing: -0.03em;
  white-space: nowrap;
}
.pcl-targetEmptyBody { margin: 0; color: var(--pcl-muted); font-size: 12px; line-height: 1.65; max-width: 235px; }
.pcl-targetFacts { display: grid; gap: 7px; margin: 2px 0 14px; position: relative; z-index: 1; }
.pcl-targetFacts div { display: grid; gap: 1px; min-width: 0; }
.pcl-targetFacts dt { color: var(--pcl-muted); font-family: var(--pcl-mono); font-size: 9.5px; letter-spacing: 0.1em; text-transform: uppercase; }
.pcl-targetFacts dd { margin: 0; overflow: hidden; color: var(--pcl-text); font-family: var(--pcl-mono); font-size: 11.5px; line-height: 1.5; text-overflow: ellipsis; white-space: nowrap; }
.pcl-targetButton { width: 100%; min-height: 35px; padding: 7px 12px; font-size: 12px; }
.pcl-liveDot { display: inline-block; width: 6px; height: 6px; flex-shrink: 0; border-radius: 50%; background: var(--pcl-idle); }
.pcl-liveDot.is-on { background: var(--pcl-success); box-shadow: 0 0 0 3px color-mix(in srgb, var(--pcl-success) 17%, transparent); }

.pcl-compactBar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-top: 14px;
  padding: 11px 13px;
  border: 1px solid var(--pcl-line);
  border-radius: 14px;
  background: color-mix(in srgb, var(--pcl-surface) 78%, transparent);
}
.pcl-compactTarget { display: flex; align-items: center; gap: 10px; min-width: 0; }
.pcl-compactTargetCopy { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
.pcl-compactTargetCopy strong { color: var(--pcl-text); font-size: 12px; font-weight: 650; line-height: 1.4; }
.pcl-compactTargetCopy small { overflow: hidden; color: var(--pcl-muted); font-family: var(--pcl-mono); font-size: 10.5px; line-height: 1.45; text-overflow: ellipsis; white-space: nowrap; }

/* Navigation ------------------------------------------------------------------------------ */
.pcl-navRow {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  border-bottom: 1px solid var(--pcl-line);
}
.pcl-tabs { display: flex; gap: 3px; min-width: 0; }
.pcl-tab {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  margin-bottom: -1px;
  padding: 11px 15px 12px;
  border: 0;
  border-bottom: 2px solid transparent;
  border-radius: 11px 11px 0 0;
  background: transparent;
  color: var(--pcl-muted);
  font-size: 13.5px;
  font-weight: 650;
  white-space: nowrap;
  cursor: pointer;
  transition: color 0.15s ease, background-color 0.15s ease, border-color 0.15s ease;
}
.pcl-tab:hover { color: var(--pcl-text); background: var(--pcl-surface-2); }
.pcl-tab.is-active { border-bottom-color: var(--pcl-text); color: var(--pcl-text); }
.pcl-tabPanel { display: block; }
.pcl-tabCount, .pcl-countBubble {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 19px;
  height: 18px;
  padding: 0 6px;
  border: 1px solid var(--pcl-line);
  border-radius: 999px;
  background: var(--pcl-surface-2);
  color: var(--pcl-muted);
  font-family: var(--pcl-mono);
  font-variant-numeric: tabular-nums;
  font-size: 10px;
  font-weight: 600;
  line-height: 1;
}
.pcl-tab.is-active .pcl-tabCount { border-color: transparent; background: var(--pcl-text); color: var(--pcl-bg); }
.pcl-checkBtn {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  flex-shrink: 0;
  padding: 7px 12px;
  border: 1px solid var(--pcl-line);
  border-radius: 999px;
  background: var(--pcl-surface);
  color: var(--pcl-text);
  font: inherit;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  transition: border-color 0.15s ease, background-color 0.15s ease;
}
.pcl-checkBtn:hover:not(:disabled) { border-color: var(--pcl-line-strong); background: var(--pcl-surface-2); }
.pcl-checkBtn:disabled { opacity: 0.48; cursor: not-allowed; }
.pcl-checkBtn.has-badge { border-color: color-mix(in srgb, var(--pcl-warn) 45%, var(--pcl-line)); }
.pcl-checkBtn .pcl-countBubble { border-color: transparent; background: var(--pcl-warn); color: var(--pcl-bg); }

/* Discover section ------------------------------------------------------------------------ */
.pcl-section { display: flex; flex-direction: column; gap: 17px; padding-top: 21px; }
.pcl-kindGrid { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 9px; }
.pcl-kindPanel { display: flex; flex-direction: column; gap: 17px; }
.pcl-kindCard {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
  padding: 10px 11px;
  border: 1px solid var(--pcl-line);
  border-radius: 15px;
  background: var(--pcl-surface);
  color: var(--pcl-text);
  text-align: left;
  cursor: pointer;
  transition: transform 0.16s ease, border-color 0.16s ease, background-color 0.16s ease, box-shadow 0.16s ease;
}
.pcl-kindCard:hover { transform: translateY(-1px); border-color: var(--pcl-line-strong); background: color-mix(in srgb, var(--pcl-surface) 84%, var(--pcl-surface-2)); box-shadow: var(--pcl-shadow-sm); }
.pcl-kindCard.is-active {
  border-color: color-mix(in srgb, var(--pcl-kind-color) 52%, var(--pcl-text));
  background: color-mix(in srgb, var(--pcl-kind-color) 7%, var(--pcl-surface));
  box-shadow: var(--pcl-highlight), 0 10px 22px -20px color-mix(in srgb, var(--pcl-kind-color) 65%, var(--pcl-text));
}
.pcl-kindGlyph {
  display: grid;
  place-items: center;
  width: 35px;
  height: 35px;
  flex-shrink: 0;
  border: 1px solid color-mix(in srgb, var(--pcl-kind-color) 26%, transparent);
  border-radius: 11px;
  background: color-mix(in srgb, var(--pcl-kind-color) 15%, var(--pcl-surface));
  color: var(--pcl-kind-color);
}
.pcl-kindCopy { display: flex; flex-direction: column; gap: 1px; min-width: 0; overflow: hidden; }
.pcl-kindName { color: var(--pcl-text); font-size: 13px; font-weight: 650; white-space: nowrap; }
.pcl-kindHint { overflow: hidden; color: var(--pcl-muted); font-size: 10.5px; line-height: 1.45; text-overflow: ellipsis; white-space: nowrap; }
.pcl-kind-mod { --pcl-kind-color: #72a763; }
.pcl-kind-shader { --pcl-kind-color: #d3984d; }
.pcl-kind-resourcepack { --pcl-kind-color: #5c9ebf; }
.pcl-kind-modpack { --pcl-kind-color: #b67958; }
.pcl-kind-world { --pcl-kind-color: #8794cc; }

.pcl-searchBar { display: flex; align-items: center; gap: 9px; flex-wrap: wrap; }
.pcl-searchField {
  display: flex;
  align-items: center;
  flex: 1 1 320px;
  gap: 9px;
  height: 46px;
  padding: 0 13px;
  border: 1px solid var(--pcl-line-strong);
  border-radius: 14px;
  background: var(--pcl-surface);
  color: var(--pcl-muted);
  transition: border-color 0.16s ease, box-shadow 0.16s ease, color 0.16s ease;
}
.pcl-searchField:focus-within {
  border-color: var(--pcl-accent);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--pcl-accent) 18%, transparent);
  color: var(--pcl-text);
}
.pcl-searchField input {
  flex: 1;
  min-width: 0;
  height: 100%;
  padding: 0;
  border: 0;
  outline: 0;
  background: transparent;
  color: var(--pcl-text);
  font-size: 13.5px;
}
.pcl-searchField input::placeholder { color: color-mix(in srgb, var(--pcl-muted) 78%, transparent); }
.pcl-searchClear {
  display: grid;
  place-items: center;
  width: 24px;
  height: 24px;
  flex-shrink: 0;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: var(--pcl-surface-2);
  color: var(--pcl-muted);
  cursor: pointer;
  transition: background-color 0.14s ease, color 0.14s ease;
}
.pcl-searchClear:hover { color: var(--pcl-text); background: color-mix(in srgb, var(--pcl-line) 55%, var(--pcl-surface-2)); }
.pcl-searchSubmit { height: 46px; padding: 0 20px; border-radius: 14px; }
.pcl-sortSelect {
  position: relative;
  display: flex;
  align-items: center;
  gap: 7px;
  height: 46px;
  padding: 0 12px;
  border: 1px solid var(--pcl-line);
  border-radius: 14px;
  background: var(--pcl-surface);
  color: var(--pcl-muted);
  font-size: 11px;
  white-space: nowrap;
  transition: border-color 0.15s ease, box-shadow 0.15s ease;
}
.pcl-sortSelect:hover { border-color: var(--pcl-line-strong); }
.pcl-sortSelect:focus-within { border-color: var(--pcl-accent); box-shadow: 0 0 0 3px color-mix(in srgb, var(--pcl-accent) 14%, transparent); }
.pcl-sortSelect select {
  max-width: 130px;
  padding: 0 19px 0 0;
  border: 0;
  outline: 0;
  appearance: none;
  background: transparent;
  color: var(--pcl-text);
  font-size: 12.5px;
  font-weight: 600;
  cursor: pointer;
}
.pcl-sortSelect > svg { position: absolute; right: 10px; pointer-events: none; color: var(--pcl-muted); }
.pcl-sortSelect option { background: var(--pcl-surface); color: var(--pcl-text); }
.pcl-resultsMeta { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 6px 12px; margin-top: -4px; }
.pcl-filterLine { display: flex; align-items: center; gap: 8px; margin: 0; color: var(--pcl-muted); font-size: 11.5px; }
.pcl-resultCount { margin: 0; color: var(--pcl-muted); font-family: var(--pcl-mono); font-variant-numeric: tabular-nums; font-size: 10.5px; letter-spacing: 0.02em; }

/* Cards ----------------------------------------------------------------------------------- */
.pcl-cardGrid { display: grid; grid-template-columns: repeat(auto-fill, minmax(264px, 1fr)); gap: 13px; }
.pcl-card {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 10px;
  min-height: 213px;
  overflow: hidden;
  padding: 17px 16px 13px;
  border: 1px solid var(--pcl-line);
  border-radius: 18px;
  background: var(--pcl-surface);
  color: var(--pcl-text);
  box-shadow: var(--pcl-highlight);
  transition: transform 0.17s ease, border-color 0.17s ease, background-color 0.17s ease, box-shadow 0.17s ease;
}
.pcl-card::before {
  content: "";
  position: absolute;
  inset: 0 auto auto 0;
  width: 100%;
  height: 2px;
  background: linear-gradient(90deg, var(--pcl-kind-color), transparent 68%);
  opacity: 0.58;
  transition: opacity 0.18s ease;
}
.pcl-card:hover { transform: translateY(-2px); border-color: var(--pcl-line-strong); background: color-mix(in srgb, var(--pcl-surface) 92%, var(--pcl-surface-2)); box-shadow: var(--pcl-highlight), var(--pcl-shadow); }
.pcl-card:hover::before { opacity: 0.94; }
.pcl-cardTop { display: flex; align-items: flex-start; gap: 10px; }
.pcl-cardHeading { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
.pcl-cardTitle {
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--pcl-text);
  font: inherit;
  font-size: 14.5px;
  font-weight: 650;
  line-height: 1.35;
  letter-spacing: -0.01em;
  text-align: left;
  overflow-wrap: anywhere;
  cursor: pointer;
}
.pcl-cardTitle:hover { text-decoration: underline; text-underline-offset: 3px; }
.pcl-cardAuthor { overflow: hidden; color: var(--pcl-muted); font-size: 11.5px; text-overflow: ellipsis; white-space: nowrap; }
.pcl-cardDesc {
  display: -webkit-box;
  margin: 0;
  overflow: hidden;
  color: var(--pcl-muted);
  font-size: 12.5px;
  line-height: 1.62;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 3;
  min-height: 3.05em;
}
.pcl-tagRow { display: flex; flex-wrap: wrap; gap: 5px; min-height: 20px; }
.pcl-tag {
  display: inline-block;
  padding: 2px 6px;
  border: 1px solid var(--pcl-line);
  border-radius: 6px;
  background: color-mix(in srgb, var(--pcl-surface-2) 70%, transparent);
  color: var(--pcl-muted);
  font-family: var(--pcl-mono);
  font-size: 10.5px;
  line-height: 1.45;
  white-space: nowrap;
}
.pcl-cardFooter { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-top: auto; padding-top: 3px; }
.pcl-cardStats { display: flex; align-items: center; gap: 10px; color: var(--pcl-muted); font-family: var(--pcl-mono); font-variant-numeric: tabular-nums; font-size: 11px; }
.pcl-installedTag {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  max-width: 100%;
  overflow: hidden;
  padding: 2px 7px;
  border: 1px solid color-mix(in srgb, var(--pcl-success) 32%, var(--pcl-line));
  border-radius: 6px;
  background: color-mix(in srgb, var(--pcl-success) 9%, transparent);
  color: var(--pcl-success);
  font-size: 10.5px;
  font-weight: 650;
  line-height: 1.45;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.pcl-cardStats span { display: inline-flex; align-items: center; gap: 4px; }
.pcl-cardAction {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 4px 0 4px 4px;
  border: 0;
  background: transparent;
  color: var(--pcl-text);
  font: inherit;
  font-size: 11.5px;
  font-weight: 650;
  white-space: nowrap;
  cursor: pointer;
}
.pcl-cardAction:hover { color: var(--pcl-accent); }
.pcl-cardAction .pcl-icon { transition: transform 0.15s ease; }
.pcl-cardAction:hover .pcl-icon { transform: translateX(2px); }

.pcl-projectIcon {
  display: grid;
  place-items: center;
  flex-shrink: 0;
  width: 43px;
  height: 43px;
  overflow: hidden;
  border: 1px solid color-mix(in srgb, var(--pcl-kind-color) 26%, var(--pcl-line));
  border-radius: 12px;
  background: color-mix(in srgb, var(--pcl-kind-color) 15%, var(--pcl-surface-2));
  color: var(--pcl-kind-color);
  font-family: var(--pcl-mono);
}
.pcl-projectIcon img { display: block; width: 100%; height: 100%; object-fit: cover; }
.pcl-projectIcon--lg { width: 60px; height: 60px; border-radius: 16px; }
.pcl-monogram { color: var(--pcl-text); font-size: 11px; font-weight: 700; letter-spacing: -0.02em; }
.pcl-projectIcon--lg .pcl-monogram { font-size: 17px; }

.pcl-loadMoreRow { display: flex; align-items: center; justify-content: center; padding: 7px 0 0; }
.pcl-endMark { color: var(--pcl-muted); font-family: var(--pcl-mono); font-size: 10px; letter-spacing: 0.05em; opacity: 0.7; }

/* Empty, error, skeleton ----------------------------------------------------------------- */
.pcl-empty {
  display: flex;
  align-items: center;
  gap: 20px;
  padding: 25px 27px;
  border: 1px dashed var(--pcl-line-strong);
  border-radius: 20px;
  background: color-mix(in srgb, var(--pcl-surface) 66%, transparent);
  color: var(--pcl-muted);
}
.pcl-emptyBlocks { width: 126px; height: auto; flex-shrink: 0; color: var(--pcl-muted); }
.pcl-emptyTitle { margin: 0 0 5px; color: var(--pcl-text); font-family: var(--pcl-serif); font-size: 24px; font-weight: 600; line-height: 1.15; letter-spacing: -0.025em; }
.pcl-emptyBody { max-width: 490px; margin: 0; color: var(--pcl-muted); font-size: 12.5px; line-height: 1.7; }
.pcl-emptyActions { display: flex; gap: 8px; margin-top: 12px; flex-wrap: wrap; }
.pcl-errorPanel {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 13px 15px;
  border: 1px solid color-mix(in srgb, var(--pcl-danger) 28%, var(--pcl-line));
  border-radius: 13px;
  background: color-mix(in srgb, var(--pcl-danger) 7%, var(--pcl-surface));
  color: var(--pcl-text);
  font-size: 12.5px;
}
.pcl-errorPanel > div { flex: 1; min-width: 0; }
.pcl-errorPanel strong { font-weight: 650; }
.pcl-errorPanel p { margin: 3px 0 0; color: var(--pcl-muted); overflow-wrap: anywhere; }
.pcl-errorIcon { display: inline-flex; color: var(--pcl-danger); margin-top: 1px; }
.pcl-errorPanel .pcl-button { flex-shrink: 0; }
.pcl-inlineError { margin: 0; padding: 9px 11px; border: 1px solid color-mix(in srgb, var(--pcl-danger) 30%, var(--pcl-line)); border-radius: 10px; background: color-mix(in srgb, var(--pcl-danger) 8%, transparent); color: var(--pcl-danger); font-size: 12px; line-height: 1.55; overflow-wrap: anywhere; }
.pcl-inlineHint { margin: 0; color: var(--pcl-muted); font-size: 11.5px; line-height: 1.55; }
.pcl-callout { display: flex; align-items: flex-start; gap: 10px; padding: 12px 14px; border: 1px solid var(--pcl-line); border-radius: 13px; background: var(--pcl-surface-2); color: var(--pcl-text); font-size: 12.5px; line-height: 1.6; }
.pcl-callout > .pcl-icon, .pcl-callout > svg { flex-shrink: 0; color: var(--pcl-warn); margin-top: 2px; }
.pcl-callout--warn { border-color: color-mix(in srgb, var(--pcl-warn) 28%, var(--pcl-line)); background: color-mix(in srgb, var(--pcl-warn) 8%, var(--pcl-surface)); }
.pcl-callout--pack { border-color: color-mix(in srgb, var(--pcl-accent) 28%, var(--pcl-line)); background: color-mix(in srgb, var(--pcl-accent) 7%, var(--pcl-surface)); }
.pcl-callout--pack > div { min-width: 0; }
.pcl-callout--pack p { margin: 3px 0 0; color: var(--pcl-muted); font-size: 12px; overflow-wrap: anywhere; }
.pcl-calloutGlyph { display: inline-flex; color: var(--pcl-accent); flex-shrink: 0; margin-top: 1px; }
.pcl-note { display: flex; align-items: flex-start; gap: 10px; padding: 12px 14px; border: 1px solid var(--pcl-line); border-radius: 14px; background: var(--pcl-surface); }
.pcl-note--safe { border-color: color-mix(in srgb, var(--pcl-success) 22%, var(--pcl-line)); background: color-mix(in srgb, var(--pcl-success) 6%, var(--pcl-surface)); max-width: 580px; }
.pcl-noteIcon { display: inline-flex; flex-shrink: 0; margin-top: 1px; color: var(--pcl-success); }
.pcl-note strong { display: block; font-size: 12.5px; font-weight: 650; }
.pcl-note p { margin: 2px 0 0; color: var(--pcl-muted); font-size: 12px; line-height: 1.65; }
.pcl-warningList { display: flex; flex-direction: column; gap: 5px; margin: 0; padding: 0; list-style: none; color: var(--pcl-warn); font-size: 12px; }
.pcl-warningList li { display: flex; align-items: flex-start; gap: 6px; overflow-wrap: anywhere; }
.pcl-warningList--tight { margin-top: -3px; }
.pcl-quietText { margin: 0; color: var(--pcl-muted); font-size: 12.5px; line-height: 1.7; }
.pcl-quietText--center { text-align: center; padding: 25px 0; }

.pcl-skeletonCard { pointer-events: none; }
.pcl-skeletonRow { display: flex; align-items: center; gap: 10px; }
.pcl-skeletonCol { display: flex; flex-direction: column; gap: 7px; flex: 1; }
.pcl-skeleton { display: block; border-radius: 8px; background: linear-gradient(90deg, var(--pcl-surface-2) 20%, color-mix(in srgb, var(--pcl-surface-2) 45%, var(--pcl-surface)) 48%, var(--pcl-surface-2) 78%); background-size: 220% 100%; animation: pcl-shimmer 1.45s linear infinite; }
.pcl-skeletonIcon { width: 43px; height: 43px; border-radius: 12px; flex-shrink: 0; }
.pcl-skeletonTitle { width: 62%; height: 14px; }
.pcl-skeletonShort { width: 34%; height: 9px; }
.pcl-skeletonLine { width: 96%; height: 11px; margin-top: 3px; }
.pcl-skeletonLine--short { width: 70%; }

/* World import ---------------------------------------------------------------------------- */
.pcl-worldLayout { display: grid; grid-template-columns: minmax(0, 1fr) minmax(305px, 0.8fr); gap: clamp(22px, 4.3vw, 56px); align-items: start; }
.pcl-worldIntro { padding-top: 4px; }
.pcl-panelTitle { margin: 4px 0 11px; color: var(--pcl-text); font-family: var(--pcl-serif); font-size: clamp(28px, 3.05vw, 42px); font-weight: 600; line-height: 1.13; letter-spacing: -0.03em; text-wrap: balance; }
.pcl-panelLead { max-width: 640px; margin: 0; color: var(--pcl-muted); font-size: 13px; line-height: 1.75; text-wrap: pretty; }
.pcl-ruleList { display: grid; gap: 9px; margin: 20px 0; padding: 0; list-style: none; }
.pcl-ruleList li { display: flex; align-items: center; gap: 9px; color: var(--pcl-text); font-size: 12.5px; }
.pcl-ruleList li > span { display: grid; place-items: center; width: 21px; height: 21px; flex-shrink: 0; border: 1px solid color-mix(in srgb, var(--pcl-success) 32%, var(--pcl-line)); border-radius: 50%; color: var(--pcl-success); background: color-mix(in srgb, var(--pcl-success) 8%, transparent); }
.pcl-worldSide { display: flex; flex-direction: column; gap: 14px; min-width: 0; }
.pcl-formCard { display: flex; flex-direction: column; gap: 13px; padding: 17px; border: 1px solid var(--pcl-line); border-radius: 20px; background: var(--pcl-surface); box-shadow: var(--pcl-highlight), var(--pcl-shadow); }
.pcl-segmented { display: grid; grid-template-columns: 1fr 1fr; gap: 4px; padding: 4px; border: 1px solid var(--pcl-line); border-radius: 12px; background: var(--pcl-surface-2); }
.pcl-segmented button { display: inline-flex; align-items: center; justify-content: center; gap: 6px; padding: 7px 6px; border: 0; border-radius: 8px; background: transparent; color: var(--pcl-muted); font: inherit; font-size: 11.5px; font-weight: 600; cursor: pointer; transition: background-color 0.15s ease, color 0.15s ease, box-shadow 0.15s ease; }
.pcl-segmented button.is-active { background: var(--pcl-surface); color: var(--pcl-text); box-shadow: 0 3px 8px -5px color-mix(in srgb, var(--pcl-text) 50%, transparent); }
.pcl-field { display: flex; flex-direction: column; gap: 5px; min-width: 0; margin: 0; padding: 0; border: 0; }
.pcl-fieldLabel, .pcl-subLabel { display: block; margin: 0; color: var(--pcl-text); font-size: 11.5px; font-weight: 650; letter-spacing: 0.01em; }
.pcl-field > input, .pcl-inputWithButton input {
  width: 100%;
  min-width: 0;
  padding: 9px 11px;
  border: 1px solid var(--pcl-line);
  border-radius: 10px;
  outline: 0;
  background: var(--pcl-bg);
  color: var(--pcl-text);
  font: inherit;
  font-size: 12.5px;
  line-height: 1.5;
  transition: border-color 0.15s ease, box-shadow 0.15s ease;
}
.pcl-field > input::placeholder, .pcl-inputWithButton input::placeholder { color: color-mix(in srgb, var(--pcl-muted) 72%, transparent); }
.pcl-field > input:focus, .pcl-inputWithButton input:focus { border-color: var(--pcl-accent); box-shadow: 0 0 0 3px color-mix(in srgb, var(--pcl-accent) 15%, transparent); }
.pcl-fieldHint { margin: 1px 0 0; color: var(--pcl-muted); font-size: 11.5px; line-height: 1.55; }
.pcl-submitWide { width: 100%; min-height: 41px; }
.pcl-formFootnote { margin: 0; color: var(--pcl-muted); font-size: 11px; line-height: 1.55; }
.pcl-worldInstalled { padding: 4px 3px 0; }
.pcl-subhead { display: flex; align-items: center; gap: 8px; margin-bottom: 7px; }
.pcl-subhead h3 { margin: 0; color: var(--pcl-text); font-size: 12px; font-weight: 650; }
.pcl-countBadge { display: inline-flex; align-items: center; justify-content: center; min-width: 18px; height: 17px; padding: 0 5px; border: 1px solid var(--pcl-line); border-radius: 999px; color: var(--pcl-muted); font-family: var(--pcl-mono); font-size: 9.5px; }
.pcl-compactList { display: flex; flex-direction: column; gap: 4px; margin: 0; padding: 0; list-style: none; }
.pcl-compactList li { display: flex; align-items: center; gap: 9px; padding: 7px 0; }
.pcl-compactGlyph { display: grid; place-items: center; width: 29px; height: 29px; flex-shrink: 0; border-radius: 8px; background: color-mix(in srgb, var(--pcl-kind-color) 14%, var(--pcl-surface)); color: var(--pcl-kind-color); }
.pcl-compactCopy { display: flex; flex-direction: column; gap: 1px; flex: 1; min-width: 0; }
.pcl-compactCopy strong { overflow: hidden; color: var(--pcl-text); font-size: 12px; font-weight: 600; text-overflow: ellipsis; white-space: nowrap; }
.pcl-compactCopy small { overflow: hidden; color: var(--pcl-muted); font-family: var(--pcl-mono); font-size: 9.5px; text-overflow: ellipsis; white-space: nowrap; }

/* Installed view -------------------------------------------------------------------------- */
.pcl-panelHead { display: flex; align-items: flex-start; justify-content: space-between; gap: 16px; flex-wrap: wrap; }
.pcl-panelHead > div { min-width: 0; }
.pcl-panelHeadActions { display: flex; align-items: center; justify-content: flex-end; flex-wrap: wrap; gap: 8px; }
.pcl-panelHead .pcl-panelTitle { margin-bottom: 8px; }
.pcl-inventory { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 9px; }
.pcl-inventoryCell { display: flex; align-items: center; gap: 9px; min-width: 0; padding: 10px 11px; border: 1px solid var(--pcl-line); border-radius: 14px; background: var(--pcl-surface); }
.pcl-inventoryGlyph { display: grid; place-items: center; width: 31px; height: 31px; flex-shrink: 0; border: 1px solid color-mix(in srgb, var(--pcl-kind-color) 24%, transparent); border-radius: 10px; background: color-mix(in srgb, var(--pcl-kind-color) 14%, var(--pcl-surface)); color: var(--pcl-kind-color); }
.pcl-inventoryCopy { display: flex; flex-direction: column; gap: 1px; flex: 1; min-width: 0; }
.pcl-inventoryCopy strong { color: var(--pcl-text); font-size: 11.5px; font-weight: 650; white-space: nowrap; }
.pcl-inventoryCopy small { overflow: hidden; color: var(--pcl-muted); font-family: var(--pcl-mono); font-size: 9px; text-overflow: ellipsis; white-space: nowrap; }
.pcl-inventoryNum { color: var(--pcl-text); font-family: var(--pcl-serif); font-variant-numeric: tabular-nums; font-size: 23px; font-weight: 600; line-height: 1; letter-spacing: -0.03em; white-space: nowrap; }
.pcl-inventoryNum em { color: var(--pcl-muted); font-family: var(--pcl-mono); font-size: 9.5px; font-style: normal; font-weight: 500; letter-spacing: 0; }
.pcl-filterPills { display: flex; flex-wrap: wrap; gap: 6px; }
.pcl-filterPills button { display: inline-flex; align-items: center; gap: 6px; padding: 5px 10px; border: 1px solid var(--pcl-line); border-radius: 999px; background: transparent; color: var(--pcl-muted); font: inherit; font-size: 11.5px; font-weight: 600; cursor: pointer; transition: background-color 0.15s ease, border-color 0.15s ease, color 0.15s ease; }
.pcl-filterPills button span { color: var(--pcl-muted); font-family: var(--pcl-mono); font-size: 9.5px; }
.pcl-filterPills button:hover { color: var(--pcl-text); border-color: var(--pcl-line-strong); }
.pcl-filterPills button.is-active { border-color: var(--pcl-text); background: var(--pcl-text); color: var(--pcl-bg); }
.pcl-filterPills button.is-active span { color: inherit; opacity: 0.68; }
.pcl-installList { display: flex; flex-direction: column; gap: 8px; }
.pcl-installRow { display: flex; align-items: center; gap: 12px; min-width: 0; padding: 13px 15px; border: 1px solid var(--pcl-line); border-radius: 16px; background: var(--pcl-surface); transition: border-color 0.15s ease, background-color 0.15s ease, box-shadow 0.15s ease; }
.pcl-installRow:hover { border-color: var(--pcl-line-strong); background: color-mix(in srgb, var(--pcl-surface) 92%, var(--pcl-surface-2)); box-shadow: var(--pcl-shadow-sm); }
.pcl-installRow.is-missing { opacity: 0.76; }
.pcl-installGlyph { display: grid; place-items: center; width: 37px; height: 37px; flex-shrink: 0; border: 1px solid color-mix(in srgb, var(--pcl-kind-color) 25%, transparent); border-radius: 11px; background: color-mix(in srgb, var(--pcl-kind-color) 14%, var(--pcl-surface-2)); color: var(--pcl-kind-color); }
.pcl-installMain { display: flex; flex-direction: column; align-items: flex-start; gap: 4px; flex: 1; min-width: 0; }
.pcl-installTitleLine { display: flex; align-items: center; flex-wrap: wrap; gap: 6px; max-width: 100%; }
.pcl-installTitle { color: var(--pcl-text); font-size: 13.5px; font-weight: 650; line-height: 1.35; overflow-wrap: anywhere; }
.pcl-installMeta { display: flex; flex-wrap: wrap; gap: 3px 12px; color: var(--pcl-muted); font-size: 11.5px; line-height: 1.5; }
.pcl-pathCode { display: block; max-width: 100%; padding: 2px 5px; border-radius: 4px; background: var(--pcl-surface-2); color: var(--pcl-muted); font-family: var(--pcl-mono); font-size: 10.5px; line-height: 1.55; overflow-wrap: anywhere; }
.pcl-inventoryNote { display: flex; align-items: flex-start; gap: 7px; margin: 0; color: var(--pcl-muted); font-size: 11px; line-height: 1.6; }
.pcl-inventoryNote > svg { flex-shrink: 0; margin-top: 2px; }

/* Updates view ---------------------------------------------------------------------------- */
.pcl-checking { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 10px; min-height: 190px; color: var(--pcl-muted); font-size: 12px; }
.pcl-updatesHeadline { display: flex; align-items: center; gap: 14px; padding: 20px 21px; border: 1px solid color-mix(in srgb, var(--pcl-success) 25%, var(--pcl-line)); border-radius: 18px; background: color-mix(in srgb, var(--pcl-success) 6%, var(--pcl-surface)); }
.pcl-bigTick { display: grid; place-items: center; width: 45px; height: 45px; flex-shrink: 0; border: 1px solid color-mix(in srgb, var(--pcl-success) 30%, var(--pcl-line)); border-radius: 50%; color: var(--pcl-success); background: color-mix(in srgb, var(--pcl-success) 10%, transparent); }
.pcl-updatesHeadline h3 { margin: 0 0 2px; font-family: var(--pcl-serif); font-size: 24px; font-weight: 600; letter-spacing: -0.02em; }
.pcl-updatesHeadline p { margin: 0 0 4px; color: var(--pcl-muted); font-size: 12px; line-height: 1.6; }
.pcl-updatesHeadline small { color: var(--pcl-muted); font-family: var(--pcl-mono); font-size: 10px; }
.pcl-packScans { display: flex; align-items: center; flex-wrap: wrap; gap: 6px; padding: 8px 10px; border: 1px solid var(--pcl-line); border-radius: 11px; background: color-mix(in srgb, var(--pcl-surface) 55%, transparent); }
.pcl-packScansLabel { color: var(--pcl-muted); font-family: var(--pcl-mono); font-size: 10px; letter-spacing: 0.04em; margin-right: 2px; }
.pcl-packScanChip { display: inline-flex; align-items: center; gap: 5px; padding: 2px 7px; border: 1px solid var(--pcl-line); border-radius: 7px; color: var(--pcl-muted); font-size: 10.5px; line-height: 1.55; }
.pcl-packScanChip strong { color: var(--pcl-text); font-weight: 600; max-width: 180px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.pcl-downloadStats { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 9px; }
.pcl-downloadStat { display: flex; align-items: baseline; justify-content: space-between; gap: 9px; padding: 11px 13px; border: 1px solid var(--pcl-line); border-radius: 12px; background: var(--pcl-surface); }
.pcl-downloadStat span { color: var(--pcl-muted); font-size: 11px; }
.pcl-downloadStat strong { font-family: var(--pcl-serif); font-variant-numeric: tabular-nums; font-size: 24px; line-height: 1; font-weight: 500; }
.pcl-downloadStat.is-active strong { color: var(--pcl-accent); }
.pcl-downloadStat.is-error strong { color: var(--pcl-danger); }
.pcl-downloadList { display: flex; flex-direction: column; gap: 9px; }
.pcl-downloadCard { display: flex; flex-direction: column; gap: 10px; padding: 13px 14px; border: 1px solid var(--pcl-line); border-left: 3px solid var(--pcl-line-strong); border-radius: 14px; background: var(--pcl-surface); }
.pcl-downloadCard.is-running { border-left-color: var(--pcl-accent); }
.pcl-downloadCard.is-done { border-left-color: var(--pcl-success); }
.pcl-downloadCard.is-error { border-left-color: var(--pcl-danger); }
.pcl-downloadHead { display: flex; align-items: flex-start; gap: 9px; }
.pcl-downloadGlyph { display: grid; place-items: center; width: 29px; height: 29px; flex-shrink: 0; border: 1px solid var(--pcl-line); border-radius: 9px; color: var(--pcl-muted); background: var(--pcl-surface-2); }
.pcl-downloadGlyph.is-error { color: var(--pcl-danger); }
.pcl-downloadGlyph.is-done { color: var(--pcl-success); }
.pcl-downloadTitle { display: flex; flex-direction: column; gap: 3px; min-width: 0; flex: 1; }
.pcl-downloadTitle > div { display: flex; align-items: center; flex-wrap: wrap; gap: 6px; }
.pcl-downloadTitle strong { font-size: 13px; font-weight: 650; }
.pcl-downloadTitle small { color: var(--pcl-muted); font-size: 11px; line-height: 1.5; overflow-wrap: anywhere; }
.pcl-downloadStatus { display: inline-flex; align-items: center; padding: 1px 6px; border: 1px solid var(--pcl-line); border-radius: 999px; color: var(--pcl-muted); font-family: var(--pcl-mono); font-size: 9.5px; }
.pcl-downloadStatus.is-running { color: var(--pcl-accent); border-color: color-mix(in srgb, var(--pcl-accent) 30%, var(--pcl-line)); }
.pcl-downloadStatus.is-done { color: var(--pcl-success); border-color: color-mix(in srgb, var(--pcl-success) 30%, var(--pcl-line)); }
.pcl-downloadStatus.is-error { color: var(--pcl-danger); border-color: color-mix(in srgb, var(--pcl-danger) 30%, var(--pcl-line)); }
.pcl-downloadMeta { display: flex; align-items: center; flex-wrap: wrap; gap: 4px 12px; color: var(--pcl-muted); font-family: var(--pcl-mono); font-size: 10px; line-height: 1.5; }
.pcl-downloadError { display: flex; align-items: flex-start; gap: 5px; margin: 0; color: var(--pcl-danger); font-size: 11.5px; line-height: 1.55; overflow-wrap: anywhere; }
.pcl-downloadResult { margin: 0; color: var(--pcl-muted); font-size: 11.5px; }
.pcl-downloadBackup { display: block; padding: 4px 6px; border-radius: 5px; background: var(--pcl-surface-2); color: var(--pcl-muted); font-family: var(--pcl-mono); font-size: 9.5px; line-height: 1.5; overflow-wrap: anywhere; }
.pcl-updatesHeadline.is-uncertain { border-color: color-mix(in srgb, var(--pcl-warn) 28%, var(--pcl-line)); background: color-mix(in srgb, var(--pcl-warn) 6%, var(--pcl-surface)); }
.pcl-updatesHeadline.is-uncertain .pcl-bigTick { color: var(--pcl-warn); border-color: color-mix(in srgb, var(--pcl-warn) 32%, var(--pcl-line)); background: color-mix(in srgb, var(--pcl-warn) 9%, transparent); }
.pcl-skippedBox { padding: 10px 13px; border: 1px dashed var(--pcl-line-strong); border-radius: 13px; background: color-mix(in srgb, var(--pcl-surface) 52%, transparent); }
.pcl-skippedBox h3 { display: flex; align-items: center; gap: 6px; margin: 0 0 6px; color: var(--pcl-muted); font-size: 11.5px; font-weight: 650; }
.pcl-skippedBox ul { display: flex; flex-direction: column; gap: 5px; margin: 0; padding: 0; list-style: none; }
.pcl-skippedBox li { display: flex; flex-wrap: wrap; gap: 3px 10px; font-size: 11.5px; line-height: 1.55; }
.pcl-skippedBox li strong { color: var(--pcl-text); font-weight: 600; }
.pcl-skippedBox li span { color: var(--pcl-muted); }
.pcl-snapshotsBox { display: flex; flex-direction: column; gap: 10px; padding: 13px 14px; border: 1px solid var(--pcl-line); border-radius: 14px; background: color-mix(in srgb, var(--pcl-surface) 70%, transparent); }
.pcl-snapshotsHead { display: flex; align-items: flex-start; justify-content: space-between; gap: 18px; flex-wrap: wrap; }
.pcl-snapshotsHead h3 { display: flex; align-items: center; gap: 6px; margin: 0 0 4px; font-size: 12.5px; font-weight: 680; }
.pcl-snapshotsHead p { margin: 0; max-width: 62ch; color: var(--pcl-muted); font-size: 11.5px; line-height: 1.6; }
.pcl-snapshotsHead small { max-width: 30ch; color: var(--pcl-muted); font-size: 10.5px; line-height: 1.55; }
.pcl-snapshotList { display: flex; flex-direction: column; gap: 7px; margin: 0; padding: 0; list-style: none; }
.pcl-snapshotList li { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 9px 11px; border: 1px solid var(--pcl-line); border-radius: 11px; background: var(--pcl-surface); transition: border-color 0.15s ease, background-color 0.15s ease; }
.pcl-snapshotList li:hover { border-color: var(--pcl-line-strong); background: color-mix(in srgb, var(--pcl-surface) 92%, var(--pcl-surface-2)); }
.pcl-snapshotCopy { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
.pcl-snapshotCopy strong { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 12px; font-weight: 650; }
.pcl-snapshotCopy small { color: var(--pcl-muted); font-family: var(--pcl-mono); font-size: 10px; }
.pcl-updatesBar { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; }
.pcl-updatesBar > div { display: flex; flex-direction: column; gap: 2px; }
.pcl-updatesBar strong { font-size: 12.5px; font-weight: 650; }
.pcl-updatesBar small { color: var(--pcl-muted); font-family: var(--pcl-mono); font-size: 10px; }
.pcl-updateList { display: flex; flex-direction: column; gap: 8px; }
.pcl-updateRow {
  position: relative;
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 13px 14px;
  border: 1px solid var(--pcl-line);
  border-radius: 15px;
  background: var(--pcl-surface);
  cursor: pointer;
  transition: border-color 0.15s ease, background-color 0.15s ease;
}
.pcl-updateRow:hover { border-color: var(--pcl-line-strong); background: color-mix(in srgb, var(--pcl-surface) 92%, var(--pcl-surface-2)); }
.pcl-updateRow.is-selected { border-color: color-mix(in srgb, var(--pcl-accent) 42%, var(--pcl-line)); background: color-mix(in srgb, var(--pcl-accent) 3%, var(--pcl-surface)); }
.pcl-updateRow input { position: absolute; width: 1px; height: 1px; opacity: 0; pointer-events: none; }
.pcl-updateRow input:focus-visible + .pcl-checkBox { outline: 2px solid var(--pcl-accent); outline-offset: 2px; }
.pcl-checkBox { display: grid; place-items: center; width: 17px; height: 17px; flex-shrink: 0; margin-top: 2px; border: 1px solid var(--pcl-line-strong); border-radius: 5px; background: var(--pcl-bg); color: var(--pcl-bg); transition: background-color 0.14s ease, border-color 0.14s ease; }
.pcl-updateRow.is-selected .pcl-checkBox { border-color: var(--pcl-text); background: var(--pcl-text); }
.pcl-checkBox .pcl-icon { opacity: 0; transition: opacity 0.12s ease; }
.pcl-updateRow.is-selected .pcl-checkBox .pcl-icon { opacity: 1; }
.pcl-updateMain { display: flex; flex-direction: column; gap: 5px; min-width: 0; flex: 1; }
.pcl-updateTitleLine { display: flex; align-items: center; flex-wrap: wrap; gap: 6px; }
.pcl-updateTitleLine strong { font-size: 13px; font-weight: 650; }
.pcl-versionSwap { display: flex; align-items: center; flex-wrap: wrap; gap: 6px; color: var(--pcl-muted); font-family: var(--pcl-mono); font-size: 10.5px; }
.pcl-versionSwap strong { color: var(--pcl-text); font-weight: 650; }
.pcl-changelog { margin: 3px 0 0; color: var(--pcl-muted); font-size: 11.5px; line-height: 1.65; white-space: pre-wrap; overflow-wrap: anywhere; }
.pcl-changelog.is-empty { opacity: 0.72; }
.pcl-updatesFooter { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding-top: 4px; }
.pcl-updatesFooter > span { color: var(--pcl-muted); font-family: var(--pcl-mono); font-size: 10px; }

/* Footer ---------------------------------------------------------------------------------- */
.pcl-footer { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 7px 18px; margin-top: 32px; padding-top: 13px; border-top: 1px solid var(--pcl-line); color: var(--pcl-muted); font-size: 11px; line-height: 1.6; }
.pcl-footerVersion { font-family: var(--pcl-mono); font-size: 9.5px; white-space: nowrap; }

/* Modal & forms --------------------------------------------------------------------------- */
.pcl-overlay {
  position: fixed;
  inset: 0;
  z-index: 1400;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 22px;
  overflow-y: auto;
  background: color-mix(in srgb, var(--pcl-bg) 56%, transparent);
  -webkit-backdrop-filter: blur(5px);
  backdrop-filter: blur(5px);
  animation: pcl-fade 0.15s ease both;
}
.pcl-modal {
  position: relative;
  display: flex;
  flex-direction: column;
  width: min(100%, 720px);
  max-height: calc(100vh - 44px);
  overflow: hidden;
  border: 1px solid var(--pcl-line-strong);
  border-radius: 22px;
  outline: none;
  background: var(--pcl-surface);
  color: var(--pcl-text);
  box-shadow: var(--pcl-highlight), var(--pcl-shadow-lg);
  font-family: inherit;
  font-size: 14px;
  line-height: 1.55;
  animation: pcl-rise 0.2s ease both;
}
.pcl-modal--sm { width: min(100%, 440px); }
.pcl-modal--md { width: min(100%, 700px); }
.pcl-modal--lg { width: min(100%, 900px); }
.pcl-modalClose {
  position: absolute;
  z-index: 3;
  top: 13px;
  right: 13px;
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  padding: 0;
  border: 1px solid var(--pcl-line);
  border-radius: 50%;
  background: color-mix(in srgb, var(--pcl-surface) 88%, transparent);
  color: var(--pcl-muted);
  cursor: pointer;
  transition: background-color 0.15s ease, color 0.15s ease;
}
.pcl-modalClose:hover { background: var(--pcl-surface-2); color: var(--pcl-text); }
.pcl-modalClose:disabled { opacity: 0.4; cursor: not-allowed; }
.pcl-modalBody { display: flex; flex-direction: column; gap: 15px; min-height: 0; padding: 25px 28px 20px; overflow-y: auto; scrollbar-width: thin; scrollbar-color: var(--pcl-line-strong) transparent; }
.pcl-modalHead { padding-right: 28px; }
.pcl-modalHead h2, .pcl-confirmBody h2 { margin: 5px 0 6px; color: var(--pcl-text); font-family: var(--pcl-serif); font-size: 29px; font-weight: 600; line-height: 1.15; letter-spacing: -0.025em; }
.pcl-modalHead > p:last-child { margin: 0; color: var(--pcl-muted); font-size: 12.5px; line-height: 1.7; }
.pcl-modalFooter { flex-shrink: 0; padding: 12px 28px; border-top: 1px solid var(--pcl-line); background: color-mix(in srgb, var(--pcl-surface) 92%, var(--pcl-surface-2)); }
.pcl-modalFooter--split { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 10px; }
.pcl-modalActions { display: flex; align-items: center; justify-content: flex-end; flex-wrap: wrap; gap: 7px; }
.pcl-modalActions--right { justify-content: flex-end; }
.pcl-modalFootnote { margin: 0; padding: 0 28px 13px; color: var(--pcl-muted); font-size: 11px; line-height: 1.55; }
.pcl-modalErrorBar {
  display: flex;
  align-items: flex-start;
  gap: 7px;
  flex-shrink: 0;
  padding: 9px 28px;
  border-top: 1px solid color-mix(in srgb, var(--pcl-danger) 28%, var(--pcl-line));
  background: color-mix(in srgb, var(--pcl-danger) 9%, var(--pcl-surface));
  color: var(--pcl-danger);
  font-size: 12px;
  line-height: 1.55;
  overflow-wrap: anywhere;
}
.pcl-modalErrorBar > svg { flex-shrink: 0; margin-top: 2px; }
.pcl-modalLoading { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 11px; min-height: 230px; padding: 28px; color: var(--pcl-muted); font-size: 12px; }
.pcl-modalLoading .pcl-errorPanel { width: min(100%, 540px); }

/* Config dialog --------------------------------------------------------------------------- */
.pcl-configLayout { display: grid; grid-template-columns: 244px minmax(0, 1fr); gap: 22px; align-items: start; }
.pcl-configAside { min-width: 0; }
.pcl-configAside .pcl-subLabel { margin-bottom: 8px; font-size: 10.5px; color: var(--pcl-muted); letter-spacing: 0.06em; text-transform: uppercase; }
.pcl-discoveredList { display: flex; flex-direction: column; gap: 5px; }
.pcl-discoveredRow {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  min-width: 0;
  padding: 8px;
  border: 1px solid var(--pcl-line);
  border-radius: 11px;
  background: transparent;
  color: var(--pcl-text);
  text-align: left;
  cursor: pointer;
  transition: border-color 0.15s ease, background-color 0.15s ease;
}
.pcl-discoveredRow:hover:not(:disabled) { background: var(--pcl-surface-2); border-color: var(--pcl-line-strong); }
.pcl-discoveredRow.is-active { border-color: var(--pcl-accent); background: color-mix(in srgb, var(--pcl-accent) 7%, var(--pcl-surface)); }
.pcl-discoveredRow:disabled { opacity: 0.48; cursor: not-allowed; }
.pcl-discoveredGlyph { display: inline-flex; flex-shrink: 0; color: var(--pcl-muted); }
.pcl-discoveredCopy { display: flex; flex-direction: column; gap: 1px; min-width: 0; flex: 1; }
.pcl-discoveredCopy strong { overflow: hidden; font-size: 12px; font-weight: 650; text-overflow: ellipsis; white-space: nowrap; }
.pcl-discoveredCopy small { overflow: hidden; color: var(--pcl-muted); font-family: var(--pcl-mono); font-size: 10px; text-overflow: ellipsis; white-space: nowrap; }
.pcl-discoveredBadge { flex-shrink: 0; padding: 2px 5px; border: 1px solid var(--pcl-line); border-radius: 6px; color: var(--pcl-muted); font-family: var(--pcl-mono); font-size: 9.5px; white-space: nowrap; }
.pcl-asideHint { margin: 11px 0 0; color: var(--pcl-muted); font-size: 10.5px; line-height: 1.65; }
.pcl-configMain { display: flex; flex-direction: column; gap: 13px; min-width: 0; }
.pcl-inputWithButton { display: flex; align-items: stretch; gap: 7px; }
.pcl-inputWithButton input { flex: 1; min-width: 0; }
.pcl-inputWithButton .pcl-button { flex-shrink: 0; padding: 7px 10px; font-size: 11.5px; }
.pcl-selectWrap { position: relative; }
.pcl-selectWrap select {
  width: 100%;
  padding: 9px 32px 9px 11px;
  border: 1px solid var(--pcl-line);
  border-radius: 10px;
  outline: 0;
  appearance: none;
  background: var(--pcl-bg);
  color: var(--pcl-text);
  font: inherit;
  font-size: 12.5px;
  line-height: 1.5;
  cursor: pointer;
}
.pcl-selectWrap select:focus { border-color: var(--pcl-accent); box-shadow: 0 0 0 3px color-mix(in srgb, var(--pcl-accent) 15%, transparent); }
.pcl-selectWrap select:disabled { opacity: 0.55; cursor: not-allowed; }
.pcl-selectWrap > svg { position: absolute; top: 50%; right: 10px; color: var(--pcl-muted); pointer-events: none; transform: translateY(-50%); }
.pcl-selectWrap option { background: var(--pcl-surface); color: var(--pcl-text); }
.pcl-fieldset { margin: 0; padding: 0; border: 0; min-width: 0; }
.pcl-radioCards { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 7px; margin-top: 6px; }
.pcl-radioCards--two { grid-template-columns: repeat(2, minmax(0, 1fr)); }
.pcl-radioCard { position: relative; display: flex; align-items: flex-start; gap: 7px; min-width: 0; padding: 9px; border: 1px solid var(--pcl-line); border-radius: 11px; background: transparent; cursor: pointer; transition: border-color 0.15s ease, background-color 0.15s ease; }
.pcl-radioCard:hover { border-color: var(--pcl-line-strong); }
.pcl-radioCard.is-active { border-color: var(--pcl-accent); background: color-mix(in srgb, var(--pcl-accent) 6%, var(--pcl-surface)); }
.pcl-radioCard input { position: absolute; width: 1px; height: 1px; opacity: 0; pointer-events: none; }
.pcl-radioDot { display: grid; place-items: center; width: 14px; height: 14px; flex-shrink: 0; margin-top: 2px; border: 1px solid var(--pcl-line-strong); border-radius: 50%; background: var(--pcl-bg); }
.pcl-radioCard.is-active .pcl-radioDot, .pcl-versionRow.is-selected .pcl-radioDot { border-color: var(--pcl-accent); box-shadow: inset 0 0 0 3px var(--pcl-bg); background: var(--pcl-accent); }
.pcl-radioCard input:focus-visible + .pcl-radioDot, .pcl-versionRow input:focus-visible + .pcl-radioDot { outline: 2px solid var(--pcl-accent); outline-offset: 2px; }
.pcl-radioCopy { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
.pcl-radioCopy strong { color: var(--pcl-text); font-size: 11px; font-weight: 650; line-height: 1.4; }
.pcl-radioCopy small { color: var(--pcl-muted); font-size: 10.5px; line-height: 1.55; }
.pcl-toggleGroup { display: flex; flex-direction: column; gap: 2px; }
.pcl-toggleGroup > .pcl-fieldLabel { margin-bottom: 4px; }
.pcl-switchRow { display: flex; align-items: center; justify-content: space-between; gap: 16px; padding: 8px 0; }
.pcl-switchCopy { min-width: 0; }
.pcl-switchLabel { display: block; color: var(--pcl-text); font-size: 12px; font-weight: 650; line-height: 1.45; cursor: pointer; }
.pcl-switchDesc { margin: 2px 0 0; color: var(--pcl-muted); font-size: 11.5px; line-height: 1.55; }
.pcl-switch { position: relative; width: 35px; height: 20px; flex-shrink: 0; padding: 0; border: 1px solid var(--pcl-line-strong); border-radius: 999px; background: var(--pcl-surface-2); cursor: pointer; transition: background-color 0.16s ease, border-color 0.16s ease; }
.pcl-switchThumb { position: absolute; top: 2px; left: 2px; width: 14px; height: 14px; border-radius: 50%; background: var(--pcl-muted); transition: transform 0.16s ease, background-color 0.16s ease; }
.pcl-switch.is-on { border-color: var(--pcl-accent); background: var(--pcl-accent); }
.pcl-switch.is-on .pcl-switchThumb { transform: translateX(15px); background: var(--pcl-bg); }

/* Detail dialog --------------------------------------------------------------------------- */
.pcl-detailHead { padding-right: 27px; }
.pcl-detailTitleRow { display: flex; align-items: center; gap: 13px; margin: 7px 0 11px; min-width: 0; }
.pcl-detailTitleRow > div:last-child { min-width: 0; }
.pcl-detailTitleRow h2 { margin: 0 0 3px; font-family: var(--pcl-serif); font-size: clamp(26px, 3.2vw, 37px); font-weight: 600; line-height: 1.12; letter-spacing: -0.03em; overflow-wrap: anywhere; }
.pcl-detailByline { display: flex; align-items: center; gap: 6px; margin: 0; color: var(--pcl-muted); font-size: 11.5px; }
.pcl-detailDesc { margin: 0 0 10px; color: var(--pcl-text); font-size: 14px; line-height: 1.65; }
.pcl-detailBadges { display: flex; align-items: center; flex-wrap: wrap; gap: 6px; }
.pcl-detailStat { display: inline-flex; align-items: center; gap: 4px; margin-left: 4px; color: var(--pcl-muted); font-family: var(--pcl-mono); font-size: 11px; }
.pcl-gallery { display: grid; grid-template-columns: 1.5fr 1fr; gap: 8px; height: 145px; overflow: hidden; border-radius: 14px; }
.pcl-gallery.is-single { grid-template-columns: 1fr; }
.pcl-gallery img { display: block; width: 100%; height: 100%; object-fit: cover; border: 1px solid var(--pcl-line); border-radius: 13px; background: var(--pcl-surface-2); }
.pcl-detailAbout p { margin: 5px 0 0; color: var(--pcl-muted); font-size: 12px; line-height: 1.75; white-space: pre-wrap; overflow-wrap: anywhere; display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 7; overflow: hidden; }
.pcl-versionSection { display: flex; flex-direction: column; gap: 8px; }
.pcl-versionHead { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 7px; }
.pcl-filterChip { display: inline-flex; align-items: center; gap: 7px; color: var(--pcl-muted); font-family: var(--pcl-mono); font-size: 10px; }
.pcl-versionList { display: flex; flex-direction: column; gap: 3px; }
.pcl-versionRow {
  position: relative;
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 9px 10px;
  border: 1px solid transparent;
  border-radius: 11px;
  background: transparent;
  cursor: pointer;
  transition: background-color 0.14s ease, border-color 0.14s ease;
}
.pcl-versionRow:hover { background: var(--pcl-surface-2); }
.pcl-versionRow.is-selected { border-color: color-mix(in srgb, var(--pcl-accent) 45%, var(--pcl-line)); background: color-mix(in srgb, var(--pcl-accent) 6%, var(--pcl-surface)); }
.pcl-versionRow.is-disabled { opacity: 0.5; cursor: not-allowed; }
.pcl-versionRow input { position: absolute; width: 1px; height: 1px; opacity: 0; pointer-events: none; }
.pcl-versionMain { display: flex; flex-direction: column; gap: 2px; flex: 1; min-width: 0; }
.pcl-versionTitleLine { display: flex; align-items: center; flex-wrap: wrap; gap: 5px; }
.pcl-versionTitleLine strong { color: var(--pcl-text); font-size: 12.5px; font-weight: 650; overflow-wrap: anywhere; }
.pcl-versionMeta { display: flex; align-items: center; flex-wrap: wrap; gap: 4px 6px; color: var(--pcl-muted); font-family: var(--pcl-mono); font-size: 10.5px; line-height: 1.5; }
.pcl-versionSize { flex-shrink: 0; color: var(--pcl-muted); font-family: var(--pcl-mono); font-size: 10.5px; white-space: nowrap; }
.pcl-versionSection .pcl-textButton { margin-top: 1px; }

/* Plan dialog ----------------------------------------------------------------------------- */
.pcl-planSummary { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 12px; padding: 13px 14px; border: 1px solid var(--pcl-line); border-radius: 15px; background: var(--pcl-surface-2); }
.pcl-planProject { display: flex; align-items: center; gap: 9px; min-width: 0; }
.pcl-planProject > div { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
.pcl-planProject strong { font-size: 13px; font-weight: 650; overflow-wrap: anywhere; }
.pcl-planProject span { color: var(--pcl-muted); font-family: var(--pcl-mono); font-size: 11px; }
.pcl-planNumbers { display: flex; flex-direction: column; gap: 3px; text-align: right; }
.pcl-planNumbers strong { font-size: 11.5px; font-weight: 650; }
.pcl-planNumbers span { color: var(--pcl-muted); font-family: var(--pcl-mono); font-size: 10.5px; }
.pcl-planNodes { display: flex; flex-direction: column; gap: 6px; }
.pcl-planNode { display: flex; align-items: flex-start; gap: 10px; padding: 11px 12px; border: 1px solid var(--pcl-line); border-left: 3px solid var(--pcl-kind-color); border-radius: 12px; background: var(--pcl-surface); }
.pcl-planIndex { flex-shrink: 0; padding-top: 2px; color: var(--pcl-kind-color); font-family: var(--pcl-mono); font-size: 10px; font-weight: 650; }
.pcl-planNodeMain { display: flex; flex-direction: column; gap: 5px; min-width: 0; flex: 1; }
.pcl-planTitleLine { display: flex; align-items: center; flex-wrap: wrap; gap: 6px; }
.pcl-planTitleLine strong { font-size: 12.5px; font-weight: 650; overflow-wrap: anywhere; }
.pcl-planVersion { color: var(--pcl-muted); font-family: var(--pcl-mono); font-size: 11px; }
.pcl-planNodeMeta { display: flex; align-items: center; flex-wrap: wrap; gap: 5px 10px; color: var(--pcl-muted); font-size: 11.5px; }
.pcl-planWarn { display: flex; align-items: flex-start; gap: 5px; margin: 1px 0 0; color: var(--pcl-warn); font-size: 11px; line-height: 1.5; }
.pcl-planSkipped { padding: 10px 12px; border: 1px dashed var(--pcl-line); border-radius: 11px; }
.pcl-planSkipped .pcl-subLabel { font-size: 10.5px; color: var(--pcl-muted); }
.pcl-planSkipped ul { margin: 4px 0 0; padding-left: 16px; color: var(--pcl-muted); font-size: 11.5px; line-height: 1.65; }
.pcl-planNotes { display: flex; flex-direction: column; gap: 5px; }
.pcl-planNotes p { display: flex; align-items: flex-start; gap: 6px; margin: 0; color: var(--pcl-muted); font-size: 11px; line-height: 1.6; }
.pcl-planNotes p > svg { flex-shrink: 0; margin-top: 2px; color: var(--pcl-success); }

/* Confirm dialog -------------------------------------------------------------------------- */
.pcl-confirmBody { align-items: flex-start; padding-top: 25px; gap: 8px; }
.pcl-confirmGlyph { display: grid; place-items: center; width: 42px; height: 42px; margin-bottom: 4px; border: 1px solid var(--pcl-line); border-radius: 13px; }
.pcl-confirmGlyph--danger { color: var(--pcl-danger); background: color-mix(in srgb, var(--pcl-danger) 9%, transparent); border-color: color-mix(in srgb, var(--pcl-danger) 26%, var(--pcl-line)); }
.pcl-confirmGlyph--accent { color: var(--pcl-accent); background: color-mix(in srgb, var(--pcl-accent) 9%, transparent); border-color: color-mix(in srgb, var(--pcl-accent) 26%, var(--pcl-line)); }
.pcl-confirmBody h2 { margin: 0; font-size: 25px; }
.pcl-confirmBody p { margin: 0; color: var(--pcl-muted); font-size: 12.5px; line-height: 1.72; }
.pcl-confirmList {
  width: 100%;
  max-height: 170px;
  margin: 2px 0 0;
  padding: 8px 10px 8px 25px;
  overflow-y: auto;
  border: 1px solid var(--pcl-line);
  border-radius: 10px;
  background: var(--pcl-surface-2);
  color: var(--pcl-text);
  font-size: 11.5px;
  line-height: 1.65;
}
.pcl-confirmList li { margin: 2px 0; overflow-wrap: anywhere; }

/* Job dock and toast ---------------------------------------------------------------------- */
.pcl-jobDock {
  position: fixed;
  right: 24px;
  bottom: 20px;
  z-index: 1300;
  width: min(390px, calc(100vw - 32px));
  padding: 12px 13px 10px;
  border: 1px solid var(--pcl-line-strong);
  border-radius: 16px;
  background: var(--pcl-popover);
  color: var(--pcl-text);
  box-shadow: 0 22px 55px -24px rgba(0, 0, 0, 0.65);
  font-family: inherit;
  font-size: 13px;
  animation: pcl-rise 0.22s ease both;
}
.pcl-jobTop { display: flex; align-items: center; gap: 9px; }
.pcl-jobGlyph { display: grid; place-items: center; width: 29px; height: 29px; flex-shrink: 0; border: 1px solid var(--pcl-line); border-radius: 9px; background: var(--pcl-surface-2); color: var(--pcl-accent); }
.pcl-jobDock.is-done .pcl-jobGlyph { color: var(--pcl-success); }
.pcl-jobDock.is-error .pcl-jobGlyph { color: var(--pcl-danger); }
.pcl-jobCopy { display: flex; flex-direction: column; gap: 1px; flex: 1; min-width: 0; }
.pcl-jobCopy strong { font-size: 12.5px; font-weight: 650; }
.pcl-jobCopy span { overflow: hidden; color: var(--pcl-muted); font-size: 11.5px; line-height: 1.5; text-overflow: ellipsis; white-space: nowrap; }
.pcl-progress { position: relative; height: 6px; margin: 10px 0 7px; overflow: hidden; border-radius: 999px; background: var(--pcl-surface-2); }
.pcl-progress > span { display: block; height: 100%; border-radius: inherit; background: var(--pcl-accent); transition: width 0.25s ease; }
.pcl-progress.is-indeterminate > span { width: 36%; animation: pcl-indeterminate 1.35s ease-in-out infinite; }
.pcl-progress.is-error > span { background: var(--pcl-danger); }
.pcl-progress.is-warning > span { background: var(--pcl-warn); }
.pcl-jobDock.is-done .pcl-progress > span { background: var(--pcl-success); }
.pcl-jobDock.is-warning .pcl-jobGlyph { color: var(--pcl-warn); }
.pcl-jobDock.is-warning .pcl-progress > span { background: var(--pcl-warn); }
.pcl-jobBottom { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; color: var(--pcl-muted); font-size: 11.5px; line-height: 1.5; }
.pcl-jobBottom span:first-child { min-width: 0; overflow-wrap: anywhere; }
.pcl-jobBottom span:last-child { flex-shrink: 0; font-family: var(--pcl-mono); font-size: 9.5px; }
.pcl-jobBackup {
  display: flex;
  align-items: center;
  gap: 7px;
  margin-top: 8px;
  padding-top: 8px;
  border-top: 1px solid var(--pcl-line);
  color: var(--pcl-muted);
  font-size: 10.5px;
}
.pcl-jobBackup > span { flex-shrink: 0; }
.pcl-jobBackup code { flex: 1; min-width: 0; overflow: hidden; color: var(--pcl-text); font-family: var(--pcl-mono); font-size: 9.5px; text-overflow: ellipsis; white-space: nowrap; }
.pcl-jobCopyBtn { flex-shrink: 0; padding: 3px 8px; border: 1px solid var(--pcl-line); border-radius: 7px; background: transparent; color: var(--pcl-text); font: inherit; font-size: 10.5px; font-weight: 550; cursor: pointer; transition: background-color 0.14s ease, border-color 0.14s ease; }
.pcl-jobCopyBtn:hover { background: var(--pcl-surface-2); border-color: var(--pcl-line-strong); }

/* Multi-source, AI, and dependency relations ---------------------------------------------- */
.pcl-pill--ai { border-color: color-mix(in srgb, var(--pcl-accent) 34%, var(--pcl-line)); color: var(--pcl-accent); background: color-mix(in srgb, var(--pcl-accent) 9%, transparent); }
.pcl-sourceRow { display: flex; align-items: center; flex-wrap: wrap; gap: 6px; }
.pcl-sourceRowLabel { margin-right: 2px; color: var(--pcl-muted); font-family: var(--pcl-mono); font-size: 10px; letter-spacing: 0.08em; text-transform: uppercase; }
.pcl-sourcePill { display: inline-flex; align-items: center; gap: 5px; padding: 4px 9px; border: 1px solid var(--pcl-line); border-radius: 999px; background: transparent; color: var(--pcl-muted); font: inherit; font-size: 11px; cursor: pointer; transition: border-color 0.15s ease, color 0.15s ease, background-color 0.15s ease; }
.pcl-sourcePill:hover { border-color: var(--pcl-line-strong); color: var(--pcl-text); }
.pcl-sourcePill.is-active { border-color: var(--pcl-text); background: var(--pcl-text); color: var(--pcl-bg); }
.pcl-sourceVia { font-family: var(--pcl-mono); font-size: 9.5px; opacity: 0.72; }
.pcl-sourceTag { display: inline-flex; align-items: center; gap: 4px; padding: 2px 6px; border: 1px solid var(--pcl-line); border-radius: 6px; background: color-mix(in srgb, var(--pcl-surface-2) 70%, transparent); color: var(--pcl-muted); font-family: var(--pcl-mono); font-size: 10px; line-height: 1.45; white-space: nowrap; }
.pcl-sourceTag i { width: 5px; height: 5px; border-radius: 50%; background: var(--pcl-accent); }
.pcl-sourceTag--curseforge i { background: var(--pcl-warn); }
.pcl-aiPanel { display: flex; flex-direction: column; gap: 9px; padding: 12px 14px; border: 1px solid var(--pcl-line); border-radius: 14px; background: linear-gradient(125deg, color-mix(in srgb, var(--pcl-accent) 4.5%, var(--pcl-surface)), var(--pcl-surface) 68%); box-shadow: var(--pcl-highlight); }
.pcl-aiHead { display: flex; align-items: center; gap: 8px; }
.pcl-aiGlyph { display: grid; place-items: center; width: 27px; height: 27px; flex-shrink: 0; border: 1px solid color-mix(in srgb, var(--pcl-accent) 28%, var(--pcl-line)); border-radius: 8px; color: var(--pcl-accent); background: color-mix(in srgb, var(--pcl-accent) 8%, transparent); }
.pcl-aiHeadCopy { display: flex; flex-direction: column; gap: 1px; min-width: 0; flex: 1; }
.pcl-aiHeadCopy strong { font-size: 12.5px; font-weight: 650; }
.pcl-aiHeadCopy small { color: var(--pcl-muted); font-size: 11px; line-height: 1.45; }
.pcl-aiStatus { flex-shrink: 0; padding: 2px 7px; border: 1px solid var(--pcl-line); border-radius: 999px; color: var(--pcl-muted); font-family: var(--pcl-mono); font-size: 9.5px; }
.pcl-aiPanel.is-ready .pcl-aiStatus { border-color: color-mix(in srgb, var(--pcl-success) 30%, var(--pcl-line)); color: var(--pcl-success); }
.pcl-aiForm { display: flex; align-items: stretch; gap: 7px; flex-wrap: wrap; }
.pcl-aiField { display: flex; align-items: center; gap: 7px; flex: 1 1 260px; min-width: 0; padding: 0 10px; border: 1px solid var(--pcl-line); border-radius: 10px; background: var(--pcl-bg); color: var(--pcl-muted); transition: border-color 0.15s ease, box-shadow 0.15s ease, color 0.15s ease; }
.pcl-aiField:focus-within { border-color: var(--pcl-accent); box-shadow: 0 0 0 3px color-mix(in srgb, var(--pcl-accent) 14%, transparent); color: var(--pcl-text); }
.pcl-aiField input { flex: 1; min-width: 0; height: 36px; border: 0; outline: 0; background: transparent; color: var(--pcl-text); font: inherit; font-size: 12px; }
.pcl-aiField input::placeholder { color: var(--pcl-muted); opacity: 0.8; }
.pcl-aiField input:disabled { opacity: 0.55; cursor: not-allowed; }
.pcl-aiNote { margin: 0; color: var(--pcl-muted); font-size: 10.5px; line-height: 1.55; }
.pcl-aiInterpret { display: flex; flex-direction: column; gap: 8px; padding: 10px 12px; border-left: 3px solid var(--pcl-accent); border-radius: 0 11px 11px 0; background: color-mix(in srgb, var(--pcl-accent) 5%, var(--pcl-surface)); }
.pcl-aiInterpret.is-heuristic { border-left-color: var(--pcl-warn); background: color-mix(in srgb, var(--pcl-warn) 5%, var(--pcl-surface)); }
.pcl-aiInterpretHead { display: flex; align-items: flex-start; flex-wrap: wrap; gap: 6px 9px; }
.pcl-aiBadge { display: inline-flex; align-items: center; gap: 4px; flex-shrink: 0; color: var(--pcl-accent); font-family: var(--pcl-mono); font-size: 10px; font-weight: 650; }
.pcl-aiInterpretHead p { margin: 0; flex: 1; min-width: 200px; color: var(--pcl-text); font-size: 12px; line-height: 1.6; }
.pcl-aiKeywords { display: flex; flex-wrap: wrap; gap: 5px; }
.pcl-aiKeywords code { padding: 2px 7px; border: 1px solid var(--pcl-line); border-radius: 6px; background: var(--pcl-bg); color: var(--pcl-muted); font-family: var(--pcl-mono); font-size: 10px; }
.pcl-aiError { margin: 0; color: var(--pcl-warn); font-size: 11px; line-height: 1.55; overflow-wrap: anywhere; }
.pcl-sourceError { align-items: flex-start; }
.pcl-sourceError p { margin: 3px 0 0; color: var(--pcl-muted); font-size: 11.5px; line-height: 1.55; overflow-wrap: anywhere; }
.pcl-aiTranslated { display: flex; align-items: flex-start; gap: 5px; margin: 5px 0 0; color: var(--pcl-muted); font-size: 10.5px; line-height: 1.55; }
.pcl-aiTranslated.is-busy { color: var(--pcl-accent); }
.pcl-aiTranslated.is-error { color: var(--pcl-warn); }
.pcl-detailAboutHead { display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap; }
.pcl-translatedTag { display: inline-flex; align-items: center; gap: 4px; padding: 2px 7px; border: 1px solid color-mix(in srgb, var(--pcl-accent) 26%, var(--pcl-line)); border-radius: 999px; color: var(--pcl-accent); font-size: 10px; font-weight: 600; }
.pcl-recommendToggle { position: relative; display: flex; align-items: flex-start; gap: 9px; padding: 11px 12px; border: 1px dashed color-mix(in srgb, var(--pcl-accent) 34%, var(--pcl-line)); border-radius: 12px; background: color-mix(in srgb, var(--pcl-accent) 4%, transparent); cursor: pointer; }
.pcl-recommendToggle input { position: absolute; width: 1px; height: 1px; opacity: 0; }
.pcl-recommendToggle .pcl-checkBox { margin-top: 1px; }
.pcl-recommendToggle input:checked + .pcl-checkBox { border-color: var(--pcl-text); background: var(--pcl-text); color: var(--pcl-bg); }
.pcl-recommendToggle input:checked + .pcl-checkBox .pcl-icon { opacity: 1; }
.pcl-recommendToggle input:focus-visible + .pcl-checkBox { outline: 2px solid var(--pcl-accent); outline-offset: 2px; }
.pcl-recommendCopy { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
.pcl-recommendCopy strong { font-size: 12px; font-weight: 650; }
.pcl-recommendCopy small { color: var(--pcl-muted); font-size: 11px; line-height: 1.55; }
.pcl-planRelations { display: flex; align-items: center; gap: 9px; flex-wrap: wrap; padding: 10px 12px; border: 1px solid var(--pcl-line); border-radius: 12px; background: var(--pcl-surface-2); }
.pcl-relationRoot { display: flex; flex-direction: column; gap: 1px; min-width: 0; flex: 1 1 160px; }
.pcl-relationRoot span { color: var(--pcl-muted); font-family: var(--pcl-mono); font-size: 9px; letter-spacing: 0.08em; text-transform: uppercase; }
.pcl-relationRoot strong { font-size: 12px; font-weight: 650; overflow-wrap: anywhere; }
.pcl-relationArrow { flex-shrink: 0; display: inline-flex; color: var(--pcl-muted); }
.pcl-relationChips { display: flex; flex-wrap: wrap; gap: 5px; }
.pcl-relationChip { display: inline-flex; align-items: center; gap: 5px; padding: 3px 8px; border: 1px solid var(--pcl-line); border-radius: 999px; color: var(--pcl-muted); font-size: 10.5px; white-space: nowrap; }
.pcl-relationChip b { color: var(--pcl-text); font-family: var(--pcl-mono); font-weight: 650; }
.pcl-relationChip.is-required { border-color: color-mix(in srgb, var(--pcl-success) 30%, var(--pcl-line)); }
.pcl-relationChip.is-optional { border-color: color-mix(in srgb, var(--pcl-warn) 30%, var(--pcl-line)); }
.pcl-relationChip.is-ai { border-color: color-mix(in srgb, var(--pcl-accent) 34%, var(--pcl-line)); color: var(--pcl-accent); }
.pcl-aiCallout { display: flex; align-items: flex-start; gap: 9px; padding: 10px 12px; border: 1px solid color-mix(in srgb, var(--pcl-accent) 24%, var(--pcl-line)); border-radius: 12px; background: color-mix(in srgb, var(--pcl-accent) 4%, var(--pcl-surface)); }
.pcl-aiCallout.is-heuristic { border-color: color-mix(in srgb, var(--pcl-warn) 24%, var(--pcl-line)); background: color-mix(in srgb, var(--pcl-warn) 5%, var(--pcl-surface)); }
.pcl-aiCalloutGlyph { flex-shrink: 0; display: grid; place-items: center; width: 26px; height: 26px; border: 1px solid var(--pcl-line); border-radius: 8px; color: var(--pcl-accent); }
.pcl-aiCallout strong { display: block; font-size: 12px; font-weight: 650; }
.pcl-aiCallout p { margin: 3px 0 0; color: var(--pcl-text); font-size: 11.5px; line-height: 1.6; }
.pcl-aiCallout small { display: block; margin-top: 3px; color: var(--pcl-muted); font-size: 10.5px; line-height: 1.55; }
.pcl-aiCallout > div { flex: 1; min-width: 0; }
.pcl-aiDetails { margin-top: 7px; color: var(--pcl-muted); font-size: 11px; line-height: 1.55; }
.pcl-aiDetails summary { color: var(--pcl-text); font-weight: 600; cursor: pointer; }
.pcl-aiDetails ul { display: flex; flex-direction: column; gap: 4px; margin: 5px 0 0; padding: 0; list-style: none; }
.pcl-aiDetails li { display: flex; flex-wrap: wrap; gap: 2px 7px; overflow-wrap: anywhere; }
.pcl-aiDetails li strong { color: var(--pcl-text); font-weight: 600; }
.pcl-aiDetails li a { color: var(--pcl-accent); font-size: 10.5px; text-decoration: underline; text-underline-offset: 2px; }
.pcl-configTools { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; margin-top: 2px; }
.pcl-configTools .pcl-inlineHint { flex-basis: 100%; margin-top: 2px; }
.pcl-planNode.is-ai { border-left-color: var(--pcl-accent); background: color-mix(in srgb, var(--pcl-accent) 3%, var(--pcl-surface)); }
.pcl-planReason { display: flex; align-items: flex-start; gap: 5px; margin: 1px 0 0; color: var(--pcl-muted); font-size: 11px; line-height: 1.6; }
.pcl-planReason.is-ai { color: var(--pcl-accent); }
.pcl-planReason > svg { flex-shrink: 0; margin-top: 2px; }

.pcl-toast {
  position: fixed;
  top: 70px;
  left: 50%;
  z-index: 1600;
  display: flex;
  align-items: flex-start;
  gap: 8px;
  width: max-content;
  max-width: min(560px, calc(100vw - 32px));
  padding: 10px 11px 10px 12px;
  border: 1px solid var(--pcl-line-strong);
  border-radius: 13px;
  background: var(--pcl-popover);
  color: var(--pcl-text);
  box-shadow: 0 20px 48px -24px rgba(0, 0, 0, 0.65);
  font-family: inherit;
  font-size: 12px;
  line-height: 1.55;
  transform: translateX(-50%);
  animation: pcl-toastIn 0.22s ease both;
}
.pcl-toastIcon { display: inline-flex; flex-shrink: 0; margin-top: 1px; color: var(--pcl-accent); }
.pcl-toast--success .pcl-toastIcon { color: var(--pcl-success); }
.pcl-toast--error { border-color: color-mix(in srgb, var(--pcl-danger) 38%, var(--pcl-line)); }
.pcl-toast--error .pcl-toastIcon { color: var(--pcl-danger); }
.pcl-toast--warning { border-color: color-mix(in srgb, var(--pcl-warn) 38%, var(--pcl-line)); }
.pcl-toast--warning .pcl-toastIcon { color: var(--pcl-warn); }
.pcl-toastText { flex: 1; min-width: 0; overflow-wrap: anywhere; }
.pcl-toastClose { display: grid; place-items: center; width: 21px; height: 21px; flex-shrink: 0; padding: 0; border: 0; border-radius: 50%; background: transparent; color: var(--pcl-muted); cursor: pointer; }
.pcl-toastClose:hover { background: var(--pcl-surface-2); color: var(--pcl-text); }

/* Animation ------------------------------------------------------------------------------- */
@keyframes pcl-spin { to { transform: rotate(360deg); } }
@keyframes pcl-shimmer { to { background-position: -220% 0; } }
@keyframes pcl-fade { from { opacity: 0; } to { opacity: 1; } }
@keyframes pcl-rise { from { opacity: 0; transform: translateY(8px) scale(0.99); } to { opacity: 1; transform: translateY(0) scale(1); } }
@keyframes pcl-toastIn { from { opacity: 0; transform: translate(-50%, -6px); } to { opacity: 1; transform: translate(-50%, 0); } }
@keyframes pcl-indeterminate { 0% { transform: translateX(-120%); } 100% { transform: translateX(320%); } }

/* Responsive ------------------------------------------------------------------------------ */
@media (max-width: 1080px) {
  .pcl-kindHint { display: none; }
  .pcl-kindCard { justify-content: center; }
  .pcl-kindCopy { align-items: flex-start; }
  .pcl-configLayout { grid-template-columns: 215px minmax(0, 1fr); gap: 17px; }
  .pcl-inventory { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@media (max-width: 900px) {
  .pcl-hero { grid-template-columns: minmax(0, 1fr); gap: 24px; padding-top: 30px; }
  .pcl-targetCard { max-width: 640px; }
  .pcl-blockScene { width: 200px; }
  .pcl-worldLayout { grid-template-columns: minmax(0, 1fr); gap: 20px; }
  .pcl-configLayout { grid-template-columns: minmax(0, 1fr); gap: 16px; }
  .pcl-configAside .pcl-discoveredList { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@media (max-width: 680px) {
  .pcl-shell { padding: 10px 14px 28px; }
  .pcl-vol { display: none; }
  .pcl-topLink span { display: none; }
  .pcl-topline { padding-bottom: 11px; }
  .pcl-hero { padding: 25px 0 22px; }
  .pcl-heroTitle { font-size: clamp(34px, 10.4vw, 43px); }
  .pcl-heroSub { margin-top: 21px; font-size: 13.5px; }
  .pcl-onboardCard { align-items: flex-start; flex-wrap: wrap; gap: 9px; }
  .pcl-onboardCta { width: 100%; padding-left: 48px; }
  .pcl-targetCard { padding: 16px 16px 16px; border-radius: 20px; }
  .pcl-targetCard::before { display: none; }
  .pcl-targetVersion { font-size: 38px; }
  .pcl-targetMain { gap: 4px; }
  .pcl-blockScene { width: 132px; margin-right: -22px; margin-bottom: -18px; }
  .pcl-targetMain--empty .pcl-blockScene { width: 112px; }
  .pcl-targetEmptyTitle { font-size: 22px; white-space: normal; }
  .pcl-targetEmptyBody { max-width: 178px; font-size: 11.5px; }
  .pcl-navRow { flex-wrap: wrap; gap: 4px 8px; padding-bottom: 6px; }
  .pcl-tabs { overflow-x: auto; max-width: 100%; scrollbar-width: none; }
  .pcl-tabs::-webkit-scrollbar { display: none; }
  .pcl-tab { padding: 10px 11px 10px; font-size: 12.5px; }
  .pcl-checkBtn { margin-left: auto; padding: 6px 10px; font-size: 11px; }
  .pcl-compactBar { align-items: flex-start; flex-wrap: wrap; }
  .pcl-compactTarget { flex: 1 1 220px; }
  .pcl-compactTargetCopy strong { font-size: 11.5px; }
  .pcl-section { gap: 14px; padding-top: 17px; }
  .pcl-kindGrid { grid-template-columns: none; grid-auto-flow: column; grid-auto-columns: minmax(128px, 1fr); overflow-x: auto; padding-bottom: 4px; scrollbar-width: thin; }
  .pcl-kindCard { flex-direction: column; align-items: flex-start; justify-content: flex-start; gap: 7px; padding: 9px 10px; }
  .pcl-kindHint { display: block; font-size: 10px; }
  .pcl-searchBar { align-items: stretch; }
  .pcl-searchField { flex-basis: 100%; }
  .pcl-searchSubmit { flex: 0 0 auto; padding: 0 14px; }
  .pcl-sortSelect { flex: 1; justify-content: space-between; }
  .pcl-sortSelect select { max-width: none; flex: 1; }
  .pcl-cardGrid { grid-template-columns: 1fr; }
  .pcl-card { min-height: 190px; }
  .pcl-inventory { gap: 7px; }
  .pcl-inventoryCell { padding: 9px 10px; gap: 7px; }
  .pcl-inventoryGlyph { width: 27px; height: 27px; }
  .pcl-inventoryNum { font-size: 20px; }
  .pcl-installRow { flex-wrap: wrap; align-items: flex-start; gap: 9px; padding: 12px; }
  .pcl-installMain { flex-basis: calc(100% - 50px); }
  .pcl-installRow > .pcl-button { margin-left: 49px; min-height: 30px; padding: 5px 9px; font-size: 11px; }
  .pcl-empty { flex-direction: column; align-items: flex-start; gap: 9px; padding: 19px 17px; }
  .pcl-emptyBlocks { width: 108px; }
  .pcl-emptyTitle { font-size: 23px; }
  .pcl-panelTitle { font-size: 30px; }
  .pcl-panelNumbers { text-align: left; }
  .pcl-planNumbers { text-align: left; }
  .pcl-radioCards { grid-template-columns: 1fr; }
  .pcl-configAside .pcl-discoveredList { grid-template-columns: 1fr; }
  .pcl-inputWithButton { flex-direction: column; align-items: stretch; }
  .pcl-gallery { height: 115px; }
  .pcl-detailTitleRow { align-items: flex-start; }
  .pcl-modalHead h2 { font-size: 26px; }
  .pcl-overlay { padding: 8px; align-items: center; }
  .pcl-modal { max-height: calc(100vh - 16px); border-radius: 18px; }
  .pcl-modalBody { padding: 21px 16px 16px; }
  .pcl-modalFooter { padding: 11px 16px; }
  .pcl-modalFootnote { padding: 0 16px 11px; }
  .pcl-modalErrorBar { padding: 8px 16px; font-size: 11.5px; }
  .pcl-modalHead { padding-right: 24px; }
  .pcl-detailHead { padding-right: 24px; }
  .pcl-modalClose { top: 10px; right: 10px; width: 30px; height: 30px; }
  .pcl-modalActions { flex: 1; justify-content: flex-end; }
  .pcl-footer { margin-top: 25px; }
  .pcl-jobDock { left: 10px; right: 10px; bottom: 10px; width: auto; }
  .pcl-toast { top: 60px; left: 12px; right: 12px; width: auto; max-width: none; transform: none; animation: none; }
}

@media (max-width: 680px) {
  .pcl-aiPanel { padding: 11px; }
  .pcl-aiForm { flex-direction: column; align-items: stretch; }
  .pcl-aiForm .pcl-button { justify-content: center; }
  .pcl-aiStatus { display: none; }
  .pcl-planRelations { align-items: flex-start; flex-direction: column; }
  .pcl-relationArrow { display: none; }
  .pcl-recommendToggle { padding: 10px; }
  .pcl-downloadStats { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .pcl-downloadStat strong { font-size: 21px; }
  .pcl-radioCards--two { grid-template-columns: minmax(0, 1fr); }
}

@media (prefers-reduced-motion: reduce) {
  .pcl-root *, .pcl-root *::before, .pcl-root *::after,
  .pcl-overlay *, .pcl-overlay *::before, .pcl-overlay *::after {
    animation-duration: 0.001ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.001ms !important;
    scroll-behavior: auto !important;
  }
}

/* === Restrained Motion & Solver Feedback Polish === */
@keyframes pcl-fade-slide-up {
  from {
    opacity: 0;
    transform: translateY(6px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes pcl-modal-enter {
  from {
    opacity: 0;
    transform: translateY(8px) scale(0.985);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

@keyframes pcl-progress-sheen {
  0% {
    background-position: 200% 0;
  }
  100% {
    background-position: -200% 0;
  }
}

.pcl-card,
.pcl-downloadCard,
.pcl-updateCard,
.pcl-installedRow {
  transition: transform 180ms cubic-bezier(0.22, 1, 0.36, 1),
    box-shadow 180ms cubic-bezier(0.22, 1, 0.36, 1),
    border-color 180ms ease,
    background-color 180ms ease;
}

.pcl-card:hover,
.pcl-downloadCard:hover {
  transform: translateY(-1px);
}

.pcl-jobDock {
  animation: pcl-fade-slide-up 220ms cubic-bezier(0.22, 1, 0.36, 1) both;
}

.pcl-toast {
  animation: pcl-fade-slide-up 200ms cubic-bezier(0.22, 1, 0.36, 1) both;
}

.pcl-modal,
.pcl-dialog {
  animation: pcl-modal-enter 220ms cubic-bezier(0.22, 1, 0.36, 1) both;
}

.pcl-progress > span {
  transition: width 260ms cubic-bezier(0.22, 1, 0.36, 1);
}

.pcl-jobDock.is-running .pcl-progress > span,
.pcl-downloadCard.is-running .pcl-progress > span {
  background-image: linear-gradient(
    90deg,
    transparent 0%,
    rgba(255, 255, 255, 0.24) 50%,
    transparent 100%
  );
  background-size: 200% 100%;
  animation: pcl-progress-sheen 1.8s linear infinite;
}

.pcl-downloadFallback {
  margin: 6px 0 0;
  padding: 5px 9px;
  border-radius: 7px;
  font-size: 12px;
  line-height: 1.45;
  background: rgba(59, 130, 246, 0.08);
  border: 1px solid rgba(59, 130, 246, 0.2);
  color: inherit;
}

.pcl-downloadLimitNote {
  margin: 6px 0 0;
  padding: 5px 9px;
  border-radius: 7px;
  font-size: 12px;
  line-height: 1.45;
  display: flex;
  align-items: center;
  gap: 6px;
  background: rgba(217, 119, 6, 0.1);
  border: 1px solid rgba(217, 119, 6, 0.26);
  color: inherit;
}

@media (prefers-reduced-motion: reduce) {
  .pcl-jobDock,
  .pcl-toast,
  .pcl-modal,
  .pcl-dialog,
  .pcl-jobDock.is-running .pcl-progress > span,
  .pcl-downloadCard.is-running .pcl-progress > span {
    animation: none !important;
  }
  .pcl-card,
  .pcl-downloadCard,
  .pcl-updateCard,
  .pcl-installedRow,
  .pcl-progress > span {
    transition: none !important;
  }
}

/* === 1.7.0 Tab Switch Micro-Transition, GitHub Source Modal & Crash Diagnosis === */
@keyframes pcl-tab-enter {
  from {
    opacity: 0;
    transform: translateY(4px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.pcl-tabPanel.is-tab-entering {
  animation: pcl-tab-enter 185ms cubic-bezier(0.22, 1, 0.36, 1) both;
}

.pcl-installActions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
}

.pcl-githubForm {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.pcl-githubGrid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
}

.pcl-githubPreviewRow {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 2px;
}

.pcl-githubPreviewBox {
  margin-top: 14px;
  padding: 12px 14px;
  border: 1px solid var(--pcl-line);
  border-radius: 12px;
  background: var(--pcl-surface-2);
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.pcl-githubModIds {
  margin: 0;
  font-size: 12px;
  color: var(--pcl-muted);
  font-family: var(--pcl-mono);
}

.pcl-githubCandidatesHead {
  font-size: 13px;
}

.pcl-githubCandidates {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.pcl-githubCandidates li {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
  padding: 8px 10px;
  border-radius: 9px;
  border: 1px solid var(--pcl-line);
  background: var(--pcl-surface);
}

.pcl-githubCandTop {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
  flex-wrap: wrap;
}

.pcl-githubCandTop code {
  font-family: var(--pcl-mono);
  font-size: 11.5px;
  color: var(--pcl-muted);
  word-break: break-all;
}

.pcl-githubCandBadges {
  display: flex;
  align-items: center;
  gap: 6px;
}

.pcl-githubAmbiguousList {
  margin: 6px 0 0;
  padding-left: 18px;
  font-size: 12px;
}

.pcl-crashBox {
  margin-top: 16px;
  padding: 16px 18px;
  border: 1px solid var(--pcl-line);
  border-radius: 16px;
  background: var(--pcl-surface);
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.pcl-crashHead {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 14px;
  flex-wrap: wrap;
}

.pcl-crashHead h3 {
  margin: 0 0 4px;
  display: inline-flex;
  align-items: center;
  gap: 7px;
  font-size: 14px;
}

.pcl-crashHead p {
  margin: 0;
  font-size: 12.5px;
  color: var(--pcl-muted);
  max-width: 640px;
}

.pcl-crashHeadActions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.pcl-crashResult {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding-top: 10px;
  border-top: 1px solid var(--pcl-line);
}

.pcl-crashSummary {
  margin: 0;
  font-size: 13px;
  font-weight: 600;
}

.pcl-crashFindings {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.pcl-crashFinding {
  padding: 10px 12px;
  border: 1px solid var(--pcl-line);
  border-radius: 10px;
  background: var(--pcl-surface-2);
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.pcl-crashFindingTop {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
  font-size: 12.5px;
}

.pcl-crashLoc {
  font-family: var(--pcl-mono);
  font-size: 11.5px;
  color: var(--pcl-muted);
}

.pcl-crashExcerpt {
  display: block;
  padding: 6px 8px;
  border-radius: 7px;
  background: var(--pcl-surface);
  border: 1px solid var(--pcl-line);
  font-family: var(--pcl-mono);
  font-size: 11.5px;
  white-space: pre-wrap;
  word-break: break-word;
}

.pcl-crashRelated {
  font-size: 12px;
  color: var(--pcl-muted);
}

@media (max-width: 680px) {
  .pcl-githubGrid {
    grid-template-columns: 1fr;
  }
}

@media (prefers-reduced-motion: reduce) {
  .pcl-tabPanel.is-tab-entering {
    animation: none !important;
  }
}

/* === 1.7.7 UI Polish, Sliding Tab Indicator, Directional & Staggered Motion === */
.pcl-tabs {
  position: relative;
}

.pcl-tabs.has-indicator .pcl-tab.is-active {
  border-bottom-color: transparent;
}

.pcl-tabIndicator {
  position: absolute;
  bottom: -1px;
  left: 0;
  height: 2px;
  border-radius: 999px;
  background: var(--pcl-text);
  pointer-events: none;
  will-change: transform, width;
}

.pcl-tabIndicator.is-animated {
  transition: transform 240ms cubic-bezier(0.22, 1, 0.36, 1),
    width 240ms cubic-bezier(0.22, 1, 0.36, 1);
}

.pcl-tabCount,
.pcl-countBubble {
  transition: background-color 180ms ease, color 180ms ease, border-color 180ms ease, transform 180ms cubic-bezier(0.22, 1, 0.36, 1);
}

@keyframes pcl-tab-enter-forward {
  from {
    opacity: 0;
    transform: translate3d(10px, 2px, 0);
  }
  to {
    opacity: 1;
    transform: translate3d(0, 0, 0);
  }
}

@keyframes pcl-tab-enter-backward {
  from {
    opacity: 0;
    transform: translate3d(-10px, 2px, 0);
  }
  to {
    opacity: 1;
    transform: translate3d(0, 0, 0);
  }
}

.pcl-tabPanel.is-tab-entering.is-dir-forward {
  animation: pcl-tab-enter-forward 210ms cubic-bezier(0.22, 1, 0.36, 1) both;
}

.pcl-tabPanel.is-tab-entering.is-dir-backward {
  animation: pcl-tab-enter-backward 210ms cubic-bezier(0.22, 1, 0.36, 1) both;
}

@keyframes pcl-item-enter {
  from {
    opacity: 0;
    transform: translateY(6px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.pcl-card,
.pcl-installRow,
.pcl-updateRow,
.pcl-downloadCard {
  animation: pcl-item-enter 220ms cubic-bezier(0.22, 1, 0.36, 1) both;
  animation-delay: calc(var(--pcl-stagger, 0) * 20ms);
}

.pcl-installRow,
.pcl-updateRow {
  transition: transform 180ms cubic-bezier(0.22, 1, 0.36, 1),
    border-color 160ms ease,
    background-color 160ms ease,
    box-shadow 180ms cubic-bezier(0.22, 1, 0.36, 1);
}

.pcl-installRow:hover,
.pcl-updateRow:hover {
  transform: translateY(-1px);
  box-shadow: var(--pcl-shadow-sm);
}

.pcl-updateRow.is-selected {
  box-shadow: inset 0 1px 0 color-mix(in srgb, var(--pcl-accent) 18%, transparent),
    0 8px 20px -18px color-mix(in srgb, var(--pcl-accent) 55%, transparent);
}

.pcl-checkBox {
  transition: background-color 160ms ease, border-color 160ms ease, transform 160ms cubic-bezier(0.34, 1.56, 0.64, 1);
}

.pcl-updateRow:active .pcl-checkBox {
  transform: scale(0.92);
}

.pcl-checkBox .pcl-icon {
  transform: scale(0.68);
  transition: opacity 140ms ease, transform 200ms cubic-bezier(0.34, 1.56, 0.64, 1);
}

.pcl-updateRow.is-selected .pcl-checkBox .pcl-icon {
  transform: scale(1);
}

.pcl-button:active:not(:disabled),
.pcl-checkBtn:active:not(:disabled),
.pcl-kindCard:active,
.pcl-filterPills button:active,
.pcl-segmented button:active,
.pcl-sourcePill:active {
  transform: scale(0.985);
}

.pcl-changelog {
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.pcl-updatesFooter {
  position: sticky;
  bottom: 14px;
  z-index: 20;
  padding: 11px 14px;
  border: 1px solid var(--pcl-line-strong);
  border-radius: 15px;
  background: color-mix(in srgb, var(--pcl-surface) 84%, transparent);
  -webkit-backdrop-filter: blur(12px);
  backdrop-filter: blur(12px);
  box-shadow: 0 14px 30px -18px rgba(0, 0, 0, 0.45);
}

.pcl-updatesFooter > span {
  display: inline-flex;
  align-items: center;
  padding: 4px 10px;
  border: 1px solid var(--pcl-line);
  border-radius: 999px;
  background: var(--pcl-surface-2);
  color: var(--pcl-text);
  font-size: 11px;
  font-weight: 600;
}

.pcl-checking {
  align-items: stretch;
  justify-content: flex-start;
  gap: 12px;
  min-height: 0;
  padding: 4px 0;
}

.pcl-checkingHead {
  display: inline-flex;
  align-items: center;
  gap: 9px;
  color: var(--pcl-muted);
  font-size: 12px;
  font-weight: 600;
}

.pcl-updateSkeletonList {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.pcl-updateSkeleton {
  display: flex;
  align-items: flex-start;
  gap: 11px;
  padding: 14px 15px;
  border: 1px solid var(--pcl-line);
  border-radius: 15px;
  background: var(--pcl-surface);
  animation: pcl-item-enter 200ms cubic-bezier(0.22, 1, 0.36, 1) both;
  animation-delay: calc(var(--pcl-stagger, 0) * 40ms);
}

.pcl-updateSkelCheck {
  width: 17px;
  height: 17px;
  flex-shrink: 0;
  margin-top: 2px;
  border-radius: 5px;
}

.pcl-updateSkelBody {
  display: flex;
  flex-direction: column;
  gap: 8px;
  flex: 1;
  min-width: 0;
}

.pcl-updateSkelTitle {
  width: 34%;
  height: 14px;
}

.pcl-updateSkelMeta {
  width: 24%;
  height: 11px;
}

.pcl-updateSkelLine {
  width: 78%;
  height: 11px;
}

@media (prefers-reduced-motion: reduce) {
  .pcl-tabIndicator,
  .pcl-tabPanel.is-tab-entering.is-dir-forward,
  .pcl-tabPanel.is-tab-entering.is-dir-backward,
  .pcl-card,
  .pcl-installRow,
  .pcl-updateRow,
  .pcl-downloadCard,
  .pcl-updateSkeleton {
    animation: none !important;
    transition: none !important;
  }
  .pcl-installRow:hover,
  .pcl-updateRow:hover,
  .pcl-button:active:not(:disabled),
  .pcl-checkBtn:active:not(:disabled),
  .pcl-kindCard:active {
    transform: none !important;
  }
}

/* ── Smart Studio (Increments 1, 2, 3) ───────────────────────────────── */
.pcl-studio {
  display: flex;
  flex-direction: column;
  gap: 18px;
  padding-bottom: 24px;
}

.pcl-studioHero {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.pcl-studioHeroTop {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
}

.pcl-studioTargetChip {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 6px 12px;
  border-radius: 999px;
  border: 1px solid var(--pcl-line-strong);
  background: color-mix(in srgb, var(--pcl-surface) 88%, var(--pcl-surface-2));
  box-shadow: var(--pcl-highlight), var(--pcl-shadow-sm);
  font-size: 12px;
  color: var(--pcl-text);
  white-space: nowrap;
}

.pcl-studioTargetChip code {
  font-family: var(--pcl-mono);
  font-size: 11.5px;
  color: var(--pcl-accent);
}

.pcl-studioDot {
  width: 3px;
  height: 3px;
  border-radius: 999px;
  background: var(--pcl-muted);
  opacity: 0.6;
}

.pcl-studioSafety {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.pcl-studioNav {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
}

.pcl-studioNavCard {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 8px;
  padding: 15px 17px;
  border-radius: 16px;
  border: 1px solid var(--pcl-line);
  background: color-mix(in srgb, var(--pcl-surface) 92%, transparent);
  box-shadow: var(--pcl-highlight), var(--pcl-shadow-sm);
  color: var(--pcl-text);
  text-align: left;
  cursor: pointer;
  overflow: hidden;
  transition: transform 200ms cubic-bezier(0.22, 1, 0.36, 1),
              border-color 180ms ease,
              background 180ms ease,
              box-shadow 200ms ease;
}

.pcl-studioNavCard::after {
  content: '';
  position: absolute;
  left: 16px;
  right: 16px;
  bottom: 0;
  height: 2px;
  border-radius: 2px;
  background: var(--pcl-accent);
  transform: scaleX(0);
  opacity: 0;
  transition: transform 220ms cubic-bezier(0.22, 1, 0.36, 1), opacity 180ms ease;
}

.pcl-studioNavCard:hover {
  border-color: var(--pcl-line-strong);
  background: color-mix(in srgb, var(--pcl-surface) 84%, var(--pcl-surface-2));
  transform: translateY(-2px);
  box-shadow: var(--pcl-highlight), var(--pcl-shadow);
}

.pcl-studioNavCard:active {
  transform: translateY(0) scale(0.992);
}

.pcl-studioNavCard.is-active {
  border-color: color-mix(in srgb, var(--pcl-accent) 65%, var(--pcl-line-strong));
  background: linear-gradient(
    180deg,
    color-mix(in srgb, var(--pcl-accent) 12%, var(--pcl-surface)) 0%,
    color-mix(in srgb, var(--pcl-accent) 5%, var(--pcl-surface)) 100%
  );
  box-shadow: var(--pcl-highlight), 0 12px 30px -22px color-mix(in srgb, var(--pcl-accent) 60%, transparent);
}

.pcl-studioNavCard.is-active::after {
  transform: scaleX(1);
  opacity: 1;
}

.pcl-studioNavTop {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  width: 100%;
}

.pcl-studioNavTitle {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}

.pcl-studioNavIcon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border-radius: 9px;
  background: color-mix(in srgb, var(--pcl-surface-2) 85%, transparent);
  border: 1px solid var(--pcl-line);
  color: var(--pcl-accent);
  flex-shrink: 0;
}

.pcl-studioNavCard.is-active .pcl-studioNavIcon {
  background: color-mix(in srgb, var(--pcl-accent) 18%, var(--pcl-surface));
  border-color: color-mix(in srgb, var(--pcl-accent) 45%, var(--pcl-line));
}

.pcl-studioNavCard strong {
  font-size: 14px;
  font-weight: 600;
  color: var(--pcl-text);
}

.pcl-studioNavCard small {
  font-size: 12.5px;
  color: var(--pcl-muted);
  line-height: 1.48;
}

.pcl-studioBody {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.pcl-studioBody.is-forward {
  animation: pcl-tab-enter-forward 240ms cubic-bezier(0.22, 1, 0.36, 1) both;
}

.pcl-studioBody.is-backward {
  animation: pcl-tab-enter-backward 240ms cubic-bezier(0.22, 1, 0.36, 1) both;
}

.pcl-studioCard {
  background: color-mix(in srgb, var(--pcl-surface) 94%, transparent);
  border: 1px solid var(--pcl-line);
  border-radius: 18px;
  padding: 20px 22px;
  box-shadow: var(--pcl-highlight), var(--pcl-shadow-sm);
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.pcl-studioCard--plan {
  border-color: color-mix(in srgb, var(--pcl-accent) 42%, var(--pcl-line-strong));
  animation: pcl-rise 240ms cubic-bezier(0.22, 1, 0.36, 1) both;
}

.pcl-studioCardHead {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 14px;
  flex-wrap: wrap;
}

.pcl-studioCardHead h3 {
  margin: 0 0 4px;
  font-size: 16px;
  font-weight: 600;
  color: var(--pcl-text);
}

.pcl-studioCardHead p {
  margin: 0;
  font-size: 13px;
  color: var(--pcl-muted);
  line-height: 1.5;
}

/* Hardware telemetry grid */
.pcl-hwTelemetry {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 14px;
  border-radius: 14px;
  background: color-mix(in srgb, var(--pcl-surface-2) 72%, var(--pcl-bg));
  border: 1px solid var(--pcl-line);
  animation: pcl-rise 220ms cubic-bezier(0.22, 1, 0.36, 1) both;
}

.pcl-hwGrid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;
}

.pcl-hwMetric {
  display: flex;
  flex-direction: column;
  gap: 3px;
  padding: 11px 13px;
  border-radius: 12px;
  background: var(--pcl-surface);
  border: 1px solid var(--pcl-line);
  min-width: 0;
}

.pcl-hwMetric span {
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--pcl-muted);
}

.pcl-hwMetric strong {
  font-size: 15px;
  font-weight: 700;
  color: var(--pcl-text);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.pcl-hwMetric small {
  font-size: 11.5px;
  color: var(--pcl-muted);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.pcl-hwFooter {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.pcl-hwNote {
  margin: 0;
  font-size: 12.5px;
  color: var(--pcl-muted);
}

/* Performance tier selector */
.pcl-tierGrid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 10px;
}

.pcl-tierCard {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 7px;
  padding: 13px 14px;
  border-radius: 14px;
  border: 1px solid var(--pcl-line);
  background: color-mix(in srgb, var(--pcl-surface-2) 65%, var(--pcl-surface));
  color: var(--pcl-text);
  text-align: left;
  cursor: pointer;
  transition: transform 180ms cubic-bezier(0.22, 1, 0.36, 1),
              border-color 160ms ease,
              background 160ms ease,
              box-shadow 180ms ease;
}

.pcl-tierCard:hover {
  border-color: var(--pcl-line-strong);
  transform: translateY(-2px);
}

.pcl-tierCard:active {
  transform: scale(0.99);
}

.pcl-tierCard.is-selected {
  border-color: color-mix(in srgb, var(--pcl-accent) 70%, var(--pcl-line-strong));
  background: color-mix(in srgb, var(--pcl-accent) 12%, var(--pcl-surface));
  box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--pcl-accent) 30%, transparent);
}

.pcl-tierCardTop {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  width: 100%;
}

.pcl-tierCard strong {
  font-size: 13.5px;
  font-weight: 600;
}

.pcl-tierCard small {
  font-size: 12px;
  color: var(--pcl-muted);
  line-height: 1.45;
}

.pcl-tierBars {
  display: inline-flex;
  align-items: flex-end;
  gap: 3px;
  height: 12px;
}

.pcl-tierBars i {
  display: block;
  width: 3px;
  border-radius: 2px;
  background: var(--pcl-line-strong);
}

.pcl-tierBars i:nth-child(1) { height: 5px; }
.pcl-tierBars i:nth-child(2) { height: 7px; }
.pcl-tierBars i:nth-child(3) { height: 10px; }
.pcl-tierBars i:nth-child(4) { height: 12px; }

.pcl-tierBars i.is-on {
  background: var(--pcl-accent);
}

/* Segmented mode toggle */
.pcl-studioSegmented {
  display: inline-flex;
  padding: 4px;
  border-radius: 12px;
  background: color-mix(in srgb, var(--pcl-surface-2) 82%, var(--pcl-bg));
  border: 1px solid var(--pcl-line);
  gap: 4px;
}

.pcl-studioSegBtn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 7px 14px;
  border: 0;
  border-radius: 9px;
  background: transparent;
  color: var(--pcl-muted);
  font: inherit;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  transition: background 160ms ease, color 160ms ease, box-shadow 160ms ease;
}

.pcl-studioSegBtn:hover {
  color: var(--pcl-text);
}

.pcl-studioSegBtn.is-active {
  background: var(--pcl-surface);
  color: var(--pcl-text);
  box-shadow: var(--pcl-highlight), var(--pcl-shadow-sm);
}

/* Theme preset grid */
.pcl-themeGrid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;
}

.pcl-themeCard {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 7px;
  padding: 13px 15px;
  border-radius: 14px;
  border: 1px solid var(--pcl-line);
  background: color-mix(in srgb, var(--pcl-surface-2) 62%, var(--pcl-surface));
  color: var(--pcl-text);
  text-align: left;
  cursor: pointer;
  transition: transform 180ms cubic-bezier(0.22, 1, 0.36, 1),
              border-color 160ms ease,
              background 160ms ease;
}

.pcl-themeCard:hover {
  border-color: var(--pcl-line-strong);
  transform: translateY(-2px);
}

.pcl-themeCard.is-selected {
  border-color: color-mix(in srgb, var(--theme-hue, var(--pcl-accent)) 68%, var(--pcl-line-strong));
  background: color-mix(in srgb, var(--theme-hue, var(--pcl-accent)) 11%, var(--pcl-surface));
}

.pcl-themeCardTop {
  display: flex;
  align-items: center;
  gap: 8px;
}

.pcl-themeIcon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 26px;
  height: 26px;
  border-radius: 8px;
  background: color-mix(in srgb, var(--theme-hue, var(--pcl-accent)) 18%, var(--pcl-surface));
  color: var(--theme-hue, var(--pcl-accent));
  flex-shrink: 0;
}

.pcl-themeCard strong {
  font-size: 13.5px;
  font-weight: 600;
}

.pcl-themeCard small {
  font-size: 12px;
  color: var(--pcl-muted);
  line-height: 1.45;
}

/* Rich resource cards with proxied thumbnails */
.pcl-studioSecHead {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.pcl-linkBtn {
  background: transparent;
  border: 0;
  padding: 2px 6px;
  font: inherit;
  font-size: 12px;
  font-weight: 500;
  color: var(--pcl-accent);
  cursor: pointer;
  border-radius: 6px;
}

.pcl-linkBtn:hover {
  background: color-mix(in srgb, var(--pcl-accent) 12%, transparent);
}

.pcl-studioResGrid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
}

.pcl-studioResCard {
  position: relative;
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 12px 14px;
  border-radius: 14px;
  border: 1px solid var(--pcl-line);
  background: color-mix(in srgb, var(--pcl-surface-2) 56%, var(--pcl-surface));
  cursor: pointer;
  animation: pcl-item-enter 220ms cubic-bezier(0.22, 1, 0.36, 1) var(--stagger, 0ms) both;
  transition: transform 170ms cubic-bezier(0.22, 1, 0.36, 1),
              border-color 160ms ease,
              background 160ms ease,
              box-shadow 170ms ease;
}

.pcl-studioResCard:hover {
  border-color: var(--pcl-line-strong);
  transform: translateY(-1px);
  box-shadow: var(--pcl-shadow-sm);
}

.pcl-studioResCard.is-checked {
  border-color: color-mix(in srgb, var(--pcl-accent) 55%, var(--pcl-line-strong));
  background: color-mix(in srgb, var(--pcl-accent) 8%, var(--pcl-surface));
}

.pcl-studioCheckInput {
  margin-top: 4px;
  accent-color: var(--pcl-accent);
  flex-shrink: 0;
}

.pcl-studioThumb {
  width: 44px;
  height: 44px;
  border-radius: 11px;
  border: 1px solid var(--pcl-line);
  background: color-mix(in srgb, var(--pcl-surface-2) 85%, var(--pcl-bg));
  color: var(--pcl-muted);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  flex-shrink: 0;
}

.pcl-studioThumb img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.pcl-studioResBody {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
  flex: 1;
}

.pcl-studioResDesc {
  font-size: 12px;
  color: var(--pcl-muted);
  line-height: 1.45;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.pcl-studioResMeta {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
  font-size: 11.5px;
  color: var(--pcl-muted);
}

.pcl-studioResMeta code {
  font-family: var(--pcl-mono);
  font-size: 11px;
  max-width: 200px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* Action rows, token badge, checklists & sticky bar */
.pcl-studioActionRow {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
}

.pcl-studioCheck {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  color: var(--pcl-text);
  cursor: pointer;
}

.pcl-studioCheck input {
  accent-color: var(--pcl-accent);
}

.pcl-studioMuted {
  color: var(--pcl-muted);
  font-size: 12px;
}

.pcl-tokenBadge {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 6px 12px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 500;
  border: 1px solid var(--pcl-line-strong);
  background: color-mix(in srgb, var(--pcl-surface-2) 80%, var(--pcl-surface));
  color: var(--pcl-muted);
}

.pcl-tokenBadge.is-ai {
  border-color: color-mix(in srgb, var(--pcl-accent) 60%, var(--pcl-line-strong));
  background: color-mix(in srgb, var(--pcl-accent) 13%, var(--pcl-surface));
  color: var(--pcl-text);
}

.pcl-tokenMain {
  white-space: nowrap;
}

.pcl-studioPlanSection {
  display: flex;
  flex-direction: column;
  gap: 9px;
}

.pcl-studioPlanSection h4 {
  margin: 0;
  font-size: 12.5px;
  font-weight: 600;
  letter-spacing: 0.02em;
  color: var(--pcl-muted);
}

.pcl-studioChecklist {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.pcl-studioRow {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 11px 13px;
  border-radius: 12px;
  border: 1px solid var(--pcl-line);
  background: color-mix(in srgb, var(--pcl-surface-2) 58%, var(--pcl-surface));
  cursor: pointer;
  transition: border-color 150ms ease, background 150ms ease;
}

.pcl-studioRow:hover {
  border-color: var(--pcl-line-strong);
}

.pcl-studioRow.is-checked {
  border-color: color-mix(in srgb, var(--pcl-accent) 45%, var(--pcl-line-strong));
  background: color-mix(in srgb, var(--pcl-accent) 6%, var(--pcl-surface));
}

.pcl-studioRow input {
  margin-top: 3px;
  accent-color: var(--pcl-accent);
}

.pcl-studioRowBody {
  display: flex;
  flex-direction: column;
  gap: 3px;
  min-width: 0;
}

.pcl-studioRowTitle {
  display: flex;
  align-items: center;
  gap: 7px;
  flex-wrap: wrap;
}

.pcl-studioRowTitle strong {
  font-size: 13.5px;
  color: var(--pcl-text);
}

.pcl-studioRowTitle code {
  font-family: var(--pcl-mono);
  font-size: 12px;
  color: var(--pcl-text);
}

.pcl-studioRowBody small {
  font-size: 12px;
  color: var(--pcl-muted);
}

.pcl-studioStickyBar {
  position: sticky;
  bottom: 10px;
  z-index: 4;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  padding: 12px 16px;
  margin-top: 4px;
  border-radius: 14px;
  border: 1px solid color-mix(in srgb, var(--pcl-accent) 40%, var(--pcl-line-strong));
  background: color-mix(in srgb, var(--pcl-popover) 88%, transparent);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  box-shadow: var(--pcl-highlight), var(--pcl-shadow);
  flex-wrap: wrap;
}

.pcl-studioStickyMeta {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.pcl-studioStickyMeta strong {
  font-size: 13.5px;
  color: var(--pcl-text);
}

.pcl-studioStickyMeta small {
  font-size: 11.5px;
  color: var(--pcl-muted);
}

.pcl-studioField {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.pcl-studioField label {
  font-size: 12.5px;
  font-weight: 500;
  color: var(--pcl-muted);
}

.pcl-studioTextarea {
  width: 100%;
  resize: vertical;
  min-height: 70px;
  padding: 10px 13px;
  border-radius: 12px;
  border: 1px solid var(--pcl-line);
  background: color-mix(in srgb, var(--pcl-surface-2) 65%, var(--pcl-bg));
  color: var(--pcl-text);
  font: inherit;
  font-size: 13px;
  transition: border-color 160ms ease, box-shadow 160ms ease;
}

.pcl-studioTextarea:focus {
  outline: none;
  border-color: var(--pcl-accent);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--pcl-accent) 18%, transparent);
}

/* Increment 3: Localizer stats, savings bar & per-mod bars */
.pcl-locOptions {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 9px 16px;
  padding: 13px 15px;
  border-radius: 14px;
  background: color-mix(in srgb, var(--pcl-surface-2) 64%, var(--pcl-bg));
  border: 1px solid var(--pcl-line);
}

.pcl-locReport {
  display: flex;
  flex-direction: column;
  gap: 13px;
  animation: pcl-rise 220ms cubic-bezier(0.22, 1, 0.36, 1) both;
}

.pcl-locStats {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 10px;
}

.pcl-locStat {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 12px 14px;
  border-radius: 13px;
  background: color-mix(in srgb, var(--pcl-surface-2) 64%, var(--pcl-surface));
  border: 1px solid var(--pcl-line);
}

.pcl-locStat.is-highlight {
  border-color: color-mix(in srgb, var(--pcl-accent) 50%, var(--pcl-line-strong));
  background: color-mix(in srgb, var(--pcl-accent) 10%, var(--pcl-surface));
}

.pcl-locStat strong {
  font-size: 19px;
  font-weight: 700;
  color: var(--pcl-text);
  font-variant-numeric: tabular-nums;
}

.pcl-locStat span {
  font-size: 12px;
  color: var(--pcl-muted);
}

.pcl-locSavings {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 12px 14px;
  border-radius: 12px;
  background: color-mix(in srgb, var(--pcl-success) 7%, var(--pcl-surface));
  border: 1px solid color-mix(in srgb, var(--pcl-success) 32%, var(--pcl-line));
  font-size: 12.5px;
  color: var(--pcl-text);
  line-height: 1.5;
}

.pcl-locSavingsBar {
  height: 7px;
  border-radius: 999px;
  background: color-mix(in srgb, var(--pcl-success) 22%, var(--pcl-surface-2));
  overflow: hidden;
}

.pcl-locSavingsFill {
  height: 100%;
  border-radius: 999px;
  background: linear-gradient(90deg, var(--pcl-accent), color-mix(in srgb, var(--pcl-accent) 70%, var(--pcl-success)));
  transition: width 360ms cubic-bezier(0.22, 1, 0.36, 1);
}

.pcl-locModList {
  display: flex;
  flex-direction: column;
  gap: 7px;
}

.pcl-locModRow {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  padding: 10px 13px;
  border-radius: 11px;
  background: color-mix(in srgb, var(--pcl-surface-2) 56%, var(--pcl-surface));
  border: 1px solid var(--pcl-line);
  font-size: 12.5px;
  animation: pcl-item-enter 200ms cubic-bezier(0.22, 1, 0.36, 1) var(--stagger, 0ms) both;
}

.pcl-locModInfo {
  display: flex;
  flex-direction: column;
  gap: 5px;
  min-width: 0;
  flex: 1;
}

.pcl-locModInfo code {
  font-family: var(--pcl-mono);
  font-size: 12px;
  color: var(--pcl-text);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.pcl-locMiniBar {
  height: 4px;
  max-width: 240px;
  border-radius: 999px;
  background: var(--pcl-line);
  overflow: hidden;
}

.pcl-locMiniBar i {
  display: block;
  height: 100%;
  border-radius: 999px;
  background: var(--pcl-success);
}

.pcl-locModCount {
  color: var(--pcl-muted);
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
}

.pcl-locLayers {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
}

.pcl-locLayer {
  display: flex;
  flex-direction: column;
  gap: 7px;
  padding: 14px 15px;
  border-radius: 14px;
  background: color-mix(in srgb, var(--pcl-surface-2) 58%, var(--pcl-surface));
  border: 1px solid var(--pcl-line);
}

.pcl-locLayer strong {
  font-size: 13px;
  color: var(--pcl-text);
}

.pcl-locLayer p {
  margin: 0;
  font-size: 12.5px;
  color: var(--pcl-muted);
  line-height: 1.5;
}

@media (max-width: 920px) {
  .pcl-studioNav,
  .pcl-tierGrid,
  .pcl-themeGrid,
  .pcl-hwGrid,
  .pcl-studioResGrid,
  .pcl-locStats,
  .pcl-locLayers,
  .pcl-locOptions {
    grid-template-columns: 1fr;
  }
}

@media (prefers-reduced-motion: reduce) {
  .pcl-studioNavCard,
  .pcl-studioNavCard::after,
  .pcl-tierCard,
  .pcl-themeCard,
  .pcl-studioResCard,
  .pcl-studioBody,
  .pcl-studioCard--plan,
  .pcl-hwTelemetry,
  .pcl-locReport,
  .pcl-locModRow,
  .pcl-locSavingsFill {
    transition: none !important;
    animation: none !important;
  }
}

.pcl-studioChips {
  display: flex;
  flex-wrap: wrap;
  gap: 7px;
}

.pcl-studioChipBtn {
  display: inline-flex;
  align-items: center;
  padding: 5px 11px;
  border-radius: 999px;
  border: 1px solid var(--pcl-line);
  background: color-mix(in srgb, var(--pcl-surface-2) 72%, var(--pcl-surface));
  color: var(--pcl-text);
  font: inherit;
  font-size: 12px;
  cursor: pointer;
  transition: border-color 150ms ease, background 150ms ease, transform 150ms ease;
}

.pcl-studioChipBtn:hover {
  border-color: color-mix(in srgb, var(--pcl-accent) 60%, var(--pcl-line-strong));
  background: color-mix(in srgb, var(--pcl-accent) 12%, var(--pcl-surface));
  transform: translateY(-1px);
}

/* Instance Health Audit Banner inside Smart Studio */
.pcl-instanceAudit {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 12px 14px;
  border-radius: 12px;
  background: var(--pcl-surface-2, rgba(255, 255, 255, 0.04));
  border: 1px solid var(--pcl-border, rgba(128, 128, 128, 0.2));
  margin-bottom: 14px;
}
.pcl-instanceAuditTop {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}
.pcl-auditDiagList {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.pcl-auditDiagItem {
  font-size: 12px;
  line-height: 1.4;
  color: var(--pcl-muted, #94a3b8);
}
.pcl-auditDiagItem.is-error {
  color: #f87171;
}
.pcl-auditDiagItem.is-warn {
  color: #fbbf24;
}

/* v2.0.0 Instance Health Audit Dashboard & SVG Gauge */
.pcl-auditDashboard {
  display: flex;
  flex-direction: column;
  gap: 16px;
  animation: pcl-rise 220ms cubic-bezier(0.22, 1, 0.36, 1) both;
}

.pcl-auditHeroRow {
  display: flex;
  align-items: center;
  gap: 18px;
  flex-wrap: wrap;
}

.pcl-healthGauge {
  position: relative;
  display: grid;
  place-items: center;
  width: 88px;
  height: 88px;
  flex-shrink: 0;
}

.pcl-healthGaugeNum {
  position: absolute;
  display: flex;
  flex-direction: column;
  align-items: center;
  line-height: 1;
}

.pcl-healthGaugeNum strong {
  font-size: 22px;
  font-weight: 700;
  color: var(--pcl-text);
  font-variant-numeric: tabular-nums;
}

.pcl-healthGaugeNum span {
  font-size: 10px;
  color: var(--pcl-muted);
  margin-top: 2px;
}

.pcl-auditStatsGrid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 10px;
  flex: 1;
  min-width: 240px;
}

.pcl-locModRow {
  cursor: pointer;
}

.pcl-locModRow.is-checked {
  border-color: color-mix(in srgb, var(--pcl-accent) 40%, var(--pcl-line));
}

@media (max-width: 1120px) {
  .pcl-studioNav {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .pcl-auditStatsGrid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 920px) {
  .pcl-auditStatsGrid {
    grid-template-columns: 1fr;
  }
}
`;

// src/i18n.js
var NS = "pclbox";
var zh = {
  "nav.label": "方块工坊",
  "hero.eyebrow": "BLOCK WORKSHOP · FOR MINECRAFT",
  "hero.titleA": "把下一片世界，",
  "hero.titleB": "装进正确的版本。",
  "hero.subtitle": "模组、光影、材质、整合包与地图，一处整理。",
  "hero.badge.modrinth": "Modrinth + CurseForge",
  "hero.badge.hash": "SHA 校验",
  "hero.badge.backup": "移动备份",
  "target.eyebrow": "CURRENT INSTANCE",
  "target.noneTitle": "还没有连接实例",
  "target.noneBody": "连接你的 .minecraft，选中一个版本，工坊才知道该把资源放到哪里。",
  "target.invalidTitle": "需要重新选择实例",
  "target.configure": "配置实例",
  "target.switch": "切换实例",
  "target.mcLabel": "游戏版本",
  "target.loaderLabel": "加载器",
  "target.placeLabel": "安装位置",
  "target.isolated": "版本隔离",
  "target.shared": "共享目录",
  "target.pathLabel": "实例目录",
  "target.validPill": "已连接",
  "target.na": "未选择",
  "target.noVersion": "未找到可用版本",
  "onboarding.connectedDirectory": "已找到 .minecraft，但里面还没有游戏版本",
  "onboarding.notFound": "还没有找到可用的 Minecraft 实例",
  "onboarding.bodyDefault": "先用 PCL2、HMCL 或官方启动器准备一个版本，再回到这里连接目录。",
  "onboarding.cta": "连接游戏目录",
  "onboarding.searchHint": "现在仍可浏览全部资源；连接实例后才会按版本和加载器筛选。",
  "tabs.discover": "发现资源",
  "tabs.installed": "已安装",
  "tabs.updates": "更新",
  "tabs.downloads": "下载管理",
  "tabs.studio": "智能工坊",
  "downloads.eyebrow": "TRANSFER DESK",
  "downloads.title": "下载管理",
  "downloads.body": "查看正在运行、排队、已完成和失败的下载与安装任务。搜索结果和浏览不会被后台任务阻塞。",
  "downloads.refresh": "刷新列表",
  "downloads.clear": "清除已结束",
  "downloads.cleared": "已清除已结束的任务记录。",
  "downloads.emptyTitle": "还没有下载任务",
  "downloads.emptyBody": "从「发现资源」安装或更新资源后，任务进度和历史会出现在这里。",
  "downloads.statActive": "进行中",
  "downloads.statDone": "已完成",
  "downloads.statFailed": "失败",
  "downloads.statTotal": "任务总数",
  "downloads.status.queued": "排队中",
  "downloads.status.running": "下载中",
  "downloads.status.done": "已完成",
  "downloads.status.error": "失败",
  "downloads.resultCount": "已处理 {count} 项",
  "downloads.currentItem": "当前：{item}",
  "top.refresh": "刷新",
  "top.settings": "实例配置",
  "top.check": "检查更新",
  "kind.mod": "模组",
  "kind.shader": "光影",
  "kind.resourcepack": "材质包",
  "kind.modpack": "整合包",
  "kind.world": "地图",
  "kind.mod.hint": "让玩法长出新枝",
  "kind.shader.hint": "给世界换一束光",
  "kind.resourcepack.hint": "重写每块像素",
  "kind.modpack.hint": "整装出发",
  "kind.world.hint": "走进别人的世界",
  "search.placeholder": "搜索 Sodium、Iris、整合包…",
  "search.submit": "搜索",
  "search.clear": "清除搜索",
  "search.sortLabel": "排序",
  "search.results": "约 {total} 个结果",
  "search.filterActive": "仅显示适配 {mc} · {loader} 的内容",
  "search.filterNone": "未选择实例 · 正在浏览全部版本",
  "search.loading": "正在搜索 Modrinth…",
  "search.emptyTitle": "没有找到相符的资源",
  "search.emptyBody": "换个关键词，或者试试其他资源类型。",
  "search.errorTitle": "Modrinth 暂时没有回应",
  "search.loadMore": "载入更多",
  "search.loadMoreLoading": "正在加载…",
  "sort.relevance": "相关度",
  "sort.downloads": "下载量",
  "sort.follows": "关注数",
  "sort.newest": "最新发布",
  "sort.updated": "最近更新",
  "card.downloads": "下载",
  "card.follows": "关注",
  "card.view": "查看版本",
  "card.detailFor": "查看 {title} 的版本",
  "card.noIcon": "无图标",
  "card.installed": "已安装",
  "world.eyebrow": "WORLD ARCHIVE",
  "world.title": "把一张地图，带回你的 saves。",
  "world.body": "Modrinth 不提供世界存档目录。给工坊一个 ZIP 链接或本地文件，它会检查 level.dat，再把地图安全解压到所选游戏目录。",
  "world.tabUrl": "在线 ZIP 链接",
  "world.tabLocal": "本地 ZIP 文件",
  "world.urlLabel": "地图 ZIP 下载链接",
  "world.urlPlaceholder": "https://example.com/adventure-map.zip",
  "world.pathLabel": "本地 ZIP 路径",
  "world.pathPlaceholder": "D:\\Downloads\\adventure-map.zip",
  "world.nameLabel": "存档名称（可选）",
  "world.namePlaceholder": "例如：空岛生存",
  "world.import": "导入地图",
  "world.importing": "正在导入…",
  "world.urlRequired": "请输入地图 ZIP 的下载链接。",
  "world.pathRequired": "请输入本地地图 ZIP 的路径。",
  "world.noteTitle": "只解压，不执行",
  "world.noteBody": "ZIP 内的路径逃逸和符号链接会被拒绝；压缩包中的脚本不会运行。",
  "world.rule1": "需要包含 level.dat",
  "world.rule2": "安装到 .minecraft/saves",
  "world.rule3": "覆盖或移除前自动备份",
  "world.installedTitle": "已纳管的地图",
  "world.none": "还没有通过工坊导入地图。",
  "world.updateNote": "带 ETag / Last-Modified 的在线地图可在「更新」里检查新版本。",
  "world.imported": "地图已导入。",
  "installed.eyebrow": "LOADOUT",
  "installed.title": "已经装好的东西",
  "installed.summary": "已经纳管 {count} 项资源",
  "installed.filterAll": "全部",
  "installed.emptyTitle": "这里还是空的",
  "installed.emptyBody": "去「发现资源」挑一个模组、光影或整合包吧。",
  "installed.emptyCta": "去发现资源",
  "installed.remove": "移除",
  "installed.adopt": "识别已有资源",
  "installed.adopting": "正在识别…",
  "installed.adoptHint": "把未纳管的模组、光影和材质包加入台账：能匹配 Modrinth 的关联远程来源，其余按本地文件托管；不会移动文件。",
  "installed.adoptDone": "已纳管 {adopted} 项，其中 {local} 项为无远程来源的本地文件。",
  "installed.adoptTruncated": "本次只检查了前 200 个文件；再次点击可继续识别其余文件。",
  "installed.inventoryPacks": "另有 {count} 个整合包实例。",
  "installed.missing": "文件缺失",
  "installed.sourceUrl": "在线 ZIP",
  "installed.sourceLocal": "本地文件",
  "installed.sourceModrinth": "Modrinth",
  "installed.sourceCurseForge": "CurseForge",
  "installed.versionLabel": "版本 {version}",
  "installed.installedAt": "安装于 {date}",
  "installed.inventory": "目录里有 {total} 个文件，其中 {tracked} 个由工坊纳管。未纳管文件不会自动更新或删除。",
  "installed.confirmRemoveTitle": "移除这个资源？",
  "installed.confirmRemoveBody": "「{title}」会从游戏目录移到插件的备份目录（backups）。不会永久删除。",
  "installed.confirmRemove": "确认移除",
  "installed.removed": "已移除 {n} 项，文件在备份目录。",
  "updates.eyebrow": "REFRESH",
  "updates.title": "让一切保持新鲜。",
  "updates.body": "检查当前实例的已纳管资源。整批更新会一起求解版本约束：能共存的最新版本全部更新，冲突项目自动暂缓，其余继续。",
  "updates.cacheHint": "检查结果会缓存 24 小时，重新打开无需重复检查；点「检查更新」可立即强制刷新。",
  "updates.check": "检查更新",
  "updates.checking": "正在检查更新…",
  "updates.lastChecked": "上次检查：{date}",
  "updates.noneTitle": "没有发现可用更新",
  "updates.noneBody": "当前实例里的已纳管资源都是最新兼容版本。",
  "updates.available": "发现 {n} 项更新",
  "updates.applyAll": "全部更新（{n}）",
  "updates.selectAll": "全选",
  "updates.clearAll": "取消全选",
  "updates.applySelected": "更新所选（{n}）",
  "updates.noneCheckedTitle": "暂无可确认的更新",
  "updates.noneCheckedBody": "部分已纳管资源无法完成检查，不能保证它们都是最新版本。",
  "updates.skippedTitle": "未能检查",
  "updates.packScansLabel": "整合包内模组检查",
  "updates.packScanCounts": "已识别 {identified}/{total} 个，可更新 {updates} 个",
  "updates.inPack": "整合包：{title}",
  "updates.checkFailed": "检查失败",
  "updates.packImpact": "整合包会创建新的独立版本目录，旧实例保持不动。",
  "updateReason.missing-file": "文件已不存在",
  "updateReason.no-project-link": "不是从 Modrinth 安装或未识别到项目",
  "updateReason.no-compatible-version": "没有适配当前实例的版本",
  "updateReason.no-validator": "下载源没有提供 ETag 或 Last-Modified",
  "updateReason.network": "网络检查失败",
  "updateReason.unchanged": "没有变化",
  "updateReason.not-online": "不是在线地图",
  "updateReason.http": "下载源返回错误",
  "updates.changelogEmpty": "这个版本没有提供更新说明。",
  "updates.confirmTitle": "确认更新所选资源？",
  "updates.confirmBody": "将更新 {n} 项。插件会求解整批版本依赖：能共存的最新版本全部更新，冲突项目自动暂缓。更新前还会保存快照，可随时在「更新」页回退。请在游戏关闭时更新。",
  "updates.confirm": "确认更新",
  "updates.done": "更新完成：{updated} 项成功，{failed} 项失败。",
  "updates.noneSelected": "请至少选择一项更新。",
  "updates.skipped": "未纳入检查：{n}",
  "updates.noTarget": "先连接实例，才能检查更新。",
  "updates.needCheck": "还没有检查过更新。点击「检查更新」看看。",
  "updates.snapshotNote": "每次资源更新前都会保存快照；如果新版本进不了游戏，可在下方一键回退。",
  "snapshots.title": "更新前快照",
  "snapshots.body": "可回退到本次资源更新前。恢复模组、材质、光影、配置和台账；不会改动存档。",
  "snapshots.none": "还没有可回退的快照。下一次资源更新会自动创建一个。",
  "snapshots.meta": "{entries} 项台账 · {files} 个文件 · {size}",
  "snapshots.rollback": "回退到此快照",
  "snapshots.confirmTitle": "回退到这个更新前快照？",
  "snapshots.confirmBody": "将恢复快照“{label}”中的模组、材质、光影、配置和台账。当前状态会先另存为安全快照；存档不会改动。",
  "snapshots.confirm": "确认回退",
  "snapshots.fallbackLabel": "更新前快照",
  "detail.eyebrow": "PROJECT DOSSIER",
  "detail.by": "作者：{author}",
  "detail.about": "简介",
  "detail.versions": "选择版本",
  "detail.compatible": "适配当前实例",
  "detail.incompatible": "不适配当前实例",
  "detail.stable": "稳定版",
  "detail.beta": "测试版",
  "detail.alpha": "内测版",
  "detail.noVersions": "当前实例没有找到兼容版本。可以切换实例、允许测试版，或到 Modrinth 页面查看。",
  "detail.showMoreVersions": "显示更多版本（{n}）",
  "detail.selected": "已选",
  "detail.installSelected": "安装所选版本",
  "detail.planning": "正在生成安装计划…",
  "detail.requiresTarget": "连接实例并选择兼容版本后才能安装。",
  "detail.open": "在 Modrinth 打开",
  "detail.changelog": "更新说明",
  "detail.published": "发布于 {date}",
  "detail.size": "文件 {size}",
  "detail.channel": "{channel} · {mc} · {loader}",
  "detail.license": "许可证",
  "detail.installedAs": "已安装 · {version}",
  "detail.reinstall": "重新安装所选版本",
  "plan.eyebrow": "INSTALL PLAN",
  "plan.title": "确认安装",
  "plan.subtitle": "请检查将要下载和写入的内容。",
  "plan.summary": "将下载 {count} 个文件 · {size}",
  "plan.primary": "主体",
  "plan.dependency": "必需依赖",
  "plan.skip": "已安装，跳过：{name}",
  "plan.skippedHeading": "已安装，跳过",
  "plan.overwrite": "已有文件会在替换前移入备份。",
  "plan.conflict": "目标处有未纳管的同名文件，会先备份再替换。",
  "plan.packTitle": "将创建独立整合包实例",
  "plan.packBody": "版本目录：versions/{packId}。新实例会复制当前实例 {source} 的加载器配置。",
  "plan.packKeep": "旧实例保留不动；不会自动下载游戏本体或安装新的加载器。",
  "plan.packFiles": "整合包本体之外，还会下载 {count} 个清单文件（{size}）。",
  "plan.note": "所有被替换或移除的文件都会移动到插件的 backups 目录。",
  "plan.target": "目标实例：Minecraft {mc} · {loader}",
  "plan.confirm": "确认安装",
  "plan.cancel": "取消",
  "plan.submitting": "正在提交…",
  "plan.installHint": "如果游戏正在运行，建议先关闭它。",
  "plan.fileReplaces": "将替换已纳管版本",
  "plan.autoDeps": "已按需包含必需依赖",
  "plan.close": "关闭安装计划",
  "config.eyebrow": "INSTANCE SETUP",
  "config.title": "连接你的 Minecraft 实例",
  "config.subtitle": "选择 .minecraft 目录和版本。工坊会读取版本 JSON，识别加载器与版本隔离。",
  "config.discovered": "已发现的目录",
  "config.noDiscovered": "没有发现常用目录，手动输入 .minecraft 路径即可。",
  "config.pathLabel": "Minecraft 游戏目录",
  "config.pathPlaceholder": "例如 %APPDATA%\\.minecraft",
  "config.inspect": "检查目录",
  "config.inspecting": "检查中…",
  "config.versionsLabel": "游戏版本",
  "config.versionsLoading": "正在读取版本…",
  "config.versionsEmpty": "目录里还没有版本。先启动一次启动器，准备好一个版本。",
  "config.versionHint": "内置 {mc} · {loader} · {isolation}",
  "config.writeHint": "实际写入：{base}",
  "config.isolationLabel": "安装位置",
  "config.isolationAuto": "自动判断",
  "config.isolationAutoDesc": "版本目录里已有 mods 等文件夹时自动隔离",
  "config.isolationIsolated": "版本隔离",
  "config.isolationIsolatedDesc": "模组、光影和材质写入 versions/<版本>/",
  "config.isolationShared": "共享目录",
  "config.isolationSharedDesc": "写入 .minecraft 根目录，所有版本共用",
  "config.togglesLabel": "安装选项",
  "config.autoDeps": "自动安装必需依赖",
  "config.autoDepsDesc": "只解析 required 依赖，已安装的会跳过",
  "config.allowBeta": "自动包含测试版",
  "config.allowBetaDesc": "关闭时自动安装与更新只选 release；仍可手动选版本",
  "config.releaseChannelLabel": "版本通道",
  "config.channelStable": "仅稳定版",
  "config.channelStableDesc": "只自动选择正式版；仍可在版本列表手动选择测试版。",
  "config.channelBeta": "优先测试版",
  "config.channelBetaDesc": "优先选择兼容的最新 beta/alpha；没有测试版时回退到稳定版。",
  "config.save": "保存并开始",
  "config.saving": "正在保存…",
  "config.saveDisabled": "请先检查目录并选择一个版本。",
  "config.needInspect": "修改路径后，先点击「检查目录」。",
  "config.disconnect": "断开目录",
  "config.disconnected": "已断开游戏目录。",
  "config.saved": "实例配置已保存。",
  "config.pathRequired": "请输入 .minecraft 目录。",
  "config.versionRequired": "请选择一个游戏版本。",
  "config.versionCount": "{n} 个版本可用",
  "config.noVersionBadge": "无可用版本",
  "config.manualHint": "把 PCL2 / HMCL 正在使用的 .minecraft 目录粘贴进来也可以。",
  "config.checked": "目录检查完成，找到 {n} 个版本。",
  "job.running": "后台任务",
  "job.done": "已完成",
  "job.error": "失败",
  "job.dismiss": "关闭任务提示",
  "job.type.install": "安装资源",
  "job.type.update": "更新资源",
  "job.type.remove": "移除资源",
  "job.type.import_map": "导入地图",
  "job.type.rollback": "回退快照",
  "job.type.tune": "智能性能调优",
  "job.type.pack_build": "整合包构建与改造",
  "job.type.localize": "一键智能汉化资源包",
  "job.phase.queued": "等待开始",
  "job.phase.resolving": "解析版本与依赖",
  "job.phase.downloading": "下载文件",
  "job.phase.verifying": "校验文件哈希",
  "job.phase.installing": "写入实例目录",
  "job.phase.extracting": "解压归档",
  "job.phase.removing": "移除资源",
  "job.phase.finishing": "整理结果",
  "job.phase.snapshot": "保存更新前快照",
  "job.phase.restoring": "恢复快照文件",
  "job.phase.done": "操作完成",
  "job.phase.error": "操作失败",
  "job.item": "当前：{item}",
  "job.progress": "{current} / {total}",
  "job.parallel": "{count} 路并发：{items}",
  "job.installDone": "安装完成，已写入 {count} 项。",
  "job.updateDone": "更新结束：{updated} 项成功，{failed} 项失败。",
  "job.updateDeferred": "更新完成：{updated} 项成功，{deferred} 项因版本冲突暂缓。",
  "job.importDone": "地图导入完成。",
  "job.rollbackDone": "已回退到更新前快照，并保存了回退前的安全快照。",
  "job.removeDone": "移除完成。",
  "job.failed": "任务失败：{message}",
  "job.summary": "已处理 {n} 项。",
  "job.backupPath": "备份位置",
  "job.copyPath": "复制",
  "job.pathCopied": "备份路径已复制。",
  "common.close": "关闭",
  "common.cancel": "取消",
  "common.retry": "重试",
  "common.refresh": "刷新",
  "common.unknown": "未知",
  "common.needTarget": "先连接实例",
  "common.loading": "正在加载…",
  "common.imageFallback": "图片不可用",
  "toast.settingsSaved": "实例配置已保存。",
  "toast.configError": "保存失败：{message}",
  "toast.searchError": "搜索失败：{message}",
  "toast.detailError": "无法加载项目：{message}",
  "toast.planError": "无法生成安装计划：{message}",
  "toast.actionError": "操作失败：{message}",
  "toast.unknown": "发生未知错误",
  "toast.refreshed": "已刷新。",
  "toast.disconnected": "已断开当前游戏目录。",
  "toast.imported": "地图已导入。",
  "error.TARGET_REQUIRED": "请先连接 Minecraft 实例。",
  "error.TARGET_INVALID": "当前实例不可用，请重新配置。",
  "error.NO_COMPATIBLE_VERSION": "没有找到适配当前实例的稳定版本。",
  "error.VERSION_INCOMPATIBLE": "所选版本不兼容当前实例。",
  "error.DEPENDENCY_UNRESOLVED": "必需依赖无法适配当前实例。",
  "error.BUSY": "已有任务正在运行，请稍候。",
  "error.PATH_REQUIRED": "请输入目录路径。",
  "error.GAME_DIR_NOT_FOUND": "找不到这个游戏目录。",
  "error.VERSION_NOT_FOUND": "找不到所选游戏版本。",
  "error.NOT_FOUND": "请求的内容不存在。",
  "error.NETWORK_ERROR": "无法连接 Modrinth，请检查网络。",
  "error.UPSTREAM_ERROR": "Modrinth 返回了错误。",
  "error.RATE_LIMITED": "Modrinth 请求过于频繁，请稍微再试。",
  "error.WORLD_SEARCH_UNSUPPORTED": "Modrinth 不提供地图搜索，请用 ZIP 导入。",
  "error.DOWNLOAD_FAILED": "下载失败，请检查网络后重试。",
  "error.DOWNLOAD_TIMEOUT": "下载超时，请检查网络后重试。",
  "error.HASH_MISMATCH": "文件哈希不匹配，已拒绝写入。",
  "error.FILE_TOO_LARGE": "文件超过下载大小上限。",
  "error.BAD_ARCHIVE": "压缩包损坏或不是有效的 ZIP。",
  "error.UNSAFE_ARCHIVE_PATH": "压缩包包含不安全的路径。",
  "error.NOT_A_WORLD": "ZIP 里没有找到 level.dat。",
  "error.PACK_GAME_MISMATCH": "整合包要求的 Minecraft 版本与当前实例不一致。",
  "error.PACK_LOADER_MISMATCH": "整合包声明的加载器与当前实例不一致。",
  "error.PACK_DIR_EXISTS": "目标整合包目录已存在。",
  "error.LOCAL_FILE_NOT_FOUND": "找不到本地地图 ZIP。",
  "error.NO_DOWNLOADABLE_FILE": "这个版本没有可下载的主文件。",
  "error.BAD_REQUEST": "请求内容无效。",
  "error.INVALID_REQUEST": "请求参数无效。",
  "error.NOT_A_FILE": "所选路径不是文件。",
  "error.BAD_DOWNLOAD_URL": "下载地址无效。",
  "error.UNTRUSTED_DOWNLOAD_URL": "下载地址不受信任，已拒绝。",
  "error.MISSING_HASH": "下载源缺少校验哈希，已拒绝。",
  "error.ENCRYPTED_ARCHIVE": "不支持加密的 ZIP 压缩包。",
  "error.ZIP_UNSUPPORTED_METHOD": "压缩包使用了不支持的压缩算法。",
  "error.NOTHING_TO_APPLY": "没有勾选任何可执行的变更项。",
  "error.INVALID_PACK_NAME": "整合包名称无效，请避免特殊路径字符。",
  "error.PACK_ALREADY_EXISTS": "同名整合包版本目录已存在，请换一个名称。",
  "error.NOTHING_TO_TRANSLATE": "当前实例没有检测到需要汉化的英文词条。",
  "studio.eyebrow": "SMART STUDIO",
  "studio.title": "智能工坊。",
  "studio.subtitle": "按硬件性能自动调优、主题整合包搭建与改造、以及实例汉化工作量预估——每一步都先预览、再确认，修改前自动创建快照并支持回退。",
  "studio.safetyPill": "修改前自动快照 · 仅改名禁用不硬删 · 失败自动回滚",
  "studio.noTarget": "请先在顶部连接一个有效的 Minecraft 实例，再使用智能工坊。",
  "studio.sub.tune": "1. 智能性能调优",
  "studio.sub.tuneDesc": "本机检测 CPU / 内存 / GPU，推荐最优优化模组与 options.txt 参数。",
  "studio.sub.pack": "2. 整合包搭建与改造",
  "studio.sub.packDesc": "新建独立版本目录整合包，或对当前实例做增减改造预览。",
  "studio.sub.localize": "3. 一键全量汉化",
  "studio.sub.localizeDesc": "扫描当前实例未汉化词条与任务脚本，精准预估翻译 Token。",
  "studio.badge.ready": "已就绪",
  "studio.badge.preview": "扫描与预估",
  "studio.badge.planned": "架构设计中",
  "studio.tokens.zeroLocal": "预估消耗：0 Token（纯本地规则与 Modrinth 检索）",
  "studio.tokens.estimated": "预估消耗：约 {total} Tokens（输入 ~{input} / 输出 ~{output}）",
  "studio.useAiSummary": "启用 AI 生成调优摘要",
  "studio.useAiPlan": "启用 AI 规划组合",
  "studio.aiUnavailable": "当前未配置 AI 模型，将自动使用纯本地规则引擎（0 Token）。",
  "studio.analyzing": "分析中…",
  "studio.selectedCount": "已勾选 {n} 项变更",
  "studio.selectAll": "全选",
  "studio.clearAll": "取消全选",
  "studio.tier.eco": "省电 / 核显档",
  "studio.tier.eco.hint": "轻量化优化，关闭高开销特效，适合核显或低内存设备。",
  "studio.tier.balanced": "均衡畅玩档",
  "studio.tier.balanced.hint": "推荐默认档位：渲染加速 + 内存优化，兼顾帧率与观感。",
  "studio.tier.high": "高画质 / 光影档",
  "studio.tier.high.hint": "启用 Iris/Oculus 光影管线与更高视距，适合中高端独显。",
  "studio.tier.ultra": "极致画质档",
  "studio.tier.ultra.hint": "拉满渲染视距与高级光影支持，适合旗舰显卡与大内存。",
  "studio.tune.hwTitle": "本机硬件探测（可选 · 仅本地）",
  "studio.tune.hwDesc": "仅在你手动点击后在本机读取 CPU、总内存与显卡型号用于推荐性能档位；绝不自动后台采集，也不会上传硬件信息。",
  "studio.tune.detectBtn": "检测本机硬件",
  "studio.tune.probing": "探测中…",
  "studio.tune.hwDetected": "已读取本机硬件信息",
  "studio.tune.recommendedTier": "推荐档位",
  "studio.tune.tierTitle": "选择性能档位并生成调优方案",
  "studio.tune.tierDesc": "可根据硬件推荐或个人偏好手动切换档位，系统将结合当前加载器解析兼容的优化模组与冲突项。",
  "studio.tune.previewBtn": "生成调优预览",
  "studio.tune.planTitle": "性能调优执行方案",
  "studio.tune.planSummary": "建议新增 {add} 个优化模组、安全禁用 {disable} 个冲突模组、调整 {config} 项 options.txt 参数。",
  "studio.tune.alreadyOptimal": "当前实例的优化模组与配置已非常理想，暂无需改动。",
  "studio.tune.addSection": "建议安装的优化模组",
  "studio.tune.disableSection": "建议安全禁用的冲突模组（改为 .jar.disabled）",
  "studio.tune.configSection": "options.txt 性能参数微调",
  "studio.tune.applyBtn": "快照并应用调优",
  "studio.pack.modeCreate": "新建独立整合包",
  "studio.pack.modeModify": "改造当前实例",
  "studio.pack.nameLabel": "新整合包版本目录名（将创建于 versions/<名称>）",
  "studio.pack.theme.cozy": "温馨建筑与光影",
  "studio.pack.theme.cozy.desc": "建筑装饰、光影渲染与舒适的探索氛围。",
  "studio.pack.theme.create": "机械动力科技",
  "studio.pack.theme.create.desc": "以机械动力为核心的齿轮自动化与工厂流水线。",
  "studio.pack.theme.farming": "田园种田与烹饪",
  "studio.pack.theme.farming.desc": "农夫乐事、丰富食谱与悠闲的庄园生活。",
  "studio.pack.theme.adventure": "RPG 冒险与地牢",
  "studio.pack.theme.adventure.desc": "探索地牢、史诗首领与丰富的装备成长。",
  "studio.pack.theme.vanilla": "原版增强轻量化",
  "studio.pack.theme.vanilla.desc": "保留原版韵味，加入小地图、JEI 与性能提升。",
  "studio.pack.extraPromptLabel": "补充玩法需求（可选）",
  "studio.pack.extraPromptPlaceholder": "例如：想要更柔和的光影、不要太硬核的怪物、加上储物抽屉…",
  "studio.pack.quickChipsLabel": "快捷改造指令",
  "studio.pack.chip.create": "机械动力",
  "studio.pack.chip.farming": "农夫乐事",
  "studio.pack.chip.twilight": "暮色森林",
  "studio.pack.chip.qol": "小地图 + JEI",
  "studio.pack.chip.shaders": "光影组合",
  "studio.pack.chip.conflicts": "清理冲突模组",
  "studio.pack.modifyPromptLabel": "描述你想如何改造当前实例",
  "studio.pack.modifyPromptPlaceholder": "例如：想增加机械动力和农夫乐事，并禁用冲突的优化模组…",
  "studio.pack.previewBtn": "生成整合包方案",
  "studio.pack.createPlanTitle": "新建整合包方案：{name}",
  "studio.pack.modifyPlanTitle": "当前实例改造 Diff 方案",
  "studio.pack.planSummary": "计划新增 {add} 项资源，安全禁用 {disable} 项冲突或冗余资源。",
  "studio.pack.emptyPlan": "未解析到可新增或需调整的资源，请尝试换一个主题或补充描述。",
  "studio.pack.addSection": "计划安装的模组 / 光影 / 资源包",
  "studio.pack.disableSection": "计划安全禁用的现有模组（改为 .jar.disabled）",
  "studio.pack.createApplyBtn": "创建独立整合包",
  "studio.pack.modifyApplyBtn": "快照并应用改造",
  "studio.pack.chip.compatAdapt": "AI 保活适配（不禁用模组）",
  "studio.pack.compatAdviceTitle": "AI 兼容性保活适配建议",
  "studio.pack.chip.perf": "优化帧率 + 清理冲突",
  "studio.pack.chip.swapOptifine": "OptiFine 换现代渲染",
  "studio.pack.chip.restoreDisabled": "恢复已禁用模组",
  "studio.pack.enableSection": "计划重新启用的已禁用模组（.jar.disabled → .jar）",
  "studio.pack.configSection": "计划联动的 options.txt 参数调整",
  "studio.audit.health": "实例健康度 {score}/100",
  "studio.audit.mods": "{n} 个启用模组",
  "studio.audit.disabled": "{n} 个已禁用",
  "studio.audit.clean": "未检测到模组冲突或明显瓶颈",
  "studio.sub.audit": "0. 实例深度体检",
  "studio.sub.auditDesc": "0 Token 扫描全部 JAR 元数据、前置依赖缺口、声明式冲突与 options.txt 健康度。",
  "studio.audit.title": "实例健康体检与依赖诊断",
  "studio.audit.desc": "严格只读扫描当前实例的 mods/*.jar（含 NeoForge / Forge / Fabric 依赖清单）、已禁用模组与 options.txt，发现问题可一键跳转修复。",
  "studio.audit.scanBtn": "立即深度体检（0 Token）",
  "studio.audit.scanning": "扫描 JAR 依赖与冲突中…",
  "studio.audit.statMods": "启用模组",
  "studio.audit.statMissingDeps": "缺失必需前置",
  "studio.audit.statConflicts": "冲突与重复项",
  "studio.audit.statRenderDist": "当前渲染视距",
  "studio.audit.missingDepsTitle": "检测到缺失的必需前置依赖",
  "studio.audit.requiredBy": "需求方：{mods}",
  "studio.audit.fixDepsBtn": "一键前往修复前置",
  "studio.audit.conflictsTitle": "检测到冲突或重复模组",
  "studio.audit.fixConflictsBtn": "一键前往清理冲突",
  "studio.audit.disabledTitle": "已安全禁用的模组（.jar.disabled）",
  "studio.audit.restoreBtn": "一键前往恢复启用",
  "studio.audit.crashesTitle": "近期崩溃日志诊断",
  "studio.audit.crashFixBtn": "去智能修复",
  "studio.audit.crashTuneBtn": "去智能调优",
  "studio.pack.chip.repairDeps": "修复缺失前置",
  "studio.loc.modSelectTitle": "按模组筛选汉化范围（{selected}/{total}）",
  "studio.loc.title": "实例汉化缺口扫描与 Token 预估",
  "studio.loc.desc": "只读扫描当前实例 mods/ 内所有 JAR 的 en_us.json 与 zh_cn.json 差集，以及 FTB Quests / KubeJS 脚本，精准估算后续一键汉化资源包所需的 AI Token 消耗。",
  "studio.loc.scanBtn": "扫描当前实例汉化缺口",
  "studio.loc.scanning": "扫描 JAR 词条中…",
  "studio.loc.statMods": "已扫描模组 JAR",
  "studio.loc.statNeedZh": "存在缺失汉化模组",
  "studio.loc.statMissingKeys": "待翻译英文词条",
  "studio.loc.statTokens": "预估翻译总 Token",
  "studio.loc.allCoveredBanner": "已由汉化包 {pack} 覆盖全部 {covered} 条英文词条（覆盖率 100%），当前无需重复翻译。",
  "studio.loc.existingPackBanner": "检测到已有汉化包 {pack}（已覆盖 {covered} 条，当前总汉化率 {pct}%），剩余 {remaining} 条新增或未覆盖词条可增量补全。",
  "studio.loc.allTranslated": "太棒了！当前实例所有已扫描模组的语言文件均已完整包含简体中文。",
  "studio.loc.modMissingCount": "缺 {missing} / {total} 条",
  "studio.loc.layerSafe": "安全架构",
  "studio.loc.layer1Title": "第一层：标准语言文件资源包（推荐）",
  "studio.loc.layer1Desc": "提取缺失的 assets/<ns>/lang/en_us.json 词条，批量翻译并生成独立可开关的中文资源包，零侵入不改 JAR。",
  "studio.loc.layer2Title": "第二层：任务书与脚本本地化",
  "studio.loc.layer2Desc": "识别 config/ftbquests、kubejs 与 Patchouli 引导书的英文文本并生成对应本地化覆写。",
  "studio.loc.layer3Title": "第三层：硬编码文本运行时桥接（审慎）",
  "studio.loc.layer3Desc": "绝不直接反编译重打包模组 JAR（避免破坏签名与校验）；未来将通过独立客户端轻量翻译桥接或 I18n 自动加载包实现。",
  "studio.loc.detected": "已检测到",
  "studio.loc.optLayer2": "包含第二层（FTB Quests 任务书与 KubeJS）",
  "studio.loc.optLayer3": "包含第三层（只读扫描 .class 硬编码英文并导出字典，不改 JAR）",
  "studio.loc.optUseAi": "启用 AI 紧凑索引批处理翻译（关闭则 0 Token 仅用本地缓存与术语库）",
  "studio.loc.optAutoEnable": "生成后自动写入 options.txt 启用汉化资源包并设为简体中文",
  "studio.loc.aiFallbackNote": "当前未配置 AI 模型：仍可 0 Token 导出本地翻译缓存与内置 Minecraft 术语库词条。",
  "studio.loc.savedBadge": "先进省 Token 协议：较传统 JSON 方案节省 {pct}%（原需 ~{naive}）",
  "studio.loc.savingsDetail": "零消耗优化明细：本地缓存命中 {cache} 条 · 内置 MC 术语库命中 {glossary} 条 · 跨模组去重省去 {dedup} 条 · 实际需 AI 翻译仅 {unique} 条唯一词条",
  "studio.loc.hardcodedCount": "硬编码 {n} 条",
  "studio.loc.readySummary": "共汇总 {n} 项待处理词条，将生成零侵入中文资源包并创建快照",
  "studio.loc.applyBtn": "快照并一键生成汉化包",
  "error.ZIP64_UNSUPPORTED": "暂不支持过大的 ZIP64 压缩包。",
  "error.ARCHIVE_TOO_LARGE": "压缩包超过大小或文件数量上限。",
  "error.BAD_STATE_FILE": "插件状态文件损坏，请检查 pclbox 数据目录。",
  "error.UNSUPPORTED_PROJECT_TYPE": "暂不支持这种项目类型。",
  "error.KIND_MISMATCH": "资源类型与项目类型不一致。",
  "error.VERSION_PROJECT_MISMATCH": "所选版本不属于这个项目。",
  "error.UNEXPECTED_FILE_TYPE": "主文件类型不符合预期。",
  "error.BAD_PACK_MANIFEST": "整合包清单无效或缺失必要字段。",
  "error.JOB_NOT_FOUND": "找不到这个后台任务。",
  "error.JOB_TIMEOUT": "等待任务超时，请稍后在面板查看任务状态。",
  "error.INVALID_KIND": "不支持的资源类型。",
  "warning.SHADER_LOADER_NOT_DETECTED": "未在实例中检测到 Iris 或 OptiFine；光影文件可以安装，但需要对应的光影加载器才能生效。",
  "warning.PACK_SIZE_PARTIAL": "部分整合包清单文件没有提供大小，下载体积可能被低估。",
  "sources.label": "来源",
  "sources.filter": "搜索来源",
  "sources.all": "全部来源",
  "sources.partialTitle": "部分来源没有返回结果",
  "card.sourceVia": "{source}（经由 {via}）",
  "ai.title": "AI 搜索助手",
  "ai.ready": "用一句话描述需求，由当前 DSH 模型补全英文关键词。",
  "ai.offline": "当前 DSH 没有可用的默认模型，中文搜索将使用本地词表。",
  "ai.online": "已连接 DSH 模型",
  "ai.localOnly": "本地词表",
  "ai.placeholder": "例如：给 1.21.1 Fabric 找一个让游戏更流畅的轻量优化模组",
  "ai.search": "AI 辅助搜索",
  "ai.searching": "AI 正在理解…",
  "ai.privacy": "AI 辅助只把搜索词、类型和实例的 MC 版本/加载器发给当前 DSH 默认模型，不发送本地路径或文件。",
  "ai.offlineNote": "未检测到可用的 DSH 默认模型；仍可使用内置中文词表做有限的英文关键词扩展。",
  "ai.interpreted": "AI 解读",
  "ai.interpretedFallback": "已转换为适合当前来源的关键词。",
  "ai.heuristic": "本地关键词",
  "ai.localIndex": "本地中文名索引",
  "ai.fallback": "AI 未成功，已回退本地词表：{message}",
  "ai.unavailableHint": "当前 DSH 没有可用的默认模型，无法运行 AI 搜索；可以改用普通搜索。",
  "detail.translating": "AI 正在生成中文简介…",
  "detail.aiTranslatedNote": "中文简介由当前 DSH 模型机器翻译（原文来自 {source}）；以原文为准。",
  "detail.translateError": "中文简介暂时不可用，已显示原文：{message}",
  "detail.aiTranslated": "AI 中文简介",
  "detail.recommendTitle": "同时解析可选联动与附属推荐",
  "detail.recommendDesc": "必需前置总会自动加入；另外由 AI 从兼容候选中挑选最多 3 个扩展，并在下一步让你确认。",
  "detail.recommendDescLocal": "当前没有 DSH 模型：仍会加入作者标注的可选联动和热门同类扩展，在下一步让你确认。",
  "detail.planWithRecs": "生成 AI 增强安装计划",
  "config.sourceLabel": "CurseForge 来源",
  "config.sourceAuto": "自动（有 CURSEFORGE_API_KEY 时用官方 API）",
  "config.sourceOff": "仅 Modrinth",
  "config.sourceOfficial": "CurseForge 官方 API（需要环境变量 Key）",
  "config.sourceMcim": "CurseForge · MCIM 镜像（无需 Key）",
  "config.sourceHint": "CurseForge 官方 API 的 Key 需由你自行申请，通过 DSH 环境变量 CURSEFORGE_API_KEY 提供；Key 不会写入插件设置。",
  "config.sourceOfficialHint": "仅当你已为 DSH 配置 CURSEFORGE_API_KEY 时有效；否则 CurseForge 会保持未启用。",
  "config.sourceMcimHint": "MCIM 是第三方公益镜像，不走官方 API。启用前请按 MCIM 接入规则登记 User-Agent，并接受镜像可能缓存或短暂不可用。",
  "config.sourceActive": "当前已启用 CurseForge{via}。",
  "config.sourceInactive": "当前未启用 CurseForge；只搜索 Modrinth。",
  "config.pickFolder": "浏览选择目录…",
  "config.picking": "正在选择…",
  "config.scanDisk": "自动搜索磁盘",
  "config.scanning": "正在搜索…",
  "config.scanFound": "找到 {count} 个可用目录，已按版本数量排序。",
  "config.scanNone": "没有在常见位置发现更多目录；可以用文件资源管理器选择。",
  "plan.relationsLabel": "模组关系概览",
  "plan.relationRoot": "根模组",
  "plan.role.optional": "可选联动",
  "plan.role.recommended": "AI 推荐",
  "plan.aiTitle": "AI 辅助与推荐",
  "plan.aiSummary": "已加入作者标注的可选联动 {optional} 个；采纳 AI 推荐 {recommended} 个。",
  "plan.aiLlm": "推荐来自当前 DSH 模型，只能从检索到的兼容候选里选择。",
  "plan.aiHeuristic": "没有可用的模型排序；扩展来自作者标注和同类搜索，按热度挑选。",
  "plan.aiEmpty": "这次没有找到明确的兼容附属候选；必需前置仍会按作者声明解析。",
  "plan.aiOffline": "AI 推荐没有完成；作者声明的必需和可选关系仍会被解析。",
  "plan.excludedTitle": "AI 兼容性排除 {n} 项",
  "plan.evidenceLink": "来源",
  "plan.webEvidenceTitle": "AI 参考的网络搜索结果 {n} 条",
  "plan.webEvidenceNote": "以上为 DSH 网络搜索返回的公开线索，可能过期或只适用于其他版本；不构成兼容性保证。",
  "plan.requiredFor": "为 {title} 安装",
  "error.CF_FORBIDDEN": "CurseForge 拒绝了请求，请检查 API Key 或镜像访问规则。",
  "error.SOURCE_UNAVAILABLE": "这个资源来自未启用的下载源。",
  "error.NO_SOURCE": "当前资源类型没有启用的下载源。",
  "error.AI_FAILED": "AI 辅助请求失败，已尝试本地回退。",
  "error.AI_UNAVAILABLE": "当前 DSH 没有可用的默认模型。",
  "error.BAD_UPSTREAM_RESPONSE": "数据源返回了无法解析的数据。",
  "job.fallbackLabel": "次新兼容：{items}",
  "job.fallbackMore": "{items} 等 {count} 项",
  "downloads.fallbackVersion": "次新兼容版本：{items}",
  "downloads.solverLimitReached": "求解达到搜索或探测上限，已应用安全兼容子集（未必是全局最优）",
  "installed.githubSource": "GitHub 来源",
  "installed.githubEdit": "编辑来源",
  "installed.githubBound": "GitHub · {repo}",
  "github.eyebrow": "GITHUB RELEASES",
  "github.title": "配置 GitHub Releases 来源",
  "github.subtitle": "为本地模组显式绑定 GitHub 仓库与资产规则。绝不按模组名猜测仓库，也不会在未确认时自动下载或安装。",
  "github.aiMatch": "AI 匹配来源",
  "github.aiMatching": "AI 正在匹配…",
  "github.aiMatchHint": "手动触发：AI 会搜索并自动填好仓库与资产规则，仍需你核对后确认绑定。",
  "github.aiMatchingHint": "AI 正在搜索模组并核对 GitHub 发布资产，请稍候…",
  "github.aiMatched": "AI 已填入建议（{confidence}）：{reason}",
  "github.aiConfidence.high": "高置信度",
  "github.aiConfidence.medium": "中置信度",
  "github.aiConfidence.low": "低置信度",
  "github.ownerLabel": "仓库所有者（Owner）",
  "github.ownerPlaceholder": "例如：Creators-of-Create",
  "github.repoLabel": "仓库名（Repo）",
  "github.repoPlaceholder": "例如：Create",
  "github.globLabel": "资产文件名通配符（仅支持 * 和 ?）",
  "github.globPlaceholder": "例如：*.jar 或 mymod-forge-*.jar",
  "github.prefixLabel": "Tag 版本前缀（可选）",
  "github.prefixPlaceholder": "例如：mc1.20.1-",
  "github.prereleaseLabel": "包含预发布版本（Prerelease）",
  "github.prereleaseDesc": "开启后，更新检查会纳入 GitHub 标记为 prerelease 的版本。",
  "github.preview": "预览候选发布",
  "github.previewing": "正在预览…",
  "github.confirmBind": "确认绑定",
  "github.binding": "正在绑定…",
  "github.unbind": "解除绑定",
  "github.unbinding": "正在解绑…",
  "github.previewRequired": "请先点击「预览候选发布」核对匹配到的资产，再确认绑定。",
  "github.currentModIds": "当前 JAR 顶层 modId：{ids}",
  "github.candidatesTitle": "匹配到的候选发布（{count}）",
  "github.noCandidates": "没有匹配到符合规则的模组 JAR 资产，请检查仓库名或通配符规则。",
  "github.ambiguousTitle": "发现多资产歧义（{count} 个发布）",
  "github.ambiguousHint": "以下发布同时命中多个 JAR 资产，请收窄通配符规则后再绑定：",
  "github.hashDigest": "已验证发布 Digest（{algo}）",
  "github.hashSidecar": "校验 Sidecar（{algo}）",
  "github.hashUnverified": "未验证发布哈希",
  "github.prereleaseBadge": "预发布",
  "github.boundToast": "已绑定 GitHub 来源：{repo}",
  "github.unboundToast": "已解除 GitHub 来源绑定（未删除模组文件）。",
  "github.noticeNoInstall": "绑定仅保存更新来源规则，不会自动下载或替换当前文件。",
  "crash.title": "最近更新崩溃诊断",
  "crash.body": "严格只读分析最近一次更新快照之后的 crash-reports 与 latest.log，定位 Mixin 或 ABI 崩溃线索。不会修改任何文件，也不会自动回滚。",
  "crash.action": "诊断最近崩溃",
  "crash.running": "正在诊断…",
  "crash.readOnlyBadge": "只读诊断 · 不自动回滚",
  "crash.noSnapshot": "当前实例还没有更新前快照，无法界定最近一次更新后的崩溃日志。",
  "crash.noFindings": "已检查 {count} 份更新后的日志文件，未发现明显的 Mixin 或 ABI 崩溃线索。",
  "crash.findingsSummary": "在 {reports} 份日志中发现 {count} 条疑似崩溃线索：",
  "crash.confidence.high": "高置信度",
  "crash.confidence.medium": "中置信度",
  "crash.confidence.low": "低置信度",
  "crash.kind.mixin-conflict": "Mixin 冲突",
  "crash.kind.abi-mismatch": "ABI / 方法不兼容",
  "crash.culprit": "疑似模组：{mod}",
  "crash.location": "位置：{file}:{line}",
  "crash.relatedUpdates": "关联最近更新：{mods}",
  "crash.rollbackHint": "如游戏无法启动，可在下方「更新前快照」中手动选择快照 {id} 执行回退（诊断本身不会自动回滚）。",
  "error.INVALID_GITHUB_BINDING": "GitHub 来源配置格式无效。",
  "error.GITHUB_RATE_LIMITED": "GitHub API 触发速率限制，请配置 GITHUB_TOKEN 或稍后重试。",
  "error.GITHUB_REPO_NOT_FOUND": "找不到指定的 GitHub 仓库。",
  "error.GITHUB_API_ERROR": "GitHub API 返回异常。",
  "error.GITHUB_AI_MATCH_NOT_FOUND": "AI 没有找到足够可信的 GitHub 仓库，请手动填写或补充来源后重试。",
  "error.GITHUB_AI_MATCH_FAILED": "AI 来源匹配失败，请稍后重试或手动填写仓库。",
  "error.GITHUB_BINDING_AMBIGUOUS": "匹配规则命中了多个 JAR 资产，请收窄通配符规则。",
  "error.GITHUB_NO_CANDIDATE_ASSET": "该仓库的发布版本中没有匹配到符合规则的模组 JAR。",
  "error.GITHUB_MOD_MISMATCH": "下载的 GitHub JAR 顶层 modId 与当前本地模组不匹配，已拒绝替换。",
  "error.GITHUB_JAR_UNREADABLE": "当前本地模组 JAR 不存在或无法读取。",
  "error.GITHUB_MOD_ID_MISSING": "无法从本地模组 JAR 中识别顶层 modId。",
  "error.UNTRUSTED_GITHUB_URL": "拒绝访问非受信任的 GitHub 下载主机。",
  "error.BAD_GITHUB_URL": "GitHub 下载或接口地址无效。",
  "error.BAD_REDIRECT": "远端重定向响应无效。",
  "error.TOO_MANY_REDIRECTS": "远端重定向次数超过安全上限。",
  "error.UPDATE_BLOCKED": "更新已阻止：更新后的模组组合存在加载冲突，未修改任何文件。",
  "error.SNAPSHOT_NOT_FOUND": "找不到对应的更新前快照。",
  "error.SNAPSHOT_CORRUPT": "快照文件不完整或已损坏，无法恢复。",
  "error.SNAPSHOT_TARGET_MISMATCH": "这个快照属于另一个实例，无法套用到当前实例。",
  "error.TARGET_CHANGED": "安装目标在任务执行期间发生了变化，请重试。",
  "error.ABORTED": "操作已取消。",
  "error.ACCESS_DENIED": "没有访问目标目录或文件的权限。",
  "error.AI_EMPTY": "AI 模型没有返回有效内容，请稍后重试。",
  "error.BACKUP_COLLISION": "备份目标已存在，已取消覆盖。",
  "error.BAD_IMAGE_URL": "图片地址无效或不在受信任来源上。",
  "error.BAD_ORIGIN": "拒绝来自非同源页面的写入请求。",
  "error.BODY_TOO_LARGE": "请求体过大，已拒绝处理。",
  "error.DESTINATION_IS_DIRECTORY": "目标写入路径已存在同名目录，已中止覆盖。",
  "error.FOLDER_PICKER_FAILED": "无法打开系统文件夹选择器，请手动粘贴目录路径。",
  "error.FOLDER_PICKER_TIMEOUT": "等待文件夹选择器超时，请重试或手动粘贴路径。",
  "error.FOLDER_PICKER_UNSUPPORTED": "当前系统不支持打开文件夹选择器，请手动粘贴目录路径。",
  "error.IMAGE_FETCH_FAILED": "加载远程图片失败。",
  "error.IMAGE_TOO_LARGE": "远程图片体积超过安全上限。",
  "error.INTERNAL_ERROR": "发生未预期的内部错误，请查看日志后重试。",
  "error.INVALID_PROJECT_ID": "项目 ID 格式无效。",
  "error.INVALID_SETTINGS": "配置参数无效，请检查后重试。",
  "error.INVALID_VERSION_ID": "版本 ID 格式无效。",
  "error.METHOD_NOT_ALLOWED": "不支持该请求方式。",
  "error.NAME_COLLISION": "无法生成不重复的目录名称。",
  "error.UNKNOWN_ACTION": "不支持的操作类型。",
  "error.UNSAFE_PATH": "目标路径超出允许的目录范围，已拒绝操作。",
  "error.WEB_UNAVAILABLE": "当前 DSH 没有可用的网络搜索服务。",
  "warning.GITHUB_RATE_LIMITED": "GitHub API 触发速率限制，无法确认该模组是否有新版本。",
  "warning.GITHUB_BINDING_AMBIGUOUS": "GitHub 发布中存在多个匹配的 JAR 资产，请收窄匹配规则。",
  "warning.GITHUB_UNVERIFIED_HASH": "该 GitHub 发布未提供校验哈希，已按未验证哈希处理并保留更新前快照。",
  "warning.SOLVER_LIMIT_REACHED": "批量更新求解达到搜索或探测上限，已应用安全兼容子集。",
  "footer.note": "内容来自 Modrinth 与 CurseForge；中文简介与推荐由 AI 辅助生成，以原文和作者声明为准。工坊不运行整合包或地图里的脚本。",
  "footer.version": "Block Workshop v{version}"
};
var en = {
  "nav.label": "Block Workshop",
  "hero.eyebrow": "BLOCK WORKSHOP · FOR MINECRAFT",
  "hero.titleA": "Pack the next world",
  "hero.titleB": "for the right version.",
  "hero.subtitle": "Mods, shaders, resource packs, modpacks, and worlds — one tidy bench.",
  "hero.badge.modrinth": "Modrinth + CurseForge",
  "hero.badge.hash": "SHA verified",
  "hero.badge.backup": "Reversible backups",
  "target.eyebrow": "CURRENT INSTANCE",
  "target.noneTitle": "No instance connected",
  "target.noneBody": "Connect your .minecraft folder and choose a version so the workshop knows where files belong.",
  "target.invalidTitle": "Choose the instance again",
  "target.configure": "Configure instance",
  "target.switch": "Switch instance",
  "target.mcLabel": "Game version",
  "target.loaderLabel": "Loader",
  "target.placeLabel": "Install location",
  "target.isolated": "Version isolated",
  "target.shared": "Shared folder",
  "target.pathLabel": "Instance folder",
  "target.validPill": "Connected",
  "target.na": "Not set",
  "target.noVersion": "No usable version",
  "onboarding.connectedDirectory": "Found .minecraft, but it has no game versions yet",
  "onboarding.notFound": "No usable Minecraft instance found yet",
  "onboarding.bodyDefault": "Prepare a version with PCL2, HMCL, or the official launcher, then connect the folder here.",
  "onboarding.cta": "Connect game folder",
  "onboarding.searchHint": "You can still browse every project; connect an instance to filter by version and loader.",
  "tabs.discover": "Discover",
  "tabs.installed": "Installed",
  "tabs.updates": "Updates",
  "tabs.downloads": "Download manager",
  "tabs.studio": "Smart Studio",
  "downloads.eyebrow": "TRANSFER DESK",
  "downloads.title": "Download manager",
  "downloads.body": "Review running, queued, completed and failed download or install tasks. Browsing and searching stay available while a job runs.",
  "downloads.refresh": "Refresh list",
  "downloads.clear": "Clear finished",
  "downloads.cleared": "Finished job records were cleared.",
  "downloads.emptyTitle": "No download tasks yet",
  "downloads.emptyBody": "Install or update a resource from Discover, and its progress and history will appear here.",
  "downloads.statActive": "Active",
  "downloads.statDone": "Completed",
  "downloads.statFailed": "Failed",
  "downloads.statTotal": "Total tasks",
  "downloads.status.queued": "Queued",
  "downloads.status.running": "Downloading",
  "downloads.status.done": "Completed",
  "downloads.status.error": "Failed",
  "downloads.resultCount": "{count} item(s) processed",
  "downloads.currentItem": "Current: {item}",
  "top.refresh": "Refresh",
  "top.settings": "Instance setup",
  "top.check": "Check updates",
  "kind.mod": "Mods",
  "kind.shader": "Shaders",
  "kind.resourcepack": "Resource packs",
  "kind.modpack": "Modpacks",
  "kind.world": "Worlds",
  "kind.mod.hint": "Grow new branches of play",
  "kind.shader.hint": "Change the light of a world",
  "kind.resourcepack.hint": "Rewrite every pixel",
  "kind.modpack.hint": "Leave fully packed",
  "kind.world.hint": "Step into someone else’s world",
  "search.placeholder": "Search Sodium, Iris, modpacks…",
  "search.submit": "Search",
  "search.clear": "Clear search",
  "search.sortLabel": "Sort",
  "search.results": "About {total} results",
  "search.filterActive": "Showing matches for {mc} · {loader}",
  "search.filterNone": "No instance selected · browsing all versions",
  "search.loading": "Searching Modrinth…",
  "search.emptyTitle": "No matching projects",
  "search.emptyBody": "Try another keyword or a different resource type.",
  "search.errorTitle": "Modrinth did not answer",
  "search.loadMore": "Load more",
  "search.loadMoreLoading": "Loading…",
  "sort.relevance": "Relevance",
  "sort.downloads": "Downloads",
  "sort.follows": "Followers",
  "sort.newest": "Newest",
  "sort.updated": "Recently updated",
  "card.downloads": "downloads",
  "card.follows": "followers",
  "card.view": "View versions",
  "card.detailFor": "View versions of {title}",
  "card.noIcon": "No icon",
  "card.installed": "Installed",
  "world.eyebrow": "WORLD ARCHIVE",
  "world.title": "Bring a map home to your saves.",
  "world.body": "Modrinth has no world-save catalog. Give the workshop a ZIP link or local file; it checks for level.dat and safely extracts the world into the selected game folder.",
  "world.tabUrl": "ZIP link",
  "world.tabLocal": "Local ZIP file",
  "world.urlLabel": "World ZIP download link",
  "world.urlPlaceholder": "https://example.com/adventure-map.zip",
  "world.pathLabel": "Local ZIP path",
  "world.pathPlaceholder": "D:\\Downloads\\adventure-map.zip",
  "world.nameLabel": "Save folder name (optional)",
  "world.namePlaceholder": "For example: Skyblock",
  "world.import": "Import world",
  "world.importing": "Importing…",
  "world.urlRequired": "Enter a download link for the world ZIP.",
  "world.pathRequired": "Enter the path to a local world ZIP.",
  "world.noteTitle": "Extract only, never execute",
  "world.noteBody": "Path traversal and symlinks inside the ZIP are rejected; scripts in the archive are never run.",
  "world.rule1": "Must contain level.dat",
  "world.rule2": "Installed under .minecraft/saves",
  "world.rule3": "Back up before replacing or removing",
  "world.installedTitle": "Managed worlds",
  "world.none": "No worlds imported through the workshop yet.",
  "world.updateNote": "Online worlds with ETag / Last-Modified can be checked for changes under Updates.",
  "world.imported": "World imported.",
  "installed.eyebrow": "LOADOUT",
  "installed.title": "What is already packed in",
  "installed.summary": "{count} managed resources",
  "installed.filterAll": "All",
  "installed.emptyTitle": "Nothing here yet",
  "installed.emptyBody": "Pick a mod, shader, or modpack under Discover.",
  "installed.emptyCta": "Discover resources",
  "installed.remove": "Remove",
  "installed.adopt": "Identify existing files",
  "installed.adopting": "Identifying…",
  "installed.adoptHint": "Adds unmanaged mods, shaders, and resource packs to the inventory: Modrinth matches get a remote source, the rest are tracked as local files; nothing is moved.",
  "installed.adoptDone": "Added {adopted} items to the inventory; {local} are local files without a remote source.",
  "installed.adoptTruncated": "Only the first 200 files were checked; click again to continue.",
  "installed.inventoryPacks": "Plus {count} modpack instances.",
  "installed.missing": "File missing",
  "installed.sourceUrl": "Online ZIP",
  "installed.sourceLocal": "Local file",
  "installed.sourceModrinth": "Modrinth",
  "installed.sourceCurseForge": "CurseForge",
  "installed.versionLabel": "Version {version}",
  "installed.installedAt": "Installed {date}",
  "installed.inventory": "{total} files in the folder, {tracked} managed here. Unmanaged files are never updated or deleted automatically.",
  "installed.confirmRemoveTitle": "Remove this resource?",
  "installed.confirmRemoveBody": "“{title}” will move from the game folder into the plugin backups folder. Nothing is permanently deleted.",
  "installed.confirmRemove": "Remove resource",
  "installed.removed": "Removed {n} resources; files are in backups.",
  "updates.eyebrow": "REFRESH",
  "updates.title": "Keep everything fresh.",
  "updates.body": "Checks managed resources for this instance. A batch update solves version constraints together: all latest versions that can coexist are applied, conflicting ones are deferred, and the rest continue.",
  "updates.cacheHint": "Results are cached for 24 hours, so reopening does not recheck. Press “Check updates” to force a fresh check.",
  "updates.check": "Check updates",
  "updates.checking": "Checking for updates…",
  "updates.lastChecked": "Last checked: {date}",
  "updates.noneTitle": "No updates found",
  "updates.noneBody": "Every managed resource is on its latest compatible version.",
  "updates.available": "{n} updates available",
  "updates.applyAll": "Update all ({n})",
  "updates.selectAll": "Select all",
  "updates.clearAll": "Clear selection",
  "updates.applySelected": "Update selected ({n})",
  "updates.noneCheckedTitle": "No confirmed updates",
  "updates.noneCheckedBody": "Some managed resources could not be checked, so they may not be current.",
  "updates.skippedTitle": "Could not be checked",
  "updates.packScansLabel": "Mods inside installed packs",
  "updates.packScanCounts": "{identified}/{total} identified, {updates} updatable",
  "updates.inPack": "Pack: {title}",
  "updates.checkFailed": "Check failed",
  "updates.packImpact": "A modpack update creates a new isolated version folder; the old instance stays untouched.",
  "updateReason.missing-file": "The file is missing",
  "updateReason.no-project-link": "No Modrinth project is linked or recognized",
  "updateReason.no-compatible-version": "No version matches this instance",
  "updateReason.no-validator": "The source provides no ETag or Last-Modified",
  "updateReason.network": "The network check failed",
  "updateReason.unchanged": "Unchanged",
  "updateReason.not-online": "Not an online world",
  "updateReason.http": "The source returned an error",
  "updates.changelogEmpty": "This version has no changelog.",
  "updates.confirmTitle": "Update selected resources?",
  "updates.confirmBody": "This updates {n} resources. Version constraints are solved together: compatible latest versions are applied and conflicting ones are deferred. A snapshot is saved first and can be restored from the Updates tab. Close the game before updating.",
  "updates.confirm": "Update now",
  "updates.done": "Updated: {updated} succeeded, {failed} failed.",
  "updates.noneSelected": "Select at least one update.",
  "updates.skipped": "Not checked: {n}",
  "updates.noTarget": "Connect an instance before checking updates.",
  "updates.needCheck": "No update check yet. Use “Check updates” to look for new versions.",
  "updates.snapshotNote": "A snapshot is saved before resource updates. If the new versions cannot start, roll back from below in one click.",
  "snapshots.title": "Pre-update snapshots",
  "snapshots.body": "Restore mods, resource packs, shaders, related configs and the inventory from before a resource update. Saves are untouched.",
  "snapshots.none": "No rollback point yet. The next resource update creates one automatically.",
  "snapshots.meta": "{entries} entries · {files} files · {size}",
  "snapshots.rollback": "Roll back to this snapshot",
  "snapshots.confirmTitle": "Roll back to this pre-update snapshot?",
  "snapshots.confirmBody": "Restores mods, resource packs, shaders, configs and the inventory from “{label}”. The current state is saved as a safety snapshot first; worlds are untouched.",
  "snapshots.confirm": "Roll back",
  "snapshots.fallbackLabel": "Pre-update snapshot",
  "detail.eyebrow": "PROJECT DOSSIER",
  "detail.by": "by {author}",
  "detail.about": "About",
  "detail.versions": "Choose a version",
  "detail.compatible": "Matches this instance",
  "detail.incompatible": "Does not match this instance",
  "detail.stable": "Stable",
  "detail.beta": "Beta",
  "detail.alpha": "Alpha",
  "detail.noVersions": "No compatible version was found for this instance. Switch instances, allow beta versions, or open Modrinth for the full list.",
  "detail.showMoreVersions": "Show more versions ({n})",
  "detail.selected": "Selected",
  "detail.installSelected": "Install selected version",
  "detail.planning": "Building install plan…",
  "detail.requiresTarget": "Connect an instance and choose a compatible version to install.",
  "detail.open": "Open on Modrinth",
  "detail.changelog": "Changelog",
  "detail.published": "Published {date}",
  "detail.size": "File {size}",
  "detail.channel": "{channel} · {mc} · {loader}",
  "detail.license": "License",
  "detail.installedAs": "Installed · {version}",
  "detail.reinstall": "Reinstall selected version",
  "plan.eyebrow": "INSTALL PLAN",
  "plan.title": "Confirm install",
  "plan.subtitle": "Review what will be downloaded and written.",
  "plan.summary": "Downloading {count} files · {size}",
  "plan.primary": "Main file",
  "plan.dependency": "Required dependency",
  "plan.skip": "Already installed, skipping: {name}",
  "plan.skippedHeading": "Already installed, skipped",
  "plan.overwrite": "Existing files move into backups before replacement.",
  "plan.conflict": "An unmanaged file already uses this name. It will be backed up before replacement.",
  "plan.packTitle": "A separate modpack instance will be created",
  "plan.packBody": "Version folder: versions/{packId}. The new instance copies the loader profile from {source}.",
  "plan.packKeep": "The old instance stays untouched; the game itself and new loaders are not downloaded automatically.",
  "plan.packFiles": "In addition to the pack archive, {count} manifest files ({size}) will be downloaded.",
  "plan.note": "Everything replaced or removed moves into the plugin backups folder.",
  "plan.target": "Target: Minecraft {mc} · {loader}",
  "plan.confirm": "Install now",
  "plan.cancel": "Cancel",
  "plan.submitting": "Submitting…",
  "plan.installHint": "Close Minecraft first if it is running.",
  "plan.fileReplaces": "Replaces a managed version",
  "plan.autoDeps": "Required dependencies are included",
  "plan.close": "Close install plan",
  "config.eyebrow": "INSTANCE SETUP",
  "config.title": "Connect your Minecraft instance",
  "config.subtitle": "Choose a .minecraft folder and version. The workshop reads version JSON to detect the loader and version isolation.",
  "config.discovered": "Discovered folders",
  "config.noDiscovered": "No common folders found. Enter a .minecraft path manually.",
  "config.pathLabel": "Minecraft game folder",
  "config.pathPlaceholder": "For example %APPDATA%\\.minecraft",
  "config.inspect": "Inspect folder",
  "config.inspecting": "Inspecting…",
  "config.versionsLabel": "Game version",
  "config.versionsLoading": "Reading versions…",
  "config.versionsEmpty": "This folder has no versions yet. Open your launcher once and prepare a version first.",
  "config.versionHint": "{mc} · {loader} · {isolation}",
  "config.writeHint": "Writes to: {base}",
  "config.isolationLabel": "Install location",
  "config.isolationAuto": "Detect automatically",
  "config.isolationAutoDesc": "Use version isolation when the version folder already has mods or similar folders",
  "config.isolationIsolated": "Version isolated",
  "config.isolationIsolatedDesc": "Write mods, shaders, and packs under versions/<version>/",
  "config.isolationShared": "Shared folder",
  "config.isolationSharedDesc": "Write to the .minecraft root shared by all versions",
  "config.togglesLabel": "Install options",
  "config.autoDeps": "Install required dependencies",
  "config.autoDepsDesc": "Follow required dependencies only; skip anything already installed",
  "config.allowBeta": "Include beta versions automatically",
  "config.allowBetaDesc": "When off, automatic installs and updates choose release versions only; you can still pick a version manually",
  "config.releaseChannelLabel": "Release channel",
  "config.channelStable": "Stable only",
  "config.channelStableDesc": "Automatically choose release versions only; beta versions remain selectable manually.",
  "config.channelBeta": "Prefer beta",
  "config.channelBetaDesc": "Prefer the newest compatible beta/alpha; fall back to stable when none exists.",
  "config.save": "Save and start",
  "config.saving": "Saving…",
  "config.saveDisabled": "Inspect a folder and choose a version first.",
  "config.needInspect": "After changing the path, click “Inspect folder” first.",
  "config.disconnect": "Disconnect folder",
  "config.disconnected": "Game folder disconnected.",
  "config.saved": "Instance settings saved.",
  "config.pathRequired": "Enter a .minecraft folder.",
  "config.versionRequired": "Choose a game version.",
  "config.versionCount": "{n} versions available",
  "config.noVersionBadge": "No usable versions",
  "config.manualHint": "Paste the .minecraft folder that PCL2 or HMCL is using here too.",
  "config.checked": "Folder inspected: {n} versions found.",
  "job.running": "Background task",
  "job.done": "Finished",
  "job.error": "Failed",
  "job.dismiss": "Dismiss task notice",
  "job.type.install": "Installing resources",
  "job.type.update": "Updating resources",
  "job.type.remove": "Removing resources",
  "job.type.import_map": "Importing world",
  "job.type.rollback": "Restoring snapshot",
  "job.type.tune": "Smart performance tuning",
  "job.type.pack_build": "Modpack build & modify",
  "job.type.localize": "Auto localization pack",
  "job.phase.queued": "Waiting to start",
  "job.phase.resolving": "Resolving versions and dependencies",
  "job.phase.downloading": "Downloading files",
  "job.phase.verifying": "Verifying file hashes",
  "job.phase.installing": "Writing into the instance",
  "job.phase.extracting": "Extracting archive",
  "job.phase.removing": "Removing resources",
  "job.phase.finishing": "Finishing up",
  "job.phase.snapshot": "Saving pre-update snapshot",
  "job.phase.restoring": "Restoring snapshot files",
  "job.phase.done": "Done",
  "job.phase.error": "Failed",
  "job.item": "Now: {item}",
  "job.progress": "{current} / {total}",
  "job.parallel": "{count} parallel: {items}",
  "job.installDone": "Install finished: {count} items written.",
  "job.updateDone": "Update finished: {updated} succeeded, {failed} failed.",
  "job.updateDeferred": "Update finished: {updated} succeeded, {deferred} deferred by version constraints.",
  "job.importDone": "World import finished.",
  "job.rollbackDone": "Restored the pre-update snapshot and saved a safety snapshot of the previous state.",
  "job.removeDone": "Removal finished.",
  "job.failed": "Task failed: {message}",
  "job.summary": "Processed {n} items.",
  "job.backupPath": "Backup folder",
  "job.copyPath": "Copy",
  "job.pathCopied": "Backup path copied.",
  "common.close": "Close",
  "common.cancel": "Cancel",
  "common.retry": "Retry",
  "common.refresh": "Refresh",
  "common.unknown": "Unknown",
  "common.needTarget": "Connect an instance first",
  "common.loading": "Loading…",
  "common.imageFallback": "Image unavailable",
  "toast.settingsSaved": "Instance settings saved.",
  "toast.configError": "Could not save: {message}",
  "toast.searchError": "Search failed: {message}",
  "toast.detailError": "Could not load project: {message}",
  "toast.planError": "Could not build install plan: {message}",
  "toast.actionError": "Action failed: {message}",
  "toast.unknown": "Something went wrong.",
  "toast.refreshed": "Refreshed.",
  "toast.disconnected": "Disconnected the current game folder.",
  "toast.imported": "World imported.",
  "error.TARGET_REQUIRED": "Connect a Minecraft instance first.",
  "error.TARGET_INVALID": "The current instance is unavailable; configure it again.",
  "error.NO_COMPATIBLE_VERSION": "No stable version matches this instance.",
  "error.VERSION_INCOMPATIBLE": "The selected version is not compatible with this instance.",
  "error.DEPENDENCY_UNRESOLVED": "A required dependency cannot match this instance.",
  "error.BUSY": "Another task is running; wait for it to finish.",
  "error.PATH_REQUIRED": "Enter a folder path.",
  "error.GAME_DIR_NOT_FOUND": "That game folder could not be found.",
  "error.VERSION_NOT_FOUND": "The selected game version was not found.",
  "error.NOT_FOUND": "The requested item does not exist.",
  "error.NETWORK_ERROR": "Modrinth cannot be reached; check the network connection.",
  "error.UPSTREAM_ERROR": "Modrinth returned an error.",
  "error.RATE_LIMITED": "Modrinth is receiving too many requests; try again shortly.",
  "error.WORLD_SEARCH_UNSUPPORTED": "Modrinth has no world search; import a ZIP instead.",
  "error.DOWNLOAD_FAILED": "Download failed; check the network and try again.",
  "error.DOWNLOAD_TIMEOUT": "Download timed out; check the network and try again.",
  "error.HASH_MISMATCH": "The file hash does not match; nothing was written.",
  "error.FILE_TOO_LARGE": "The file exceeds the download size limit.",
  "error.BAD_ARCHIVE": "The archive is corrupt or not a valid ZIP.",
  "error.UNSAFE_ARCHIVE_PATH": "The archive contains an unsafe path.",
  "error.NOT_A_WORLD": "No level.dat was found in the ZIP.",
  "error.PACK_GAME_MISMATCH": "The modpack requires a different Minecraft version.",
  "error.PACK_LOADER_MISMATCH": "The modpack declares a different loader.",
  "error.PACK_DIR_EXISTS": "The destination modpack folder already exists.",
  "error.LOCAL_FILE_NOT_FOUND": "The local world ZIP was not found.",
  "error.NO_DOWNLOADABLE_FILE": "This version has no downloadable main file.",
  "error.BAD_REQUEST": "The request content is invalid.",
  "error.INVALID_REQUEST": "The request arguments are invalid.",
  "error.NOT_A_FILE": "That path is not a file.",
  "error.BAD_DOWNLOAD_URL": "The download URL is invalid.",
  "error.UNTRUSTED_DOWNLOAD_URL": "The download URL is not trusted and was rejected.",
  "error.MISSING_HASH": "The source provides no verification hash; the file was rejected.",
  "error.ENCRYPTED_ARCHIVE": "Encrypted ZIP archives are not supported.",
  "error.ZIP_UNSUPPORTED_METHOD": "The archive uses an unsupported compression method.",
  "error.NOTHING_TO_APPLY": "No changes selected to apply.",
  "error.INVALID_PACK_NAME": "Invalid modpack name; avoid special path characters.",
  "error.PACK_ALREADY_EXISTS": "A version directory with that modpack name already exists.",
  "error.NOTHING_TO_TRANSLATE": "No untranslated English entries found in this instance.",
  "studio.eyebrow": "SMART STUDIO",
  "studio.title": "Smart Studio.",
  "studio.subtitle": "Hardware-aware performance tuning, smart modpack creation & modification, and localization token estimation — always previewed, snapshotted, and reversible.",
  "studio.safetyPill": "Auto-snapshot before apply · Safe .jar.disabled · Auto-rollback on failure",
  "studio.noTarget": "Connect a valid Minecraft instance at the top before using Smart Studio.",
  "studio.sub.tune": "1. Smart Performance Tuner",
  "studio.sub.tuneDesc": "Opt-in local CPU / RAM / GPU detection with curated optimization mods and options.txt tweaks.",
  "studio.sub.pack": "2. Modpack Builder & Modifier",
  "studio.sub.packDesc": "Build an isolated new modpack version directory or diff-modify the current instance.",
  "studio.sub.localize": "3. Auto Localizer",
  "studio.sub.localizeDesc": "Scan missing zh_cn entries & quest scripts in this instance and estimate translation tokens.",
  "studio.badge.ready": "Ready",
  "studio.badge.preview": "Scan & Estimate",
  "studio.badge.planned": "Architecture Preview",
  "studio.tokens.zeroLocal": "Estimated usage: 0 Tokens (local rules + Modrinth search)",
  "studio.tokens.estimated": "Estimated usage: ~{total} Tokens (input ~{input} / output ~{output})",
  "studio.useAiSummary": "Enable AI tuning summary",
  "studio.useAiPlan": "Enable AI pack planner",
  "studio.aiUnavailable": "AI is not configured; using local rule engine (0 Tokens).",
  "studio.analyzing": "Analyzing…",
  "studio.selectedCount": "{n} changes selected",
  "studio.selectAll": "Select all",
  "studio.clearAll": "Clear",
  "studio.tier.eco": "Eco / Integrated GPU",
  "studio.tier.eco.hint": "Lightweight optimizations and low-overhead settings for integrated GPUs or limited RAM.",
  "studio.tier.balanced": "Balanced",
  "studio.tier.balanced.hint": "Recommended default: rendering + memory optimizations balancing FPS and visuals.",
  "studio.tier.high": "High / Shaders",
  "studio.tier.high.hint": "Enables Iris/Oculus shader pipeline and higher view distance for dedicated GPUs.",
  "studio.tier.ultra": "Ultra Visuals",
  "studio.tier.ultra.hint": "Maximum render distance and full shader support for flagship GPUs and ample RAM.",
  "studio.tune.hwTitle": "Local Hardware Probe (Opt-in · Local Only)",
  "studio.tune.hwDesc": "Reads CPU, total RAM, and GPU model locally only when you click below to suggest a tier. Never runs in the background or uploads hardware specs.",
  "studio.tune.detectBtn": "Detect local hardware",
  "studio.tune.probing": "Probing…",
  "studio.tune.hwDetected": "Local hardware detected",
  "studio.tune.recommendedTier": "Recommended tier",
  "studio.tune.tierTitle": "Choose performance tier & preview plan",
  "studio.tune.tierDesc": "Keep the suggested tier or override manually. Compatible optimization mods and conflicts are resolved for your loader.",
  "studio.tune.previewBtn": "Preview tuning plan",
  "studio.tune.planTitle": "Performance Tuning Plan",
  "studio.tune.planSummary": "Proposes adding {add} optimization mods, safely disabling {disable} conflicting mods, and adjusting {config} options.txt keys.",
  "studio.tune.alreadyOptimal": "Your instance already has the recommended optimization stack and config.",
  "studio.tune.addSection": "Optimization mods to install",
  "studio.tune.disableSection": "Conflicting mods to safely disable (.jar.disabled)",
  "studio.tune.configSection": "options.txt performance adjustments",
  "studio.tune.applyBtn": "Snapshot & apply tuning",
  "studio.pack.modeCreate": "Create isolated modpack",
  "studio.pack.modeModify": "Modify current instance",
  "studio.pack.nameLabel": "New modpack version directory name (created under versions/<name>)",
  "studio.pack.theme.cozy": "Cozy Building & Shaders",
  "studio.pack.theme.cozy.desc": "Building decor, shaders, and relaxed exploration.",
  "studio.pack.theme.create": "Create Tech & Automation",
  "studio.pack.theme.create.desc": "Kinetic contraptions, logistics, and factory automation.",
  "studio.pack.theme.farming": "Farming & Cooking",
  "studio.pack.theme.farming.desc": "Farmer's Delight, recipes, and cozy homestead life.",
  "studio.pack.theme.adventure": "RPG Adventure & Dungeons",
  "studio.pack.theme.adventure.desc": "Dungeons, bosses, and progression gear.",
  "studio.pack.theme.vanilla": "Vanilla+ Lightweight",
  "studio.pack.theme.vanilla.desc": "Vanilla feel with minimap, JEI, and smooth performance.",
  "studio.pack.extraPromptLabel": "Additional preferences (optional)",
  "studio.pack.extraPromptPlaceholder": "e.g., softer shaders, no hardcore mobs, add storage drawers…",
  "studio.pack.quickChipsLabel": "Quick modify intents",
  "studio.pack.chip.create": "Create",
  "studio.pack.chip.farming": "Farmer's Delight",
  "studio.pack.chip.twilight": "Twilight Forest",
  "studio.pack.chip.qol": "Minimap + JEI",
  "studio.pack.chip.shaders": "Shaders",
  "studio.pack.chip.conflicts": "Clean conflicts",
  "studio.pack.modifyPromptLabel": "Describe how to modify the current instance",
  "studio.pack.modifyPromptPlaceholder": "e.g., add Create and Farmer’s Delight, disable conflicting optimizers…",
  "studio.pack.previewBtn": "Preview pack plan",
  "studio.pack.createPlanTitle": "New Modpack Plan: {name}",
  "studio.pack.modifyPlanTitle": "Instance Modification Diff Plan",
  "studio.pack.planSummary": "Plans to add {add} resources and safely disable {disable} conflicting/redundant items.",
  "studio.pack.emptyPlan": "No compatible resources resolved. Try another theme or add more detail.",
  "studio.pack.addSection": "Mods / Shaders / Resource Packs to install",
  "studio.pack.disableSection": "Existing mods to safely disable (.jar.disabled)",
  "studio.pack.createApplyBtn": "Create isolated modpack",
  "studio.pack.modifyApplyBtn": "Snapshot & apply changes",
  "studio.pack.chip.compatAdapt": "AI compat adapt (keep mods)",
  "studio.pack.compatAdviceTitle": "AI Non-Destructive Compatibility Advice",
  "studio.pack.chip.perf": "Boost FPS + clean conflicts",
  "studio.pack.chip.swapOptifine": "Swap OptiFine → Sodium",
  "studio.pack.chip.restoreDisabled": "Restore disabled mods",
  "studio.pack.enableSection": "Disabled mods to re-enable (.jar.disabled → .jar)",
  "studio.pack.configSection": "Linked options.txt config tweaks",
  "studio.audit.health": "Instance Health {score}/100",
  "studio.audit.mods": "{n} active mods",
  "studio.audit.disabled": "{n} disabled",
  "studio.audit.clean": "No mod conflicts or obvious bottlenecks detected",
  "studio.sub.audit": "0. Instance Health Audit",
  "studio.sub.auditDesc": "0-Token scan of JAR metadata, missing required dependencies, declared conflicts, and options.txt.",
  "studio.audit.title": "Instance Health & Dependency Audit",
  "studio.audit.desc": "Strictly read-only scan of mods/*.jar (NeoForge / Forge / Fabric manifests), disabled mods, and options.txt with one-click repair jumps.",
  "studio.audit.scanBtn": "Run deep audit (0 Tokens)",
  "studio.audit.scanning": "Scanning JAR manifests & dependencies…",
  "studio.audit.statMods": "Active mods",
  "studio.audit.statMissingDeps": "Missing dependencies",
  "studio.audit.statConflicts": "Conflicts & duplicates",
  "studio.audit.statRenderDist": "Render distance",
  "studio.audit.missingDepsTitle": "Missing required dependencies",
  "studio.audit.requiredBy": "Required by: {mods}",
  "studio.audit.fixDepsBtn": "Fix dependencies in Modifier",
  "studio.audit.conflictsTitle": "Detected conflicts & duplicates",
  "studio.audit.fixConflictsBtn": "Clean conflicts in Modifier",
  "studio.audit.disabledTitle": "Safely disabled mods (.jar.disabled)",
  "studio.audit.restoreBtn": "Restore disabled mods",
  "studio.audit.crashesTitle": "Recent crash log diagnostics",
  "studio.audit.crashFixBtn": "Fix in Studio",
  "studio.audit.crashTuneBtn": "Open Tuning",
  "studio.pack.chip.repairDeps": "Fix missing dependencies",
  "studio.loc.modSelectTitle": "Filter mods to localize ({selected}/{total})",
  "studio.loc.title": "Localization Gap Scanner & Token Estimator",
  "studio.loc.desc": "Read-only scan comparing en_us.json vs zh_cn.json inside mods/*.jar plus FTB Quests / KubeJS scripts to estimate AI token usage for a Chinese resource pack.",
  "studio.loc.scanBtn": "Scan instance localization gaps",
  "studio.loc.scanning": "Scanning mod JARs…",
  "studio.loc.statMods": "Mod JARs scanned",
  "studio.loc.statNeedZh": "Mods missing zh_cn",
  "studio.loc.statMissingKeys": "Untranslated keys",
  "studio.loc.statTokens": "Estimated total tokens",
  "studio.loc.allCoveredBanner": "Localization pack {pack} already covers all {covered} English entries (100% coverage). No re-translation needed.",
  "studio.loc.existingPackBanner": "Detected existing pack {pack} ({covered} covered, {pct}% total coverage); {remaining} new or uncovered entries can be incrementally translated.",
  "studio.loc.allTranslated": "Great news! All scanned mod language files already have complete zh_cn coverage.",
  "studio.loc.modMissingCount": "{missing} / {total} missing",
  "studio.loc.layerSafe": "Safe Architecture",
  "studio.loc.layer1Title": "Layer 1: Standard Language Resource Pack (Recommended)",
  "studio.loc.layer1Desc": "Extracts missing assets/<ns>/lang/en_us.json keys, translates in batches, and generates a toggleable Chinese resource pack without modifying JARs.",
  "studio.loc.layer2Title": "Layer 2: Quest Books & Script Localization",
  "studio.loc.layer2Desc": "Detects English strings in config/ftbquests, kubejs, and Patchouli books to generate non-destructive localization overrides.",
  "studio.loc.layer3Title": "Layer 3: Hardcoded Runtime Bridge (Cautious)",
  "studio.loc.layer3Desc": "Never decompiles or repacks mod JARs (preserving signatures and hashes); planned via a lightweight client-side translation bridge or I18n pack.",
  "studio.loc.detected": "Detected",
  "studio.loc.optLayer2": "Include Layer 2 (FTB Quests & KubeJS lang)",
  "studio.loc.optLayer3": "Include Layer 3 (read-only .class hardcoded scan & dictionary export, never edits JARs)",
  "studio.loc.optUseAi": "Enable compact-indexed AI batch translation (off = 0-token cache & glossary only)",
  "studio.loc.optAutoEnable": "Auto-enable generated pack in options.txt and set lang:zh_cn",
  "studio.loc.aiFallbackNote": "AI is not configured: you can still export 0-token cached & built-in Minecraft glossary entries.",
  "studio.loc.savedBadge": "Compact protocol saves ~{pct}% tokens (vs ~{naive} naive)",
  "studio.loc.savingsDetail": "0-token savings: {cache} cache hits · {glossary} MC glossary hits · {dedup} deduped · {unique} unique strings to translate",
  "studio.loc.hardcodedCount": "{n} hardcoded",
  "studio.loc.readySummary": "{n} candidate entries ready — builds a non-destructive zh_cn pack with pre-change snapshot",
  "studio.loc.applyBtn": "Snapshot & build zh_cn pack",
  "error.ZIP64_UNSUPPORTED": "Very large ZIP64 archives are not supported yet.",
  "error.ARCHIVE_TOO_LARGE": "The archive exceeds the size or entry limit.",
  "error.BAD_STATE_FILE": "The plugin state file is corrupt; inspect the pclbox data folder.",
  "error.UNSUPPORTED_PROJECT_TYPE": "This project type is not supported.",
  "error.KIND_MISMATCH": "The resource type does not match the project type.",
  "error.VERSION_PROJECT_MISMATCH": "The selected version does not belong to this project.",
  "error.UNEXPECTED_FILE_TYPE": "The main file has an unexpected type.",
  "error.BAD_PACK_MANIFEST": "The modpack manifest is invalid or missing required fields.",
  "error.JOB_NOT_FOUND": "That background task was not found.",
  "error.JOB_TIMEOUT": "Waiting for the task timed out; check the job panel shortly.",
  "error.INVALID_KIND": "Unsupported resource type.",
  "warning.SHADER_LOADER_NOT_DETECTED": "No Iris or OptiFine was detected in this instance. The shader file can be installed, but a shader loader is required for it to take effect.",
  "warning.PACK_SIZE_PARTIAL": "Some files in the modpack manifest have no size, so the download estimate may be low.",
  "sources.label": "Source",
  "sources.filter": "Search source",
  "sources.all": "All sources",
  "sources.partialTitle": "Some sources did not return results",
  "card.sourceVia": "{source} (via {via})",
  "ai.title": "AI search assistant",
  "ai.ready": "Describe what you need in one sentence; the current DSH model expands it into English keywords.",
  "ai.offline": "No usable DSH default model is available right now; Chinese search uses the local glossary.",
  "ai.online": "DSH model connected",
  "ai.localOnly": "Local glossary",
  "ai.placeholder": "Example: a lightweight optimization mod for a smoother 1.21.1 Fabric game",
  "ai.search": "AI-assisted search",
  "ai.searching": "AI is reading…",
  "ai.privacy": "Only your search text, resource type, and the instance MC version/loader are sent to the current DSH default model. Local paths and files are never sent.",
  "ai.offlineNote": "No usable DSH default model was detected. A limited local glossary still expands common Chinese terms.",
  "ai.interpreted": "AI interpretation",
  "ai.interpretedFallback": "Converted into keywords suitable for the enabled sources.",
  "ai.heuristic": "Local keywords",
  "ai.localIndex": "Local Chinese name index",
  "ai.fallback": "AI did not complete; fell back to the local glossary: {message}",
  "ai.unavailableHint": "No usable DSH default model is available, so AI search cannot run. Try regular search instead.",
  "detail.translating": "AI is generating a Chinese introduction…",
  "detail.aiTranslatedNote": "Chinese introduction machine-translated by the current DSH model from {source}; the original remains authoritative.",
  "detail.translateError": "The Chinese introduction is unavailable; showing the original: {message}",
  "detail.aiTranslated": "AI Chinese intro",
  "detail.recommendTitle": "Resolve optional integrations and add-on recommendations too",
  "detail.recommendDesc": "Required dependencies are always added; AI also picks up to 3 compatible add-ons from candidates for you to confirm in the next step.",
  "detail.recommendDescLocal": "No DSH model is available: author-marked optional dependencies and popular related candidates are still offered for confirmation in the next step.",
  "detail.planWithRecs": "Build AI-enhanced install plan",
  "config.sourceLabel": "CurseForge source",
  "config.sourceAuto": "Automatic (official API when CURSEFORGE_API_KEY is set)",
  "config.sourceOff": "Modrinth only",
  "config.sourceOfficial": "CurseForge official API (needs environment key)",
  "config.sourceMcim": "CurseForge via MCIM mirror (no key)",
  "config.sourceHint": "Apply for your own CurseForge API key and provide it through the DSH environment variable CURSEFORGE_API_KEY. The key is never written to plugin settings.",
  "config.sourceOfficialHint": "Only works when CURSEFORGE_API_KEY is configured for DSH; otherwise CurseForge stays disabled.",
  "config.sourceMcimHint": "MCIM is a third-party community mirror, not the official API. Register a User-Agent under MCIM rules before enabling, and expect cached or occasionally unavailable data.",
  "config.sourceActive": "CurseForge is currently enabled{via}.",
  "config.sourceInactive": "CurseForge is currently disabled; searches use Modrinth only.",
  "config.pickFolder": "Browse for folder…",
  "config.picking": "Choosing…",
  "config.scanDisk": "Auto-search disks",
  "config.scanning": "Scanning…",
  "config.scanFound": "Found {count} usable folder(s), sorted by version count.",
  "config.scanNone": "No more folders were found in common locations; use the file explorer picker instead.",
  "plan.relationsLabel": "Mod relationship overview",
  "plan.relationRoot": "Root mod",
  "plan.role.optional": "Optional integration",
  "plan.role.recommended": "AI recommended",
  "plan.aiTitle": "AI assistance and recommendations",
  "plan.aiSummary": "{optional} author-marked optional integration(s) added; {recommended} AI recommendation(s) accepted.",
  "plan.aiLlm": "The current DSH model ranked the retrieved compatible candidates and could only choose from them.",
  "plan.aiHeuristic": "No model ranking was available; add-ons come from author metadata and a popularity-ranked related search.",
  "plan.aiEmpty": "No clearly compatible add-on candidate was found this time. Required dependencies still follow the authors' declarations.",
  "plan.aiOffline": "AI recommendations did not complete; author-declared required and optional relationships are still resolved.",
  "plan.excludedTitle": "AI compatibility exclusions: {n}",
  "plan.evidenceLink": "Source",
  "plan.webEvidenceTitle": "Public web search leads consulted by AI: {n}",
  "plan.webEvidenceNote": "These are public leads returned by DSH web search. They may be stale or apply to other versions and are not a guarantee of compatibility.",
  "plan.requiredFor": "Installed for {title}",
  "error.CF_FORBIDDEN": "CurseForge rejected the request. Check the API key or the mirror access rules.",
  "error.SOURCE_UNAVAILABLE": "This resource belongs to a download source that is not enabled.",
  "error.NO_SOURCE": "No enabled download source supports this resource type.",
  "error.AI_FAILED": "The AI-assistance request failed; a local fallback was attempted.",
  "error.AI_UNAVAILABLE": "No DSH default model is available right now.",
  "error.BAD_UPSTREAM_RESPONSE": "A download source returned unreadable data.",
  "job.fallbackLabel": "Fallback compatible: {items}",
  "job.fallbackMore": "{items} ({count} total)",
  "downloads.fallbackVersion": "Fallback compatible versions: {items}",
  "downloads.solverLimitReached": "Solver hit search or probe budget; applied a safe compatible subset (not necessarily globally optimal)",
  "installed.githubSource": "GitHub Source",
  "installed.githubEdit": "Edit Source",
  "installed.githubBound": "GitHub · {repo}",
  "github.eyebrow": "GITHUB RELEASES",
  "github.title": "Configure GitHub Releases Source",
  "github.subtitle": "Explicitly bind a GitHub repository and asset rule to this local mod. Repositories are never guessed, and nothing is downloaded or installed without confirmation.",
  "github.aiMatch": "AI Match Source",
  "github.aiMatching": "AI is matching…",
  "github.aiMatchHint": "Manual action: AI searches and fills the repository and asset rule; review them before confirming the binding.",
  "github.aiMatchingHint": "AI is searching for the mod and checking GitHub release assets…",
  "github.aiMatched": "AI filled in a suggestion ({confidence}): {reason}",
  "github.aiConfidence.high": "high confidence",
  "github.aiConfidence.medium": "medium confidence",
  "github.aiConfidence.low": "low confidence",
  "github.ownerLabel": "Repository Owner",
  "github.ownerPlaceholder": "e.g. Creators-of-Create",
  "github.repoLabel": "Repository Name",
  "github.repoPlaceholder": "e.g. Create",
  "github.globLabel": "Asset Filename Glob (* and ? only)",
  "github.globPlaceholder": "e.g. *.jar or mymod-forge-*.jar",
  "github.prefixLabel": "Tag Version Prefix (optional)",
  "github.prefixPlaceholder": "e.g. mc1.20.1-",
  "github.prereleaseLabel": "Include prereleases",
  "github.prereleaseDesc": "When enabled, GitHub releases marked as prerelease are included in update checks.",
  "github.preview": "Preview Releases",
  "github.previewing": "Previewing…",
  "github.confirmBind": "Confirm Binding",
  "github.binding": "Binding…",
  "github.unbind": "Unbind",
  "github.unbinding": "Unbinding…",
  "github.previewRequired": 'Click "Preview Releases" to inspect matched assets before confirming.',
  "github.currentModIds": "Current JAR top-level modId(s): {ids}",
  "github.candidatesTitle": "Matched Release Candidates ({count})",
  "github.noCandidates": "No eligible mod JAR assets matched. Check the repository name or glob pattern.",
  "github.ambiguousTitle": "Ambiguous Releases Detected ({count})",
  "github.ambiguousHint": "These releases matched multiple JAR assets. Narrow the glob pattern before binding:",
  "github.hashDigest": "Release digest verified ({algo})",
  "github.hashSidecar": "Checksum sidecar ({algo})",
  "github.hashUnverified": "Unverified upstream hash",
  "github.prereleaseBadge": "Prerelease",
  "github.boundToast": "Bound GitHub source: {repo}",
  "github.unboundToast": "Unbound GitHub source (mod file kept intact).",
  "github.noticeNoInstall": "Binding only saves the update source rule; it never auto-downloads or replaces files.",
  "crash.title": "Post-Update Crash Diagnosis",
  "crash.body": "Strictly read-only inspection of crash-reports and latest.log created after the latest update snapshot to spot Mixin or ABI clues. Never modifies files or auto-rollbacks.",
  "crash.action": "Diagnose Recent Crash",
  "crash.running": "Diagnosing…",
  "crash.readOnlyBadge": "Read-only · No auto-rollback",
  "crash.noSnapshot": "No pre-update snapshot exists for this instance yet, so post-update logs cannot be scoped.",
  "crash.noFindings": "Checked {count} post-update log file(s); no clear Mixin or ABI crash clues found.",
  "crash.findingsSummary": "Found {count} suspected crash clue(s) across {reports} log file(s):",
  "crash.confidence.high": "High confidence",
  "crash.confidence.medium": "Medium confidence",
  "crash.confidence.low": "Low confidence",
  "crash.kind.mixin-conflict": "Mixin conflict",
  "crash.kind.abi-mismatch": "ABI mismatch",
  "crash.culprit": "Suspected mod: {mod}",
  "crash.location": "Location: {file}:{line}",
  "crash.relatedUpdates": "Related recent updates: {mods}",
  "crash.rollbackHint": 'If the game fails to launch, manually roll back to snapshot {id} in "Pre-update snapshots" below (diagnosis never auto-rollbacks).',
  "error.INVALID_GITHUB_BINDING": "Invalid GitHub source configuration.",
  "error.GITHUB_RATE_LIMITED": "GitHub API rate limit reached. Configure GITHUB_TOKEN or try again later.",
  "error.GITHUB_REPO_NOT_FOUND": "The specified GitHub repository was not found.",
  "error.GITHUB_API_ERROR": "GitHub API returned an error.",
  "error.GITHUB_AI_MATCH_NOT_FOUND": "AI did not find a sufficiently reliable GitHub repository; enter the source manually or try again.",
  "error.GITHUB_AI_MATCH_FAILED": "AI source matching failed; try again or enter the repository manually.",
  "error.GITHUB_BINDING_AMBIGUOUS": "Asset glob matched multiple JARs; narrow the pattern.",
  "error.GITHUB_NO_CANDIDATE_ASSET": "No matching mod JAR asset was found in the repository releases.",
  "error.GITHUB_MOD_MISMATCH": "Downloaded GitHub JAR top-level modId does not match the installed local mod.",
  "error.GITHUB_JAR_UNREADABLE": "The installed local mod JAR is missing or unreadable.",
  "error.GITHUB_MOD_ID_MISSING": "Could not identify a top-level modId from the local mod JAR.",
  "error.UNTRUSTED_GITHUB_URL": "Blocked untrusted GitHub download host.",
  "error.BAD_GITHUB_URL": "Invalid GitHub API or download URL.",
  "error.BAD_REDIRECT": "Invalid remote redirect response.",
  "error.TOO_MANY_REDIRECTS": "Too many remote redirects.",
  "error.UPDATE_BLOCKED": "Update blocked: the resulting mod set has load-breaking conflicts; no files were modified.",
  "error.SNAPSHOT_NOT_FOUND": "Snapshot not found.",
  "error.SNAPSHOT_CORRUPT": "Snapshot files are incomplete or corrupted.",
  "error.SNAPSHOT_TARGET_MISMATCH": "This snapshot belongs to a different instance.",
  "error.TARGET_CHANGED": "The target instance changed while the job was running. Please retry.",
  "error.ABORTED": "Operation was cancelled.",
  "error.ACCESS_DENIED": "Permission denied when accessing the target file or directory.",
  "error.AI_EMPTY": "The AI model returned an empty response. Please try again.",
  "error.BACKUP_COLLISION": "Backup destination already exists; overwrite was aborted.",
  "error.BAD_IMAGE_URL": "The image URL is invalid or not from a trusted source.",
  "error.BAD_ORIGIN": "Cross-origin write request rejected.",
  "error.BODY_TOO_LARGE": "Request body exceeds the allowed size limit.",
  "error.DESTINATION_IS_DIRECTORY": "A directory already exists at the target file path.",
  "error.FOLDER_PICKER_FAILED": "Could not open the native folder picker. Please paste the path manually.",
  "error.FOLDER_PICKER_TIMEOUT": "The folder picker timed out. Please retry or paste the path manually.",
  "error.FOLDER_PICKER_UNSUPPORTED": "The native folder picker is not supported on this platform. Please paste the path manually.",
  "error.IMAGE_FETCH_FAILED": "Failed to fetch the remote image.",
  "error.IMAGE_TOO_LARGE": "The remote image exceeds the allowed size limit.",
  "error.INTERNAL_ERROR": "An unexpected internal error occurred. Please check logs and retry.",
  "error.INVALID_PROJECT_ID": "Invalid project ID.",
  "error.INVALID_SETTINGS": "Invalid configuration settings.",
  "error.INVALID_VERSION_ID": "Invalid version ID.",
  "error.METHOD_NOT_ALLOWED": "HTTP method not allowed.",
  "error.NAME_COLLISION": "Could not generate a unique directory name.",
  "error.UNKNOWN_ACTION": "Unsupported action.",
  "error.UNSAFE_PATH": "Target path escapes the allowed directory.",
  "error.WEB_UNAVAILABLE": "No web search service is available in this DSH instance.",
  "warning.GITHUB_RATE_LIMITED": "GitHub API rate-limited; could not verify updates for this mod.",
  "warning.GITHUB_BINDING_AMBIGUOUS": "Multiple JAR assets matched in GitHub releases; narrow the asset glob.",
  "warning.GITHUB_UNVERIFIED_HASH": "This GitHub release provided no checksum; installed with unverified hash notice and pre-update snapshot.",
  "warning.SOLVER_LIMIT_REACHED": "Batch update solver hit search or probe budget; applied a safe compatible subset.",
  "footer.note": "Content comes from Modrinth and CurseForge; Chinese introductions and recommendations are AI-assisted, so the original text and author declarations remain authoritative. The workshop never runs scripts from packs or worlds.",
  "footer.version": "Block Workshop v{version}"
};
function fill(template, params) {
  if (!params) return template;
  return String(template).replace(/\{(\w+)\}/g, (match, key) => key in params ? String(params[key]) : match);
}
function errorText(t, error) {
  if (!error) return t("toast.unknown");
  const key = `error.${error.code}`;
  const translated = t(key);
  return translated !== key ? translated : error.message || t("toast.unknown");
}

// src/api.js
var BASE = "/api/pclbox";
var ApiError = class extends Error {
  constructor(code, message, status, details) {
    super(message);
    this.name = "ApiError";
    this.code = code;
    this.status = status;
    this.details = details ?? {};
  }
};
async function api(path, { method = "GET", body, signal } = {}) {
  let response;
  try {
    response = await fetch(`${BASE}${path}`, {
      method,
      credentials: "same-origin",
      signal,
      headers: {
        Accept: "application/json",
        ...body === void 0 ? {} : { "Content-Type": "application/json" }
      },
      ...body === void 0 ? {} : { body: JSON.stringify(body) }
    });
  } catch (error) {
    if (error?.name === "AbortError") throw error;
    throw new ApiError("NETWORK_ERROR", error instanceof Error ? error.message : String(error), 0, {});
  }
  let payload = null;
  try {
    payload = await response.json();
  } catch {
    throw new ApiError("BAD_RESPONSE", `HTTP ${response.status}`, response.status, {});
  }
  if (!response.ok || !payload?.ok) {
    const info = payload?.error ?? {};
    throw new ApiError(info.code ?? "HTTP_ERROR", info.message ?? `HTTP ${response.status}`, response.status, info.details ?? {});
  }
  return payload.data;
}
function proxyImage(rawUrl) {
  return rawUrl ? `${BASE}/image?src=${encodeURIComponent(rawUrl)}` : null;
}
function safeExternalUrl(rawUrl) {
  if (!rawUrl || typeof rawUrl !== "string") return null;
  try {
    const parsed = new URL(rawUrl);
    return parsed.protocol === "https:" || parsed.protocol === "http:" ? parsed.toString() : null;
  } catch {
    return null;
  }
}
function kindLabel(t, kind) {
  return t(`kind.${kind}`);
}
var LOADER_NAMES = {
  fabric: "Fabric",
  forge: "Forge",
  neoforge: "NeoForge",
  quilt: "Quilt",
  vanilla: "Vanilla",
  iris: "Iris",
  optifine: "OptiFine",
  minecraft: "Minecraft"
};
function loaderLabel(loader) {
  return LOADER_NAMES[loader] ?? String(loader ?? "").replace(/^./, (char) => char.toUpperCase());
}
function channelLabel(t, channel) {
  if (channel === "beta") return t("detail.beta");
  if (channel === "alpha") return t("detail.alpha");
  return t("detail.stable");
}
function formatNumber(value) {
  const number = Number(value) || 0;
  if (number >= 1e9) return `${(number / 1e9).toFixed(1)}B`;
  if (number >= 1e6) return `${(number / 1e6).toFixed(1)}M`;
  if (number >= 1e3) return `${(number / 1e3).toFixed(number >= 1e4 ? 0 : 1)}K`;
  return String(number);
}
function formatBytes(value) {
  const number = Number(value) || 0;
  if (number >= 1024 * 1024 * 1024) return `${(number / 1024 / 1024 / 1024).toFixed(1)} GB`;
  if (number >= 1024 * 1024) return `${(number / 1024 / 1024).toFixed(1)} MB`;
  if (number >= 1024) return `${(number / 1024).toFixed(1)} KB`;
  return `${number} B`;
}
function formatDate(value, locale) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  try {
    return new Intl.DateTimeFormat(locale === "zh" ? "zh-CN" : "en", { year: "numeric", month: "short", day: "numeric" }).format(date);
  } catch {
    return date.toISOString().slice(0, 10);
  }
}

// src/icons.jsx
var import_react = __toESM(require("react"), 1);
var import_jsx_runtime = require("react/jsx-runtime");
var paths = {
  cube: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M12 2.8 21 7.8 12 12.8 3 7.8Z" }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M3 7.8v8.4l9 5v-8.4Z" }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "m21 7.8-9 5v8.4l9-5Z" })
  ] }),
  shader: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", { cx: "12", cy: "10.2", r: "3.4" }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M12 2.5v2.3M12 15.6v1.4M3.5 10.2h2.3M18.2 10.2h2.3M6 4.2l1.6 1.6M16.4 14.6l1.6 1.6M18 4.2l-1.6 1.6M7.6 14.6 6 16.2" }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M3 20c3.5-2 6.8 1.2 10.2-.3 2.8-1.3 4.5-1.7 7.8-.9" })
  ] }),
  resourcepack: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M4 5.5c2.8-.8 5.4-.7 8 .8 2.6-1.5 5.2-1.6 8-.8v12c-2.8-.8-5.4-.7-8 .8-2.6-1.5-5.2-1.6-8-.8Z" }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M12 6.3v12M7 9.2c1-.1 1.8 0 2.6.3M7 12.5c1-.1 1.8 0 2.6.3M14.4 9.5c.8-.3 1.6-.4 2.6-.3M14.4 12.8c.8-.3 1.6-.4 2.6-.3" })
  ] }),
  modpack: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "m3 7 9-4 9 4v10l-9 4-9-4Z" }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "m3 7 9 4 9-4M12 11v10M7.5 5 16.5 9M7 13.8l2.5 1.1v2.8" })
  ] }),
  world: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", { cx: "12", cy: "12", r: "9" }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "m15.3 8.7-2.1 4.5-4.5 2.1 2.1-4.5Z" }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M5.5 5.5 7 7M17 17l1.5 1.5" })
  ] }),
  search: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", { cx: "10.8", cy: "10.8", r: "6.8" }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "m16 16 5 5" })
  ] }),
  close: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "m5 5 14 14M19 5 5 19" }),
  arrow: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M4 12h15M13 6l6 6-6 6" }),
  chevron: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "m7 9 5 5 5-5" }),
  refresh: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M20 7v5h-5" }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M18.3 16.3A8 8 0 1 1 20 12" })
  ] }),
  restore: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M4 7v5h5" }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M5.7 16.3A8 8 0 1 0 4 12" })
  ] }),
  activity: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M3 12h4l2.5-6.5L14 18.5 16.8 12H21" }) }),
  sliders: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M4 7h6M14 7h6M4 17h10M18 17h2M4 12h2M10 12h10" }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", { cx: "12", cy: "7", r: "2" }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", { cx: "8", cy: "12", r: "2" }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", { cx: "16", cy: "17", r: "2" })
  ] }),
  download: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M12 3v12M7 10l5 5 5-5M4 19h16" }) }),
  upload: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M12 16V4M7 9l5-5 5 5M4 20h16" }) }),
  check: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "m4.5 12.5 5 5 10-11" }),
  trash: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M4 7h16M9 7V4h6v3M6.5 7l1 13h9l1-13M10 11v5M14 11v5" }) }),
  spark: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "m12 3 1.7 5.3L19 10l-5.3 1.7L12 17l-1.7-5.3L5 10l5.3-1.7Z" }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "m18.5 16 .7 2.3 2.3.7-2.3.7-.7 2.3-.7-2.3-2.3-.7 2.3-.7Z" })
  ] }),
  folder: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M3.5 6.5h6l2 2h9v10h-17Z" }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M3.5 10h17" })
  ] }),
  external: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M14 4h6v6M20 4l-9 9" }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M18 14v5H4V5h6" })
  ] }),
  info: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", { cx: "12", cy: "12", r: "9" }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M12 10.5V17M12 7.2v.3" })
  ] }),
  warning: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M12 3.5 22 20H2Z" }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M12 9.5v5M12 17.2v.3" })
  ] }),
  clock: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", { cx: "12", cy: "12", r: "9" }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M12 7v5l3.5 2" })
  ] }),
  shield: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M12 3 20 6v5.6c0 4.7-3.2 7.8-8 9.4-4.8-1.6-8-4.7-8-9.4V6Z" }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "m8.5 12 2.4 2.4 4.6-5" })
  ] }),
  map: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "m3 6 6-2 6 2 6-2v14l-6 2-6-2-6 2Z" }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M9 4v14M15 6v14" })
  ] }),
  archive: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", { x: "4", y: "4", width: "16", height: "5", rx: "1" }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M6 9v10h12V9M10 13h4" })
  ] })
};
function Icon({ name, size = 20, strokeWidth = 1.65, className = "" }) {
  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
    "svg",
    {
      className: `pcl-icon ${className}`,
      width: size,
      height: size,
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: "currentColor",
      strokeWidth,
      strokeLinecap: "round",
      strokeLinejoin: "round",
      "aria-hidden": "true",
      focusable: "false",
      children: paths[name] ?? paths.cube
    }
  );
}
function KindIcon({ kind, size = 20 }) {
  const name = kind === "mod" ? "cube" : kind === "shader" ? "shader" : kind === "resourcepack" ? "resourcepack" : kind === "modpack" ? "modpack" : "world";
  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { name, size });
}
function BrandMark({ size = 22 }) {
  const uid = import_react.default.useId().replace(/[^a-zA-Z0-9_-]/gu, "");
  const gTop = `bwTop-${uid}`;
  const gLeft = `bwLeft-${uid}`;
  const gRight = `bwRight-${uid}`;
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", { width: size, height: size, viewBox: "0 0 36 36", shapeRendering: "geometricPrecision", "aria-hidden": "true", focusable: "false", children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("defs", { children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("linearGradient", { id: gTop, x1: "0", y1: "0", x2: "1", y2: "1", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", { offset: "0", stopColor: "#9ad07a" }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", { offset: "1", stopColor: "#609652" })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("linearGradient", { id: gLeft, x1: "0", y1: "0", x2: "0", y2: "1", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", { offset: "0", stopColor: "#b48155" }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", { offset: "1", stopColor: "#93643e" })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("linearGradient", { id: gRight, x1: "0", y1: "0", x2: "0", y2: "1", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", { offset: "0", stopColor: "#8b5b3c" }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", { offset: "1", stopColor: "#6c452d" })
      ] })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("polygon", { points: "18,4 30,10 18,16 6,10", fill: `url(#${gTop})` }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("polygon", { points: "6,10 18,16 18,30 6,24", fill: `url(#${gLeft})` }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("polygon", { points: "30,10 18,16 18,30 30,24", fill: `url(#${gRight})` }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("polygon", { points: "6,10 18,16 18,19.4 15,17.9 15,19.5 12,18 12,16.4 9,14.9 9,16.5 6,15", fill: "#639a54" }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("polygon", { points: "18,16 30,10 30,14.8 27,16.3 27,14.9 24,16.4 24,18.2 21,19.7 21,17.9 18,19.4", fill: "#4b7b44" }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("polygon", { points: "9.2,10 18,5.6 21,7.1 12.2,11.5", fill: "#d3ebba", opacity: ".55" }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("polygon", { points: "9,18.8 11.8,20.2 11.8,22.8 9,21.4", fill: "#7c5234", opacity: ".62" }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("polygon", { points: "21.5,21.2 24.4,19.7 24.4,22.2 21.5,23.7", fill: "#593723", opacity: ".62" })
  ] });
}
function BlockScene() {
  const uid = import_react.default.useId().replace(/[^a-zA-Z0-9_-]/gu, "");
  const skyId = `pclSceneSky-${uid}`;
  const grassId = `pclGrass-${uid}`;
  const dirtLId = `pclDirtL-${uid}`;
  const dirtRId = `pclDirtR-${uid}`;
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", { className: "pcl-blockScene", viewBox: "0 0 220 180", shapeRendering: "geometricPrecision", "aria-hidden": "true", focusable: "false", children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("defs", { children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("linearGradient", { id: skyId, x1: "0", y1: "0", x2: "1", y2: "1", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", { offset: "0", stopColor: "#f1c780", stopOpacity: "0.24" }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", { offset: "1", stopColor: "#5e9e72", stopOpacity: "0.04" })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("linearGradient", { id: grassId, x1: "0", y1: "0", x2: "0.85", y2: "1", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", { offset: "0", stopColor: "#9cd17c" }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", { offset: "1", stopColor: "#5b8e52" })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("linearGradient", { id: dirtLId, x1: "0", y1: "0", x2: "0", y2: "1", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", { offset: "0", stopColor: "#b07e53" }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", { offset: "1", stopColor: "#8d603c" })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("linearGradient", { id: dirtRId, x1: "0", y1: "0", x2: "0", y2: "1", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", { offset: "0", stopColor: "#86583b" }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", { offset: "1", stopColor: "#65402a" })
      ] })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", { cx: "154", cy: "80", r: "76", fill: `url(#${skyId})` }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M28 146c26-16 47-10 69-20 22-10 40-23 69-19 11 2 21 8 27 16l-4 29H24Z", fill: "#497553", opacity: "0.2" }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", { stroke: "#253b2c", strokeOpacity: "0.18", strokeWidth: "1.2", children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M20 121h180M32 137h162M66 105h115", strokeDasharray: "2 7" }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M47 95v60M92 88v70M139 82v80M176 96v62", strokeDasharray: "2 8" })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", { transform: "translate(76 34)", children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", { cx: "52", cy: "112", rx: "52", ry: "11", fill: "#0d1912", opacity: ".28" }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("polygon", { points: "52,0 104,26 52,52 0,26", fill: `url(#${grassId})` }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("polygon", { points: "0,26 52,52 52,108 0,82", fill: `url(#${dirtLId})` }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("polygon", { points: "104,26 52,52 52,108 104,82", fill: `url(#${dirtRId})` }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("polygon", { points: "0,26 52,52 52,66 39,59.5 39,67 26,60.5 26,53 13,46.5 13,54 0,47.5", fill: "#689e58" }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("polygon", { points: "52,52 104,26 104,46 91,52.5 91,47 78,53.5 78,61 65,67.5 65,59.5 52,66", fill: "#4f7e46" }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("polygon", { points: "16,24 52,6 64,12 28,30", fill: "#d5ebb9", opacity: ".52" }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("polyline", { points: "0,26 52,52 104,26", fill: "none", stroke: "#c7e5ab", strokeOpacity: ".38", strokeWidth: "1" }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("polygon", { points: "12,59 24,65 24,75 12,69", fill: "#7c5234", opacity: ".68" }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("polygon", { points: "32,74 42,79 42,89 32,84", fill: "#734a2e", opacity: ".6" }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("polygon", { points: "64,72 78,65 78,75 64,82", fill: "#5c3925", opacity: ".65" }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("polygon", { points: "84,58 95,52.5 95,62 84,67.5", fill: "#533320", opacity: ".54" })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", { transform: "translate(30 78)", opacity: ".75", children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("polygon", { points: "14,0 28,7 14,14 0,7", fill: "#89bc70", opacity: ".7" }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("polygon", { points: "0,7 14,14 14,27 0,20", fill: "#a8794f", opacity: ".6" }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("polygon", { points: "28,7 14,14 14,27 28,20", fill: "#7e5338", opacity: ".6" })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", { transform: "translate(161 39)", fill: "none", stroke: "#e9c680", strokeWidth: "1.4", strokeLinecap: "round", opacity: ".58", children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", { cx: "0", cy: "0", r: "7.5" }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M0-12.5V-9.5M0 9.5v3M-12.5 0h3M9.5 0h3M-8.8-8.8l2.2 2.2M6.6 6.6l2.2 2.2M8.8-8.8 6.6-6.6M-6.6 6.6-8.8 8.8" })
    ] })
  ] });
}
function EmptyBlocks({ label = "" }) {
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", { className: "pcl-emptyBlocks", viewBox: "0 0 160 110", shapeRendering: "geometricPrecision", role: "img", "aria-label": label, children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("polygon", { points: "22,84 74,58 134,88 82,108", fill: "currentColor", opacity: ".06" }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", { transform: "translate(90 24)", children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("polygon", { points: "22,0 44,11 22,22 0,11", fill: "#6f9b60", opacity: ".55" }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("polygon", { points: "0,11 22,22 22,42 0,31", fill: "currentColor", opacity: ".12" }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("polygon", { points: "44,11 22,22 22,42 44,31", fill: "currentColor", opacity: ".2" }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M22 0 44 11 22 22 0 11ZM0 11v20l22 11V22M44 11v20L22 42V22", fill: "none", stroke: "currentColor", strokeWidth: "1.2", strokeLinejoin: "round", opacity: ".42" })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", { transform: "translate(26 42)", children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("polygon", { points: "28,0 56,14 28,28 0,14", fill: "#77a765", opacity: ".68" }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("polygon", { points: "0,14 28,28 28,54 0,40", fill: "currentColor", opacity: ".1" }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("polygon", { points: "56,14 28,28 28,54 56,40", fill: "currentColor", opacity: ".18" }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("polygon", { points: "6,26 18,32 18,41 6,35", fill: "currentColor", opacity: ".14" }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("polygon", { points: "36,34 48,28 48,37 36,43", fill: "currentColor", opacity: ".16" }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M28 0 56 14 28 28 0 14ZM0 14v26l28 14V28M56 14v26L28 54V28", fill: "none", stroke: "currentColor", strokeWidth: "1.25", strokeLinejoin: "round", opacity: ".45" })
    ] })
  ] });
}

// src/components.jsx
var import_react2 = __toESM(require("react"), 1);
var import_react_dom = require("react-dom");
var import_jsx_runtime2 = require("react/jsx-runtime");
function Spinner({ label }) {
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: "pcl-spinnerWrap", role: "status", "aria-live": "polite", children: [
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "pcl-spinner", "aria-hidden": "true" }),
    label ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "pcl-srOnly", children: label }) : null
  ] });
}
function Pill({ tone = "neutral", children, className = "" }) {
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: `pcl-pill pcl-pill--${tone} ${className}`, children });
}
function Modal({ titleId, onClose, size = "md", children, closeLabel, closeDisabled = false }) {
  const ref = import_react2.default.useRef(null);
  const previousFocus = import_react2.default.useRef(null);
  const onCloseRef = import_react2.default.useRef(onClose);
  onCloseRef.current = onClose;
  const closeDisabledRef = import_react2.default.useRef(closeDisabled);
  closeDisabledRef.current = closeDisabled;
  const requestClose = () => {
    if (!closeDisabledRef.current) onCloseRef.current?.();
  };
  import_react2.default.useEffect(() => {
    previousFocus.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const dialog = ref.current;
    const selector = 'button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])';
    const focusFirst = () => {
      const nodes = dialog ? [...dialog.querySelectorAll(selector)].filter((node) => node.offsetParent !== null) : [];
      (nodes[0] ?? dialog)?.focus?.();
    };
    const timer = window.setTimeout(focusFirst, 0);
    const onKey = (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        if (!closeDisabledRef.current) onCloseRef.current?.();
        return;
      }
      if (event.key !== "Tab" || !dialog) return;
      const nodes = [...dialog.querySelectorAll(selector)].filter((node) => node.offsetParent !== null);
      if (nodes.length === 0) {
        event.preventDefault();
        dialog.focus();
        return;
      }
      const first = nodes[0];
      const last = nodes[nodes.length - 1];
      const active = document.activeElement;
      if (event.shiftKey && (active === first || !dialog.contains(active))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (active === last || !dialog.contains(active))) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey, true);
    const oldOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("keydown", onKey, true);
      document.body.style.overflow = oldOverflow;
      if (previousFocus.current && document.contains(previousFocus.current)) previousFocus.current.focus?.();
    };
  }, []);
  return (0, import_react_dom.createPortal)(
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
      "div",
      {
        className: "pcl-overlay",
        onMouseDown: (event) => {
          if (event.target === event.currentTarget) requestClose();
        },
        children: /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(
          "div",
          {
            ref,
            className: `pcl-modal pcl-modal--${size}`,
            role: "dialog",
            "aria-modal": "true",
            "aria-labelledby": titleId,
            tabIndex: -1,
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { type: "button", className: "pcl-modalClose", onClick: requestClose, disabled: closeDisabled, "aria-label": closeLabel, children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(Icon, { name: "close", size: 18 }) }),
              children
            ]
          }
        )
      }
    ),
    document.body
  );
}
function handleTabArrowKeys(event, values, current, onSelect) {
  const index = values.indexOf(current);
  if (index < 0) return;
  let nextIndex = -1;
  if (event.key === "ArrowRight") nextIndex = (index + 1) % values.length;
  else if (event.key === "ArrowLeft") nextIndex = (index - 1 + values.length) % values.length;
  else if (event.key === "Home") nextIndex = 0;
  else if (event.key === "End") nextIndex = values.length - 1;
  if (nextIndex < 0) return;
  event.preventDefault();
  const tabs = [...event.currentTarget.querySelectorAll('[role="tab"]')];
  onSelect(values[nextIndex]);
  tabs[nextIndex]?.focus();
}
function Switch({ checked, onChange, label, description, disabled = false }) {
  const id = import_react2.default.useId();
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "pcl-switchRow", children: [
    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "pcl-switchCopy", children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("label", { htmlFor: id, className: "pcl-switchLabel", children: label }),
      description ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("p", { id: `${id}-desc`, className: "pcl-switchDesc", children: description }) : null
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
      "button",
      {
        id,
        type: "button",
        role: "switch",
        "aria-checked": checked,
        "aria-describedby": description ? `${id}-desc` : void 0,
        disabled,
        className: `pcl-switch ${checked ? "is-on" : ""}`,
        onClick: () => onChange(!checked),
        children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "pcl-switchThumb", "aria-hidden": "true" })
      }
    )
  ] });
}
function ProjectIcon({ title, iconUrl, kind = "mod", size = "md" }) {
  const [failed, setFailed] = import_react2.default.useState(false);
  import_react2.default.useEffect(() => setFailed(false), [iconUrl]);
  const monogram = String(title ?? "?").replace(/[\s\-_:]/g, "").slice(0, 2).toUpperCase() || "?";
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: `pcl-projectIcon pcl-projectIcon--${size} pcl-kind-${kind}`, "aria-hidden": "true", children: iconUrl && !failed ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("img", { src: proxyImage(iconUrl), alt: "", loading: "lazy", onError: () => setFailed(true) }) : /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "pcl-monogram", children: monogram }) });
}
function Toast({ toast, onDismiss, t }) {
  import_react2.default.useEffect(() => {
    if (!toast) return void 0;
    const timer = window.setTimeout(() => onDismiss(toast.id), toast.kind === "error" ? 8e3 : 5e3);
    return () => window.clearTimeout(timer);
  }, [toast, onDismiss]);
  if (!toast) return null;
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: `pcl-toast pcl-toast--${toast.kind ?? "info"}`, role: toast.kind === "error" ? "alert" : "status", "aria-live": "polite", children: [
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "pcl-toastIcon", "aria-hidden": "true", children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(Icon, { name: toast.kind === "error" ? "warning" : toast.kind === "success" ? "check" : "info", size: 16 }) }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "pcl-toastText", children: toast.message }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { type: "button", className: "pcl-toastClose", onClick: () => onDismiss(toast.id), "aria-label": t("common.close"), children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(Icon, { name: "close", size: 14 }) })
  ] });
}
function EmptyState({ title, body, children, label }) {
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "pcl-empty", children: [
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(EmptyBlocks, { label: label ?? "" }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("h3", { className: "pcl-emptyTitle", children: title }),
      body ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("p", { className: "pcl-emptyBody", children: body }) : null,
      children ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "pcl-emptyActions", children }) : null
    ] })
  ] });
}
function SkeletonCards({ count = 6 }) {
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "pcl-cardGrid", "aria-hidden": "true", children: Array.from({ length: count }, (_, index) => /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "pcl-card pcl-skeletonCard", children: [
    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "pcl-skeletonRow", children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "pcl-skeleton pcl-skeletonIcon" }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: "pcl-skeletonCol", children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "pcl-skeleton pcl-skeletonTitle" }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "pcl-skeleton pcl-skeletonShort" })
      ] })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "pcl-skeleton pcl-skeletonLine" }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "pcl-skeleton pcl-skeletonLine pcl-skeletonLine--short" }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "pcl-skeleton pcl-skeletonLine" })
  ] }, index)) });
}
function ErrorPanel({ title, message, retryLabel, onRetry }) {
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "pcl-errorPanel", role: "alert", children: [
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "pcl-errorIcon", "aria-hidden": "true", children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(Icon, { name: "warning", size: 20 }) }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("strong", { children: title }),
      message ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("p", { children: message }) : null
    ] }),
    onRetry ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { type: "button", className: "pcl-button pcl-button--quiet", onClick: onRetry, children: retryLabel }) : null
  ] });
}

// src/panels.jsx
var import_react3 = __toESM(require("react"), 1);
var import_jsx_runtime3 = require("react/jsx-runtime");
var KINDS = ["mod", "shader", "resourcepack", "modpack", "world"];
var SORTS = ["relevance", "downloads", "follows", "newest", "updated"];
function CategoryTabs({ t, value, onChange }) {
  return /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
    "div",
    {
      className: "pcl-kindGrid",
      role: "tablist",
      "aria-label": t("tabs.discover"),
      onKeyDown: (event) => handleTabArrowKeys(event, KINDS, value, onChange),
      children: KINDS.map((kind) => /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(
        "button",
        {
          type: "button",
          role: "tab",
          id: `pcl-kind-tab-${kind}`,
          "aria-controls": "pcl-kind-panel",
          "aria-selected": value === kind,
          tabIndex: value === kind ? 0 : -1,
          className: `pcl-kindCard pcl-kind-${kind} ${value === kind ? "is-active" : ""}`,
          onClick: () => onChange(kind),
          children: [
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "pcl-kindGlyph", children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(KindIcon, { kind, size: 22 }) }),
            /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("span", { className: "pcl-kindCopy", children: [
              /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "pcl-kindName", children: t(`kind.${kind}`) }),
              /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "pcl-kindHint", children: t(`kind.${kind}.hint`) })
            ] })
          ]
        },
        kind
      ))
    }
  );
}
function formatChangelogPreview(raw) {
  return String(raw ?? "").replace(/\[!\[[^\]]*\]\([^)]*\)\]\([^)]*\)/gu, "").replace(/!\[[^\]]*\]\([^)]*\)/gu, "").replace(/\[([^\]]+)\]\([^)]*\)/gu, "$1").replace(/<[^>]+>/gu, "").replace(/```[^\n]*\n?/gu, "").replace(/`([^`]+)`/gu, "$1").replace(/\*\*([^*\n]+)\*\*/gu, "$1").replace(/__([^_\n]+)__/gu, "$1").replace(/^\s{0,3}#{1,6}\s+/gmu, "").replace(/^\s*>\s?/gmu, "").replace(/^\s*[-*_]{3,}\s*$/gmu, "").replace(/^\s*[-*+]\s+/gmu, "• ").replace(/\n{2,}/gu, "\n").trim();
}
function ResultCard({ t, hit, installedEntry = null, onOpen, index = 0 }) {
  const categories = hit.categories?.slice(0, 3) ?? [];
  const hitSources = hit.sources?.length ? hit.sources : [{ id: hit.source ?? "modrinth", label: hit.sourceLabel ?? "Modrinth", via: hit.sourceVia ?? null }];
  return /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("article", { className: `pcl-card pcl-kind-${hit.projectType ?? "mod"}`, style: { "--pcl-stagger": Math.min(index, 10) }, children: [
    /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "pcl-cardTop", children: [
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(ProjectIcon, { title: hit.title, iconUrl: hit.iconUrl, kind: hit.projectType ?? "mod" }),
      /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "pcl-cardHeading", children: [
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("button", { type: "button", className: "pcl-cardTitle", onClick: () => onOpen(hit), "aria-label": fill(t("card.detailFor"), { title: hit.title }), children: hit.title }),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "pcl-cardAuthor", children: fill(t("detail.by"), { author: hit.author || "—" }) })
      ] })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("p", { className: "pcl-cardDesc", children: hit.description }),
    /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "pcl-tagRow", children: [
      installedEntry ? /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("span", { className: "pcl-installedTag", children: [
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Icon, { name: "check", size: 12 }),
        t("card.installed"),
        installedEntry.versionNumber ? ` · ${installedEntry.versionNumber}` : ""
      ] }) : null,
      hitSources.map((source) => /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(
        "span",
        {
          className: `pcl-sourceTag pcl-sourceTag--${source.id}`,
          title: source.via ? fill(t("card.sourceVia"), { source: source.label, via: source.via }) : source.label,
          children: [
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("i", { "aria-hidden": "true" }),
            source.label,
            source.via ? ` · ${source.via}` : ""
          ]
        },
        source.id
      )),
      categories.map((category) => /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "pcl-tag", children: category }, category))
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "pcl-cardFooter", children: [
      /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "pcl-cardStats", children: [
        /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("span", { title: t("card.downloads"), children: [
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Icon, { name: "download", size: 14 }),
          formatNumber(hit.downloads)
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("span", { title: t("card.follows"), children: [
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Icon, { name: "spark", size: 14 }),
          formatNumber(hit.follows)
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("button", { type: "button", className: "pcl-cardAction", onClick: () => onOpen(hit), children: [
        t("card.view"),
        " ",
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Icon, { name: "arrow", size: 15 })
      ] })
    ] })
  ] });
}
function SearchForm({ t, draft, onDraft, submitted, onSubmitted, sort, onSort, onClear }) {
  return /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(
    "form",
    {
      className: "pcl-searchBar",
      role: "search",
      onSubmit: (event) => {
        event.preventDefault();
        onSubmitted(draft.trim());
      },
      children: [
        /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("label", { className: "pcl-searchField", children: [
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "pcl-srOnly", children: t("search.placeholder") }),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Icon, { name: "search", size: 19 }),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
            "input",
            {
              value: draft,
              onChange: (event) => onDraft(event.target.value),
              placeholder: t("search.placeholder"),
              autoComplete: "off",
              spellCheck: "false",
              enterKeyHint: "search"
            }
          ),
          draft ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("button", { type: "button", className: "pcl-searchClear", onClick: () => {
            onDraft("");
            onClear();
          }, "aria-label": t("search.clear"), children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Icon, { name: "close", size: 14 }) }) : null
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("button", { type: "submit", className: "pcl-button pcl-button--ink pcl-searchSubmit", children: t("search.submit") }),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("label", { className: "pcl-sortSelect", children: [
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { children: t("search.sortLabel") }),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("select", { value: sort, onChange: (event) => onSort(event.target.value), "aria-label": t("search.sortLabel"), children: SORTS.map((sortKey) => /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("option", { value: sortKey, children: t(`sort.${sortKey}`) }, sortKey)) }),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Icon, { name: "chevron", size: 14 })
        ] })
      ]
    }
  );
}
function DiscoverView({
  t,
  lang,
  target,
  kind,
  onKindChange,
  query,
  onQueryChange,
  sort,
  onSortChange,
  search,
  onRetry,
  onLoadMore,
  onOpenProject,
  installed,
  sources = [],
  sourceFilter = "all",
  onSourceFilterChange,
  aiAvailable = false,
  aiBusy = false,
  onAiSearch,
  appVersion = "1.1.0",
  onImportMap,
  onRequestRemove,
  jobBusy
}) {
  const [draft, setDraft] = import_react3.default.useState(query);
  const [aiDraft, setAiDraft] = import_react3.default.useState("");
  import_react3.default.useEffect(() => setDraft(query), [query]);
  const installedByProject = import_react3.default.useMemo(
    () => new Map(installed.filter((entry) => entry.projectId).map((entry) => [entry.projectId, entry])),
    [installed]
  );
  const matchingSources = sources.filter((source) => source.enabled !== false && (!source.kinds?.length || source.kinds.includes(kind)));
  const showSourceRow = matchingSources.length > 1;
  function submitAi(event) {
    event.preventDefault();
    const value = aiDraft.trim();
    if (!value) return;
    onAiSearch?.(value);
  }
  if (kind === "world") {
    return /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("section", { className: "pcl-section", "aria-labelledby": "pcl-world-heading", children: [
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(CategoryTabs, { t, value: kind, onChange: onKindChange }),
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { id: "pcl-kind-panel", role: "tabpanel", "aria-labelledby": `pcl-kind-tab-${kind}`, className: "pcl-kindPanel", children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
        WorldImportPanel,
        {
          t,
          target,
          installed: installed.filter((entry) => entry.kind === "world"),
          onImport: onImportMap,
          onRequestRemove,
          jobBusy
        }
      ) })
    ] });
  }
  const loading = search.loading && search.hits.length === 0;
  const filterLine = target.valid ? fill(t("search.filterActive"), { mc: target.minecraftVersion, loader: loaderLabel(target.loader) }) : t("search.filterNone");
  return /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("section", { className: "pcl-section", "aria-label": t("tabs.discover"), children: [
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(CategoryTabs, { t, value: kind, onChange: onKindChange }),
    /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { id: "pcl-kind-panel", role: "tabpanel", "aria-labelledby": `pcl-kind-tab-${kind}`, className: "pcl-kindPanel", children: [
      showSourceRow ? /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "pcl-sourceRow", role: "group", "aria-label": t("sources.filter"), children: [
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "pcl-sourceRowLabel", children: t("sources.label") }),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("button", { type: "button", className: `pcl-sourcePill ${sourceFilter === "all" ? "is-active" : ""}`, "aria-pressed": sourceFilter === "all", onClick: () => onSourceFilterChange?.("all"), children: t("sources.all") }),
        matchingSources.map((source) => /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(
          "button",
          {
            type: "button",
            className: `pcl-sourcePill pcl-sourcePill--${source.id} ${sourceFilter === source.id ? "is-active" : ""}`,
            "aria-pressed": sourceFilter === source.id,
            onClick: () => onSourceFilterChange?.(source.id),
            title: source.via ? `${source.label} · ${source.via}` : source.label,
            children: [
              source.label,
              source.via ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "pcl-sourceVia", children: source.via }) : null
            ]
          },
          source.id
        ))
      ] }) : null,
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
        SearchForm,
        {
          t,
          draft,
          onDraft: setDraft,
          submitted: query,
          onSubmitted: onQueryChange,
          sort,
          onSort: onSortChange,
          onClear: () => onQueryChange("")
        }
      ),
      /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: `pcl-aiPanel ${aiAvailable ? "is-ready" : "is-local"}`, children: [
        /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "pcl-aiHead", children: [
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "pcl-aiGlyph", "aria-hidden": "true", children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Icon, { name: "spark", size: 16 }) }),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "pcl-aiHeadCopy", children: [
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("strong", { children: t("ai.title") }),
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("small", { children: aiAvailable ? t("ai.ready") : t("ai.offline") })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "pcl-aiStatus", children: aiAvailable ? t("ai.online") : t("ai.localOnly") })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("form", { className: "pcl-aiForm", onSubmit: submitAi, children: [
          /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("label", { className: "pcl-aiField", children: [
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "pcl-srOnly", children: t("ai.placeholder") }),
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Icon, { name: "spark", size: 15 }),
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
              "input",
              {
                value: aiDraft,
                onChange: (event) => setAiDraft(event.target.value),
                placeholder: t("ai.placeholder"),
                disabled: !aiAvailable || aiBusy,
                maxLength: 500,
                autoComplete: "off"
              }
            )
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("button", { type: "submit", className: "pcl-button pcl-button--ink pcl-button--sm", disabled: !aiAvailable || aiBusy || !aiDraft.trim(), children: [
            aiBusy ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Spinner, {}) : /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Icon, { name: "spark", size: 15 }),
            aiBusy ? t("ai.searching") : t("ai.search")
          ] })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("p", { className: "pcl-aiNote", children: aiAvailable ? t("ai.privacy") : t("ai.offlineNote") })
      ] }),
      search.queryPlan && (search.queryPlan.aiMode !== "off" || search.queryPlan.summaryZh || search.queryPlan.summaryEn) ? /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: `pcl-aiInterpret is-${search.queryPlan.aiMode ?? "off"}`, children: [
        /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "pcl-aiInterpretHead", children: [
          /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("span", { className: "pcl-aiBadge", children: [
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Icon, { name: "spark", size: 12 }),
            search.queryPlan.aiMode === "llm" ? t("ai.interpreted") : search.queryPlan.aiMode === "local-alias" ? t("ai.localIndex") : t("ai.heuristic")
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("p", { children: lang === "zh" ? search.queryPlan.summaryZh || t("ai.interpretedFallback") : search.queryPlan.summaryEn || t("ai.interpretedFallback") })
        ] }),
        search.queryPlan.keywords?.length ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "pcl-aiKeywords", children: search.queryPlan.keywords.map((keyword, index) => /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("code", { children: keyword || "—" }, `${keyword}-${index}`)) }) : null,
        search.queryPlan.aiError ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("p", { className: "pcl-aiError", children: fill(t("ai.fallback"), { message: search.queryPlan.aiError }) }) : null
      ] }) : null,
      search.sourceErrors?.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "pcl-callout pcl-callout--warn pcl-sourceError", role: "status", children: [
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Icon, { name: "warning", size: 17 }),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("strong", { children: t("sources.partialTitle") }),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("p", { children: search.sourceErrors.map((item) => `${sources.find((source) => source.id === item.source)?.label ?? item.source}: ${item.message}`).join("；") })
        ] })
      ] }) : null,
      /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "pcl-resultsMeta", children: [
        /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("p", { className: "pcl-filterLine", children: [
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: `pcl-liveDot ${target.valid ? "is-on" : ""}`, "aria-hidden": "true" }),
          filterLine
        ] }),
        !search.loading && !search.error && search.total > 0 ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("p", { className: "pcl-resultCount", children: fill(t("search.results"), { total: search.total }) }) : null
      ] }),
      loading ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { "aria-label": t("search.loading"), children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(SkeletonCards, { count: 6 }) }) : search.error ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(ErrorPanel, { title: t("search.errorTitle"), message: search.error, retryLabel: t("common.retry"), onRetry }) : search.hits.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(EmptyState, { title: t("search.emptyTitle"), body: t("search.emptyBody"), label: t("search.emptyTitle") }) : /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(import_jsx_runtime3.Fragment, { children: [
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "pcl-cardGrid", "aria-busy": search.loading, children: search.hits.map((hit, index) => /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
          ResultCard,
          {
            index,
            t,
            hit,
            installedEntry: installedByProject.get(hit.id) ?? null,
            onOpen: (item) => onOpenProject({ projectId: item.id, kind: item.projectType ?? kind, seed: item })
          },
          hit.id
        )) }),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "pcl-loadMoreRow", children: search.hasMore ? /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("button", { type: "button", className: "pcl-button pcl-button--outline", onClick: onLoadMore, disabled: search.loading, children: [
          search.loading ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Spinner, { label: t("search.loadMoreLoading") }) : /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Icon, { name: "chevron", size: 16 }),
          search.loading ? t("search.loadMoreLoading") : t("search.loadMore")
        ] }) : /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "pcl-endMark", children: fill(t("footer.version"), { version: appVersion }) }) })
      ] })
    ] })
  ] });
}
function WorldImportPanel({ t, target, installed, onImport, onRequestRemove, jobBusy }) {
  const [mode, setMode] = import_react3.default.useState("url");
  const [url, setUrl] = import_react3.default.useState("");
  const [path, setPath] = import_react3.default.useState("");
  const [name, setName] = import_react3.default.useState("");
  const [busy, setBusy] = import_react3.default.useState(false);
  const [error, setError] = import_react3.default.useState(null);
  async function submit(event) {
    event.preventDefault();
    setError(null);
    const payload = { name: name.trim() || void 0 };
    if (mode === "url") {
      if (!url.trim()) {
        setError(t("world.urlRequired"));
        return;
      }
      payload.url = url.trim();
    } else {
      if (!path.trim()) {
        setError(t("world.pathRequired"));
        return;
      }
      payload.localPath = path.trim();
    }
    setBusy(true);
    try {
      const started = await onImport(payload);
      if (started) {
        setUrl("");
        setPath("");
        setName("");
      }
    } catch (cause) {
      setError(errorText(t, cause));
    } finally {
      setBusy(false);
    }
  }
  const disabled = busy || jobBusy || !target.configured;
  return /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "pcl-worldLayout", children: [
    /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "pcl-worldIntro", children: [
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("p", { className: "pcl-microEyebrow", children: t("world.eyebrow") }),
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("h2", { className: "pcl-panelTitle", id: "pcl-world-heading", children: t("world.title") }),
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("p", { className: "pcl-panelLead", children: t("world.body") }),
      /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("ul", { className: "pcl-ruleList", children: [
        /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("li", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Icon, { name: "check", size: 14 }) }),
          t("world.rule1")
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("li", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Icon, { name: "check", size: 14 }) }),
          t("world.rule2")
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("li", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Icon, { name: "check", size: 14 }) }),
          t("world.rule3")
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "pcl-note pcl-note--safe", children: [
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "pcl-noteIcon", children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Icon, { name: "shield", size: 18 }) }),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("strong", { children: t("world.noteTitle") }),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("p", { children: t("world.noteBody") })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "pcl-worldSide", children: [
      /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("form", { className: "pcl-formCard", onSubmit: submit, children: [
        /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "pcl-segmented", role: "tablist", "aria-label": t("world.import"), children: [
          /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("button", { type: "button", role: "tab", "aria-selected": mode === "url", className: mode === "url" ? "is-active" : "", onClick: () => setMode("url"), children: [
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Icon, { name: "download", size: 16 }),
            t("world.tabUrl")
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("button", { type: "button", role: "tab", "aria-selected": mode === "local", className: mode === "local" ? "is-active" : "", onClick: () => setMode("local"), children: [
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Icon, { name: "folder", size: 16 }),
            t("world.tabLocal")
          ] })
        ] }),
        mode === "url" ? /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("label", { className: "pcl-field", children: [
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "pcl-fieldLabel", children: t("world.urlLabel") }),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("input", { type: "url", value: url, onChange: (event) => setUrl(event.target.value), placeholder: t("world.urlPlaceholder"), autoComplete: "off", spellCheck: "false" })
        ] }) : /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("label", { className: "pcl-field", children: [
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "pcl-fieldLabel", children: t("world.pathLabel") }),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("input", { type: "text", value: path, onChange: (event) => setPath(event.target.value), placeholder: t("world.pathPlaceholder"), autoComplete: "off", spellCheck: "false" })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("label", { className: "pcl-field", children: [
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "pcl-fieldLabel", children: t("world.nameLabel") }),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("input", { type: "text", value: name, onChange: (event) => setName(event.target.value), placeholder: t("world.namePlaceholder"), maxLength: 80, autoComplete: "off" })
        ] }),
        error ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("p", { className: "pcl-inlineError", role: "alert", children: error }) : null,
        !target.configured ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("p", { className: "pcl-inlineHint", children: t("common.needTarget") }) : null,
        /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("button", { type: "submit", className: "pcl-button pcl-button--ink pcl-submitWide", disabled, children: [
          busy ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Spinner, {}) : /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Icon, { name: "upload", size: 17 }),
          busy ? t("world.importing") : t("world.import")
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("p", { className: "pcl-formFootnote", children: t("world.updateNote") })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "pcl-worldInstalled", children: [
        /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "pcl-subhead", children: [
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("h3", { children: t("world.installedTitle") }),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "pcl-countBadge", children: installed.length })
        ] }),
        installed.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("p", { className: "pcl-quietText", children: t("world.none") }) : /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("ul", { className: "pcl-compactList", children: installed.map((entry) => /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("li", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "pcl-compactGlyph pcl-kind-world", children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Icon, { name: "map", size: 16 }) }),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("span", { className: "pcl-compactCopy", children: [
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("strong", { children: entry.title }),
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("small", { children: entry.relativePath })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("button", { type: "button", className: "pcl-iconButton pcl-iconButton--danger", onClick: () => onRequestRemove(entry), "aria-label": t("installed.remove"), disabled: jobBusy, children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Icon, { name: "trash", size: 15 }) })
        ] }, entry.id)) })
      ] })
    ] })
  ] });
}
var INVENTORY_KEYS = [
  ["mods", "mod", "mods"],
  ["shaders", "shader", "shaderpacks"],
  ["resourcepacks", "resourcepack", "resourcepacks"],
  ["worlds", "world", "worlds"]
];
function InstalledView({ t, lang, installed, inventory, target, onRemove, onEditGitHub, onGoDiscover, busy, adopting, onAdopt }) {
  const [filter, setFilter] = import_react3.default.useState("all");
  const filtered = filter === "all" ? installed : installed.filter((entry) => entry.kind === filter);
  const kindsPresent = KINDS.filter((kind) => kind !== "world" || installed.some((entry) => entry.kind === "world") || target.valid);
  const totalFiles = INVENTORY_KEYS.reduce((sum, [key]) => sum + (inventory?.[key]?.total ?? 0), 0);
  const trackedFiles = INVENTORY_KEYS.reduce((sum, [key]) => sum + (inventory?.[key]?.tracked ?? 0), 0);
  const packCount = installed.filter((entry) => entry.kind === "modpack").length;
  return /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("section", { className: "pcl-section", "aria-labelledby": "pcl-installed-heading", children: [
    /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "pcl-panelHead", children: [
      /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { children: [
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("p", { className: "pcl-microEyebrow", children: t("installed.eyebrow") }),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("h2", { className: "pcl-panelTitle", id: "pcl-installed-heading", children: t("installed.title") }),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("p", { className: "pcl-panelLead", children: fill(t("installed.summary"), { count: installed.length }) })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "pcl-panelHeadActions", children: [
        target.valid ? /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("button", { type: "button", className: "pcl-button pcl-button--outline", onClick: onAdopt, disabled: busy || adopting, title: t("installed.adoptHint"), children: [
          adopting ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Spinner, {}) : /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Icon, { name: "search", size: 16 }),
          adopting ? t("installed.adopting") : t("installed.adopt")
        ] }) : null,
        /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("button", { type: "button", className: "pcl-button pcl-button--outline", onClick: onGoDiscover, children: [
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Icon, { name: "cube", size: 16 }),
          t("installed.emptyCta")
        ] })
      ] })
    ] }),
    target.valid ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "pcl-inventory", children: INVENTORY_KEYS.map(([key, kind, dir]) => {
      const counts = inventory?.[key] ?? { total: 0, tracked: 0 };
      return /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "pcl-inventoryCell", children: [
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: `pcl-inventoryGlyph pcl-kind-${kind}`, children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(KindIcon, { kind, size: 18 }) }),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("span", { className: "pcl-inventoryCopy", children: [
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("strong", { children: t(`kind.${kind}`) }),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("small", { children: [
            dir,
            "/"
          ] })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("span", { className: "pcl-inventoryNum", children: [
          counts.tracked,
          /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("em", { children: [
            "/",
            counts.total
          ] })
        ] })
      ] }, key);
    }) }) : null,
    /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "pcl-filterPills", role: "group", "aria-label": t("tabs.installed"), children: [
      /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("button", { type: "button", className: filter === "all" ? "is-active" : "", onClick: () => setFilter("all"), children: [
        t("installed.filterAll"),
        " ",
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { children: installed.length })
      ] }),
      kindsPresent.map((kind) => /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("button", { type: "button", className: filter === kind ? "is-active" : "", onClick: () => setFilter(kind), children: [
        t(`kind.${kind}`),
        " ",
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { children: installed.filter((entry) => entry.kind === kind).length })
      ] }, kind))
    ] }),
    installed.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(EmptyState, { title: t("installed.emptyTitle"), body: t("installed.emptyBody"), label: t("installed.emptyTitle"), children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("button", { type: "button", className: "pcl-button pcl-button--ink", onClick: onGoDiscover, children: t("installed.emptyCta") }) }) : filtered.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("p", { className: "pcl-quietText pcl-quietText--center", children: t("installed.emptyBody") }) : /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "pcl-installList", children: filtered.map((entry, index) => {
      const version = entry.versionNumber ?? entry.versionName;
      const source = entry.source === "url" ? t("installed.sourceUrl") : entry.source === "local" ? t("installed.sourceLocal") : entry.source === "curseforge" ? t("installed.sourceCurseForge") : t("installed.sourceModrinth");
      return /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("article", { className: `pcl-installRow pcl-kind-${entry.kind} ${!entry.exists ? "is-missing" : ""}`, style: { "--pcl-stagger": Math.min(index, 10) }, children: [
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "pcl-installGlyph", children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(KindIcon, { kind: entry.kind, size: 20 }) }),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "pcl-installMain", children: [
          /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "pcl-installTitleLine", children: [
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "pcl-installTitle", children: entry.title }),
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Pill, { tone: "neutral", children: kindLabel(t, entry.kind) }),
            entry.externalSource?.type === "github-release" ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Pill, { tone: "success", children: fill(t("installed.githubBound"), { repo: `${entry.externalSource.owner}/${entry.externalSource.repo}` }) }) : null,
            !entry.exists ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Pill, { tone: "danger", children: t("installed.missing") }) : null
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "pcl-installMeta", children: [
            version ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { children: fill(t("installed.versionLabel"), { version }) }) : null,
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { children: source }),
            entry.updatedAt ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { children: fill(t("installed.installedAt"), { date: formatDate(entry.updatedAt, lang) }) }) : null,
            entry.fileSize ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { children: formatBytes(entry.fileSize) }) : null
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("code", { className: "pcl-pathCode", children: entry.relativePath })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "pcl-installActions", children: [
          entry.kind === "mod" && entry.source === "local" && onEditGitHub ? /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("button", { type: "button", className: "pcl-button pcl-button--outline pcl-button--sm", onClick: () => onEditGitHub(entry), disabled: busy, children: [
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Icon, { name: "sliders", size: 14 }),
            entry.externalSource ? t("installed.githubEdit") : t("installed.githubSource")
          ] }) : null,
          /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("button", { type: "button", className: "pcl-button pcl-button--dangerQuiet", onClick: () => onRemove(entry), disabled: busy, children: [
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Icon, { name: "trash", size: 15 }),
            t("installed.remove")
          ] })
        ] })
      ] }, entry.id);
    }) }),
    target.valid && inventory ? /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("p", { className: "pcl-inventoryNote", children: [
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Icon, { name: "info", size: 15 }),
      fill(t("installed.inventory"), { total: totalFiles, tracked: trackedFiles }),
      packCount > 0 ? ` ${fill(t("installed.inventoryPacks"), { count: packCount })}` : ""
    ] }) : null
  ] });
}
function updateReasonText(t, reason) {
  const value = String(reason ?? "");
  if (value.startsWith("http-")) return `${t("updateReason.http")} (${value.slice(5)})`;
  const key = `updateReason.${value}`;
  const translated = t(key);
  return translated !== key ? translated : value || "—";
}
function updateWarningText(t, warning) {
  const key = `warning.${warning.code}`;
  const translated = t(key);
  return translated !== key ? translated : warning.message ?? warning.code ?? "";
}
function UpdatesView({ t, lang, target, updatesData, checking, onCheck, onRequestApply, onRestoreSnapshot, snapshots = [], crashDiagnosis = null, diagnosingCrash = false, onDiagnoseCrash, busy }) {
  const [selected, setSelected] = import_react3.default.useState(() => new Set(updatesData?.updates?.map((item) => item.entryId) ?? []));
  const updateIdsKey = (updatesData?.updates ?? []).map((item) => item.entryId).join(",");
  import_react3.default.useEffect(() => {
    setSelected(new Set(updatesData?.updates?.map((item) => item.entryId) ?? []));
  }, [updatesData?.checkedAt, updateIdsKey]);
  const updates = updatesData?.updates ?? [];
  const allSelected = updates.length > 0 && updates.every((item) => selected.has(item.entryId));
  function toggle(id) {
    setSelected((previous) => {
      const next = new Set(previous);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }
  function toggleAll() {
    setSelected(allSelected ? /* @__PURE__ */ new Set() : new Set(updates.map((item) => item.entryId)));
  }
  const pendingCount = updates.filter((item) => selected.has(item.entryId)).length;
  const skipped = updatesData?.skipped ?? [];
  const warnings = updatesData?.warnings ?? [];
  const unresolvedChecks = skipped.length + warnings.length;
  const uncertain = unresolvedChecks > 0;
  return /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("section", { className: "pcl-section", "aria-labelledby": "pcl-updates-heading", children: [
    /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "pcl-panelHead", children: [
      /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { children: [
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("p", { className: "pcl-microEyebrow", children: t("updates.eyebrow") }),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("h2", { className: "pcl-panelTitle", id: "pcl-updates-heading", children: t("updates.title") }),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("p", { className: "pcl-panelLead", children: t("updates.body") }),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("p", { className: "pcl-panelLead", children: t("updates.cacheHint") })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("button", { type: "button", className: "pcl-button pcl-button--ink", onClick: onCheck, disabled: checking || busy || !target.valid, children: [
        checking ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Spinner, {}) : /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Icon, { name: "refresh", size: 16 }),
        checking ? t("updates.checking") : t("updates.check")
      ] })
    ] }),
    updatesData?.packScans?.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "pcl-packScans", "aria-label": t("updates.packScansLabel"), children: [
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "pcl-packScansLabel", children: t("updates.packScansLabel") }),
      updatesData.packScans.map((scan) => /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("span", { className: "pcl-packScanChip", title: scan.title, children: [
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("strong", { children: scan.title }),
        fill(t("updates.packScanCounts"), { identified: scan.identified, total: scan.scanned, updates: scan.updates })
      ] }, scan.entryId))
    ] }) : null,
    !target.valid ? /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "pcl-callout pcl-callout--warn", children: [
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Icon, { name: "info", size: 18 }),
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { children: t("updates.noTarget") })
    ] }) : null,
    checking && !updatesData ? /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "pcl-checking", "aria-busy": "true", children: [
      /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "pcl-checkingHead", children: [
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Spinner, { label: t("updates.checking") }),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { children: t("updates.checking") })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "pcl-updateSkeletonList", "aria-hidden": "true", children: [0, 1, 2].map((index) => /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "pcl-updateSkeleton", style: { "--pcl-stagger": index }, children: [
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "pcl-skeleton pcl-updateSkelCheck" }),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "pcl-updateSkelBody", children: [
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "pcl-skeleton pcl-updateSkelTitle" }),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "pcl-skeleton pcl-updateSkelMeta" }),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "pcl-skeleton pcl-updateSkelLine" })
        ] })
      ] }, index)) })
    ] }) : !updatesData ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(EmptyState, { title: t("updates.needCheck"), label: t("updates.check") }) : updates.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(import_jsx_runtime3.Fragment, { children: /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: `pcl-updatesHeadline ${uncertain ? "is-uncertain" : ""}`, children: [
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "pcl-bigTick", children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Icon, { name: uncertain ? "info" : "check", size: 24 }) }),
      /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { children: [
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("h3", { children: uncertain ? t("updates.noneCheckedTitle") : t("updates.noneTitle") }),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("p", { children: uncertain ? t("updates.noneCheckedBody") : t("updates.noneBody") }),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("small", { children: fill(t("updates.lastChecked"), { date: formatDate(updatesData.checkedAt, lang) }) })
      ] })
    ] }) }) : /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(import_jsx_runtime3.Fragment, { children: [
      /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "pcl-updatesBar", children: [
        /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("strong", { children: fill(t("updates.available"), { n: updates.length }) }),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("small", { children: fill(t("updates.lastChecked"), { date: formatDate(updatesData.checkedAt, lang) }) })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("button", { type: "button", className: "pcl-button pcl-button--quiet", onClick: toggleAll, disabled: busy, children: allSelected ? t("updates.clearAll") : t("updates.selectAll") })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "pcl-updateList", children: updates.map((item, index) => {
        const checked = selected.has(item.entryId);
        const cleanChangelog = item.changelog ? formatChangelogPreview(item.changelog) : "";
        return /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("label", { className: `pcl-updateRow pcl-kind-${item.kind} ${checked ? "is-selected" : ""}`, style: { "--pcl-stagger": Math.min(index, 10) }, children: [
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("input", { type: "checkbox", checked, onChange: () => toggle(item.entryId) }),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "pcl-checkBox", "aria-hidden": "true", children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Icon, { name: "check", size: 13 }) }),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("span", { className: "pcl-updateMain", children: [
            /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("span", { className: "pcl-updateTitleLine", children: [
              /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("strong", { children: item.title }),
              /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Pill, { tone: "neutral", children: kindLabel(t, item.kind) }),
              item.packTitle ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Pill, { tone: "neutral", children: fill(t("updates.inPack"), { title: item.packTitle }) }) : null,
              item.source === "github" ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Pill, { tone: "neutral", children: "GitHub" }) : null,
              /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Pill, { tone: item.versionType === "release" ? "success" : "warn", children: channelLabel(t, item.versionType) })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("span", { className: "pcl-versionSwap", children: [
              /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { children: item.currentVersionNumber ?? "—" }),
              /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Icon, { name: "arrow", size: 15 }),
              /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("strong", { children: item.newVersionNumber ?? item.newVersionName })
            ] }),
            cleanChangelog ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("p", { className: "pcl-changelog", children: cleanChangelog }) : /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("p", { className: "pcl-changelog is-empty", children: t("updates.changelogEmpty") })
          ] })
        ] }, item.entryId);
      }) }),
      /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "pcl-updatesFooter", children: [
        /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("span", { children: [
          pendingCount,
          "/",
          updates.length
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(
          "button",
          {
            type: "button",
            className: "pcl-button pcl-button--ink",
            disabled: pendingCount === 0 || busy,
            onClick: () => onRequestApply(updates.filter((item) => selected.has(item.entryId)).map((item) => item.entryId)),
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Icon, { name: "download", size: 16 }),
              fill(t("updates.applySelected"), { n: pendingCount })
            ]
          }
        )
      ] })
    ] }),
    updatesData && unresolvedChecks > 0 ? /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("section", { className: "pcl-skippedBox", "aria-label": t("updates.skippedTitle"), children: [
      /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("h3", { children: [
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Icon, { name: "info", size: 15 }),
        t("updates.skippedTitle")
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("ul", { children: [
        skipped.map((item, index) => /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("li", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("strong", { children: item.title ?? item.entryId ?? "—" }),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { children: updateReasonText(t, item.reason) })
        ] }, `${item.entryId ?? index}-skip`)),
        warnings.map((warning, index) => /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("li", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("strong", { children: warning.title ?? t("updates.checkFailed") }),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { children: updateWarningText(t, warning) })
        ] }, `${warning.entryId ?? index}-warning`))
      ] })
    ] }) : null,
    /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("section", { className: "pcl-crashBox", "aria-labelledby": "pcl-crash-heading", children: [
      /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "pcl-crashHead", children: [
        /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("h3", { id: "pcl-crash-heading", children: [
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Icon, { name: "warning", size: 15 }),
            t("crash.title")
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("p", { children: t("crash.body") })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "pcl-crashHeadActions", children: [
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Pill, { tone: "neutral", children: t("crash.readOnlyBadge") }),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(
            "button",
            {
              type: "button",
              className: "pcl-button pcl-button--outline",
              disabled: !target.valid || diagnosingCrash || busy,
              onClick: () => onDiagnoseCrash?.(),
              children: [
                diagnosingCrash ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Spinner, {}) : /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Icon, { name: "search", size: 15 }),
                diagnosingCrash ? t("crash.running") : t("crash.action")
              ]
            }
          )
        ] })
      ] }),
      crashDiagnosis ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "pcl-crashResult", children: crashDiagnosis.reason === "no-update-snapshot" ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("p", { className: "pcl-quietText", children: t("crash.noSnapshot") }) : !crashDiagnosis.found ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("p", { className: "pcl-quietText", children: fill(t("crash.noFindings"), { count: crashDiagnosis.reportsChecked?.length ?? 0 }) }) : /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(import_jsx_runtime3.Fragment, { children: [
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("p", { className: "pcl-crashSummary", children: fill(t("crash.findingsSummary"), {
          count: crashDiagnosis.findings?.length ?? 0,
          reports: crashDiagnosis.reportsChecked?.length ?? 0
        }) }),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("ul", { className: "pcl-crashFindings", children: (crashDiagnosis.findings ?? []).map((finding, idx) => /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("li", { className: "pcl-crashFinding", children: [
          /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "pcl-crashFindingTop", children: [
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Pill, { tone: finding.confidence === "high" ? "danger" : "warn", children: t(`crash.confidence.${finding.confidence || "medium"}`) }),
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Pill, { tone: "neutral", children: t(`crash.kind.${finding.kind || "mixin-conflict"}`) }),
            finding.culpritModId ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("strong", { children: fill(t("crash.culprit"), { mod: finding.culpritModId }) }) : null,
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "pcl-crashLoc", children: fill(t("crash.location"), { file: finding.file, line: finding.line }) })
          ] }),
          finding.excerpt ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("code", { className: "pcl-crashExcerpt", children: finding.excerpt }) : null,
          finding.relatedUpdates?.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("small", { className: "pcl-crashRelated", children: fill(t("crash.relatedUpdates"), {
            mods: finding.relatedUpdates.map((u) => u.version ? `${u.title} (${u.version})` : u.title).join(", ")
          }) }) : null
        ] }, `${finding.file}-${finding.line}-${idx}`)) }),
        crashDiagnosis.recommendedRollbackSnapshotId ? /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "pcl-callout pcl-callout--warn", role: "status", children: [
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Icon, { name: "info", size: 16 }),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { children: fill(t("crash.rollbackHint"), { id: crashDiagnosis.recommendedRollbackSnapshotId }) })
        ] }) : null
      ] }) }) : null
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("section", { className: "pcl-snapshotsBox", "aria-labelledby": "pcl-snapshots-heading", children: [
      /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "pcl-snapshotsHead", children: [
        /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("h3", { id: "pcl-snapshots-heading", children: [
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Icon, { name: "shield", size: 15 }),
            t("snapshots.title")
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("p", { children: t("snapshots.body") })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("small", { children: t("updates.snapshotNote") })
      ] }),
      snapshots.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("p", { className: "pcl-quietText", children: t("snapshots.none") }) : /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("ul", { className: "pcl-snapshotList", children: snapshots.map((snapshot) => /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("li", { children: [
        /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("span", { className: "pcl-snapshotCopy", children: [
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("strong", { children: snapshot.label || t("snapshots.fallbackLabel") }),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("small", { children: [
            formatDate(snapshot.createdAt, lang),
            " · ",
            fill(t("snapshots.meta"), { entries: snapshot.entryCount, files: snapshot.fileCount, size: formatBytes(snapshot.bytes) })
          ] })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("button", { type: "button", className: "pcl-button pcl-button--outline", disabled: busy, onClick: () => onRestoreSnapshot(snapshot), children: [
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Icon, { name: "refresh", size: 15 }),
          t("snapshots.rollback")
        ] })
      ] }, snapshot.id)) })
    ] })
  ] });
}
function DownloadsView({ t, lang, jobs = [], loading = false, clearing = false, onRefresh, onClear }) {
  const activeCount = jobs.filter((job) => job.status === "running" || job.status === "queued").length;
  const doneCount = jobs.filter((job) => job.status === "done").length;
  const errorCount = jobs.filter((job) => job.status === "error").length;
  const hasFinished = doneCount + errorCount > 0;
  const stats = [
    ["active", activeCount, t("downloads.statActive")],
    ["done", doneCount, t("downloads.statDone")],
    ["error", errorCount, t("downloads.statFailed")],
    ["total", jobs.length, t("downloads.statTotal")]
  ];
  return /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("section", { className: "pcl-section", "aria-labelledby": "pcl-downloads-heading", children: [
    /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "pcl-panelHead", children: [
      /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { children: [
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("p", { className: "pcl-microEyebrow", children: t("downloads.eyebrow") }),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("h2", { className: "pcl-panelTitle", id: "pcl-downloads-heading", children: t("downloads.title") }),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("p", { className: "pcl-panelLead", children: t("downloads.body") })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "pcl-panelHeadActions", children: [
        /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("button", { type: "button", className: "pcl-button pcl-button--outline", onClick: onRefresh, disabled: loading, children: [
          loading ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Spinner, {}) : /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Icon, { name: "refresh", size: 16 }),
          t("downloads.refresh")
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("button", { type: "button", className: "pcl-button pcl-button--quiet", onClick: onClear, disabled: clearing || !hasFinished, children: t("downloads.clear") })
      ] })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "pcl-downloadStats", children: stats.map(([keyName, value, label]) => /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: `pcl-downloadStat is-${keyName}`, children: [
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { children: label }),
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("strong", { children: value })
    ] }, keyName)) }),
    jobs.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(EmptyState, { title: t("downloads.emptyTitle"), body: t("downloads.emptyBody"), label: t("downloads.emptyTitle"), children: loading ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Spinner, { label: t("common.loading") }) : null }) : /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "pcl-downloadList", children: jobs.map((job, index) => {
      const progress = job.progress ?? {};
      const total = Number(progress.total) || 0;
      const current = Number(progress.current) || 0;
      const totalBytes = Number(progress.totalBytes) || 0;
      const bytes = Number(progress.bytes) || 0;
      const isDone = job.status === "done";
      const isError = job.status === "error";
      const isRunning = job.status === "running" || job.status === "queued";
      const phaseKey = progress.phaseKey ?? job.status;
      const byBytes = phaseKey === "downloading" && totalBytes > 0;
      const rawPercent = byBytes ? bytes / totalBytes * 100 : total > 0 ? current / total * 100 : null;
      const percent = isDone ? 100 : rawPercent === null ? null : Math.max(0, Math.min(100, Math.round(rawPercent)));
      const phase = t(`job.phase.${phaseKey}`);
      const typeLabel = t(`job.type.${job.type}`);
      const activeItems = Array.isArray(progress.activeItems) ? progress.activeItems.filter(Boolean) : [];
      const itemText = activeItems.length > 1 ? fill(t("job.parallel"), { count: activeItems.length, items: activeItems.slice(0, 2).join("、") }) : progress.item ?? job.message ?? job.label;
      const processed = job.result?.installed?.length ?? job.result?.updated?.length ?? job.result?.removed?.length ?? null;
      const backupDir = job.result?.backupDir ?? progress.backupDir ?? null;
      const fallbackItems = Array.isArray(job.result?.updated) ? job.result.updated.filter((u) => u?.usedFallback) : [];
      const limitReached = Boolean(job.result?.solverStats?.limitReached);
      return /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("article", { className: `pcl-downloadCard is-${job.status}`, style: { "--pcl-stagger": Math.min(index, 10) }, children: [
        /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "pcl-downloadHead", children: [
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: `pcl-downloadGlyph is-${job.status}`, "aria-hidden": "true", children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Icon, { name: isError ? "warning" : isDone ? "check" : "download", size: 17 }) }),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "pcl-downloadTitle", children: [
            /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { children: [
              /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("strong", { children: typeLabel }),
              /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: `pcl-downloadStatus is-${job.status}`, children: t(`downloads.status.${job.status}`) })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("small", { children: [
              fill(t("downloads.currentItem"), { item: itemText }),
              " · ",
              formatDate(job.createdAt, lang)
            ] })
          ] }),
          isRunning ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Spinner, {}) : null
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
          "div",
          {
            className: `pcl-progress ${percent === null && job.status === "running" ? "is-indeterminate" : ""} ${isError ? "is-error" : ""}`,
            role: "progressbar",
            "aria-label": phase,
            "aria-valuemin": 0,
            "aria-valuemax": 100,
            "aria-valuenow": percent ?? void 0,
            children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { style: percent === null ? void 0 : { width: `${percent}%` } })
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "pcl-downloadMeta", children: [
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { children: phase }),
          total > 0 ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { children: fill(t("job.progress"), { current: Math.min(current, total), total }) }) : null,
          totalBytes > 0 ? /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("span", { children: [
            formatBytes(bytes),
            " / ",
            formatBytes(totalBytes)
          ] }) : bytes > 0 ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { children: formatBytes(bytes) }) : null,
          percent !== null ? /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("span", { children: [
            percent,
            "%"
          ] }) : null
        ] }),
        isError ? /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("p", { className: "pcl-downloadError", role: "alert", children: [
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Icon, { name: "warning", size: 14 }),
          job.error?.message ?? job.message
        ] }) : null,
        !isError && processed !== null ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("p", { className: "pcl-downloadResult", children: fill(t("downloads.resultCount"), { count: processed }) }) : null,
        !isError && fallbackItems.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("p", { className: "pcl-downloadFallback", children: fill(t("downloads.fallbackVersion"), {
          items: fallbackItems.map((u) => u.selectedVersionNumber ? `${u.title} (${u.selectedVersionNumber})` : u.title).join("、")
        }) }) : null,
        !isError && limitReached ? /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("p", { className: "pcl-downloadLimitNote", children: [
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Icon, { name: "warning", size: 13 }),
          t("downloads.solverLimitReached")
        ] }) : null,
        backupDir ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("code", { className: "pcl-downloadBackup", title: backupDir, children: backupDir }) : null
      ] }, job.id);
    }) })
  ] });
}

// src/studio.jsx
var import_react4 = __toESM(require("react"), 1);
var import_jsx_runtime4 = require("react/jsx-runtime");
var TIERS = [
  { id: "eco", level: 1, tone: "success" },
  { id: "balanced", level: 2, tone: "accent" },
  { id: "high", level: 3, tone: "warn" },
  { id: "ultra", level: 4, tone: "danger" }
];
var THEME_PRESETS = [
  { id: "cozy-building", key: "studio.pack.theme.cozy", icon: "shader", hue: "#f59e0b" },
  { id: "create-tech", key: "studio.pack.theme.create", icon: "sliders", hue: "#38bdf8" },
  { id: "farming-life", key: "studio.pack.theme.farming", icon: "resourcepack", hue: "#4ade80" },
  { id: "rpg-adventure", key: "studio.pack.theme.adventure", icon: "map", hue: "#c084fc" },
  { id: "lightweight-vanilla", key: "studio.pack.theme.vanilla", icon: "cube", hue: "#60a5fa" }
];
var MODIFY_QUICK_CHIPS = [
  { key: "studio.pack.chip.compatAdapt", textZh: "全面改进当前整合包并修复兼容问题，不要禁用我的模组，通过补前置和适配来解决", textEn: "improve this modpack and fix compatibility without disabling my mods" },
  { key: "studio.pack.chip.perf", textZh: "太卡了帮我优化帧率并清理冲突", textEn: "optimize FPS and clean conflicts" },
  { key: "studio.pack.chip.swapOptifine", textZh: "把 OptiFine 换成现代渲染", textEn: "replace OptiFine with Sodium" },
  { key: "studio.pack.chip.qol", textZh: "补全实用辅助模组", textEn: "add QoL essentials" },
  { key: "studio.pack.chip.shaders", textZh: "增加光影和互补光影", textEn: "add shaders and Complementary" },
  { key: "studio.pack.chip.create", textZh: "增加机械动力", textEn: "add Create" },
  { key: "studio.pack.chip.repairDeps", textZh: "修复缺失前置依赖", textEn: "fix missing dependencies" },
  { key: "studio.pack.chip.restoreDisabled", textZh: "恢复已禁用模组", textEn: "re-enable disabled mods" }
];
var SUB_TABS = [
  { id: "audit", index: 0, icon: "activity", titleKey: "studio.sub.audit", descKey: "studio.sub.auditDesc", badgeKey: "studio.badge.ready" },
  { id: "tune", index: 1, icon: "sliders", titleKey: "studio.sub.tune", descKey: "studio.sub.tuneDesc", badgeKey: "studio.badge.ready" },
  { id: "pack", index: 2, icon: "modpack", titleKey: "studio.sub.pack", descKey: "studio.sub.packDesc", badgeKey: "studio.badge.ready" },
  { id: "localize", index: 3, icon: "spark", titleKey: "studio.sub.localize", descKey: "studio.sub.localizeDesc", badgeKey: "studio.badge.ready" }
];
function estimateLocalTokens(text) {
  const s = String(text ?? "");
  if (!s) return 0;
  let cjk = 0;
  let other = 0;
  for (const ch of s) {
    const code = ch.codePointAt(0) ?? 0;
    if (code >= 13312 && code <= 40959 || code >= 63744 && code <= 64255) cjk += 1;
    else other += 1;
  }
  return Math.max(1, Math.ceil(cjk / 1.5 + other / 4));
}
function TokenBadge({ t, estimate }) {
  const isAi = Boolean(estimate?.willUseAi);
  const total = Number(estimate?.totalTokens) || 0;
  const input = Number(estimate?.inputTokens) || 0;
  const output = Number(estimate?.outputTokens) || 0;
  return /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: `pcl-tokenBadge ${isAi ? "is-ai" : "is-local"}`, role: "status", children: [
    /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Icon, { name: "spark", size: 14 }),
    /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: "pcl-tokenMain", children: isAi ? fill(t("studio.tokens.estimated"), { total: total.toLocaleString(), input: input.toLocaleString(), output: output.toLocaleString() }) : t("studio.tokens.zeroLocal") })
  ] });
}
function ResourceThumb({ iconUrl, kind = "mod", title }) {
  const [broken, setBroken] = import_react4.default.useState(false);
  const src = !broken && iconUrl ? proxyImage(iconUrl) : null;
  const fallbackIcon = kind === "shader" ? "shader" : kind === "resourcepack" ? "resourcepack" : "cube";
  return /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "pcl-studioThumb", "aria-hidden": "true", children: src ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
    "img",
    {
      src,
      alt: title || "",
      loading: "lazy",
      decoding: "async",
      onError: () => setBroken(true)
    }
  ) : /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Icon, { name: fallbackIcon, size: 20 }) });
}
function StudioSkeletonGrid({ count = 4 }) {
  return /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "pcl-studioResGrid", "aria-busy": "true", children: Array.from({ length: count }).map((_, idx) => /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "pcl-studioResCard pcl-skeletonCard", children: [
    /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "pcl-skeleton pcl-skeletonIcon" }),
    /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "pcl-skeletonCol", children: [
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: "pcl-skeleton pcl-skeletonTitle" }),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: "pcl-skeleton pcl-skeletonShort" }),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: "pcl-skeleton pcl-skeletonLine pcl-skeletonLine--short" })
    ] })
  ] }, idx)) });
}
function HealthGaugeSvg({ score = 100 }) {
  const uid = import_react4.default.useId().replace(/[^a-zA-Z0-9_-]/gu, "");
  const gradId = `pclHealthGrad-${uid}`;
  const clamped = Math.max(0, Math.min(100, Number(score) || 0));
  const r = 34;
  const circ = 2 * Math.PI * r;
  const offset = circ * (1 - clamped / 100);
  const [cStart, cEnd] = clamped >= 85 ? ["#34d399", "#14b8a6"] : clamped >= 65 ? ["#fbbf24", "#f97316"] : ["#fb7185", "#ef4444"];
  return /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "pcl-healthGauge", "aria-label": `${clamped}/100`, children: [
    /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("svg", { viewBox: "0 0 88 88", width: "88", height: "88", shapeRendering: "geometricPrecision", role: "img", "aria-hidden": "true", children: [
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("defs", { children: /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("linearGradient", { id: gradId, x1: "0", y1: "0", x2: "1", y2: "1", children: [
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("stop", { offset: "0%", stopColor: cStart }),
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("stop", { offset: "100%", stopColor: cEnd })
      ] }) }),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("circle", { cx: "44", cy: "44", r: r + 5, fill: "none", stroke: "var(--pcl-line, rgba(148,163,184,0.16))", strokeWidth: "1", strokeDasharray: "2 5" }),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("circle", { cx: "44", cy: "44", r, fill: "none", stroke: "var(--pcl-line, rgba(148,163,184,0.22))", strokeWidth: "7" }),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
        "circle",
        {
          cx: "44",
          cy: "44",
          r,
          fill: "none",
          stroke: `url(#${gradId})`,
          strokeWidth: "7",
          strokeLinecap: "round",
          strokeDasharray: circ.toFixed(2),
          strokeDashoffset: offset.toFixed(2),
          transform: "rotate(-90 44 44)",
          style: { transition: "stroke-dashoffset 480ms cubic-bezier(0.22, 1, 0.36, 1)" }
        }
      )
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "pcl-healthGaugeNum", children: [
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("strong", { children: clamped }),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { children: "/100" })
    ] })
  ] });
}
function InstanceProfileBar({ t, lang, profile }) {
  if (!profile) return null;
  const score = Number(profile.healthScore) || 0;
  const tone = score >= 85 ? "success" : score >= 65 ? "warn" : "danger";
  const diags = Array.isArray(profile.diagnostics) ? profile.diagnostics : [];
  return /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "pcl-instanceAudit", children: [
    /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "pcl-instanceAuditTop", children: [
      /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(Pill, { tone, children: [
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Icon, { name: "activity", size: 12 }),
        " ",
        fill(t("studio.audit.health"), { score })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Pill, { tone: "neutral", children: fill(t("studio.audit.mods"), { n: profile.modCount ?? 0 }) }),
      profile.disabledModCount > 0 ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Pill, { tone: "warn", children: fill(t("studio.audit.disabled"), { n: profile.disabledModCount }) }) : null
    ] }),
    diags.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "pcl-auditDiagList", children: diags.map((d, idx) => /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("span", { className: `pcl-auditDiagItem is-${d.severity || "info"}`, children: [
      "• ",
      lang === "en" ? d.messageEn : d.messageZh
    ] }, d.code || idx)) }) : /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("span", { className: "pcl-auditDiagItem", children: [
      "✓ ",
      t("studio.audit.clean")
    ] })
  ] });
}
function StudioView({ t, lang, target, aiAvailable, busy, onStartJob, onToast }) {
  const [subTab, setSubTab] = import_react4.default.useState("audit");
  const [subDir, setSubDir] = import_react4.default.useState("forward");
  const [auditLoading, setAuditLoading] = import_react4.default.useState(false);
  const [auditData, setAuditData] = import_react4.default.useState(null);
  const [hardware, setHardware] = import_react4.default.useState(null);
  const [probingHw, setProbingHw] = import_react4.default.useState(false);
  const [tuneTier, setTuneTier] = import_react4.default.useState("balanced");
  const [tuneUseAi, setTuneUseAi] = import_react4.default.useState(false);
  const [tuneLoading, setTuneLoading] = import_react4.default.useState(false);
  const [tunePlan, setTunePlan] = import_react4.default.useState(null);
  const [tuneAddSel, setTuneAddSel] = import_react4.default.useState(() => /* @__PURE__ */ new Set());
  const [tuneDisableSel, setTuneDisableSel] = import_react4.default.useState(() => /* @__PURE__ */ new Set());
  const [tuneCfgSel, setTuneCfgSel] = import_react4.default.useState(() => /* @__PURE__ */ new Set());
  const [packMode, setPackMode] = import_react4.default.useState("create");
  const [packTheme, setPackTheme] = import_react4.default.useState("cozy-building");
  const [packName, setPackName] = import_react4.default.useState("");
  const [packTier, setPackTier] = import_react4.default.useState("balanced");
  const [packPrompt, setPackPrompt] = import_react4.default.useState("");
  const [packUseAi, setPackUseAi] = import_react4.default.useState(false);
  const [packLoading, setPackLoading] = import_react4.default.useState(false);
  const [packPlan, setPackPlan] = import_react4.default.useState(null);
  const [packAddSel, setPackAddSel] = import_react4.default.useState(() => /* @__PURE__ */ new Set());
  const [packDisableSel, setPackDisableSel] = import_react4.default.useState(() => /* @__PURE__ */ new Set());
  const [packEnableSel, setPackEnableSel] = import_react4.default.useState(() => /* @__PURE__ */ new Set());
  const [packCfgSel, setPackCfgSel] = import_react4.default.useState(() => /* @__PURE__ */ new Set());
  const [locLoading, setLocLoading] = import_react4.default.useState(false);
  const [locReport, setLocReport] = import_react4.default.useState(null);
  const [locIncludeLayer2, setLocIncludeLayer2] = import_react4.default.useState(true);
  const [locIncludeLayer3, setLocIncludeLayer3] = import_react4.default.useState(false);
  const [locUseAi, setLocUseAi] = import_react4.default.useState(true);
  const [locAutoEnable, setLocAutoEnable] = import_react4.default.useState(true);
  const [locSelectedMods, setLocSelectedMods] = import_react4.default.useState(() => /* @__PURE__ */ new Set());
  import_react4.default.useEffect(() => {
    setAuditData(null);
    setTunePlan(null);
    setPackPlan(null);
    setLocReport(null);
    setLocSelectedMods(/* @__PURE__ */ new Set());
  }, [target?.gameDir, target?.versionId]);
  function switchSubTab(nextId) {
    if (nextId === subTab) return;
    const prevIdx = SUB_TABS.find((item) => item.id === subTab)?.index ?? 0;
    const nextIdx = SUB_TABS.find((item) => item.id === nextId)?.index ?? 0;
    setSubDir(nextIdx >= prevIdx ? "forward" : "backward");
    setSubTab(nextId);
  }
  const liveTuneTokenEstimate = import_react4.default.useMemo(() => {
    if (tunePlan?.tokenEstimate && tunePlan.tokenEstimate.willUseAi === (tuneUseAi && aiAvailable)) {
      return tunePlan.tokenEstimate;
    }
    const willUseAi = Boolean(tuneUseAi && aiAvailable);
    if (!willUseAi) return { willUseAi: false, inputTokens: 0, outputTokens: 0, totalTokens: 0 };
    const inputTokens = 140 + (hardware ? 40 : 0);
    const outputTokens = 160;
    return { willUseAi: true, inputTokens, outputTokens, totalTokens: inputTokens + outputTokens };
  }, [tunePlan, tuneUseAi, aiAvailable, hardware]);
  const livePackTokenEstimate = import_react4.default.useMemo(() => {
    if (packPlan?.tokenEstimate && packPlan.tokenEstimate.willUseAi === (packUseAi && aiAvailable)) {
      return packPlan.tokenEstimate;
    }
    const willUseAi = Boolean(packUseAi && aiAvailable);
    if (!willUseAi) return { willUseAi: false, inputTokens: 0, outputTokens: 0, totalTokens: 0 };
    const inputTokens = 210 + estimateLocalTokens(packPrompt);
    const outputTokens = 220;
    return { willUseAi: true, inputTokens, outputTokens, totalTokens: inputTokens + outputTokens };
  }, [packPlan, packUseAi, aiAvailable, packPrompt]);
  async function runAudit() {
    if (!target.valid) return;
    setAuditLoading(true);
    try {
      const res = await api("/studio/audit", { method: "POST", body: {} });
      setAuditData(res);
    } catch (error) {
      onToast?.("error", errorText(t, error));
    } finally {
      setAuditLoading(false);
    }
  }
  function jumpToModifyWithPrompt(promptText) {
    setPackMode("modify");
    setPackPrompt(promptText);
    setPackPlan(null);
    switchSubTab("pack");
    void previewPack({ modeOverride: "modify", promptOverride: promptText });
  }
  async function detectHardware() {
    setProbingHw(true);
    try {
      const info = await api("/studio/hardware", { method: "POST", body: {} });
      setHardware(info);
      if (info?.recommendedTier) {
        setTuneTier(info.recommendedTier);
        setPackTier(info.recommendedTier);
      }
      onToast?.("success", t("studio.tune.hwDetected"));
    } catch (error) {
      onToast?.("error", errorText(t, error));
    } finally {
      setProbingHw(false);
    }
  }
  async function previewTuning() {
    if (!target.valid) return;
    setTuneLoading(true);
    try {
      const plan = await api("/studio/tune/preview", {
        method: "POST",
        body: {
          tier: tuneTier,
          detectHardware: false,
          useAi: tuneUseAi && aiAvailable
        }
      });
      setTunePlan(plan);
      setTuneAddSel(new Set((plan.addMods ?? []).map((item) => item.projectId)));
      setTuneDisableSel(new Set((plan.disableMods ?? []).map((item) => item.fileName)));
      setTuneCfgSel(new Set((plan.configTweaks ?? []).map((item) => item.key)));
    } catch (error) {
      onToast?.("error", errorText(t, error));
    } finally {
      setTuneLoading(false);
    }
  }
  async function applyTuning() {
    if (!tunePlan) return;
    const addMods = (tunePlan.addMods ?? []).filter((item) => tuneAddSel.has(item.projectId));
    const disableFiles = (tunePlan.disableMods ?? []).filter((item) => tuneDisableSel.has(item.fileName)).map((item) => item.fileName);
    const configTweaks = (tunePlan.configTweaks ?? []).filter((item) => tuneCfgSel.has(item.key));
    try {
      const started = await api("/studio/tune/apply", {
        method: "POST",
        body: { addMods, disableFiles, configTweaks }
      });
      onStartJob?.(started);
    } catch (error) {
      onToast?.("error", errorText(t, error));
    }
  }
  async function previewPack({ modeOverride, promptOverride } = {}) {
    if (!target.valid) return;
    const effectiveMode = modeOverride ?? packMode;
    const effectivePrompt = (promptOverride !== void 0 ? promptOverride : packPrompt).trim();
    setPackLoading(true);
    try {
      const plan = await api("/studio/pack/preview", {
        method: "POST",
        body: {
          mode: effectiveMode,
          theme: packTheme,
          tier: packTier,
          packName: effectiveMode === "create" ? packName.trim() : void 0,
          prompt: effectivePrompt,
          useAi: packUseAi && aiAvailable
        }
      });
      setPackPlan(plan);
      if (packMode === "create" && !packName.trim() && plan.packName) {
        setPackName(plan.packName);
      }
      setPackAddSel(new Set((plan.addItems ?? []).filter((item) => item.selected !== false).map((item) => `${item.kind}:${item.projectId}`)));
      setPackDisableSel(new Set((plan.disableItems ?? []).filter((item) => item.selected !== false).map((item) => item.fileName)));
      setPackEnableSel(new Set((plan.enableItems ?? []).filter((item) => item.selected !== false).map((item) => item.fileName)));
      setPackCfgSel(new Set((plan.configTweaks ?? []).filter((item) => item.selected !== false).map((item) => item.key)));
    } catch (error) {
      onToast?.("error", errorText(t, error));
    } finally {
      setPackLoading(false);
    }
  }
  async function applyPack() {
    if (!packPlan) return;
    const addItems = (packPlan.addItems ?? []).filter((item) => packAddSel.has(`${item.kind}:${item.projectId}`));
    const disableFiles = (packPlan.disableItems ?? []).filter((item) => packDisableSel.has(item.fileName)).map((item) => item.fileName);
    const enableFiles = (packPlan.enableItems ?? []).filter((item) => packEnableSel.has(item.fileName)).map((item) => item.fileName);
    const configTweaks = (packPlan.configTweaks ?? []).filter((item) => packCfgSel.has(item.key));
    try {
      const started = await api("/studio/pack/apply", {
        method: "POST",
        body: {
          mode: packPlan.mode,
          packName: packPlan.mode === "create" ? packName.trim() || packPlan.packName : void 0,
          theme: packPlan.theme,
          tier: packPlan.tier,
          addItems,
          disableFiles,
          enableFiles,
          configTweaks
        }
      });
      onStartJob?.(started);
    } catch (error) {
      onToast?.("error", errorText(t, error));
    }
  }
  async function scanLocalize() {
    if (!target.valid) return;
    setLocLoading(true);
    try {
      const report = await api("/studio/localize/estimate", {
        method: "POST",
        body: {
          includeLayer2: locIncludeLayer2,
          includeLayer3: locIncludeLayer3
        }
      });
      setLocReport(report);
      setLocSelectedMods(new Set((report?.topMods ?? []).map((m) => m.fileName)));
    } catch (error) {
      onToast?.("error", errorText(t, error));
    } finally {
      setLocLoading(false);
    }
  }
  async function applyLocalize() {
    if (!target.valid || !locReport) return;
    const allTopMods = locReport.topMods ?? [];
    const filterActive = allTopMods.length > 0 && locSelectedMods.size > 0 && locSelectedMods.size < allTopMods.length;
    try {
      const started = await api("/studio/localize/apply", {
        method: "POST",
        body: {
          useAi: locUseAi && aiAvailable,
          includeLayer2: locIncludeLayer2,
          includeLayer3: locIncludeLayer3,
          autoEnablePack: locAutoEnable,
          setLangZhCn: locAutoEnable,
          selectedMods: filterActive ? [...locSelectedMods] : void 0
        }
      });
      onStartJob?.(started);
    } catch (error) {
      onToast?.("error", errorText(t, error));
    }
  }
  const toggleSet = (setter, value) => {
    setter((prev) => {
      const next = new Set(prev);
      if (next.has(value)) next.delete(value);
      else next.add(value);
      return next;
    });
  };
  const tuneSelectedTotal = tuneAddSel.size + tuneDisableSel.size + tuneCfgSel.size;
  const packSelectedTotal = packAddSel.size + packDisableSel.size + packEnableSel.size + packCfgSel.size;
  const locOptimizedRatio = locReport?.optimization?.naiveTotalTokens > 0 ? Math.max(4, Math.min(100, Math.round(locReport.tokenEstimate.totalTokens / locReport.optimization.naiveTotalTokens * 100))) : 0;
  return /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("section", { className: "pcl-studio", children: [
    /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "pcl-hero pcl-studioHero", children: [
      /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "pcl-studioHeroTop", children: [
        /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("p", { className: "pcl-eyebrow", children: t("studio.eyebrow") }),
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("h2", { className: "pcl-headline", children: t("studio.title") }),
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("p", { className: "pcl-subhead", children: t("studio.subtitle") })
        ] }),
        target.valid ? /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "pcl-studioTargetChip", children: [
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Icon, { name: "cube", size: 14 }),
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { children: target.minecraftVersion }),
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: "pcl-studioDot" }),
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { children: loaderLabel(target.loader) }),
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: "pcl-studioDot" }),
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("code", { children: target.versionId })
        ] }) : null
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "pcl-studioSafety", children: /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(Pill, { tone: "neutral", children: [
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Icon, { name: "shield", size: 12 }),
        " ",
        t("studio.safetyPill")
      ] }) })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "pcl-studioNav", role: "tablist", "aria-label": t("studio.title"), children: SUB_TABS.map((item) => {
      const active = subTab === item.id;
      return /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
        "button",
        {
          type: "button",
          role: "tab",
          "aria-selected": active,
          className: `pcl-studioNavCard ${active ? "is-active" : ""}`,
          onClick: () => switchSubTab(item.id),
          children: [
            /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "pcl-studioNavTop", children: [
              /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("span", { className: "pcl-studioNavTitle", children: [
                /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: "pcl-studioNavIcon", children: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Icon, { name: item.icon, size: 15 }) }),
                /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("strong", { children: t(item.titleKey) })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Pill, { tone: active ? "accent" : "success", children: t(item.badgeKey) })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("small", { children: t(item.descKey) })
          ]
        },
        item.id
      );
    }) }),
    !target.valid ? /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "pcl-callout pcl-callout--warn", children: [
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Icon, { name: "info", size: 18 }),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { children: t("studio.noTarget") })
    ] }) : null,
    subTab === "audit" ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: `pcl-studioBody is-${subDir}`, children: /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "pcl-studioCard", children: [
      /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "pcl-studioCardHead", children: [
        /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("h3", { children: t("studio.audit.title") }),
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("p", { children: t("studio.audit.desc") })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
          "button",
          {
            type: "button",
            className: "pcl-button pcl-button--ink",
            disabled: !target.valid || auditLoading,
            onClick: () => void runAudit(),
            children: [
              auditLoading ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Spinner, {}) : /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Icon, { name: "activity", size: 15 }),
              auditLoading ? t("studio.audit.scanning") : t("studio.audit.scanBtn")
            ]
          }
        )
      ] }),
      auditLoading ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(StudioSkeletonGrid, { count: 4 }) : null,
      !auditLoading && auditData?.profile ? /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "pcl-auditDashboard", children: [
        /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "pcl-auditHeroRow", children: [
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(HealthGaugeSvg, { score: auditData.profile.healthScore }),
          /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "pcl-auditStatsGrid", children: [
            /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "pcl-locStat", children: [
              /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { children: t("studio.audit.statMods") }),
              /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("strong", { children: auditData.profile.modCount })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: `pcl-locStat ${auditData.profile.missingDependencyCount > 0 ? "is-highlight" : ""}`, children: [
              /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { children: t("studio.audit.statMissingDeps") }),
              /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("strong", { children: auditData.profile.missingDependencyCount ?? 0 })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: `pcl-locStat ${auditData.profile.conflictCount > 0 ? "is-highlight" : ""}`, children: [
              /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { children: t("studio.audit.statConflicts") }),
              /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("strong", { children: auditData.profile.conflictCount ?? 0 })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "pcl-locStat", children: [
              /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { children: t("studio.audit.statRenderDist") }),
              /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("strong", { children: auditData.options?.renderDistance ?? "—" })
            ] })
          ] })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(InstanceProfileBar, { t, lang, profile: auditData.profile }),
        (auditData.profile.missingDependencies?.length ?? 0) > 0 ? /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "pcl-studioPlanSection", children: [
          /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "pcl-studioSecHead", children: [
            /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("h4", { children: [
              t("studio.audit.missingDepsTitle"),
              " (",
              auditData.profile.missingDependencies.length,
              ")"
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
              "button",
              {
                type: "button",
                className: "pcl-button pcl-button--subtle",
                onClick: () => jumpToModifyWithPrompt(lang === "en" ? "fix missing dependencies" : "修复缺失前置依赖"),
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Icon, { name: "spark", size: 14 }),
                  t("studio.audit.fixDepsBtn")
                ]
              }
            )
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "pcl-studioChecklist", children: auditData.profile.missingDependencies.map((dep) => /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "pcl-studioRow", children: /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "pcl-studioRowBody", children: [
            /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "pcl-studioRowTitle", children: [
              /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("code", { children: dep.slug || dep.modId }),
              /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Pill, { tone: "danger", children: dep.requiredRange || "*" })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("small", { children: fill(t("studio.audit.requiredBy"), { mods: (dep.requiredBy ?? []).join(", ") }) })
          ] }) }, dep.modId)) })
        ] }) : null,
        (auditData.profile.conflicts?.length ?? 0) > 0 ? /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "pcl-studioPlanSection", children: [
          /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "pcl-studioSecHead", children: [
            /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("h4", { children: [
              t("studio.audit.conflictsTitle"),
              " (",
              auditData.profile.conflicts.length,
              ")"
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
              "button",
              {
                type: "button",
                className: "pcl-button pcl-button--subtle",
                onClick: () => jumpToModifyWithPrompt(lang === "en" ? "clean conflicting mods" : "清理冲突模组"),
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Icon, { name: "sliders", size: 14 }),
                  t("studio.audit.fixConflictsBtn")
                ]
              }
            )
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "pcl-studioChecklist", children: auditData.profile.conflicts.map((item) => /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "pcl-studioRow", children: /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "pcl-studioRowBody", children: [
            /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "pcl-studioRowTitle", children: [
              /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("code", { children: item.fileName }),
              /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Pill, { tone: item.severity === "error" ? "danger" : "warn", children: item.code })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("small", { children: lang === "en" ? item.reasonEn : item.reasonZh })
          ] }) }, item.fileName)) })
        ] }) : null,
        (auditData.profile.disabledModNames?.length ?? 0) > 0 ? /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "pcl-studioPlanSection", children: [
          /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "pcl-studioSecHead", children: [
            /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("h4", { children: [
              t("studio.audit.disabledTitle"),
              " (",
              auditData.profile.disabledModCount,
              ")"
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
              "button",
              {
                type: "button",
                className: "pcl-button pcl-button--subtle",
                onClick: () => jumpToModifyWithPrompt(lang === "en" ? "re-enable disabled mods" : "恢复已禁用模组"),
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Icon, { name: "restore", size: 14 }),
                  t("studio.audit.restoreBtn")
                ]
              }
            )
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "pcl-studioChips", children: auditData.profile.disabledModNames.map((name) => /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Pill, { tone: "neutral", children: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("code", { children: name }) }, name)) })
        ] }) : null,
        (auditData.recentCrash?.findings?.length ?? 0) > 0 ? /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "pcl-studioPlanSection", children: [
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "pcl-studioSecHead", children: /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("h4", { children: [
            t("studio.audit.crashesTitle"),
            " (",
            auditData.recentCrash.findings.length,
            ")"
          ] }) }),
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "pcl-studioChecklist", children: auditData.recentCrash.findings.map((finding, idx) => /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "pcl-studioRow", children: [
            /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "pcl-studioRowBody", children: [
              /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "pcl-studioRowTitle", children: [
                /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Pill, { tone: finding.confidence === "high" ? "danger" : "warn", children: finding.kind }),
                /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("code", { children: [
                  finding.file,
                  ":",
                  finding.line
                ] }),
                finding.culpritModId ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Pill, { tone: "neutral", children: finding.culpritModId }) : null
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("small", { children: lang === "en" ? finding.remediationEn || finding.excerpt : finding.remediationZh || finding.excerpt })
            ] }),
            finding.fixIntent === "fix-missing-deps" ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
              "button",
              {
                type: "button",
                className: "pcl-button pcl-button--subtle",
                onClick: () => jumpToModifyWithPrompt(lang === "en" ? "fix missing dependencies" : "修复缺失前置依赖"),
                children: t("studio.audit.crashFixBtn")
              }
            ) : finding.fixIntent === "disable-mod" && finding.culpritModId ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
              "button",
              {
                type: "button",
                className: "pcl-button pcl-button--subtle",
                onClick: () => jumpToModifyWithPrompt(lang === "en" ? `disable ${finding.culpritModId}` : `禁用 ${finding.culpritModId}`),
                children: t("studio.audit.crashFixBtn")
              }
            ) : finding.fixIntent === "tune-memory" || finding.fixIntent === "tune-gpu" ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
              "button",
              {
                type: "button",
                className: "pcl-button pcl-button--subtle",
                onClick: () => switchSubTab("tune"),
                children: t("studio.audit.crashTuneBtn")
              }
            ) : null
          ] }, `${finding.kind}-${finding.line}-${idx}`)) })
        ] }) : null
      ] }) : null
    ] }) }, "audit") : null,
    subTab === "tune" ? /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: `pcl-studioBody is-${subDir}`, children: [
      /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "pcl-studioCard", children: [
        /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "pcl-studioCardHead", children: [
          /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { children: [
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("h3", { children: t("studio.tune.hwTitle") }),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("p", { children: t("studio.tune.hwDesc") })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
            "button",
            {
              type: "button",
              className: "pcl-button pcl-button--subtle",
              disabled: probingHw,
              onClick: () => void detectHardware(),
              children: [
                probingHw ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Spinner, {}) : /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Icon, { name: "sliders", size: 15 }),
                probingHw ? t("studio.tune.probing") : t("studio.tune.detectBtn")
              ]
            }
          )
        ] }),
        hardware ? /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "pcl-hwTelemetry", children: [
          /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "pcl-hwGrid", children: [
            /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "pcl-hwMetric", children: [
              /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { children: "CPU" }),
              /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("strong", { children: [
                hardware.cpuCores,
                " Cores"
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("small", { children: hardware.cpuModel })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "pcl-hwMetric", children: [
              /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { children: "RAM" }),
              /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("strong", { children: [
                hardware.ramGb,
                " GB"
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("small", { children: hardware.platform })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "pcl-hwMetric", children: [
              /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { children: "GPU" }),
              /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("strong", { children: hardware.gpuName || "Standard / Integrated" }),
              /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("small", { children: hardware.vramGb ? `${hardware.vramGb} GB VRAM` : t("studio.tune.recommendedTier") + ": " + t(`studio.tier.${hardware.recommendedTier}`) })
            ] })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "pcl-hwFooter", children: [
            /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(Pill, { tone: "accent", children: [
              t("studio.tune.recommendedTier"),
              ": ",
              t(`studio.tier.${hardware.recommendedTier}`)
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("p", { className: "pcl-hwNote", children: lang === "en" ? hardware.reasonEn : hardware.reasonZh })
          ] })
        ] }) : null
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "pcl-studioCard", children: [
        /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "pcl-studioCardHead", children: [
          /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { children: [
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("h3", { children: t("studio.tune.tierTitle") }),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("p", { children: t("studio.tune.tierDesc") })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(TokenBadge, { t, estimate: liveTuneTokenEstimate })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "pcl-tierGrid", children: TIERS.map((tier) => /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
          "button",
          {
            type: "button",
            className: `pcl-tierCard ${tuneTier === tier.id ? "is-selected" : ""}`,
            onClick: () => setTuneTier(tier.id),
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "pcl-tierCardTop", children: [
                /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("strong", { children: t(`studio.tier.${tier.id}`) }),
                /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: "pcl-tierBars", "aria-hidden": "true", children: [1, 2, 3, 4].map((n) => /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("i", { className: n <= tier.level ? "is-on" : "" }, n)) })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("small", { children: t(`studio.tier.${tier.id}.hint`) })
            ]
          },
          tier.id
        )) }),
        /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "pcl-studioActionRow", children: [
          /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("label", { className: "pcl-studioCheck", children: [
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
              "input",
              {
                type: "checkbox",
                checked: tuneUseAi && aiAvailable,
                disabled: !aiAvailable,
                onChange: (e) => setTuneUseAi(e.target.checked)
              }
            ),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { children: t("studio.useAiSummary") }),
            !aiAvailable ? /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("small", { className: "pcl-studioMuted", children: [
              "(",
              t("studio.aiUnavailable"),
              ")"
            ] }) : null
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
            "button",
            {
              type: "button",
              className: "pcl-button pcl-button--ink",
              disabled: !target.valid || tuneLoading,
              onClick: () => void previewTuning(),
              children: [
                tuneLoading ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Spinner, {}) : /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Icon, { name: "spark", size: 15 }),
                tuneLoading ? t("studio.analyzing") : t("studio.tune.previewBtn")
              ]
            }
          )
        ] })
      ] }),
      tuneLoading ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "pcl-studioCard", children: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(StudioSkeletonGrid, { count: 4 }) }) : null,
      !tuneLoading && tunePlan ? /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "pcl-studioCard pcl-studioCard--plan", children: [
        /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "pcl-studioCardHead", children: [
          /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { children: [
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("h3", { children: t("studio.tune.planTitle") }),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("p", { children: tunePlan.aiSummary || fill(t("studio.tune.planSummary"), { add: tunePlan.addMods.length, disable: tunePlan.disableMods.length, config: tunePlan.configTweaks.length }) })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(TokenBadge, { t, estimate: tunePlan.tokenEstimate })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(InstanceProfileBar, { t, lang, profile: tunePlan.instanceProfile }),
        !tunePlan.canApply ? /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "pcl-callout", children: [
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Icon, { name: "check", size: 16 }),
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { children: t("studio.tune.alreadyOptimal") })
        ] }) : /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(import_jsx_runtime4.Fragment, { children: [
          tunePlan.addMods.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "pcl-studioPlanSection", children: [
            /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "pcl-studioSecHead", children: [
              /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("h4", { children: [
                t("studio.tune.addSection"),
                " (",
                tuneAddSel.size,
                "/",
                tunePlan.addMods.length,
                ")"
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
                "button",
                {
                  type: "button",
                  className: "pcl-linkBtn",
                  onClick: () => setTuneAddSel(
                    tuneAddSel.size === tunePlan.addMods.length ? /* @__PURE__ */ new Set() : new Set(tunePlan.addMods.map((item) => item.projectId))
                  ),
                  children: tuneAddSel.size === tunePlan.addMods.length ? t("studio.clearAll") : t("studio.selectAll")
                }
              )
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "pcl-studioResGrid", children: tunePlan.addMods.map((item, idx) => {
              const checked = tuneAddSel.has(item.projectId);
              return /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
                "label",
                {
                  className: `pcl-studioResCard ${checked ? "is-checked" : ""}`,
                  style: { "--stagger": `${Math.min(idx, 8) * 28}ms` },
                  children: [
                    /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
                      "input",
                      {
                        type: "checkbox",
                        className: "pcl-studioCheckInput",
                        checked,
                        onChange: () => toggleSet(setTuneAddSel, item.projectId)
                      }
                    ),
                    /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(ResourceThumb, { iconUrl: item.iconUrl, kind: item.kind, title: item.title }),
                    /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "pcl-studioResBody", children: [
                      /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "pcl-studioRowTitle", children: [
                        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("strong", { children: item.title }),
                        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Pill, { tone: "neutral", children: item.versionNumber })
                      ] }),
                      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("small", { className: "pcl-studioResDesc", children: lang === "en" ? item.reasonEn : item.reasonZh }),
                      /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "pcl-studioResMeta", children: [
                        item.downloads > 0 ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { children: formatNumber(item.downloads) }) : null,
                        item.fileSize ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { children: formatBytes(item.fileSize) }) : null
                      ] })
                    ] })
                  ]
                },
                item.projectId
              );
            }) })
          ] }) : null,
          tunePlan.disableMods.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "pcl-studioPlanSection", children: [
            /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("h4", { children: [
              t("studio.tune.disableSection"),
              " (",
              tuneDisableSel.size,
              "/",
              tunePlan.disableMods.length,
              ")"
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "pcl-studioChecklist", children: tunePlan.disableMods.map((item) => {
              const checked = tuneDisableSel.has(item.fileName);
              return /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("label", { className: `pcl-studioRow ${checked ? "is-checked" : ""}`, children: [
                /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("input", { type: "checkbox", checked, onChange: () => toggleSet(setTuneDisableSel, item.fileName) }),
                /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "pcl-studioRowBody", children: [
                  /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "pcl-studioRowTitle", children: [
                    /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("code", { children: item.fileName }),
                    /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Pill, { tone: "warn", children: ".jar.disabled" })
                  ] }),
                  /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("small", { children: lang === "en" ? item.reasonEn : item.reasonZh })
                ] })
              ] }, item.fileName);
            }) })
          ] }) : null,
          tunePlan.configTweaks.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "pcl-studioPlanSection", children: [
            /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("h4", { children: [
              t("studio.tune.configSection"),
              " (",
              tuneCfgSel.size,
              "/",
              tunePlan.configTweaks.length,
              ")"
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "pcl-studioChecklist", children: tunePlan.configTweaks.map((item) => {
              const checked = tuneCfgSel.has(item.key);
              return /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("label", { className: `pcl-studioRow ${checked ? "is-checked" : ""}`, children: [
                /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("input", { type: "checkbox", checked, onChange: () => toggleSet(setTuneCfgSel, item.key) }),
                /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "pcl-studioRowBody", children: [
                  /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "pcl-studioRowTitle", children: [
                    /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("strong", { children: lang === "en" ? item.labelEn : item.labelZh }),
                    /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("code", { children: [
                      item.key,
                      ": ",
                      item.currentValue ?? "default",
                      " → ",
                      item.recommendedValue
                    ] })
                  ] }),
                  /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("small", { children: lang === "en" ? item.reasonEn : item.reasonZh })
                ] })
              ] }, item.key);
            }) })
          ] }) : null,
          /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "pcl-studioStickyBar", children: [
            /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "pcl-studioStickyMeta", children: [
              /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("strong", { children: fill(t("studio.selectedCount"), { n: tuneSelectedTotal }) }),
              /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("small", { children: t("studio.safetyPill") })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
              "button",
              {
                type: "button",
                className: "pcl-button pcl-button--ink",
                disabled: busy || tuneSelectedTotal === 0,
                onClick: () => void applyTuning(),
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Icon, { name: "check", size: 15 }),
                  t("studio.tune.applyBtn")
                ]
              }
            )
          ] })
        ] })
      ] }) : null
    ] }, "tune") : null,
    subTab === "pack" ? /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: `pcl-studioBody is-${subDir}`, children: [
      /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "pcl-studioCard", children: [
        /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "pcl-studioCardHead", children: [
          /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "pcl-studioSegmented", role: "tablist", children: [
            /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
              "button",
              {
                type: "button",
                role: "tab",
                "aria-selected": packMode === "create",
                className: `pcl-studioSegBtn ${packMode === "create" ? "is-active" : ""}`,
                onClick: () => {
                  setPackMode("create");
                  setPackPlan(null);
                },
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Icon, { name: "modpack", size: 14 }),
                  t("studio.pack.modeCreate")
                ]
              }
            ),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
              "button",
              {
                type: "button",
                role: "tab",
                "aria-selected": packMode === "modify",
                className: `pcl-studioSegBtn ${packMode === "modify" ? "is-active" : ""}`,
                onClick: () => {
                  setPackMode("modify");
                  setPackPlan(null);
                },
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Icon, { name: "sliders", size: 14 }),
                  t("studio.pack.modeModify")
                ]
              }
            )
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(TokenBadge, { t, estimate: livePackTokenEstimate })
        ] }),
        packMode === "create" ? /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(import_jsx_runtime4.Fragment, { children: [
          /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "pcl-studioField", children: [
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("label", { htmlFor: "pcl-pack-name", children: t("studio.pack.nameLabel") }),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
              "input",
              {
                id: "pcl-pack-name",
                type: "text",
                className: "pcl-input",
                value: packName,
                onChange: (e) => setPackName(e.target.value),
                placeholder: `${target.minecraftVersion || "1.21.1"}-${packTheme}`
              }
            )
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "pcl-themeGrid", children: THEME_PRESETS.map((theme) => /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
            "button",
            {
              type: "button",
              className: `pcl-themeCard ${packTheme === theme.id ? "is-selected" : ""}`,
              style: { "--theme-hue": theme.hue },
              onClick: () => setPackTheme(theme.id),
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "pcl-themeCardTop", children: [
                  /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: "pcl-themeIcon", children: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Icon, { name: theme.icon, size: 15 }) }),
                  /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("strong", { children: t(theme.key) })
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("small", { children: t(`${theme.key}.desc`) })
              ]
            },
            theme.id
          )) })
        ] }) : null,
        packMode === "modify" ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "pcl-studioChips", "aria-label": t("studio.pack.quickChipsLabel"), children: MODIFY_QUICK_CHIPS.map((chip) => {
          const snippet = lang === "en" ? chip.textEn : chip.textZh;
          return /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
            "button",
            {
              type: "button",
              className: "pcl-studioChipBtn",
              onClick: () => setPackPrompt((prev) => {
                const base = prev.trim();
                if (!base) return snippet;
                if (base.includes(snippet)) return base;
                return base + (lang === "en" ? ", " : "，") + snippet;
              }),
              children: [
                "+ ",
                t(chip.key)
              ]
            },
            chip.key
          );
        }) }) : null,
        /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "pcl-studioField", children: [
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("label", { htmlFor: "pcl-pack-prompt", children: packMode === "create" ? t("studio.pack.extraPromptLabel") : t("studio.pack.modifyPromptLabel") }),
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
            "textarea",
            {
              id: "pcl-pack-prompt",
              className: "pcl-studioTextarea",
              rows: 2,
              value: packPrompt,
              onChange: (e) => setPackPrompt(e.target.value),
              placeholder: packMode === "create" ? t("studio.pack.extraPromptPlaceholder") : t("studio.pack.modifyPromptPlaceholder")
            }
          )
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "pcl-studioActionRow", children: [
          /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("label", { className: "pcl-studioCheck", children: [
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
              "input",
              {
                type: "checkbox",
                checked: packUseAi && aiAvailable,
                disabled: !aiAvailable,
                onChange: (e) => setPackUseAi(e.target.checked)
              }
            ),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { children: t("studio.useAiPlan") }),
            !aiAvailable ? /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("small", { className: "pcl-studioMuted", children: [
              "(",
              t("studio.aiUnavailable"),
              ")"
            ] }) : null
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
            "button",
            {
              type: "button",
              className: "pcl-button pcl-button--ink",
              disabled: !target.valid || packLoading,
              onClick: () => void previewPack(),
              children: [
                packLoading ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Spinner, {}) : /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Icon, { name: "spark", size: 15 }),
                packLoading ? t("studio.analyzing") : t("studio.pack.previewBtn")
              ]
            }
          )
        ] })
      ] }),
      packLoading ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "pcl-studioCard", children: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(StudioSkeletonGrid, { count: 6 }) }) : null,
      !packLoading && packPlan ? /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "pcl-studioCard pcl-studioCard--plan", children: [
        /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "pcl-studioCardHead", children: [
          /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { children: [
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("h3", { children: packPlan.mode === "create" ? fill(t("studio.pack.createPlanTitle"), { name: packName.trim() || packPlan.packName }) : t("studio.pack.modifyPlanTitle") }),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("p", { children: packPlan.aiSummary || fill(t("studio.pack.planSummary"), { add: packPlan.addItems.length, disable: packPlan.disableItems.length }) })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(TokenBadge, { t, estimate: packPlan.tokenEstimate })
        ] }),
        packPlan.mode === "modify" ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(InstanceProfileBar, { t, lang, profile: packPlan.instanceProfile }) : null,
        (packPlan.compatAdvice?.length ?? 0) > 0 ? /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "pcl-callout pcl-callout--accent", children: [
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Icon, { name: "spark", size: 16 }),
          /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { children: [
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("strong", { children: t("studio.pack.compatAdviceTitle") }),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { children: packPlan.compatAdvice.join(" · ") })
          ] })
        ] }) : null,
        packPlan.skippedNotes?.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "pcl-callout", children: [
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Icon, { name: "info", size: 16 }),
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { children: packPlan.skippedNotes.join(" · ") })
        ] }) : null,
        !packPlan.canApply ? /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "pcl-callout", children: [
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Icon, { name: "info", size: 16 }),
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { children: t("studio.pack.emptyPlan") })
        ] }) : /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(import_jsx_runtime4.Fragment, { children: [
          packPlan.addItems.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "pcl-studioPlanSection", children: [
            /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "pcl-studioSecHead", children: [
              /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("h4", { children: [
                t("studio.pack.addSection"),
                " (",
                packAddSel.size,
                "/",
                packPlan.addItems.length,
                ")"
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
                "button",
                {
                  type: "button",
                  className: "pcl-linkBtn",
                  onClick: () => setPackAddSel(
                    packAddSel.size === packPlan.addItems.length ? /* @__PURE__ */ new Set() : new Set(packPlan.addItems.map((item) => `${item.kind}:${item.projectId}`))
                  ),
                  children: packAddSel.size === packPlan.addItems.length ? t("studio.clearAll") : t("studio.selectAll")
                }
              )
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "pcl-studioResGrid", children: packPlan.addItems.map((item, idx) => {
              const key = `${item.kind}:${item.projectId}`;
              const checked = packAddSel.has(key);
              return /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
                "label",
                {
                  className: `pcl-studioResCard ${checked ? "is-checked" : ""}`,
                  style: { "--stagger": `${Math.min(idx, 10) * 26}ms` },
                  children: [
                    /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
                      "input",
                      {
                        type: "checkbox",
                        className: "pcl-studioCheckInput",
                        checked,
                        onChange: () => toggleSet(setPackAddSel, key)
                      }
                    ),
                    /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(ResourceThumb, { iconUrl: item.iconUrl, kind: item.kind, title: item.title }),
                    /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "pcl-studioResBody", children: [
                      /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "pcl-studioRowTitle", children: [
                        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("strong", { children: item.title }),
                        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Pill, { tone: "neutral", children: kindLabel(t, item.kind) }),
                        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Pill, { tone: "accent", children: item.versionNumber })
                      ] }),
                      (lang === "en" ? item.reasonEn : item.reasonZh) || item.description ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("small", { className: "pcl-studioResDesc", children: (lang === "en" ? item.reasonEn : item.reasonZh) || item.description }) : null,
                      /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "pcl-studioResMeta", children: [
                        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("code", { children: item.fileName }),
                        item.downloads > 0 ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { children: formatNumber(item.downloads) }) : null,
                        item.fileSize ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { children: formatBytes(item.fileSize) }) : null
                      ] })
                    ] })
                  ]
                },
                key
              );
            }) })
          ] }) : null,
          packPlan.disableItems.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "pcl-studioPlanSection", children: [
            /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("h4", { children: [
              t("studio.pack.disableSection"),
              " (",
              packDisableSel.size,
              "/",
              packPlan.disableItems.length,
              ")"
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "pcl-studioChecklist", children: packPlan.disableItems.map((item) => {
              const checked = packDisableSel.has(item.fileName);
              return /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("label", { className: `pcl-studioRow ${checked ? "is-checked" : ""}`, children: [
                /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("input", { type: "checkbox", checked, onChange: () => toggleSet(setPackDisableSel, item.fileName) }),
                /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "pcl-studioRowBody", children: [
                  /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "pcl-studioRowTitle", children: [
                    /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("code", { children: item.fileName }),
                    /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Pill, { tone: "warn", children: ".jar.disabled" })
                  ] }),
                  /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("small", { children: lang === "en" ? item.reasonEn : item.reasonZh })
                ] })
              ] }, item.fileName);
            }) })
          ] }) : null,
          (packPlan.enableItems?.length ?? 0) > 0 ? /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "pcl-studioPlanSection", children: [
            /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("h4", { children: [
              t("studio.pack.enableSection"),
              " (",
              packEnableSel.size,
              "/",
              packPlan.enableItems.length,
              ")"
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "pcl-studioChecklist", children: packPlan.enableItems.map((item) => {
              const checked = packEnableSel.has(item.fileName);
              return /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("label", { className: `pcl-studioRow ${checked ? "is-checked" : ""}`, children: [
                /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("input", { type: "checkbox", checked, onChange: () => toggleSet(setPackEnableSel, item.fileName) }),
                /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "pcl-studioRowBody", children: [
                  /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "pcl-studioRowTitle", children: [
                    /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("code", { children: item.restoredName || item.fileName }),
                    /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(Pill, { tone: "success", children: [
                      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Icon, { name: "restore", size: 12 }),
                      " .jar"
                    ] })
                  ] }),
                  /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("small", { children: lang === "en" ? item.reasonEn : item.reasonZh })
                ] })
              ] }, item.fileName);
            }) })
          ] }) : null,
          (packPlan.configTweaks?.length ?? 0) > 0 ? /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "pcl-studioPlanSection", children: [
            /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("h4", { children: [
              t("studio.pack.configSection"),
              " (",
              packCfgSel.size,
              "/",
              packPlan.configTweaks.length,
              ")"
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "pcl-studioChecklist", children: packPlan.configTweaks.map((item) => {
              const checked = packCfgSel.has(item.key);
              return /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("label", { className: `pcl-studioRow ${checked ? "is-checked" : ""}`, children: [
                /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("input", { type: "checkbox", checked, onChange: () => toggleSet(setPackCfgSel, item.key) }),
                /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "pcl-studioRowBody", children: [
                  /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "pcl-studioRowTitle", children: [
                    /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("strong", { children: lang === "en" ? item.labelEn : item.labelZh }),
                    /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("code", { children: [
                      item.key,
                      ": ",
                      item.currentValue ?? "default",
                      " → ",
                      item.recommendedValue
                    ] })
                  ] }),
                  /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("small", { children: lang === "en" ? item.reasonEn : item.reasonZh })
                ] })
              ] }, item.key);
            }) })
          ] }) : null,
          /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "pcl-studioStickyBar", children: [
            /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "pcl-studioStickyMeta", children: [
              /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("strong", { children: fill(t("studio.selectedCount"), { n: packSelectedTotal }) }),
              /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("small", { children: packPlan.mode === "create" ? `versions/${packName.trim() || packPlan.packName}` : t("studio.safetyPill") })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
              "button",
              {
                type: "button",
                className: "pcl-button pcl-button--ink",
                disabled: busy || packSelectedTotal === 0,
                onClick: () => void applyPack(),
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Icon, { name: "download", size: 15 }),
                  packPlan.mode === "create" ? t("studio.pack.createApplyBtn") : t("studio.pack.modifyApplyBtn")
                ]
              }
            )
          ] })
        ] })
      ] }) : null
    ] }, "pack") : null,
    subTab === "localize" ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: `pcl-studioBody is-${subDir}`, children: /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "pcl-studioCard", children: [
      /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "pcl-studioCardHead", children: [
        /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("h3", { children: t("studio.loc.title") }),
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("p", { children: t("studio.loc.desc") })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
          "button",
          {
            type: "button",
            className: "pcl-button pcl-button--ink",
            disabled: !target.valid || locLoading,
            onClick: () => void scanLocalize(),
            children: [
              locLoading ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Spinner, {}) : /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Icon, { name: "search", size: 15 }),
              locLoading ? t("studio.loc.scanning") : t("studio.loc.scanBtn")
            ]
          }
        )
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "pcl-locOptions", children: [
        /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("label", { className: "pcl-studioCheck", children: [
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("input", { type: "checkbox", checked: locIncludeLayer2, onChange: (e) => setLocIncludeLayer2(e.target.checked) }),
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { children: t("studio.loc.optLayer2") })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("label", { className: "pcl-studioCheck", children: [
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("input", { type: "checkbox", checked: locIncludeLayer3, onChange: (e) => setLocIncludeLayer3(e.target.checked) }),
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { children: t("studio.loc.optLayer3") })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("label", { className: "pcl-studioCheck", children: [
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("input", { type: "checkbox", checked: locUseAi && aiAvailable, disabled: !aiAvailable, onChange: (e) => setLocUseAi(e.target.checked) }),
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { children: t("studio.loc.optUseAi") })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("label", { className: "pcl-studioCheck", children: [
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("input", { type: "checkbox", checked: locAutoEnable, onChange: (e) => setLocAutoEnable(e.target.checked) }),
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { children: t("studio.loc.optAutoEnable") })
        ] })
      ] }),
      !aiAvailable ? /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "pcl-callout", children: [
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Icon, { name: "info", size: 16 }),
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { children: t("studio.loc.aiFallbackNote") })
      ] }) : null,
      locLoading ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(StudioSkeletonGrid, { count: 4 }) : null,
      !locLoading && locReport ? /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "pcl-locReport", children: [
        locReport.existingPack && locReport.alreadyLocalizedKeys > 0 ? /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: `pcl-callout ${locReport.missingKeys === 0 ? "pcl-callout--success" : ""}`, children: [
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Icon, { name: "check", size: 16 }),
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { children: locReport.missingKeys === 0 ? fill(t("studio.loc.allCoveredBanner"), {
            pack: locReport.existingPack.fileName,
            covered: locReport.alreadyLocalizedKeys.toLocaleString()
          }) : fill(t("studio.loc.existingPackBanner"), {
            pack: locReport.existingPack.fileName,
            covered: locReport.alreadyLocalizedKeys.toLocaleString(),
            pct: locReport.coveragePercent ?? 0,
            remaining: locReport.missingKeys.toLocaleString()
          }) })
        ] }) : null,
        /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "pcl-locStats", children: [
          /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "pcl-locStat", children: [
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { children: t("studio.loc.statMods") }),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("strong", { children: locReport.scannedMods })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "pcl-locStat", children: [
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { children: t("studio.loc.statNeedZh") }),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("strong", { children: locReport.modsWithMissing })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "pcl-locStat", children: [
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { children: t("studio.loc.statMissingKeys") }),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("strong", { children: locReport.missingKeys.toLocaleString() })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "pcl-locStat is-highlight", children: [
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { children: t("studio.loc.statTokens") }),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("strong", { children: (locUseAi && aiAvailable ? locReport.tokenEstimate.totalTokens : 0).toLocaleString() })
          ] })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "pcl-studioActionRow", children: [
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
            TokenBadge,
            {
              t,
              estimate: locUseAi && aiAvailable ? locReport.tokenEstimate : { willUseAi: false, inputTokens: 0, outputTokens: 0, totalTokens: 0 }
            }
          ),
          locReport.optimization?.savedPercent > 0 ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Pill, { tone: "success", children: fill(t("studio.loc.savedBadge"), {
            pct: locReport.optimization.savedPercent,
            naive: locReport.optimization.naiveTotalTokens.toLocaleString()
          }) }) : null
        ] }),
        locReport.optimization ? /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "pcl-locSavings", children: [
          locReport.optimization.naiveTotalTokens > 0 ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "pcl-locSavingsBar", "aria-hidden": "true", children: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "pcl-locSavingsFill", style: { width: `${locOptimizedRatio}%` } }) }) : null,
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { children: fill(t("studio.loc.savingsDetail"), {
            cache: locReport.optimization.cacheHits,
            glossary: locReport.optimization.glossaryHits,
            dedup: locReport.optimization.dedupSaved,
            unique: locReport.optimization.uniqueToTranslate
          }) })
        ] }) : null,
        locReport.topMods.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "pcl-studioPlanSection", children: [
          /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "pcl-studioSecHead", children: [
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("h4", { children: fill(t("studio.loc.modSelectTitle"), { selected: locSelectedMods.size, total: locReport.topMods.length }) }),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
              "button",
              {
                type: "button",
                className: "pcl-linkBtn",
                onClick: () => setLocSelectedMods(
                  locSelectedMods.size === locReport.topMods.length ? /* @__PURE__ */ new Set() : new Set(locReport.topMods.map((m) => m.fileName))
                ),
                children: locSelectedMods.size === locReport.topMods.length ? t("studio.clearAll") : t("studio.selectAll")
              }
            )
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "pcl-locModList", children: locReport.topMods.map((mod, idx) => {
            const pct = mod.totalKeys > 0 ? Math.max(0, Math.min(100, Math.round((mod.totalKeys - mod.missingKeys) / mod.totalKeys * 100))) : 0;
            const checked = locSelectedMods.has(mod.fileName);
            return /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("label", { className: `pcl-locModRow ${checked ? "is-checked" : ""}`, style: { "--stagger": `${Math.min(idx, 10) * 24}ms` }, children: [
              /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
                "input",
                {
                  type: "checkbox",
                  checked,
                  onChange: () => toggleSet(setLocSelectedMods, mod.fileName)
                }
              ),
              /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "pcl-locModInfo", children: [
                /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("code", { children: mod.fileName }),
                /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "pcl-locMiniBar", "aria-hidden": "true", children: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("i", { style: { width: `${pct}%` } }) })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("span", { className: "pcl-locModCount", children: [
                fill(t("studio.loc.modMissingCount"), { missing: mod.missingKeys, total: mod.totalKeys }),
                mod.hardcodedCount > 0 ? " · " + fill(t("studio.loc.hardcodedCount"), { n: mod.hardcodedCount }) : ""
              ] })
            ] }, mod.fileName);
          }) })
        ] }) : /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "pcl-callout", children: [
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Icon, { name: "check", size: 16 }),
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { children: t("studio.loc.allTranslated") })
        ] }),
        locReport.optimization?.totalCandidates > 0 ? /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "pcl-studioStickyBar", children: [
          /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "pcl-studioStickyMeta", children: [
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("strong", { children: fill(t("studio.loc.readySummary"), { n: locReport.optimization.totalCandidates }) }),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("small", { children: t("studio.safetyPill") })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
            "button",
            {
              type: "button",
              className: "pcl-button pcl-button--ink",
              disabled: busy || !target.valid || locReport.topMods.length > 0 && locSelectedMods.size === 0,
              onClick: () => void applyLocalize(),
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Icon, { name: "spark", size: 15 }),
                t("studio.loc.applyBtn")
              ]
            }
          )
        ] }) : null
      ] }) : null,
      /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "pcl-locLayers", children: [
        /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "pcl-locLayer", children: [
          /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "pcl-studioNavTop", children: [
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("strong", { children: t("studio.loc.layer1Title") }),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Pill, { tone: "success", children: t("studio.loc.layerSafe") })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("p", { children: t("studio.loc.layer1Desc") })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "pcl-locLayer", children: [
          /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "pcl-studioNavTop", children: [
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("strong", { children: t("studio.loc.layer2Title") }),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Pill, { tone: locReport?.layer2Detected?.ftbQuests || locReport?.layer2Detected?.kubeJs ? "success" : "neutral", children: locReport?.layer2Detected?.ftbQuests || locReport?.layer2Detected?.kubeJs ? t("studio.loc.detected") : t("studio.badge.ready") })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("p", { children: t("studio.loc.layer2Desc") })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "pcl-locLayer", children: [
          /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "pcl-studioNavTop", children: [
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("strong", { children: t("studio.loc.layer3Title") }),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Pill, { tone: locReport?.layer3Detected?.hardcodedStrings > 0 ? "warn" : "neutral", children: locReport?.layer3Detected?.hardcodedStrings > 0 ? fill(t("studio.loc.hardcodedCount"), { n: locReport.layer3Detected.hardcodedStrings }) : t("studio.badge.ready") })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("p", { children: t("studio.loc.layer3Desc") })
        ] })
      ] })
    ] }) }, "localize") : null
  ] });
}

// src/dialogs.jsx
var import_react5 = __toESM(require("react"), 1);
var import_jsx_runtime5 = require("react/jsx-runtime");
var ISOLATION_OPTIONS = [
  ["auto", "config.isolationAuto", "config.isolationAutoDesc"],
  ["isolated", "config.isolationIsolated", "config.isolationIsolatedDesc"],
  ["shared", "config.isolationShared", "config.isolationSharedDesc"]
];
function ConfigDialog({ t, settings, installations, sources = [], onClose, onSaved }) {
  const initialPath = settings.gameDir || installations.find((item) => item.exists && item.versionCount > 0)?.path || installations.find((item) => item.exists)?.path || installations[0]?.path || "";
  const [path, setPath] = import_react5.default.useState(initialPath);
  const [inspection, setInspection] = import_react5.default.useState(null);
  const [inspectedFor, setInspectedFor] = import_react5.default.useState("");
  const [inspecting, setInspecting] = import_react5.default.useState(false);
  const [inspectError, setInspectError] = import_react5.default.useState(null);
  const [foundInstallations, setFoundInstallations] = import_react5.default.useState(installations);
  const [scanning, setScanning] = import_react5.default.useState(false);
  const [picking, setPicking] = import_react5.default.useState(false);
  const [scanMessage, setScanMessage] = import_react5.default.useState(null);
  const [versionId, setVersionId] = import_react5.default.useState(settings.versionId ?? "");
  const [isolationMode, setIsolationMode] = import_react5.default.useState(settings.isolationMode);
  const [autoDependencies, setAutoDependencies] = import_react5.default.useState(settings.autoDependencies);
  const [allowBetaVersions, setAllowBetaVersions] = import_react5.default.useState(settings.allowBetaVersions);
  const [curseForgeMode, setCurseForgeMode] = import_react5.default.useState(settings.curseForgeMode ?? "auto");
  const [saving, setSaving] = import_react5.default.useState(false);
  const [saveError, setSaveError] = import_react5.default.useState(null);
  const titleId = import_react5.default.useId();
  async function runInspect(rawPath, preferVersion) {
    const value = String(rawPath ?? "").trim();
    if (!value) {
      setInspectError(t("config.pathRequired"));
      return;
    }
    setInspecting(true);
    setInspectError(null);
    try {
      const result = await api("/inspect", { method: "POST", body: { path: value } });
      setInspection(result);
      setInspectedFor(value);
      if (!result.valid) {
        setVersionId("");
        setInspectError(t("error.GAME_DIR_NOT_FOUND"));
        return;
      }
      if (result.valid && result.versions.length > 0) {
        const canKeep = preferVersion && result.versions.some((version) => version.id === preferVersion);
        setVersionId(canKeep ? preferVersion : result.versions[0].id);
      } else {
        setVersionId("");
      }
    } catch (error) {
      setInspection(null);
      setInspectedFor("");
      setInspectError(errorText(t, error));
    } finally {
      setInspecting(false);
    }
  }
  import_react5.default.useEffect(() => {
    if (initialPath) void runInspect(initialPath, settings.versionId);
  }, []);
  import_react5.default.useEffect(() => setFoundInstallations(installations), [installations]);
  async function pickFolder() {
    setPicking(true);
    setInspectError(null);
    try {
      const result = await api("/choose-directory", { method: "POST", body: {} });
      if (!result?.path) return;
      if (result.inspection) {
        setFoundInstallations((previous) => previous.some((item) => item.path === result.path) ? previous : [{ ...result.inspection, versionCount: result.inspection.versions?.length ?? 0 }, ...previous]);
      }
      setPath(result.path);
      await runInspect(result.path, settings.versionId);
    } catch (error) {
      setInspectError(errorText(t, error));
    } finally {
      setPicking(false);
    }
  }
  async function scanDisk() {
    setScanning(true);
    setInspectError(null);
    setScanMessage(null);
    try {
      const result = await api("/scan", { method: "POST", body: {} });
      const list = result.installations ?? [];
      if (list.length > 0) setFoundInstallations(list);
      setScanMessage(list.length > 0 ? fill(t("config.scanFound"), { count: list.length }) : t("config.scanNone"));
    } catch (error) {
      setInspectError(errorText(t, error));
    } finally {
      setScanning(false);
    }
  }
  const selectedVersion = inspection?.versions?.find((version) => version.id === versionId) ?? null;
  const curseForgeSource = sources.find((source) => source.id === "curseforge");
  const effectiveIsolation = selectedVersion ? isolationMode === "auto" ? selectedVersion.isolated : isolationMode === "isolated" : false;
  const dirtyPath = path.trim() !== inspectedFor;
  const canSave = Boolean(inspection?.valid && inspection.versions.length > 0 && selectedVersion && !dirtyPath && !inspecting && !saving);
  async function save() {
    if (!canSave) return;
    setSaving(true);
    setSaveError(null);
    try {
      const next = await api("/config", {
        method: "POST",
        body: {
          gameDir: path.trim(),
          versionId,
          isolationMode,
          autoDependencies,
          allowBetaVersions,
          curseForgeMode
        }
      });
      onSaved(next, "config.saved");
    } catch (error) {
      setSaveError(errorText(t, error));
    } finally {
      setSaving(false);
    }
  }
  async function disconnect() {
    setSaving(true);
    setSaveError(null);
    try {
      const next = await api("/config", { method: "POST", body: { gameDir: null } });
      onSaved(next, "config.disconnected");
    } catch (error) {
      setSaveError(errorText(t, error));
      setSaving(false);
    }
  }
  return /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)(Modal, { titleId, onClose, size: "lg", closeLabel: t("common.close"), closeDisabled: saving, children: [
    /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "pcl-modalBody", children: [
      /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("header", { className: "pcl-modalHead", children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("p", { className: "pcl-microEyebrow", children: t("config.eyebrow") }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("h2", { id: titleId, children: t("config.title") }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("p", { children: t("config.subtitle") })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "pcl-configLayout", children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "pcl-configAside", children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("h3", { className: "pcl-subLabel", children: t("config.discovered") }),
          foundInstallations.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("p", { className: "pcl-quietText", children: t("config.noDiscovered") }) : /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: "pcl-discoveredList", children: foundInstallations.slice(0, 8).map((item) => /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)(
            "button",
            {
              type: "button",
              className: `pcl-discoveredRow ${path.trim() === item.path ? "is-active" : ""}`,
              disabled: !item.exists || inspecting || saving,
              onClick: () => {
                setPath(item.path);
                void runInspect(item.path, settings.versionId);
              },
              title: item.path,
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "pcl-discoveredGlyph", children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "folder", size: 17 }) }),
                /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("span", { className: "pcl-discoveredCopy", children: [
                  /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("strong", { children: item.path.split(/[\\/]/).filter(Boolean).slice(-2).join(" / ") }),
                  /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("small", { children: item.path })
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "pcl-discoveredBadge", children: item.exists ? fill(t("config.versionCount"), { n: item.versionCount }) : "—" })
              ]
            },
            item.path
          )) }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "pcl-configTools", children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("button", { type: "button", className: "pcl-button pcl-button--outline pcl-button--sm", onClick: () => void pickFolder(), disabled: picking || scanning || saving, children: [
              picking ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Spinner, {}) : /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "folder", size: 15 }),
              picking ? t("config.picking") : t("config.pickFolder")
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("button", { type: "button", className: "pcl-button pcl-button--outline pcl-button--sm", onClick: () => void scanDisk(), disabled: picking || scanning || saving, children: [
              scanning ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Spinner, {}) : /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "search", size: 15 }),
              scanning ? t("config.scanning") : t("config.scanDisk")
            ] }),
            scanMessage ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("p", { className: "pcl-inlineHint", children: scanMessage }) : null
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("p", { className: "pcl-asideHint", children: t("config.manualHint") })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "pcl-configMain", children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("label", { className: "pcl-field", children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "pcl-fieldLabel", children: t("config.pathLabel") }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "pcl-inputWithButton", children: [
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
                "input",
                {
                  type: "text",
                  value: path,
                  onChange: (event) => setPath(event.target.value),
                  placeholder: t("config.pathPlaceholder"),
                  spellCheck: "false",
                  autoComplete: "off"
                }
              ),
              /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("button", { type: "button", className: "pcl-button pcl-button--outline", onClick: () => void runInspect(path, versionId || settings.versionId), disabled: inspecting || saving, children: [
                inspecting ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Spinner, {}) : /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "search", size: 16 }),
                inspecting ? t("config.inspecting") : t("config.inspect")
              ] })
            ] })
          ] }),
          inspectError ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("p", { className: "pcl-inlineError", role: "alert", children: inspectError }) : null,
          inspection?.valid && inspection.versions.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "pcl-callout pcl-callout--warn", children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "info", size: 17 }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { children: t("config.versionsEmpty") })
          ] }) : null,
          /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "pcl-field", children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("label", { className: "pcl-fieldLabel", htmlFor: "pcl-config-version", children: t("config.versionsLabel") }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "pcl-selectWrap", children: [
              /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)(
                "select",
                {
                  id: "pcl-config-version",
                  value: versionId,
                  onChange: (event) => setVersionId(event.target.value),
                  disabled: inspecting || !inspection?.valid || inspection.versions.length === 0,
                  children: [
                    !inspection?.valid || inspection.versions.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("option", { value: "", children: t("config.noVersionBadge") }) : null,
                    (inspection?.versions ?? []).map((version) => /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("option", { value: version.id, children: [
                      version.id,
                      " · MC ",
                      version.minecraftVersion,
                      " · ",
                      loaderLabel(version.loader)
                    ] }, `${version.dirName}-${version.id}`))
                  ]
                }
              ),
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "chevron", size: 16 })
            ] }),
            selectedVersion ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("p", { className: "pcl-fieldHint", children: [
              fill(t("config.versionHint"), {
                mc: selectedVersion.minecraftVersion,
                loader: loaderLabel(selectedVersion.loader),
                isolation: effectiveIsolation ? t("target.isolated") : t("target.shared")
              }),
              " · ",
              fill(t("config.writeHint"), { base: effectiveIsolation ? `versions/${selectedVersion.dirName}/` : ".minecraft/" })
            ] }) : null
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("fieldset", { className: "pcl-fieldset", children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("legend", { className: "pcl-fieldLabel", children: t("config.isolationLabel") }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: "pcl-radioCards", children: ISOLATION_OPTIONS.map(([value, labelKey, descKey]) => /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("label", { className: `pcl-radioCard ${isolationMode === value ? "is-active" : ""}`, children: [
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("input", { type: "radio", name: "pcl-isolation", value, checked: isolationMode === value, onChange: () => setIsolationMode(value) }),
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "pcl-radioDot", "aria-hidden": "true" }),
              /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("span", { className: "pcl-radioCopy", children: [
                /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("strong", { children: t(labelKey) }),
                /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("small", { children: t(descKey) })
              ] })
            ] }, value)) })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "pcl-toggleGroup", children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("h3", { className: "pcl-fieldLabel", children: t("config.togglesLabel") }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Switch, { t, checked: autoDependencies, onChange: setAutoDependencies, label: t("config.autoDeps"), description: t("config.autoDepsDesc") })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("fieldset", { className: "pcl-fieldset", children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("legend", { className: "pcl-fieldLabel", children: t("config.releaseChannelLabel") }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "pcl-radioCards pcl-radioCards--two", children: [
              /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("label", { className: `pcl-radioCard ${!allowBetaVersions ? "is-active" : ""}`, children: [
                /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("input", { type: "radio", name: "pcl-release-channel", value: "stable", checked: !allowBetaVersions, onChange: () => setAllowBetaVersions(false) }),
                /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "pcl-radioDot", "aria-hidden": "true" }),
                /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("span", { className: "pcl-radioCopy", children: [
                  /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("strong", { children: t("config.channelStable") }),
                  /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("small", { children: t("config.channelStableDesc") })
                ] })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("label", { className: `pcl-radioCard ${allowBetaVersions ? "is-active" : ""}`, children: [
                /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("input", { type: "radio", name: "pcl-release-channel", value: "prefer-beta", checked: allowBetaVersions, onChange: () => setAllowBetaVersions(true) }),
                /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "pcl-radioDot", "aria-hidden": "true" }),
                /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("span", { className: "pcl-radioCopy", children: [
                  /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("strong", { children: t("config.channelBeta") }),
                  /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("small", { children: t("config.channelBetaDesc") })
                ] })
              ] })
            ] })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "pcl-field", children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("label", { className: "pcl-fieldLabel", htmlFor: "pcl-config-source", children: t("config.sourceLabel") }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "pcl-selectWrap", children: [
              /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)(
                "select",
                {
                  id: "pcl-config-source",
                  value: curseForgeMode,
                  onChange: (event) => setCurseForgeMode(event.target.value),
                  disabled: saving,
                  children: [
                    /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("option", { value: "auto", children: t("config.sourceAuto") }),
                    /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("option", { value: "off", children: t("config.sourceOff") }),
                    /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("option", { value: "official", children: t("config.sourceOfficial") }),
                    /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("option", { value: "mcim", children: t("config.sourceMcim") })
                  ]
                }
              ),
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "chevron", size: 16 })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("p", { className: "pcl-fieldHint", children: t("config.sourceHint") }),
            curseForgeMode === "official" ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("p", { className: "pcl-fieldHint", children: t("config.sourceOfficialHint") }) : null,
            curseForgeMode === "mcim" ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("p", { className: "pcl-fieldHint", children: t("config.sourceMcimHint") }) : null,
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("p", { className: curseForgeSource?.enabled ? "pcl-fieldHint" : "pcl-inlineHint", children: curseForgeSource?.enabled ? fill(t("config.sourceActive"), { via: curseForgeSource.via ? ` · ${curseForgeSource.via}` : "" }) : t("config.sourceInactive") })
          ] }),
          !canSave && !saving && !inspecting ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("p", { className: "pcl-inlineHint", children: dirtyPath ? t("config.needInspect") : inspection?.valid && inspection.versions.length === 0 ? t("config.versionsEmpty") : !selectedVersion ? t("config.versionRequired") : t("config.saveDisabled") }) : null,
          saveError ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("p", { className: "pcl-inlineError", role: "alert", children: saveError }) : null
        ] })
      ] })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("footer", { className: "pcl-modalFooter pcl-modalFooter--split", children: [
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { children: settings.gameDir ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("button", { type: "button", className: "pcl-button pcl-button--dangerQuiet", onClick: () => void disconnect(), disabled: saving, children: t("config.disconnect") }) : null }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "pcl-modalActions", children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("button", { type: "button", className: "pcl-button pcl-button--quiet", onClick: onClose, disabled: saving, children: t("common.cancel") }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("button", { type: "button", className: "pcl-button pcl-button--ink", onClick: () => void save(), disabled: !canSave, children: [
          saving ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Spinner, {}) : /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "check", size: 16 }),
          saving ? t("config.saving") : t("config.save")
        ] })
      ] })
    ] })
  ] });
}
function GalleryStrip({ urls }) {
  const [failed, setFailed] = import_react5.default.useState(() => /* @__PURE__ */ new Set());
  const visible = urls.filter((url) => !failed.has(url)).slice(0, 2);
  if (visible.length === 0) return null;
  return /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: `pcl-gallery ${visible.length === 1 ? "is-single" : ""}`, children: visible.map((url) => /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("img", { src: proxyImage(url), alt: "", loading: "lazy", onError: () => setFailed((previous) => new Set(previous).add(url)) }, url)) });
}
function DetailDialog({ t, lang, target, projectId, kind, seed, installedEntry = null, aiAvailable = false, onClose, onPlan }) {
  const [detail, setDetail] = import_react5.default.useState(null);
  const [loading, setLoading] = import_react5.default.useState(true);
  const [error, setError] = import_react5.default.useState(null);
  const [selectedVersionId, setSelectedVersionId] = import_react5.default.useState(null);
  const [versionLimit, setVersionLimit] = import_react5.default.useState(6);
  const [planning, setPlanning] = import_react5.default.useState(false);
  const [planError, setPlanError] = import_react5.default.useState(null);
  const [withRecommendations, setWithRecommendations] = import_react5.default.useState(true);
  const [translation, setTranslation] = import_react5.default.useState(null);
  const [translationBusy, setTranslationBusy] = import_react5.default.useState(false);
  const [translationError, setTranslationError] = import_react5.default.useState(null);
  const translationEpoch = import_react5.default.useRef(0);
  const detailAbortRef = import_react5.default.useRef(null);
  const titleId = import_react5.default.useId();
  const versionGroup = import_react5.default.useId();
  const load = import_react5.default.useCallback(async () => {
    detailAbortRef.current?.abort();
    const controller = new AbortController();
    detailAbortRef.current = controller;
    const requestEpoch = ++translationEpoch.current;
    setLoading(true);
    setError(null);
    try {
      const result = await api("/project", { method: "POST", body: { projectId }, signal: controller.signal });
      if (controller.signal.aborted || requestEpoch !== translationEpoch.current) return;
      setDetail(result);
      setVersionLimit(6);
      setSelectedVersionId(result.target.valid ? result.suggestedVersionId : null);
      setPlanError(null);
      setTranslation(null);
      setTranslationError(null);
      if (lang === "zh" && aiAvailable) {
        setTranslationBusy(true);
        api("/translate", { method: "POST", body: { projectId }, signal: controller.signal }).then((translated) => {
          if (controller.signal.aborted || requestEpoch !== translationEpoch.current) return;
          if (translated?.translated) setTranslation(translated);
        }).catch((cause) => {
          if (cause?.name === "AbortError" || controller.signal.aborted) return;
          if (requestEpoch === translationEpoch.current) setTranslationError(cause?.message || String(cause));
        }).finally(() => {
          if (!controller.signal.aborted && requestEpoch === translationEpoch.current) setTranslationBusy(false);
        });
      } else {
        setTranslationBusy(false);
      }
    } catch (cause) {
      if (cause?.name === "AbortError" || controller.signal.aborted || requestEpoch !== translationEpoch.current) return;
      setError(errorText(t, cause));
    } finally {
      if (!controller.signal.aborted && requestEpoch === translationEpoch.current) setLoading(false);
    }
  }, [projectId, lang, aiAvailable]);
  import_react5.default.useEffect(() => {
    void load();
    return () => detailAbortRef.current?.abort();
  }, [load]);
  async function planSelected() {
    if (!detail || !selectedVersionId) return;
    setPlanning(true);
    setPlanError(null);
    try {
      const plan = await api("/plan", {
        method: "POST",
        body: {
          projectId: detail.project.id,
          kind: detail.kind,
          versionId: selectedVersionId,
          withRecommendations: detail.kind === "mod" ? withRecommendations : false
        }
      });
      onPlan(plan);
    } catch (cause) {
      setPlanError(errorText(t, cause));
    } finally {
      setPlanning(false);
    }
  }
  const project = detail?.project;
  const versions = detail?.versions ?? [];
  const selectedVersion = versions.find((version) => version.id === selectedVersionId) ?? null;
  const canInstall = Boolean(detail?.target?.valid && selectedVersion && selectedVersion.compatible);
  const translatedActive = Boolean(translation?.translated);
  const shownDescription = translatedActive && translation.descriptionZh ? translation.descriptionZh : project?.description ?? "";
  const shownBody = translatedActive && translation.bodyZh ? translation.bodyZh : project?.body ?? "";
  return /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Modal, { titleId, onClose, size: "lg", closeLabel: t("common.close"), closeDisabled: planning, children: loading ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "pcl-modalLoading", role: "status", children: [
    /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("h2", { id: titleId, className: "pcl-srOnly", children: seed?.title ?? t("detail.eyebrow") }),
    /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Spinner, { label: t("common.loading") }),
    /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("p", { children: t("common.loading") })
  ] }) : error || !detail ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "pcl-modalLoading", children: [
    /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("h2", { id: titleId, className: "pcl-srOnly", children: seed?.title ?? t("detail.eyebrow") }),
    /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(ErrorPanel, { title: t("search.errorTitle"), message: error, retryLabel: t("common.retry"), onRetry: () => void load() }),
    /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("button", { type: "button", className: "pcl-button pcl-button--quiet", onClick: onClose, children: t("common.close") })
  ] }) : /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)(import_jsx_runtime5.Fragment, { children: [
    /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "pcl-modalBody", children: [
      /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("header", { className: "pcl-detailHead", children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("p", { className: "pcl-microEyebrow", children: t("detail.eyebrow") }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "pcl-detailTitleRow", children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(ProjectIcon, { title: project.title, iconUrl: project.iconUrl, kind: detail.kind, size: "lg" }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("h2", { id: titleId, children: project.title }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("p", { className: "pcl-detailByline", children: [
              seed?.author ? fill(t("detail.by"), { author: seed.author }) : project.slug,
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "pcl-dotSeparator", "aria-hidden": "true", children: "·" }),
              t(`kind.${detail.kind}`)
            ] })
          ] })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("p", { className: "pcl-detailDesc", children: shownDescription }),
        lang === "zh" && (translationBusy || translatedActive) ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("p", { className: `pcl-aiTranslated ${translationBusy ? "is-busy" : ""}`, children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "spark", size: 12 }),
          translationBusy ? t("detail.translating") : fill(t("detail.aiTranslatedNote"), { source: project.sourceLabel })
        ] }) : null,
        lang === "zh" && translationError ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("p", { className: "pcl-aiTranslated is-error", children: fill(t("detail.translateError"), { message: translationError }) }) : null,
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "pcl-detailBadges", children: [
          installedEntry ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)(Pill, { tone: "success", children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "check", size: 12 }),
            fill(t("detail.installedAs"), { version: installedEntry.versionNumber ?? installedEntry.versionName ?? "—" })
          ] }) : null,
          project.categories.slice(0, 6).map((category) => /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "pcl-tag", children: category }, category)),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("span", { className: "pcl-detailStat", children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "download", size: 14 }),
            formatNumber(project.downloads)
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("span", { className: "pcl-detailStat", children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "spark", size: 14 }),
            formatNumber(project.followers)
          ] })
        ] })
      ] }),
      project.gallery?.length ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(GalleryStrip, { urls: project.gallery }) : null,
      shownBody ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("section", { className: "pcl-detailAbout", children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "pcl-detailAboutHead", children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("h3", { className: "pcl-subLabel", children: t("detail.about") }),
          translatedActive ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("span", { className: "pcl-translatedTag", children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "spark", size: 12 }),
            t("detail.aiTranslated")
          ] }) : null
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("p", { children: shownBody })
      ] }) : null,
      /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("section", { className: "pcl-versionSection", children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "pcl-versionHead", children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("h3", { className: "pcl-subLabel", children: t("detail.versions") }),
          detail.target.valid ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("span", { className: "pcl-filterChip", children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "pcl-liveDot is-on", "aria-hidden": "true" }),
            detail.target.minecraftVersion,
            " · ",
            loaderLabel(detail.target.loader)
          ] }) : null
        ] }),
        versions.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "pcl-callout pcl-callout--warn", children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "info", size: 17 }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { children: t("detail.noVersions") })
        ] }) : /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "pcl-versionList", role: "radiogroup", "aria-labelledby": `${versionGroup}-label`, children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { id: `${versionGroup}-label`, className: "pcl-srOnly", children: t("detail.versions") }),
          versions.slice(0, versionLimit).map((version) => {
            const disabled = Boolean(detail.target.valid && !version.compatible);
            const checked = selectedVersionId === version.id;
            const primaryFile = version.files.find((file) => file.primary) ?? version.files[0];
            return /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("label", { className: `pcl-versionRow ${checked ? "is-selected" : ""} ${disabled ? "is-disabled" : ""}`, children: [
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
                "input",
                {
                  type: "radio",
                  name: `pcl-version-${versionGroup}`,
                  value: version.id,
                  checked,
                  disabled,
                  onChange: () => setSelectedVersionId(version.id)
                }
              ),
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "pcl-radioDot", "aria-hidden": "true" }),
              /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("span", { className: "pcl-versionMain", children: [
                /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("span", { className: "pcl-versionTitleLine", children: [
                  /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("strong", { children: version.versionNumber ?? version.name }),
                  /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Pill, { tone: version.versionType === "release" ? "success" : "warn", children: channelLabel(t, version.versionType) }),
                  detail.target.valid && version.compatible ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Pill, { tone: "neutral", children: t("detail.compatible") }) : null
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("span", { className: "pcl-versionMeta", children: [
                  version.gameVersions.slice(0, 3).join(", "),
                  version.gameVersions.length > 3 ? ` +${version.gameVersions.length - 3}` : "",
                  /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { children: "·" }),
                  version.loaders.map(loaderLabel).join(", "),
                  version.datePublished ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)(import_jsx_runtime5.Fragment, { children: [
                    /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { children: "·" }),
                    formatDate(version.datePublished, lang)
                  ] }) : null
                ] })
              ] }),
              primaryFile ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "pcl-versionSize", children: formatBytes(primaryFile.size) }) : null
            ] }, version.id);
          })
        ] }),
        versions.length > versionLimit ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("button", { type: "button", className: "pcl-textButton", onClick: () => setVersionLimit((limit) => limit + 12), children: fill(t("detail.showMoreVersions"), { n: versions.length - versionLimit }) }) : null
      ] }),
      detail.kind === "mod" ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("label", { className: "pcl-recommendToggle", children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
          "input",
          {
            type: "checkbox",
            checked: withRecommendations,
            onChange: (event) => setWithRecommendations(event.target.checked),
            disabled: planning
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "pcl-checkBox", "aria-hidden": "true", children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "check", size: 13 }) }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("span", { className: "pcl-recommendCopy", children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("strong", { children: t("detail.recommendTitle") }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("small", { children: aiAvailable ? t("detail.recommendDesc") : t("detail.recommendDescLocal") })
        ] })
      ] }) : null
    ] }),
    planError ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "pcl-modalErrorBar", role: "alert", children: [
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "warning", size: 15 }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { children: planError })
    ] }) : null,
    /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("footer", { className: "pcl-modalFooter pcl-modalFooter--split", children: [
      safeExternalUrl(project.webpageUrl) ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("a", { className: "pcl-textLink", href: safeExternalUrl(project.webpageUrl), target: "_blank", rel: "noreferrer noopener", children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "external", size: 14 }),
        t("detail.open")
      ] }) : /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", {}),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "pcl-modalActions", children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("button", { type: "button", className: "pcl-button pcl-button--quiet", onClick: onClose, children: t("common.cancel") }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("button", { type: "button", className: "pcl-button pcl-button--ink", onClick: () => void planSelected(), disabled: !canInstall || planning, children: [
          planning ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Spinner, {}) : /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "download", size: 16 }),
          planning ? t("detail.planning") : installedEntry && selectedVersionId === installedEntry.versionId ? t("detail.reinstall") : detail.kind === "mod" && withRecommendations ? t("detail.planWithRecs") : t("detail.installSelected")
        ] })
      ] })
    ] }),
    !canInstall && !planning ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("p", { className: "pcl-modalFootnote", children: t("detail.requiresTarget") }) : null
  ] }) });
}
function PlanDialog({ t, lang = "zh", plan, onClose, onConfirm, submitting }) {
  const titleId = import_react5.default.useId();
  const nodeCount = plan.downloadCount ?? plan.nodes.length;
  const packNode = plan.isPack ? plan.nodes[0] : null;
  const dependencyCount = plan.nodes.filter((node) => node.role === "dependency").length;
  const optionalCount = plan.nodes.filter((node) => node.role === "optional").length;
  const recommendedCount = plan.nodes.filter((node) => node.role === "recommended").length;
  const nodeTitles = new Map(plan.nodes.map((node) => [node.projectId, node.projectTitle]));
  const recommendations = plan.recommendations ?? null;
  return /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)(Modal, { titleId, onClose, size: "lg", closeLabel: t("plan.close"), closeDisabled: submitting, children: [
    /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "pcl-modalBody", children: [
      /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("header", { className: "pcl-modalHead", children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("p", { className: "pcl-microEyebrow", children: t("plan.eyebrow") }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("h2", { id: titleId, children: t("plan.title") }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("p", { children: t("plan.subtitle") })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "pcl-planSummary", children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "pcl-planProject", children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(ProjectIcon, { title: plan.project.title, iconUrl: plan.project.iconUrl, kind: plan.kind, size: "md" }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("strong", { children: plan.project.title }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { children: plan.version.versionNumber ?? plan.version.name })
          ] })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "pcl-planNumbers", children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("strong", { children: fill(t("plan.summary"), { count: nodeCount, size: formatBytes(plan.totalBytes) }) }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { children: fill(t("plan.target"), { mc: plan.target.minecraftVersion, loader: loaderLabel(plan.target.loader) }) })
        ] })
      ] }),
      packNode ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "pcl-callout pcl-callout--pack", children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "pcl-calloutGlyph", children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "archive", size: 19 }) }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("strong", { children: t("plan.packTitle") }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("p", { children: fill(t("plan.packBody"), { packId: packNode.packId, source: packNode.packProfileFrom }) }),
          plan.packFileCount > 0 ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("p", { children: fill(t("plan.packFiles"), { count: plan.packFileCount, size: formatBytes(plan.packTotalBytes ?? 0) }) }) : null,
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("p", { children: t("plan.packKeep") })
        ] })
      ] }) : null,
      !plan.isPack ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "pcl-planRelations", "aria-label": t("plan.relationsLabel"), children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "pcl-relationRoot", children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { children: t("plan.relationRoot") }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("strong", { children: plan.project.title })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "pcl-relationArrow", "aria-hidden": "true", children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "arrow", size: 15 }) }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "pcl-relationChips", children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("span", { className: "pcl-relationChip is-required", children: [
            t("plan.dependency"),
            " ",
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("b", { children: dependencyCount })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("span", { className: "pcl-relationChip is-optional", children: [
            t("plan.role.optional"),
            " ",
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("b", { children: optionalCount })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("span", { className: "pcl-relationChip is-ai", children: [
            t("plan.role.recommended"),
            " ",
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("b", { children: recommendedCount })
          ] })
        ] })
      ] }) : null,
      recommendations ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: `pcl-aiCallout is-${recommendations.aiMode ?? "off"}`, children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "pcl-aiCalloutGlyph", children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "spark", size: 16 }) }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("strong", { children: t("plan.aiTitle") }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("p", { children: fill(t("plan.aiSummary"), { optional: recommendations.optionalCount ?? optionalCount, recommended: recommendations.pickedCount ?? recommendedCount }) }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("small", { children: recommendations.aiMode === "llm" ? t("plan.aiLlm") : recommendations.aiError || recommendations.aiUnavailable ? t("plan.aiOffline") : t("plan.aiEmpty") }),
          recommendations.aiError ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("p", { className: "pcl-aiError", children: fill(t("ai.fallback"), { message: recommendations.aiError }) }) : null,
          recommendations.exclusions?.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("details", { className: "pcl-aiDetails", children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("summary", { children: fill(t("plan.excludedTitle"), { n: recommendations.exclusions.length }) }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("ul", { children: recommendations.exclusions.map((item) => /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("li", { children: [
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("strong", { children: item.title }),
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { children: lang === "zh" ? item.reasonZh : item.reasonEn }),
              (item.evidenceUrls ?? []).map((url) => {
                const safeUrl = safeExternalUrl(url);
                if (!safeUrl) return null;
                let host = safeUrl;
                try {
                  host = new URL(safeUrl).hostname;
                } catch {
                }
                return /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("a", { href: safeUrl, target: "_blank", rel: "noreferrer noopener", children: host || t("plan.evidenceLink") }, safeUrl);
              })
            ] }, item.id)) })
          ] }) : null,
          recommendations.webEvidence?.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("details", { className: "pcl-aiDetails", children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("summary", { children: fill(t("plan.webEvidenceTitle"), { n: recommendations.webEvidence.length }) }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("ul", { children: recommendations.webEvidence.map((item, index) => /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("li", { children: [
              safeExternalUrl(item.url) ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("a", { href: safeExternalUrl(item.url), target: "_blank", rel: "noreferrer noopener", children: item.title || item.url }) : /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { children: item.title || item.url }),
              item.snippet ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { children: item.snippet }) : null
            ] }, `${item.url}-${index}`)) }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("p", { className: "pcl-aiNote", children: t("plan.webEvidenceNote") })
          ] }) : null
        ] })
      ] }) : null,
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: "pcl-planNodes", children: plan.nodes.map((node, index) => {
        const role = node.role ?? "root";
        const roleLabel = role === "root" ? t("plan.primary") : role === "dependency" ? t("plan.dependency") : t(`plan.role.${role}`);
        const roleTone = role === "root" ? "success" : role === "recommended" ? "ai" : "neutral";
        const parentTitle = node.dependencyFor ? nodeTitles.get(node.dependencyFor) : null;
        const reason = lang === "zh" ? node.reasonZh || node.reasonEn : node.reasonEn || node.reasonZh;
        return /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("article", { className: `pcl-planNode pcl-kind-${node.kind} ${role === "recommended" ? "is-ai" : ""}`, children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "pcl-planIndex", children: String(index + 1).padStart(2, "0") }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "pcl-planNodeMain", children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "pcl-planTitleLine", children: [
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Pill, { tone: roleTone, children: roleLabel }),
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("strong", { children: node.projectTitle }),
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "pcl-planVersion", children: node.versionNumber ?? node.versionName })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("code", { className: "pcl-pathCode", children: node.relativePath }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "pcl-planNodeMeta", children: [
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { children: node.fileName }),
              node.fileSize ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { children: formatBytes(node.fileSize) }) : null,
              role === "dependency" && parentTitle ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { children: fill(t("plan.requiredFor"), { title: parentTitle }) }) : null,
              node.replacesInstalled ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Pill, { tone: "neutral", children: t("plan.fileReplaces") }) : null
            ] }),
            reason ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("p", { className: `pcl-planReason ${role === "recommended" ? "is-ai" : ""}`, children: [
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: role === "recommended" ? "spark" : "info", size: 13 }),
              reason
            ] }) : null,
            node.conflict ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("p", { className: "pcl-planWarn", children: [
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "warning", size: 14 }),
              t("plan.conflict")
            ] }) : null
          ] })
        ] }, `${node.versionId}-${node.relativePath}`);
      }) }),
      plan.skipped?.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "pcl-planSkipped", children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("h3", { className: "pcl-subLabel", children: t("plan.skippedHeading") }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("ul", { children: plan.skipped.map((item) => /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("li", { children: fill(t("plan.skip"), { name: item.title ?? item.projectId }) }, `${item.projectId}-${item.reason}`)) })
      ] }) : null,
      plan.warnings?.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("ul", { className: "pcl-warningList pcl-warningList--tight", children: plan.warnings.map((warning, index) => {
        const key = `warning.${warning.code}`;
        const translated = t(key);
        return /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("li", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "warning", size: 15 }),
          translated !== key ? translated : warning.message
        ] }, index);
      }) }) : null,
      /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "pcl-planNotes", children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("p", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "shield", size: 15 }),
          t("plan.note")
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("p", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "info", size: 15 }),
          t("plan.installHint")
        ] })
      ] })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("footer", { className: "pcl-modalFooter", children: /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "pcl-modalActions pcl-modalActions--right", children: [
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("button", { type: "button", className: "pcl-button pcl-button--quiet", onClick: onClose, disabled: submitting, children: t("plan.cancel") }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("button", { type: "button", className: "pcl-button pcl-button--ink", onClick: () => onConfirm(plan), disabled: submitting, children: [
        submitting ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Spinner, {}) : /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "download", size: 16 }),
        submitting ? t("plan.submitting") : t("plan.confirm")
      ] })
    ] }) })
  ] });
}
function ConfirmDialog({ t, title, body, confirmLabel, onCancel, onConfirm, busy = false, tone = "danger", lines = [] }) {
  const titleId = import_react5.default.useId();
  return /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)(Modal, { titleId, onClose: onCancel, size: "sm", closeLabel: t("common.close"), closeDisabled: busy, children: [
    /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "pcl-modalBody pcl-confirmBody", children: [
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: `pcl-confirmGlyph pcl-confirmGlyph--${tone}`, "aria-hidden": "true", children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: tone === "danger" ? "warning" : "download", size: 22 }) }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("h2", { id: titleId, children: title }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("p", { children: body }),
      lines.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("ul", { className: "pcl-confirmList", children: lines.map((line, index) => /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("li", { children: line }, index)) }) : null
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("footer", { className: "pcl-modalFooter", children: /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "pcl-modalActions pcl-modalActions--right", children: [
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("button", { type: "button", className: "pcl-button pcl-button--quiet", onClick: onCancel, disabled: busy, children: t("common.cancel") }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("button", { type: "button", className: `pcl-button ${tone === "danger" ? "pcl-button--danger" : "pcl-button--ink"}`, onClick: onConfirm, disabled: busy, children: [
        busy ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Spinner, {}) : null,
        confirmLabel
      ] })
    ] }) })
  ] });
}
function githubBindingFingerprint(binding) {
  return JSON.stringify({
    owner: String(binding?.owner ?? "").trim(),
    repo: String(binding?.repo ?? "").trim(),
    assetGlob: String(binding?.assetGlob ?? "*.jar").trim() || "*.jar",
    versionPrefix: String(binding?.versionPrefix ?? "").trim(),
    includePrerelease: Boolean(binding?.includePrerelease)
  });
}
function GitHubBindingDialog({ t, entry, onClose, onSaved }) {
  const existing = entry?.externalSource ?? null;
  const [owner, setOwner] = import_react5.default.useState(existing?.owner ?? "");
  const [repo, setRepo] = import_react5.default.useState(existing?.repo ?? "");
  const [assetGlob, setAssetGlob] = import_react5.default.useState(existing?.assetGlob ?? "*.jar");
  const [versionPrefix, setVersionPrefix] = import_react5.default.useState(existing?.versionPrefix ?? "");
  const [includePrerelease, setIncludePrerelease] = import_react5.default.useState(Boolean(existing?.includePrerelease));
  const [previewing, setPreviewing] = import_react5.default.useState(false);
  const [bindingBusy, setBindingBusy] = import_react5.default.useState(false);
  const [unbinding, setUnbinding] = import_react5.default.useState(false);
  const [aiMatching, setAiMatching] = import_react5.default.useState(false);
  const [aiMatch, setAiMatch] = import_react5.default.useState(null);
  const [preview, setPreview] = import_react5.default.useState(null);
  const [previewFingerprint, setPreviewFingerprint] = import_react5.default.useState("");
  const [error, setError] = import_react5.default.useState(null);
  const mountedRef = import_react5.default.useRef(true);
  import_react5.default.useEffect(() => () => {
    mountedRef.current = false;
  }, []);
  const titleId = import_react5.default.useId();
  const currentFingerprint = githubBindingFingerprint({
    owner: owner.trim(),
    repo: repo.trim(),
    assetGlob: assetGlob.trim() || "*.jar",
    versionPrefix: versionPrefix.trim(),
    includePrerelease: Boolean(includePrerelease)
  });
  const previewIsFresh = Boolean(preview && previewFingerprint === currentFingerprint);
  const canConfirm = Boolean(
    previewIsFresh && preview.candidates?.length > 0 && (preview.ambiguous?.length ?? 0) === 0 && !previewing && !bindingBusy && !unbinding && !aiMatching
  );
  function buildPayload() {
    return {
      entryId: entry.id,
      binding: {
        owner: owner.trim(),
        repo: repo.trim(),
        assetGlob: assetGlob.trim() || "*.jar",
        versionPrefix: versionPrefix.trim(),
        includePrerelease: Boolean(includePrerelease)
      }
    };
  }
  async function runPreview(event) {
    event?.preventDefault?.();
    if (previewing || bindingBusy || unbinding || aiMatching || !owner.trim() || !repo.trim()) return;
    const requestedFingerprint = currentFingerprint;
    setError(null);
    setAiMatch(null);
    setPreviewing(true);
    try {
      const result = await api("/github/preview", { method: "POST", body: buildPayload() });
      if (!mountedRef.current) return;
      setPreview(result);
      setPreviewFingerprint(requestedFingerprint);
    } catch (err) {
      if (!mountedRef.current) return;
      setPreview(null);
      setPreviewFingerprint("");
      setError(errorText(t, err));
    } finally {
      if (mountedRef.current) setPreviewing(false);
    }
  }
  async function runAiMatch() {
    if (aiMatching || busy) return;
    setError(null);
    setAiMatch(null);
    setAiMatching(true);
    try {
      const result = await api("/github/ai-match", { method: "POST", body: { entryId: entry.id } });
      if (!mountedRef.current) return;
      const binding = result.binding ?? {};
      setOwner(binding.owner ?? "");
      setRepo(binding.repo ?? "");
      setAssetGlob(binding.assetGlob ?? "*.jar");
      setVersionPrefix(binding.versionPrefix ?? "");
      setIncludePrerelease(Boolean(binding.includePrerelease));
      setPreview(result);
      setPreviewFingerprint(githubBindingFingerprint(binding));
      setAiMatch(result);
    } catch (err) {
      if (!mountedRef.current) return;
      setError(errorText(t, err));
    } finally {
      if (mountedRef.current) setAiMatching(false);
    }
  }
  async function confirmBind() {
    if (!canConfirm) return;
    setError(null);
    setBindingBusy(true);
    try {
      const result = await api("/github/bind", { method: "POST", body: buildPayload() });
      if (!mountedRef.current) return;
      onSaved?.("bound", result);
    } catch (err) {
      if (!mountedRef.current) return;
      setError(errorText(t, err));
    } finally {
      if (mountedRef.current) setBindingBusy(false);
    }
  }
  async function runUnbind() {
    if (!existing || busy) return;
    setError(null);
    setUnbinding(true);
    try {
      const result = await api("/github/unbind", { method: "POST", body: { entryId: entry.id } });
      if (!mountedRef.current) return;
      onSaved?.("unbound", result);
    } catch (err) {
      if (!mountedRef.current) return;
      setError(errorText(t, err));
    } finally {
      if (mountedRef.current) setUnbinding(false);
    }
  }
  function renderIntegrityPill(integrity) {
    const status = integrity?.integrityStatus ?? "unverified-upstream-hash";
    if (status === "github-digest") {
      return /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Pill, { tone: "success", children: fill(t("github.hashDigest"), { algo: String(integrity.algorithm || "sha256").toUpperCase() }) });
    }
    if (status === "sidecar-sha256" || status === "sidecar-sha1") {
      return /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Pill, { tone: "neutral", children: fill(t("github.hashSidecar"), { algo: String(integrity.algorithm || "sha256").toUpperCase() }) });
    }
    return /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Pill, { tone: "warn", children: t("github.hashUnverified") });
  }
  const busy = previewing || bindingBusy || unbinding || aiMatching;
  return /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)(Modal, { titleId, onClose, size: "md", closeLabel: t("common.close"), closeDisabled: busy, children: [
    /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "pcl-modalBody", children: [
      /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("header", { className: "pcl-modalHead", children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("p", { className: "pcl-microEyebrow", children: t("github.eyebrow") }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("h2", { id: titleId, children: t("github.title") }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("p", { children: [
          entry?.title,
          " · ",
          t("github.subtitle")
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("form", { className: "pcl-githubForm", onSubmit: runPreview, children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "pcl-githubPreviewRow", children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("button", { type: "button", className: "pcl-button pcl-button--outline", onClick: () => void runAiMatch(), disabled: busy, children: [
            aiMatching ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Spinner, {}) : /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "spark", size: 15 }),
            aiMatching ? t("github.aiMatching") : t("github.aiMatch")
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "pcl-inlineHint", children: aiMatching ? t("github.aiMatchingHint") : t("github.aiMatchHint") })
        ] }),
        aiMatch && previewIsFresh ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("p", { className: "pcl-inlineHint", role: "status", children: fill(t("github.aiMatched"), {
          confidence: t(`github.aiConfidence.${aiMatch.confidence ?? "low"}`),
          reason: aiMatch.reason ?? ""
        }) }) : null,
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "pcl-githubGrid", children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("label", { className: "pcl-field", children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "pcl-fieldLabel", children: t("github.ownerLabel") }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
              "input",
              {
                type: "text",
                value: owner,
                onChange: (e) => setOwner(e.target.value),
                placeholder: t("github.ownerPlaceholder"),
                spellCheck: "false",
                autoComplete: "off",
                disabled: busy
              }
            )
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("label", { className: "pcl-field", children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "pcl-fieldLabel", children: t("github.repoLabel") }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
              "input",
              {
                type: "text",
                value: repo,
                onChange: (e) => setRepo(e.target.value),
                placeholder: t("github.repoPlaceholder"),
                spellCheck: "false",
                autoComplete: "off",
                disabled: busy
              }
            )
          ] })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "pcl-githubGrid", children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("label", { className: "pcl-field", children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "pcl-fieldLabel", children: t("github.globLabel") }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
              "input",
              {
                type: "text",
                value: assetGlob,
                onChange: (e) => setAssetGlob(e.target.value),
                placeholder: t("github.globPlaceholder"),
                spellCheck: "false",
                autoComplete: "off",
                disabled: busy
              }
            )
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("label", { className: "pcl-field", children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "pcl-fieldLabel", children: t("github.prefixLabel") }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
              "input",
              {
                type: "text",
                value: versionPrefix,
                onChange: (e) => setVersionPrefix(e.target.value),
                placeholder: t("github.prefixPlaceholder"),
                spellCheck: "false",
                autoComplete: "off",
                disabled: busy
              }
            )
          ] })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
          Switch,
          {
            checked: includePrerelease,
            onChange: setIncludePrerelease,
            label: t("github.prereleaseLabel"),
            desc: t("github.prereleaseDesc"),
            disabled: busy
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "pcl-githubPreviewRow", children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("button", { type: "submit", className: "pcl-button pcl-button--outline", disabled: busy || !owner.trim() || !repo.trim(), children: [
            previewing ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Spinner, {}) : /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "search", size: 15 }),
            previewing ? t("github.previewing") : t("github.preview")
          ] }),
          !previewIsFresh ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "pcl-inlineHint", children: t("github.previewRequired") }) : null
        ] })
      ] }),
      error ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("p", { className: "pcl-inlineError", role: "alert", children: error }) : null,
      previewIsFresh ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "pcl-githubPreviewBox", children: [
        preview.currentModIds?.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("p", { className: "pcl-githubModIds", children: fill(t("github.currentModIds"), { ids: preview.currentModIds.join(", ") }) }) : null,
        preview.ambiguous?.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "pcl-callout pcl-callout--warn", role: "alert", children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "warning", size: 16 }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("strong", { children: fill(t("github.ambiguousTitle"), { count: preview.ambiguous.length }) }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("p", { children: t("github.ambiguousHint") }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("ul", { className: "pcl-githubAmbiguousList", children: preview.ambiguous.slice(0, 5).map((item) => /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("li", { children: [
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("code", { children: item.tag }),
              ": ",
              (item.matchedAssets ?? []).join(", ")
            ] }, item.tag)) })
          ] })
        ] }) : null,
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: "pcl-githubCandidatesHead", children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("strong", { children: fill(t("github.candidatesTitle"), { count: preview.candidates?.length ?? 0 }) }) }),
        (preview.candidates?.length ?? 0) === 0 ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("p", { className: "pcl-quietText", children: t("github.noCandidates") }) : /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("ul", { className: "pcl-githubCandidates", children: preview.candidates.slice(0, 6).map((cand) => /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("li", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "pcl-githubCandTop", children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("strong", { children: cand.versionNumber }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("code", { children: cand.fileName })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "pcl-githubCandBadges", children: [
            cand.prerelease ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Pill, { tone: "warn", children: t("github.prereleaseBadge") }) : null,
            renderIntegrityPill(cand.integrity)
          ] })
        ] }, cand.releaseId)) })
      ] }) : null
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("footer", { className: "pcl-modalFooter", children: [
      existing ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("button", { type: "button", className: "pcl-button pcl-button--dangerQuiet", onClick: () => void runUnbind(), disabled: busy, children: [
        unbinding ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Spinner, {}) : /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "trash", size: 15 }),
        unbinding ? t("github.unbinding") : t("github.unbind")
      ] }) : /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", {}),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "pcl-modalActions", children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("button", { type: "button", className: "pcl-button pcl-button--quiet", onClick: onClose, disabled: busy, children: t("common.cancel") }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("button", { type: "button", className: "pcl-button pcl-button--ink", onClick: () => void confirmBind(), disabled: !canConfirm, children: [
          bindingBusy ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Spinner, {}) : /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "check", size: 15 }),
          bindingBusy ? t("github.binding") : t("github.confirmBind")
        ] })
      ] })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("p", { className: "pcl-modalFootnote", children: t("github.noticeNoInstall") })
  ] });
}

// src/client.jsx
var import_jsx_runtime6 = require("react/jsx-runtime");
var STYLE_ID = "dsh-pclbox-style";
var EMPTY_SEARCH = {
  loading: false,
  error: null,
  hits: [],
  total: 0,
  offset: 0,
  limit: 18,
  hasMore: false,
  queryPlan: null,
  normalizedQuery: "",
  sourcesUsed: [],
  sourceErrors: []
};
function JobDock({ job, t, onDismiss, onCopyPath }) {
  if (!job) return null;
  const running = job.status === "queued" || job.status === "running";
  const isError = job.status === "error";
  const failed = job.result?.failures?.length ?? 0;
  const deferred = job.result?.deferred?.length ?? 0;
  const fallbackItems = Array.isArray(job.result?.updated) ? job.result.updated.filter((u) => u?.usedFallback) : [];
  const limitReached = Boolean(job.result?.solverStats?.limitReached);
  const isPartial = job.status === "done" && (failed > 0 || deferred > 0 || limitReached);
  const toneClass = running ? "is-running" : isError ? "is-error" : isPartial ? "is-warning" : "is-done";
  const progress = job.progress ?? {};
  const total = Number(progress.total) || 0;
  const current = Number(progress.current) || 0;
  const totalBytes = Number(progress.totalBytes) || 0;
  const bytes = Number(progress.bytes) || 0;
  const phaseKey = progress.phaseKey ?? (job.status === "done" ? "done" : isError ? "error" : "queued");
  const phase = t(`job.phase.${phaseKey}`);
  const typeLabel = t(`job.type.${job.type}`);
  const byBytes = phaseKey === "downloading" && totalBytes > 0;
  const rawPercent = byBytes ? bytes / totalBytes * 100 : total > 0 ? current / total * 100 : null;
  const percent = job.status === "done" ? 100 : rawPercent === null ? null : Math.max(0, Math.min(100, Math.round(rawPercent)));
  const item = progress.item ?? null;
  const activeItems = Array.isArray(progress.activeItems) ? progress.activeItems.filter(Boolean) : [];
  const itemText = activeItems.length > 1 ? fill(t("job.parallel"), { count: activeItems.length, items: activeItems.slice(0, 2).join("、") }) : item ? fill(t("job.item"), { item }) : "";
  const backupDir = job.result?.backupDir ?? progress.backupDir ?? null;
  const fallbackPreview = fallbackItems.slice(0, 3).map((u) => u.title).filter(Boolean).join("、");
  const fallbackLabel = fallbackItems.length > 0 ? fill(t("job.fallbackLabel"), {
    items: fallbackItems.length > 3 ? fill(t("job.fallbackMore"), { items: fallbackPreview, count: fallbackItems.length }) : fallbackPreview
  }) : "";
  const bottomText = isError ? errorText(t, job.error) : deferred > 0 ? `${fill(t("job.updateDeferred"), { updated: job.result?.updated?.length ?? 0, deferred })}${fallbackLabel ? ` · ${fallbackLabel}` : ""}` : failed > 0 ? `${fill(t("updates.done"), { updated: job.result?.updated?.length ?? 0, failed })}${fallbackLabel ? ` · ${fallbackLabel}` : ""}` : fallbackLabel ? fallbackLabel : item ? fill(t("job.item"), { item }) : phase;
  return /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("section", { className: `pcl-jobDock ${toneClass}`, role: "status", "aria-live": "polite", "aria-label": t("job.running"), children: [
    /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "pcl-jobTop", children: [
      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "pcl-jobGlyph", "aria-hidden": "true", children: /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(Icon, { name: isError || isPartial ? "warning" : job.status === "done" ? "check" : "download", size: 17 }) }),
      /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "pcl-jobCopy", children: [
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("strong", { children: typeLabel }),
        /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("span", { children: [
          phase,
          itemText ? ` · ${itemText}` : ""
        ] })
      ] }),
      running ? /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(Spinner, {}) : /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("button", { type: "button", className: "pcl-iconButton", onClick: () => onDismiss(job.id), "aria-label": t("job.dismiss"), children: /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(Icon, { name: "close", size: 15 }) })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
      "div",
      {
        className: `pcl-progress ${percent === null && running ? "is-indeterminate" : ""} ${isError ? "is-error" : isPartial ? "is-warning" : ""}`,
        role: "progressbar",
        "aria-label": phase,
        "aria-valuemin": 0,
        "aria-valuemax": 100,
        "aria-valuenow": percent ?? void 0,
        children: /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { style: percent === null ? void 0 : { width: `${percent}%` } })
      }
    ),
    /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "pcl-jobBottom", children: [
      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { children: bottomText }),
      total > 0 || totalBytes > 0 ? /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { children: [total > 0 ? `${Math.min(current, total)}/${total}` : null, totalBytes > 0 ? `${formatBytes(bytes)} / ${formatBytes(totalBytes)}` : bytes > 0 ? formatBytes(bytes) : null].filter(Boolean).join(" · ") }) : null
    ] }),
    !running && backupDir ? /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "pcl-jobBackup", children: [
      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { children: t("job.backupPath") }),
      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("code", { title: backupDir, children: backupDir }),
      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("button", { type: "button", className: "pcl-jobCopyBtn", onClick: () => onCopyPath?.(backupDir), children: t("job.copyPath") })
    ] }) : null
  ] });
}
function TopLine({ t, refreshing, onRefresh, onConfig }) {
  return /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("header", { className: "pcl-topline", children: [
    /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "pcl-brand", children: [
      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(BrandMark, { size: 21 }),
      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "pcl-brandName", children: "BLOCK WORKSHOP" }),
      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "pcl-vol", children: "VOL. 01" })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "pcl-topActions", children: [
      /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("button", { type: "button", className: "pcl-topLink", onClick: onRefresh, disabled: refreshing, children: [
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(Icon, { name: "refresh", size: 15, className: refreshing ? "pcl-spin" : "" }),
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { children: t("top.refresh") })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("button", { type: "button", className: "pcl-button pcl-button--outline pcl-button--sm", onClick: onConfig, children: [
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(Icon, { name: "sliders", size: 15 }),
        t("top.settings")
      ] })
    ] })
  ] });
}
function TargetCard({ t, target, onConfig }) {
  const valid = target.valid;
  const invalidTitle = target.configured ? t("target.invalidTitle") : t("target.noneTitle");
  const invalidBody = target.error === "NO_VERSIONS" ? t("onboarding.connectedDirectory") : t("target.noneBody");
  return /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("aside", { className: `pcl-targetCard ${valid ? "is-valid" : "is-empty"}`, "aria-label": t("target.eyebrow"), children: [
    /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "pcl-targetTop", children: [
      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "pcl-microEyebrow", children: t("target.eyebrow") }),
      valid ? /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)(Pill, { tone: "success", children: [
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "pcl-liveDot is-on", "aria-hidden": "true" }),
        t("target.validPill")
      ] }) : null
    ] }),
    valid ? /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)(import_jsx_runtime6.Fragment, { children: [
      /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "pcl-targetMain", children: [
        /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "pcl-targetCopy", children: [
          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "pcl-targetKicker", children: "MINECRAFT" }),
          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { className: "pcl-targetVersion", children: target.minecraftVersion }),
          /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "pcl-targetLoader", children: [
            /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { children: loaderLabel(target.loader) }),
            /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "pcl-dotSeparator", "aria-hidden": "true", children: "·" }),
            /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { children: target.isolated ? t("target.isolated") : t("target.shared") })
          ] })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(BlockScene, {})
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("dl", { className: "pcl-targetFacts", children: [
        /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("dt", { children: t("target.pathLabel") }),
          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("dd", { title: target.installRoot, children: target.installRoot })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("dt", { children: t("target.mcLabel") }),
          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("dd", { title: target.versionId, children: target.versionId })
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("button", { type: "button", className: "pcl-button pcl-button--outline pcl-targetButton", onClick: onConfig, children: [
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(Icon, { name: "sliders", size: 15 }),
        t("target.switch")
      ] })
    ] }) : /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)(import_jsx_runtime6.Fragment, { children: [
      /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "pcl-targetMain pcl-targetMain--empty", children: [
        /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "pcl-targetCopy", children: [
          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("h2", { className: "pcl-targetEmptyTitle", children: invalidTitle }),
          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("p", { className: "pcl-targetEmptyBody", children: invalidBody })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(BlockScene, {})
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("button", { type: "button", className: "pcl-button pcl-button--ink pcl-targetButton", onClick: onConfig, children: [
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(Icon, { name: "folder", size: 15 }),
        t("target.configure")
      ] })
    ] })
  ] });
}
function CompactTargetBar({ t, target, onConfig }) {
  return /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "pcl-compactBar", children: [
    /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "pcl-compactTarget", children: [
      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: `pcl-liveDot ${target.valid ? "is-on" : ""}`, "aria-hidden": "true" }),
      /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("span", { className: "pcl-compactTargetCopy", children: [
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("strong", { children: target.valid ? `Minecraft ${target.minecraftVersion} · ${loaderLabel(target.loader)} · ${target.isolated ? t("target.isolated") : t("target.shared")}` : target.configured ? t("target.invalidTitle") : t("target.noneTitle") }),
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("small", { title: target.installRoot ?? "", children: target.valid ? target.installRoot : t("onboarding.bodyDefault") })
      ] })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("button", { type: "button", className: "pcl-button pcl-button--outline pcl-button--sm", onClick: onConfig, children: [
      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(Icon, { name: "sliders", size: 15 }),
      target.valid ? t("target.switch") : t("target.configure")
    ] })
  ] });
}
function BootShell({ children }) {
  return /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { className: "pcl-root", children: /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { className: "pcl-boot", children }) });
}
function WorkshopApp({ t, lang }) {
  const tRef = import_react6.default.useRef(t);
  tRef.current = t;
  const toastSeq = import_react6.default.useRef(0);
  const [data, setData] = import_react6.default.useState(null);
  const [bootLoading, setBootLoading] = import_react6.default.useState(true);
  const [bootError, setBootError] = import_react6.default.useState(null);
  const [refreshing, setRefreshing] = import_react6.default.useState(false);
  const TAB_ORDER = import_react6.default.useMemo(() => ["discover", "installed", "updates", "studio", "downloads"], []);
  const [tab, setTab] = import_react6.default.useState("discover");
  const [tabMotionActive, setTabMotionActive] = import_react6.default.useState(false);
  const [tabDirection, setTabDirection] = import_react6.default.useState("forward");
  const tabsRef = import_react6.default.useRef(null);
  const [tabIndicator, setTabIndicator] = import_react6.default.useState({ left: 0, width: 0, ready: false });
  const [githubTarget, setGithubTarget] = import_react6.default.useState(null);
  const [crashDiagnosis, setCrashDiagnosis] = import_react6.default.useState(null);
  const [diagnosingCrash, setDiagnosingCrash] = import_react6.default.useState(false);
  const diagnosisEpochRef = import_react6.default.useRef(0);
  const [kind, setKind] = import_react6.default.useState("mod");
  const [query, setQuery] = import_react6.default.useState("");
  const [sort, setSort] = import_react6.default.useState("relevance");
  const [searchNonce, setSearchNonce] = import_react6.default.useState(0);
  const [search, setSearch] = import_react6.default.useState(EMPTY_SEARCH);
  const [sourceFilter, setSourceFilter] = import_react6.default.useState("all");
  const [aiBusy, setAiBusy] = import_react6.default.useState(false);
  const searchEpochRef = import_react6.default.useRef(0);
  const aiAbortRef = import_react6.default.useRef(null);
  const [detailTarget, setDetailTarget] = import_react6.default.useState(null);
  const [configOpen, setConfigOpen] = import_react6.default.useState(false);
  const [plan, setPlan] = import_react6.default.useState(null);
  const [planSubmitting, setPlanSubmitting] = import_react6.default.useState(false);
  const [confirm, setConfirm] = import_react6.default.useState(null);
  const [confirmBusy, setConfirmBusy] = import_react6.default.useState(false);
  const [job, setJob] = import_react6.default.useState(null);
  const [toast, setToast] = import_react6.default.useState(null);
  const [updatesData, setUpdatesData] = import_react6.default.useState(null);
  const [checking, setChecking] = import_react6.default.useState(false);
  const [adopting, setAdopting] = import_react6.default.useState(false);
  const [jobsList, setJobsList] = import_react6.default.useState([]);
  const [jobsLoading, setJobsLoading] = import_react6.default.useState(false);
  const [jobsClearing, setJobsClearing] = import_react6.default.useState(false);
  const rootRef = import_react6.default.useRef(null);
  const showToast = import_react6.default.useCallback((kindName, message) => {
    toastSeq.current += 1;
    setToast({ id: toastSeq.current, kind: kindName, message });
  }, []);
  const dismissToast = import_react6.default.useCallback((id) => setToast((current) => current?.id === id ? null : current), []);
  const loadBootstrap = import_react6.default.useCallback(async ({ initial = false, resetUpdates = false } = {}) => {
    if (initial) {
      setBootLoading(true);
      setBootError(null);
    }
    try {
      const bootstrap = await api("/bootstrap");
      setData(bootstrap);
      if (resetUpdates) setUpdatesData(null);
      else setUpdatesData(bootstrap.updates ?? null);
      setBootError(null);
      setJob((previous) => {
        const active = bootstrap.jobs?.find((item) => item.status === "running" || item.status === "queued");
        if (active && (!previous || previous.id !== active.id || previous.status !== "running" && previous.status !== "queued")) return active;
        return previous;
      });
      return bootstrap;
    } catch (error) {
      if (initial) setBootError({ code: error.code, message: error.message || String(error) });
      else showToast("error", fill(tRef.current("toast.actionError"), { message: errorText(tRef.current, error) }));
      return null;
    } finally {
      if (initial) setBootLoading(false);
    }
  }, [showToast]);
  import_react6.default.useEffect(() => {
    void loadBootstrap({ initial: true });
  }, [loadBootstrap]);
  const acceptJob = import_react6.default.useCallback((started) => setJob(started), []);
  const jobBusy = Boolean(job && (job.status === "queued" || job.status === "running"));
  const handleJobFinished = import_react6.default.useCallback(async (finished) => {
    if (finished.status === "error") {
      await loadBootstrap();
      showToast("error", fill(tRef.current("job.failed"), { message: errorText(tRef.current, finished.error) }));
      return;
    }
    if (["update", "rollback", "install", "remove"].includes(finished.type)) {
      diagnosisEpochRef.current += 1;
      setCrashDiagnosis(null);
    }
    await loadBootstrap();
    if (finished.type === "install") {
      showToast("success", fill(tRef.current("job.installDone"), { count: finished.result?.installed?.length ?? 0 }));
    } else if (finished.type === "update") {
      const failed = finished.result?.failures?.length ?? 0;
      const updated = finished.result?.updated?.length ?? 0;
      const deferred = finished.result?.deferred?.length ?? 0;
      const fallbackItems = Array.isArray(finished.result?.updated) ? finished.result.updated.filter((u) => u?.usedFallback) : [];
      const limitReached = Boolean(finished.result?.solverStats?.limitReached);
      if (deferred > 0 || limitReached) showToast("warning", finished.message || fill(tRef.current("job.updateDeferred"), { updated, deferred }));
      else if (fallbackItems.length > 0) showToast("success", finished.message);
      else showToast(failed > 0 ? "warning" : "success", fill(tRef.current("job.updateDone"), { updated, failed }));
    } else if (finished.type === "rollback") {
      showToast("success", tRef.current("job.rollbackDone"));
    } else if (finished.type === "import_map") {
      showToast("success", tRef.current("job.importDone"));
    } else if (finished.type === "remove") {
      showToast("success", tRef.current("job.removeDone"));
    }
  }, [loadBootstrap, showToast]);
  import_react6.default.useEffect(() => {
    if (!job || job.status !== "queued" && job.status !== "running") return void 0;
    const jobId = job.id;
    let cancelled = false;
    let timer = null;
    let consecutiveErrors = 0;
    const poll = async () => {
      try {
        const next = await api(`/job?id=${encodeURIComponent(jobId)}`);
        if (cancelled) return;
        consecutiveErrors = 0;
        setJob(next);
        if (next.status === "done" || next.status === "error") {
          void handleJobFinished(next);
        } else {
          timer = window.setTimeout(poll, 700);
        }
      } catch (error) {
        if (cancelled) return;
        consecutiveErrors += 1;
        if (consecutiveErrors < 3 && error?.status !== 404) {
          timer = window.setTimeout(poll, 1200 * consecutiveErrors);
          return;
        }
        const message = errorText(tRef.current, error);
        setJob((previous) => previous && previous.id === jobId ? { ...previous, status: "error", error: { code: error.code, message }, message } : previous);
        showToast("error", fill(tRef.current("job.failed"), { message }));
      }
    };
    timer = window.setTimeout(poll, 480);
    return () => {
      cancelled = true;
      if (timer) window.clearTimeout(timer);
    };
  }, [job?.id, job?.status, handleJobFinished, showToast]);
  import_react6.default.useEffect(() => {
    if (tab !== "downloads") return void 0;
    let cancelled = false;
    let timer = null;
    const load = async (initial = false) => {
      if (initial) setJobsLoading(true);
      try {
        const list = await api("/jobs");
        if (!cancelled) setJobsList(list);
      } catch (error) {
        if (!cancelled && initial) showToast("error", fill(tRef.current("toast.actionError"), { message: errorText(tRef.current, error) }));
      } finally {
        if (initial && !cancelled) setJobsLoading(false);
      }
    };
    void load(true);
    const schedule = () => {
      timer = window.setTimeout(async () => {
        await load(false);
        if (!cancelled) schedule();
      }, jobBusy ? 700 : 1800);
    };
    schedule();
    return () => {
      cancelled = true;
      if (timer) window.clearTimeout(timer);
    };
  }, [tab, jobBusy, showToast]);
  async function refreshJobsList() {
    setJobsLoading(true);
    try {
      setJobsList(await api("/jobs"));
    } catch (error) {
      showToast("error", fill(tRef.current("toast.actionError"), { message: errorText(tRef.current, error) }));
    } finally {
      setJobsLoading(false);
    }
  }
  async function clearFinishedJobs() {
    if (jobsClearing) return;
    setJobsClearing(true);
    try {
      const result = await api("/jobs/clear", { method: "POST", body: {} });
      setJobsList(result.jobs ?? []);
      showToast("success", tRef.current("downloads.cleared"));
      await loadBootstrap({ resetUpdates: false });
    } catch (error) {
      showToast("error", fill(tRef.current("toast.actionError"), { message: errorText(tRef.current, error) }));
    } finally {
      setJobsClearing(false);
    }
  }
  const searchFilterKey = data?.target?.valid ? [data.target.gameDir, data.target.versionId, data.target.version?.dirName, data.target.minecraftVersion, data.target.loader, data.target.installRoot].join("|") : "any";
  import_react6.default.useEffect(() => {
    aiAbortRef.current?.abort();
    aiAbortRef.current = null;
    setAiBusy(false);
    if (kind === "world") {
      setSearch(EMPTY_SEARCH);
      return void 0;
    }
    const controller = new AbortController();
    const epoch = ++searchEpochRef.current;
    setSearch((previous) => ({ ...previous, loading: true, error: null }));
    api("/search", {
      method: "POST",
      body: { kind, query, offset: 0, limit: 18, sort, sources: sourceFilter === "all" ? void 0 : [sourceFilter] },
      signal: controller.signal
    }).then((result) => {
      if (controller.signal.aborted || epoch !== searchEpochRef.current) return;
      setSearch({
        loading: false,
        error: null,
        hits: result.hits,
        total: result.total,
        offset: result.offset,
        limit: result.limit,
        hasMore: result.hits.length >= result.limit,
        queryPlan: result.queryPlan ?? null,
        normalizedQuery: result.normalizedQuery ?? "",
        sourcesUsed: result.sourcesUsed ?? [],
        sourceErrors: result.sourceErrors ?? []
      });
    }).catch((error) => {
      if (error?.name === "AbortError" || controller.signal.aborted || epoch !== searchEpochRef.current) return;
      setSearch({ ...EMPTY_SEARCH, error: errorText(tRef.current, error) });
    });
    return () => controller.abort();
  }, [kind, query, sort, searchFilterKey, searchNonce, sourceFilter]);
  import_react6.default.useEffect(() => {
    if (sourceFilter === "all" || !data?.sources) return;
    const selected = data.sources.find((item) => item.id === sourceFilter);
    if (!selected?.enabled || !selected.kinds?.includes(kind)) setSourceFilter("all");
  }, [data, kind, sourceFilter]);
  async function loadMore() {
    if (search.loading) return;
    const nextOffset = search.offset + search.limit;
    const epoch = searchEpochRef.current;
    setSearch((previous) => ({ ...previous, loading: true, error: null }));
    try {
      const result = await api("/search", {
        method: "POST",
        body: { kind, query, offset: nextOffset, limit: 18, sort, sources: sourceFilter === "all" ? void 0 : [sourceFilter] }
      });
      if (epoch !== searchEpochRef.current) return;
      setSearch((previous) => {
        const seen = new Set(previous.hits.map((hit) => hit.id));
        return {
          loading: false,
          error: null,
          hits: [...previous.hits, ...result.hits.filter((hit) => !seen.has(hit.id))],
          total: result.total,
          offset: result.offset,
          limit: result.limit,
          hasMore: result.hits.length >= result.limit,
          queryPlan: result.queryPlan ?? previous.queryPlan,
          normalizedQuery: result.normalizedQuery ?? previous.normalizedQuery,
          sourcesUsed: result.sourcesUsed ?? previous.sourcesUsed,
          sourceErrors: result.sourceErrors ?? previous.sourceErrors
        };
      });
    } catch (error) {
      if (epoch !== searchEpochRef.current) return;
      setSearch((previous) => ({ ...previous, loading: false, error: errorText(tRef.current, error) }));
    }
  }
  function submitQuery(nextQuery) {
    setQuery(nextQuery);
    setSearchNonce((value) => value + 1);
  }
  async function runAiSearch(text) {
    const clean = String(text ?? "").trim();
    if (!clean || aiBusy) return;
    if (!data?.ai?.available) {
      showToast("info", tRef.current("ai.unavailableHint"));
      return;
    }
    aiAbortRef.current?.abort();
    const controller = new AbortController();
    aiAbortRef.current = controller;
    const epoch = ++searchEpochRef.current;
    setAiBusy(true);
    setSearch((previous) => ({ ...previous, loading: true, error: null }));
    try {
      const result = await api("/ai/search", {
        method: "POST",
        body: { kind, query: clean, limit: 24, sources: sourceFilter === "all" ? void 0 : [sourceFilter] },
        signal: controller.signal
      });
      if (controller.signal.aborted || epoch !== searchEpochRef.current) return;
      setSearch({
        loading: false,
        error: null,
        hits: result.hits,
        total: result.total,
        offset: 0,
        limit: result.limit ?? 24,
        hasMore: false,
        queryPlan: result.queryPlan ?? null,
        normalizedQuery: result.normalizedQuery ?? "",
        sourcesUsed: result.sourcesUsed ?? [],
        sourceErrors: result.sourceErrors ?? []
      });
    } catch (error) {
      if (error?.name === "AbortError" || controller.signal.aborted || epoch !== searchEpochRef.current) return;
      setSearch({ ...EMPTY_SEARCH, error: errorText(tRef.current, error) });
      showToast("error", errorText(tRef.current, error));
    } finally {
      if (aiAbortRef.current === controller) {
        aiAbortRef.current = null;
        setAiBusy(false);
      }
    }
  }
  function switchTab(nextTab) {
    if (nextTab !== tab) {
      const fromIndex = TAB_ORDER.indexOf(tab);
      const toIndex = TAB_ORDER.indexOf(nextTab);
      setTabDirection(toIndex >= fromIndex ? "forward" : "backward");
      setTabMotionActive(true);
      setTab(nextTab);
      rootRef.current?.scrollTo({ top: 0 });
    }
  }
  const measureTabIndicator = import_react6.default.useCallback(() => {
    const container = tabsRef.current;
    if (!container) return;
    const activeEl = container.querySelector(".pcl-tab.is-active");
    if (!activeEl) return;
    const left = activeEl.offsetLeft;
    const width = activeEl.offsetWidth;
    setTabIndicator((prev) => prev.ready && prev.left === left && prev.width === width ? prev : { left, width, ready: true });
  }, []);
  import_react6.default.useLayoutEffect(() => {
    measureTabIndicator();
  }, [tab, lang, data?.installed?.length, updatesData?.updates?.length, job?.status, measureTabIndicator]);
  import_react6.default.useEffect(() => {
    const container = tabsRef.current;
    if (!container || typeof ResizeObserver === "undefined") return void 0;
    const observer = new ResizeObserver(() => measureTabIndicator());
    observer.observe(container);
    return () => observer.disconnect();
  }, [measureTabIndicator]);
  async function runCrashDiagnosis() {
    if (diagnosingCrash || !data?.target?.valid) return;
    const epoch = ++diagnosisEpochRef.current;
    setDiagnosingCrash(true);
    try {
      const result = await api("/crash-diagnose");
      if (epoch !== diagnosisEpochRef.current) return;
      setCrashDiagnosis(result);
    } catch (error) {
      if (epoch !== diagnosisEpochRef.current) return;
      showToast("error", fill(tRef.current("toast.actionError"), { message: errorText(tRef.current, error) }));
    } finally {
      if (epoch === diagnosisEpochRef.current) setDiagnosingCrash(false);
    }
  }
  async function handleGitHubSaved(mode, result) {
    setGithubTarget(null);
    await loadBootstrap({ resetUpdates: true });
    if (mode === "bound") {
      const repo = result?.binding ? `${result.binding.owner}/${result.binding.repo}` : "";
      showToast("success", fill(tRef.current("github.boundToast"), { repo }));
    } else {
      showToast("success", tRef.current("github.unboundToast"));
    }
  }
  async function checkUpdates(openUpdatesTab = false) {
    if (openUpdatesTab) switchTab("updates");
    if (checking) return;
    if (!data?.target?.valid) return;
    setChecking(true);
    try {
      const result = await api("/updates/check", { method: "POST", body: {} });
      setUpdatesData(result);
    } catch (error) {
      showToast("error", fill(tRef.current("toast.actionError"), { message: errorText(tRef.current, error) }));
    } finally {
      setChecking(false);
    }
  }
  async function refreshAll() {
    if (refreshing) return;
    setRefreshing(true);
    await loadBootstrap({ resetUpdates: false });
    setRefreshing(false);
  }
  function onConfigSaved(bootstrap, toastKey) {
    diagnosisEpochRef.current += 1;
    setData(bootstrap);
    setUpdatesData(null);
    setCrashDiagnosis(null);
    setDiagnosingCrash(false);
    setConfigOpen(false);
    switchTab("discover");
    setBootError(null);
    showToast("success", tRef.current(toastKey));
  }
  async function confirmPlan(chosen) {
    setPlanSubmitting(true);
    try {
      const started = await api("/install", {
        method: "POST",
        body: {
          projectId: chosen.project.id,
          kind: chosen.kind,
          versionId: chosen.version.id,
          withRecommendations: Boolean(chosen.withRecommendations),
          planId: chosen.planId ?? void 0
        }
      });
      setPlan(null);
      acceptJob(started);
    } catch (error) {
      showToast("error", fill(tRef.current("toast.actionError"), { message: errorText(tRef.current, error) }));
    } finally {
      setPlanSubmitting(false);
    }
  }
  async function submitConfirm() {
    if (!confirm) return;
    setConfirmBusy(true);
    try {
      let started;
      if (confirm.type === "remove") started = await api("/uninstall", { method: "POST", body: { entryIds: confirm.ids } });
      else if (confirm.type === "rollback") started = await api("/snapshots/restore", { method: "POST", body: { snapshotId: confirm.snapshotId } });
      else started = await api("/updates/apply", { method: "POST", body: { entryIds: confirm.ids } });
      setConfirm(null);
      acceptJob(started);
    } catch (error) {
      setConfirm(null);
      showToast("error", fill(tRef.current("toast.actionError"), { message: errorText(tRef.current, error) }));
    } finally {
      setConfirmBusy(false);
    }
  }
  async function importMap(payload) {
    const started = await api("/maps/import", { method: "POST", body: payload });
    acceptJob(started);
    return true;
  }
  async function adoptExisting() {
    if (adopting || jobBusy) return;
    setAdopting(true);
    try {
      const result = await api("/adopt", { method: "POST", body: {} });
      await loadBootstrap({ resetUpdates: true });
      const message = fill(tRef.current("installed.adoptDone"), {
        adopted: result.adopted.length,
        local: result.local?.length ?? result.unrecognized?.length ?? 0
      });
      showToast(result.adopted.length > 0 ? "success" : "info", result.truncated ? `${message} ${tRef.current("installed.adoptTruncated")}` : message);
    } catch (error) {
      showToast("error", fill(tRef.current("toast.actionError"), { message: errorText(tRef.current, error) }));
    } finally {
      setAdopting(false);
    }
  }
  async function copyBackupPath(value) {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(value);
      } else {
        const input = document.createElement("textarea");
        input.value = String(value ?? "");
        input.setAttribute("readonly", "");
        input.style.position = "fixed";
        input.style.opacity = "0";
        document.body.appendChild(input);
        input.select();
        const copied = document.execCommand("copy");
        document.body.removeChild(input);
        if (!copied) throw new Error("Clipboard unavailable");
      }
      showToast("success", tRef.current("job.pathCopied"));
    } catch (error) {
      showToast("error", fill(tRef.current("toast.actionError"), { message: errorText(tRef.current, error) }));
    }
  }
  function requestRemove(entry) {
    setConfirm({
      type: "remove",
      ids: [entry.id],
      title: tRef.current("installed.confirmRemoveTitle"),
      body: fill(tRef.current("installed.confirmRemoveBody"), { title: entry.title }),
      confirmLabel: tRef.current("installed.confirmRemove"),
      tone: "danger"
    });
  }
  function requestRollback(snapshot) {
    setConfirm({
      type: "rollback",
      ids: [],
      snapshotId: snapshot.id,
      title: tRef.current("snapshots.confirmTitle"),
      body: fill(tRef.current("snapshots.confirmBody"), { label: snapshot.label || tRef.current("snapshots.fallbackLabel") }),
      confirmLabel: tRef.current("snapshots.confirm"),
      tone: "danger"
    });
  }
  function requestUpdate(ids) {
    const selected = ids.length > 0 ? ids : updatesData?.updates?.map((item) => item.entryId) ?? [];
    if (selected.length === 0) {
      showToast("info", tRef.current("updates.noneSelected"));
      return;
    }
    const selectedSet = new Set(selected);
    const lines = (updatesData?.updates ?? []).filter((item) => selectedSet.has(item.entryId)).map((item) => {
      const transition = `${item.packTitle ? `${item.packTitle} / ` : ""}${item.title}: ${item.currentVersionNumber ?? "—"} → ${item.newVersionNumber ?? item.newVersionName ?? ""}`;
      return item.kind === "modpack" ? `${transition} — ${tRef.current("updates.packImpact")}` : transition;
    });
    setConfirm({
      type: "update",
      ids: selected,
      title: tRef.current("updates.confirmTitle"),
      body: fill(tRef.current("updates.confirmBody"), { n: selected.length }),
      confirmLabel: tRef.current("updates.confirm"),
      tone: "accent",
      lines
    });
  }
  if (bootLoading && !data) {
    return /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)(BootShell, { children: [
      /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "pcl-bootBrand", children: [
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(BrandMark, { size: 28 }),
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { children: "BLOCK WORKSHOP" })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(Spinner, { label: t("common.loading") }),
      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("p", { children: t("common.loading") })
    ] });
  }
  if (bootError && !data) {
    return /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)(BootShell, { children: [
      /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "pcl-bootBrand", children: [
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(BrandMark, { size: 28 }),
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { children: "BLOCK WORKSHOP" })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("p", { className: "pcl-bootError", children: errorText(t, bootError) }),
      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("button", { type: "button", className: "pcl-button pcl-button--ink", onClick: () => void loadBootstrap({ initial: true }), children: t("common.retry") })
    ] });
  }
  if (!data) return null;
  const target = data.target;
  const installed = data.installed ?? [];
  const hasUpdateBadge = (updatesData?.updates?.length ?? 0) > 0;
  const updateCount = updatesData?.updates?.length ?? 0;
  return /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "pcl-root", ref: rootRef, children: [
    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { className: "pcl-texture", "aria-hidden": "true" }),
    /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "pcl-shell", children: [
      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(TopLine, { t, refreshing, onRefresh: () => void refreshAll(), onConfig: () => setConfigOpen(true) }),
      tab === "discover" ? /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("section", { className: "pcl-hero", "aria-labelledby": "pcl-hero-title", children: [
        /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "pcl-heroCopy", children: [
          /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("p", { className: "pcl-kicker", children: [
            /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "pcl-kickerDash", "aria-hidden": "true" }),
            t("hero.eyebrow")
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("h1", { className: "pcl-heroTitle", id: "pcl-hero-title", children: [
            /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { children: t("hero.titleA") }),
            /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("em", { children: t("hero.titleB") })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("p", { className: "pcl-heroSub", children: t("hero.subtitle") }),
          /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "pcl-proofRow", children: [
            /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("span", { children: [
              /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(Icon, { name: "shield", size: 14 }),
              t("hero.badge.modrinth")
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("span", { children: [
              /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(Icon, { name: "shield", size: 14 }),
              t("hero.badge.hash")
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("span", { children: [
              /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(Icon, { name: "shield", size: 14 }),
              t("hero.badge.backup")
            ] })
          ] }),
          !target.valid ? /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("button", { type: "button", className: "pcl-onboardCard", onClick: () => setConfigOpen(true), children: [
            /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "pcl-onboardGlyph", children: /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(Icon, { name: "folder", size: 20 }) }),
            /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("span", { className: "pcl-onboardCopy", children: [
              /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("strong", { children: target.configured ? t("onboarding.connectedDirectory") : t("onboarding.notFound") }),
              /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("small", { children: t("onboarding.searchHint") })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("span", { className: "pcl-onboardCta", children: [
              t("onboarding.cta"),
              " ",
              /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(Icon, { name: "arrow", size: 16 })
            ] })
          ] }) : null
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(TargetCard, { t, target, onConfig: () => setConfigOpen(true) })
      ] }) : /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(CompactTargetBar, { t, target, onConfig: () => setConfigOpen(true) }),
      /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "pcl-navRow", children: [
        /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)(
          "div",
          {
            ref: tabsRef,
            className: `pcl-tabs ${tabIndicator.ready ? "has-indicator" : ""}`,
            role: "tablist",
            "aria-label": t("nav.label"),
            onKeyDown: (event) => handleTabArrowKeys(event, TAB_ORDER, tab, switchTab),
            children: [
              [
                ["discover", "tabs.discover", null],
                ["installed", "tabs.installed", installed.length],
                ["updates", "tabs.updates", hasUpdateBadge ? updateCount : null],
                ["studio", "tabs.studio", null],
                ["downloads", "tabs.downloads", jobBusy ? 1 : null]
              ].map(([id, labelKey, count]) => /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)(
                "button",
                {
                  type: "button",
                  role: "tab",
                  id: `pcl-tab-${id}`,
                  "aria-controls": `pcl-panel-${id}`,
                  "aria-selected": tab === id,
                  tabIndex: tab === id ? 0 : -1,
                  className: `pcl-tab ${tab === id ? "is-active" : ""}`,
                  onClick: () => switchTab(id),
                  children: [
                    t(labelKey),
                    count !== null && count !== void 0 ? /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "pcl-tabCount", children: count }) : null
                  ]
                },
                id
              )),
              tabIndicator.ready ? /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
                "span",
                {
                  className: `pcl-tabIndicator ${tabMotionActive ? "is-animated" : ""}`,
                  style: { transform: `translateX(${tabIndicator.left}px)`, width: `${tabIndicator.width}px` },
                  "aria-hidden": "true"
                }
              ) : null
            ]
          }
        ),
        tab !== "updates" ? /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)(
          "button",
          {
            type: "button",
            className: `pcl-checkBtn ${hasUpdateBadge ? "has-badge" : ""}`,
            disabled: !target.valid || checking || jobBusy,
            onClick: () => void checkUpdates(true),
            children: [
              checking ? /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(Spinner, {}) : /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(Icon, { name: "refresh", size: 16 }),
              /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { children: checking ? t("updates.checking") : t("top.check") }),
              hasUpdateBadge ? /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "pcl-countBubble", children: updateCount }) : null
            ]
          }
        ) : null
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: `pcl-tabPanel ${tabMotionActive ? `is-tab-entering is-dir-${tabDirection}` : ""}`, id: `pcl-panel-${tab}`, role: "tabpanel", "aria-labelledby": `pcl-tab-${tab}`, children: [
        tab === "discover" ? /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
          DiscoverView,
          {
            t,
            lang,
            target,
            kind,
            onKindChange: setKind,
            query,
            onQueryChange: submitQuery,
            sort,
            onSortChange: setSort,
            search,
            onRetry: () => setSearchNonce((value) => value + 1),
            onLoadMore: () => void loadMore(),
            onOpenProject: setDetailTarget,
            installed,
            sources: data.sources ?? [],
            sourceFilter,
            onSourceFilterChange: setSourceFilter,
            aiAvailable: Boolean(data.ai?.available),
            aiBusy,
            onAiSearch: (text) => void runAiSearch(text),
            appVersion: data.app.version,
            onImportMap: importMap,
            onRequestRemove: requestRemove,
            jobBusy
          }
        ) : null,
        tab === "installed" ? /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
          InstalledView,
          {
            t,
            lang,
            installed,
            inventory: data.inventory,
            target,
            onRemove: requestRemove,
            onEditGitHub: setGithubTarget,
            onGoDiscover: () => {
              switchTab("discover");
              setKind("mod");
            },
            busy: jobBusy || adopting,
            adopting,
            onAdopt: () => void adoptExisting()
          }
        ) : null,
        tab === "updates" ? /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
          UpdatesView,
          {
            t,
            lang,
            target,
            updatesData,
            checking,
            onCheck: () => void checkUpdates(false),
            onRequestApply: requestUpdate,
            onRestoreSnapshot: requestRollback,
            snapshots: data.snapshots ?? [],
            crashDiagnosis,
            diagnosingCrash,
            onDiagnoseCrash: () => void runCrashDiagnosis(),
            busy: jobBusy
          }
        ) : null,
        tab === "studio" ? /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
          StudioView,
          {
            t,
            lang,
            target,
            aiAvailable: Boolean(data.ai?.available),
            busy: jobBusy,
            onStartJob: (started) => {
              setJob(started);
              if (started?.id) void refreshJobsList();
            },
            onToast: showToast
          }
        ) : null,
        tab === "downloads" ? /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
          DownloadsView,
          {
            t,
            lang,
            jobs: jobsList,
            loading: jobsLoading,
            clearing: jobsClearing,
            onRefresh: () => void refreshJobsList(),
            onClear: () => void clearFinishedJobs()
          }
        ) : null
      ] }, tab),
      /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("footer", { className: "pcl-footer", children: [
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { children: t("footer.note") }),
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "pcl-footerVersion", children: fill(t("footer.version"), { version: data.app.version }) })
      ] })
    ] }),
    configOpen ? /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(ConfigDialog, { t, settings: data.settings, installations: data.installations ?? [], sources: data.sources ?? [], onClose: () => setConfigOpen(false), onSaved: onConfigSaved }) : null,
    detailTarget ? /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
      DetailDialog,
      {
        t,
        lang,
        target,
        projectId: detailTarget.projectId,
        kind: detailTarget.kind,
        seed: detailTarget.seed,
        installedEntry: installed.find((entry) => entry.projectId === detailTarget.projectId) ?? null,
        aiAvailable: Boolean(data.ai?.available),
        onClose: () => setDetailTarget(null),
        onPlan: (chosen) => {
          setPlan(chosen);
          setDetailTarget(null);
        }
      }
    ) : null,
    plan ? /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(PlanDialog, { t, lang, plan, onClose: () => setPlan(null), onConfirm: (chosen) => void confirmPlan(chosen), submitting: planSubmitting }) : null,
    githubTarget ? /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
      GitHubBindingDialog,
      {
        t,
        entry: githubTarget,
        onClose: () => setGithubTarget(null),
        onSaved: (mode, result) => void handleGitHubSaved(mode, result)
      }
    ) : null,
    confirm ? /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
      ConfirmDialog,
      {
        t,
        title: confirm.title,
        body: confirm.body,
        confirmLabel: confirm.confirmLabel,
        tone: confirm.tone,
        lines: confirm.lines ?? [],
        onCancel: () => setConfirm(null),
        onConfirm: () => void submitConfirm(),
        busy: confirmBusy
      }
    ) : null,
    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(JobDock, { job, t, onDismiss: () => setJob(null), onCopyPath: (value) => void copyBackupPath(value) }),
    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(Toast, { toast, t, onDismiss: dismissToast })
  ] });
}
function SidebarGlyph({ size = 18 }) {
  return /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("svg", { width: size, height: size, viewBox: "0 0 36 36", "aria-hidden": "true", focusable: "false", children: [
    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("path", { d: "M18 6.4 29.1 12 18 17.6 6.9 12Z", fill: "currentColor", opacity: ".92" }),
    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("path", { d: "M7.5 13.5 17.2 18v12.6L7.5 26.1Z", fill: "currentColor", opacity: ".62" }),
    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("path", { d: "M28.5 13.5 18.8 18v12.6l9.7-4.5Z", fill: "currentColor", opacity: ".42" })
  ] });
}
function createPlugin() {
  return {
    name: "dsh-pclbox",
    inject: ["slots", "locale"],
    apply(ctx) {
      ctx.effect(() => ctx.locale.register(NS, "zh", zh), "dsh-pclbox: zh dictionary");
      ctx.effect(() => ctx.locale.register(NS, "en", en), "dsh-pclbox: en dictionary");
      ctx.effect(() => {
        let style = document.getElementById(STYLE_ID);
        if (!style) {
          style = document.createElement("style");
          style.id = STYLE_ID;
          document.head.appendChild(style);
        }
        style.textContent = client_default;
        return () => style?.remove();
      }, "dsh-pclbox: stylesheet");
      function Panel() {
        const [, setRevision] = import_react6.default.useState(0);
        import_react6.default.useEffect(() => ctx.locale.subscribe(() => setRevision((value) => value + 1)), []);
        const active = ctx.locale.getLocale().active ?? "en";
        const t = ctx.locale.bind(NS);
        const lang = String(active).toLowerCase().startsWith("zh") ? "zh" : "en";
        return /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(WorkshopApp, { t, lang });
      }
      ctx.slots.inject("main", () => ctx.slots.register({ name: "main", key: "pclbox" }, Panel));
      ctx.slots.inject("sidebar.panellist", () => ctx.slots.register({
        name: "sidebar.panellist",
        id: "pclbox",
        order: 12,
        label: () => ctx.locale.bind(NS)("nav.label")
      }, SidebarGlyph));
    }
  };
}

// src/entry.jsx
var entry_default = createPlugin();

    return module.exports.default ?? module.exports;
  },
});
