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
var client_default = `:where(.pcl-root, .pcl-overlay) {\r
  --pcl-bg: var(--dsw-alias-bg-base);\r
  --pcl-surface: var(--dsw-alias-bg-layer-1);\r
  --pcl-surface-2: var(--dsw-alias-bg-layer-2);\r
  --pcl-popover: var(--dsw-alias-bg-overlay);\r
  --pcl-line: var(--dsw-alias-border-l1);\r
  --pcl-line-strong: var(--dsw-alias-border-l2);\r
  --pcl-text: var(--dsw-alias-label-primary);\r
  --pcl-muted: var(--dsw-alias-label-secondary);\r
  --pcl-accent: var(--dsw-alias-brand-primary);\r
  --pcl-success: var(--dsw-alias-state-success-primary);\r
  --pcl-warn: var(--dsw-alias-state-warn-primary);\r
  --pcl-danger: var(--dsw-alias-state-error-primary);\r
  --pcl-idle: var(--dsw-alias-state-idle-primary);\r
  --pcl-shadow-sm: 0 6px 18px -14px color-mix(in srgb, var(--pcl-text) 38%, transparent);\r
  --pcl-shadow: 0 18px 42px -30px color-mix(in srgb, var(--pcl-text) 46%, transparent);\r
  --pcl-shadow-lg: 0 28px 72px -32px rgba(0, 0, 0, 0.56);\r
  --pcl-highlight: inset 0 1px 0 color-mix(in srgb, var(--pcl-text) 6%, transparent);\r
  --pcl-mono: "Cascadia Code", "Cascadia Mono", "SFMono-Regular", Consolas, "Liberation Mono", monospace;\r
  --pcl-serif: "Palatino Linotype", "Book Antiqua", Palatino, Georgia, "Noto Serif SC", "Source Han Serif SC", "Songti SC", "STSong", "SimSun", serif;\r
}\r
\r
.pcl-root,\r
.pcl-overlay,\r
.pcl-toast {\r
  box-sizing: border-box;\r
}\r
.pcl-root *,\r
.pcl-root *::before,\r
.pcl-root *::after,\r
.pcl-overlay *,\r
.pcl-overlay *::before,\r
.pcl-overlay *::after {\r
  box-sizing: border-box;\r
}\r
\r
.pcl-root {\r
  position: relative;\r
  height: 100%;\r
  min-height: 0;\r
  overflow-y: auto;\r
  color: var(--pcl-text);\r
  background: var(--pcl-bg);\r
  font-family: inherit;\r
  font-size: 14px;\r
  line-height: 1.55;\r
  -webkit-font-smoothing: antialiased;\r
  text-rendering: optimizeLegibility;\r
  scrollbar-width: thin;\r
  scrollbar-color: var(--pcl-line-strong) transparent;\r
}\r
.pcl-root::-webkit-scrollbar,\r
.pcl-modalBody::-webkit-scrollbar { width: 7px; height: 7px; }\r
.pcl-root::-webkit-scrollbar-track,\r
.pcl-modalBody::-webkit-scrollbar-track { background: transparent; }\r
.pcl-root::-webkit-scrollbar-thumb,\r
.pcl-modalBody::-webkit-scrollbar-thumb { border-radius: 999px; background: color-mix(in srgb, var(--pcl-line-strong) 82%, transparent); }\r
.pcl-root::-webkit-scrollbar-thumb:hover,\r
.pcl-modalBody::-webkit-scrollbar-thumb:hover { background: var(--pcl-muted); }\r
\r
.pcl-texture {\r
  position: absolute;\r
  inset: 0;\r
  pointer-events: none;\r
  background-image:\r
    radial-gradient(860px 420px at 88% -8%, color-mix(in srgb, var(--pcl-accent) 12%, transparent), transparent 68%),\r
    radial-gradient(500px 360px at -4% 26%, color-mix(in srgb, var(--pcl-warn) 7%, transparent), transparent 72%),\r
    linear-gradient(color-mix(in srgb, var(--pcl-line) 72%, transparent) 1px, transparent 1px),\r
    linear-gradient(90deg, color-mix(in srgb, var(--pcl-line) 72%, transparent) 1px, transparent 1px);\r
  background-size: auto, auto, 64px 64px, 64px 64px;\r
  opacity: 0.46;\r
  -webkit-mask-image: linear-gradient(to bottom, black 0, black 310px, transparent 760px);\r
  mask-image: linear-gradient(to bottom, black 0, black 310px, transparent 760px);\r
}\r
\r
.pcl-shell {\r
  position: relative;\r
  z-index: 1;\r
  max-width: 1340px;\r
  margin: 0 auto;\r
  padding: 12px clamp(18px, 3.15vw, 44px) 34px;\r
}\r
\r
.pcl-srOnly {\r
  position: absolute !important;\r
  width: 1px;\r
  height: 1px;\r
  padding: 0;\r
  margin: -1px;\r
  overflow: hidden;\r
  clip: rect(0, 0, 0, 0);\r
  white-space: nowrap;\r
  border: 0;\r
}\r
\r
.pcl-icon { flex-shrink: 0; vertical-align: middle; }\r
.pcl-spin { animation: pcl-spin 1s linear infinite; }\r
.pcl-dotSeparator { color: var(--pcl-muted); }\r
\r
:where(.pcl-root, .pcl-overlay) button,\r
:where(.pcl-root, .pcl-overlay) input,\r
:where(.pcl-root, .pcl-overlay) select,\r
:where(.pcl-root, .pcl-overlay) textarea {\r
  font-family: inherit;\r
}\r
:where(.pcl-root, .pcl-overlay) button { -webkit-tap-highlight-color: transparent; }\r
:where(.pcl-root, .pcl-overlay) :focus-visible {\r
  outline: 2px solid var(--pcl-accent);\r
  outline-offset: 2px;\r
}\r
\r
/* Loading shell ---------------------------------------------------------------------------- */\r
.pcl-boot {\r
  min-height: 100%;\r
  display: flex;\r
  flex-direction: column;\r
  align-items: center;\r
  justify-content: center;\r
  gap: 13px;\r
  padding: 40px;\r
  color: var(--pcl-muted);\r
  text-align: center;\r
}\r
.pcl-bootBrand {\r
  display: flex;\r
  align-items: center;\r
  gap: 10px;\r
  color: var(--pcl-text);\r
  font-family: var(--pcl-mono);\r
  font-size: 12px;\r
  letter-spacing: 0.16em;\r
}\r
.pcl-bootError { color: var(--pcl-danger); max-width: 480px; }\r
\r
/* Top bar ---------------------------------------------------------------------------------- */\r
.pcl-topline {\r
  display: flex;\r
  align-items: center;\r
  justify-content: space-between;\r
  gap: 14px;\r
  padding: 4px 0 15px;\r
  border-bottom: 1px solid var(--pcl-line);\r
}\r
.pcl-brand { display: flex; align-items: center; gap: 9px; min-width: 0; }\r
.pcl-brandName {\r
  font-family: var(--pcl-mono);\r
  font-size: 11px;\r
  font-weight: 700;\r
  letter-spacing: 0.13em;\r
  color: var(--pcl-text);\r
  white-space: nowrap;\r
}\r
.pcl-vol {\r
  margin-left: 4px;\r
  padding: 2px 7px;\r
  border: 1px solid var(--pcl-line-strong);\r
  border-radius: 999px;\r
  color: var(--pcl-muted);\r
  font-family: var(--pcl-mono);\r
  font-size: 9px;\r
  letter-spacing: 0.08em;\r
  white-space: nowrap;\r
}\r
.pcl-topActions { display: flex; align-items: center; gap: 7px; }\r
.pcl-topLink {\r
  display: inline-flex;\r
  align-items: center;\r
  gap: 6px;\r
  min-height: 32px;\r
  padding: 5px 9px;\r
  border: 0;\r
  border-radius: 9px;\r
  background: transparent;\r
  color: var(--pcl-muted);\r
  font-size: 12px;\r
  font-weight: 550;\r
  cursor: pointer;\r
  transition: background-color 0.15s ease, color 0.15s ease;\r
}\r
.pcl-topLink:hover:not(:disabled) { background: var(--pcl-surface-2); color: var(--pcl-text); }\r
.pcl-topLink:disabled { opacity: 0.55; cursor: progress; }\r
\r
/* Buttons & tiny controls ----------------------------------------------------------------- */\r
.pcl-button {\r
  display: inline-flex;\r
  align-items: center;\r
  justify-content: center;\r
  gap: 7px;\r
  min-height: 36px;\r
  padding: 8px 14px;\r
  border: 1px solid transparent;\r
  border-radius: 11px;\r
  background: transparent;\r
  color: var(--pcl-text);\r
  font-size: 13px;\r
  font-weight: 650;\r
  line-height: 1.2;\r
  white-space: nowrap;\r
  cursor: pointer;\r
  transition: background-color 0.15s ease, border-color 0.15s ease, color 0.15s ease, box-shadow 0.16s ease, opacity 0.15s ease, transform 0.12s ease;\r
}\r
.pcl-button:hover:not(:disabled) { transform: translateY(-0.5px); }\r
.pcl-button:active:not(:disabled) { transform: translateY(0); }\r
.pcl-button:disabled { opacity: 0.46; cursor: not-allowed; }\r
.pcl-button--ink { background: var(--pcl-text); color: var(--pcl-bg); box-shadow: var(--pcl-shadow-sm); }\r
.pcl-button--ink:hover:not(:disabled) { background: color-mix(in srgb, var(--pcl-text) 88%, var(--pcl-accent)); box-shadow: var(--pcl-shadow); }\r
.pcl-button--outline { border-color: var(--pcl-line-strong); background: transparent; color: var(--pcl-text); }\r
.pcl-button--outline:hover:not(:disabled) { background: var(--pcl-surface-2); border-color: var(--pcl-text); }\r
.pcl-button--quiet { color: var(--pcl-muted); }\r
.pcl-button--quiet:hover:not(:disabled) { background: var(--pcl-surface-2); color: var(--pcl-text); }\r
.pcl-button--sm { min-height: 32px; padding: 6px 11px; border-radius: 10px; font-size: 12px; }\r
.pcl-button--danger { background: var(--pcl-danger); color: var(--pcl-bg); }\r
.pcl-button--dangerQuiet { border-color: color-mix(in srgb, var(--pcl-danger) 26%, var(--pcl-line)); background: transparent; color: var(--pcl-danger); }\r
.pcl-button--dangerQuiet:hover:not(:disabled) { background: color-mix(in srgb, var(--pcl-danger) 11%, transparent); }\r
.pcl-textButton {\r
  align-self: flex-start;\r
  margin-top: 5px;\r
  padding: 4px 0;\r
  border: 0;\r
  background: transparent;\r
  color: var(--pcl-accent);\r
  font: inherit;\r
  font-size: 12px;\r
  font-weight: 600;\r
  cursor: pointer;\r
}\r
.pcl-textButton:hover { text-decoration: underline; text-underline-offset: 3px; }\r
.pcl-textLink {\r
  display: inline-flex;\r
  align-items: center;\r
  gap: 6px;\r
  color: var(--pcl-muted);\r
  font-size: 12px;\r
  text-decoration: none;\r
}\r
.pcl-textLink:hover { color: var(--pcl-text); text-decoration: underline; text-underline-offset: 3px; }\r
.pcl-iconButton {\r
  display: grid;\r
  place-items: center;\r
  flex-shrink: 0;\r
  width: 30px;\r
  height: 30px;\r
  padding: 0;\r
  border: 1px solid var(--pcl-line);\r
  border-radius: 9px;\r
  background: transparent;\r
  color: var(--pcl-muted);\r
  cursor: pointer;\r
  transition: background-color 0.15s ease, border-color 0.15s ease, color 0.15s ease;\r
}\r
.pcl-iconButton:hover:not(:disabled) { color: var(--pcl-text); border-color: var(--pcl-line-strong); background: var(--pcl-surface-2); }\r
.pcl-iconButton:disabled { opacity: 0.45; cursor: not-allowed; }\r
.pcl-iconButton--danger:hover:not(:disabled) { color: var(--pcl-danger); border-color: color-mix(in srgb, var(--pcl-danger) 35%, var(--pcl-line)); background: color-mix(in srgb, var(--pcl-danger) 8%, transparent); }\r
\r
.pcl-pill {\r
  display: inline-flex;\r
  align-items: center;\r
  gap: 5px;\r
  width: fit-content;\r
  padding: 3px 8px;\r
  border: 1px solid var(--pcl-line);\r
  border-radius: 999px;\r
  background: var(--pcl-surface-2);\r
  color: var(--pcl-muted);\r
  font-size: 10.5px;\r
  font-weight: 650;\r
  line-height: 1.35;\r
  white-space: nowrap;\r
}\r
.pcl-pill--success { border-color: color-mix(in srgb, var(--pcl-success) 30%, var(--pcl-line)); color: var(--pcl-success); background: color-mix(in srgb, var(--pcl-success) 9%, transparent); }\r
.pcl-pill--warn { border-color: color-mix(in srgb, var(--pcl-warn) 30%, var(--pcl-line)); color: var(--pcl-warn); background: color-mix(in srgb, var(--pcl-warn) 10%, transparent); }\r
.pcl-pill--danger { border-color: color-mix(in srgb, var(--pcl-danger) 30%, var(--pcl-line)); color: var(--pcl-danger); background: color-mix(in srgb, var(--pcl-danger) 9%, transparent); }\r
\r
.pcl-spinnerWrap { display: inline-flex; align-items: center; justify-content: center; }\r
.pcl-spinner {\r
  display: inline-block;\r
  width: 16px;\r
  height: 16px;\r
  border: 2px solid color-mix(in srgb, currentColor 24%, transparent);\r
  border-top-color: currentColor;\r
  border-radius: 50%;\r
  animation: pcl-spin 0.8s linear infinite;\r
}\r
\r
/* Hero ------------------------------------------------------------------------------------ */\r
.pcl-hero {\r
  display: grid;\r
  grid-template-columns: minmax(0, 1.25fr) minmax(310px, 0.82fr);\r
  gap: clamp(22px, 3.4vw, 52px);\r
  align-items: center;\r
  padding: clamp(30px, 4.1vw, 54px) 0 clamp(25px, 3.2vw, 40px);\r
}\r
.pcl-kicker {\r
  display: flex;\r
  align-items: center;\r
  gap: 10px;\r
  margin: 0 0 17px;\r
  color: var(--pcl-muted);\r
  font-family: var(--pcl-mono);\r
  font-size: 10.5px;\r
  font-weight: 600;\r
  letter-spacing: 0.14em;\r
}\r
.pcl-kickerDash { display: inline-block; width: 26px; height: 1px; background: var(--pcl-muted); opacity: 0.7; }\r
.pcl-heroTitle {\r
  margin: 0;\r
  color: var(--pcl-text);\r
  font-family: var(--pcl-serif);\r
  font-size: clamp(39px, 4.55vw, 64px);\r
  font-weight: 600;\r
  line-height: 1.12;\r
  letter-spacing: -0.035em;\r
}\r
.pcl-heroTitle span, .pcl-heroTitle em { display: block; text-wrap: balance; }\r
.pcl-heroTitle em {\r
  margin-top: 3px;\r
  color: var(--pcl-accent);\r
  font-weight: 500;\r
  font-style: italic;\r
  text-decoration: underline;\r
  text-decoration-color: color-mix(in srgb, var(--pcl-accent) 28%, transparent);\r
  text-decoration-thickness: 1px;\r
  text-underline-offset: 9px;\r
}\r
:lang(zh) .pcl-heroTitle em { font-style: normal; letter-spacing: -0.045em; }\r
.pcl-heroSub {\r
  max-width: 530px;\r
  margin: 25px 0 16px;\r
  color: var(--pcl-muted);\r
  font-size: 15px;\r
  line-height: 1.75;\r
  text-wrap: pretty;\r
}\r
.pcl-proofRow { display: flex; flex-wrap: wrap; gap: 7px; }\r
.pcl-proofRow span {\r
  display: inline-flex;\r
  align-items: center;\r
  gap: 5px;\r
  padding: 4px 8px;\r
  border: 1px solid var(--pcl-line);\r
  border-radius: 7px;\r
  background: color-mix(in srgb, var(--pcl-surface) 66%, transparent);\r
  color: var(--pcl-muted);\r
  font-size: 10.5px;\r
  line-height: 1.4;\r
}\r
.pcl-onboardCard {\r
  display: flex;\r
  align-items: center;\r
  gap: 11px;\r
  width: min(100%, 590px);\r
  margin-top: 21px;\r
  padding: 12px 14px;\r
  border: 1px solid var(--pcl-line-strong);\r
  border-radius: 15px;\r
  background: var(--pcl-surface);\r
  color: var(--pcl-text);\r
  text-align: left;\r
  cursor: pointer;\r
  transition: border-color 0.16s ease, transform 0.16s ease, box-shadow 0.16s ease;\r
}\r
.pcl-onboardCard:hover { transform: translateY(-2px); border-color: var(--pcl-accent); box-shadow: var(--pcl-shadow); }\r
.pcl-onboardGlyph {\r
  display: grid;\r
  place-items: center;\r
  width: 37px;\r
  height: 37px;\r
  flex-shrink: 0;\r
  border: 1px solid color-mix(in srgb, var(--pcl-warn) 30%, var(--pcl-line));\r
  border-radius: 11px;\r
  color: var(--pcl-warn);\r
  background: color-mix(in srgb, var(--pcl-warn) 10%, transparent);\r
}\r
.pcl-onboardCopy { display: flex; flex-direction: column; gap: 2px; min-width: 0; flex: 1; }\r
.pcl-onboardCopy strong { font-size: 12.5px; font-weight: 650; }\r
.pcl-onboardCopy small { color: var(--pcl-muted); font-size: 11px; line-height: 1.45; }\r
.pcl-onboardCta {\r
  display: inline-flex;\r
  align-items: center;\r
  gap: 5px;\r
  flex-shrink: 0;\r
  color: var(--pcl-accent);\r
  font-size: 12px;\r
  font-weight: 650;\r
}\r
\r
/* Target card ----------------------------------------------------------------------------- */\r
.pcl-targetCard {\r
  position: relative;\r
  overflow: hidden;\r
  padding: 18px 20px 18px;\r
  border: 1px solid var(--pcl-line);\r
  border-radius: 24px;\r
  background:\r
    radial-gradient(240px 200px at 104% 2%, color-mix(in srgb, var(--pcl-accent) 10%, transparent), transparent 70%),\r
    linear-gradient(142deg, color-mix(in srgb, var(--pcl-accent) 4%, var(--pcl-surface)), var(--pcl-surface) 64%);\r
  box-shadow: var(--pcl-highlight), var(--pcl-shadow);\r
}\r
.pcl-targetCard::before {\r
  content: "";\r
  position: absolute;\r
  top: 11px;\r
  right: 18px;\r
  width: 52px;\r
  height: 52px;\r
  border-top: 1px solid color-mix(in srgb, var(--pcl-line-strong) 75%, transparent);\r
  border-right: 1px solid color-mix(in srgb, var(--pcl-line-strong) 75%, transparent);\r
  border-radius: 0 10px 0 0;\r
  pointer-events: none;\r
  opacity: 0.8;\r
}\r
.pcl-targetTop { display: flex; align-items: center; justify-content: space-between; gap: 10px; }\r
.pcl-microEyebrow {\r
  margin: 0;\r
  color: var(--pcl-muted);\r
  font-family: var(--pcl-mono);\r
  font-size: 10px;\r
  font-weight: 600;\r
  letter-spacing: 0.13em;\r
  text-transform: uppercase;\r
}\r
.pcl-targetMain { display: flex; align-items: center; justify-content: space-between; gap: 10px; min-height: 144px; }\r
.pcl-targetCopy { min-width: 0; position: relative; z-index: 1; }\r
.pcl-targetKicker {\r
  display: block;\r
  margin-top: 7px;\r
  color: var(--pcl-muted);\r
  font-family: var(--pcl-mono);\r
  font-size: 9.5px;\r
  font-weight: 600;\r
  letter-spacing: 0.13em;\r
}\r
.pcl-targetVersion {\r
  margin: 2px 0 7px;\r
  color: var(--pcl-text);\r
  font-family: var(--pcl-serif);\r
  font-size: clamp(38px, 3.5vw, 50px);\r
  font-weight: 600;\r
  line-height: 1;\r
  letter-spacing: -0.045em;\r
  white-space: nowrap;\r
}\r
.pcl-targetLoader { display: flex; align-items: center; flex-wrap: wrap; gap: 6px; color: var(--pcl-muted); font-size: 12px; }\r
.pcl-targetLoader span:first-child { color: var(--pcl-text); font-weight: 650; }\r
.pcl-blockScene {\r
  width: clamp(140px, 15.5vw, 186px);\r
  height: auto;\r
  flex-shrink: 0;\r
  margin: -4px -24px -22px 0;\r
  pointer-events: none;\r
}\r
.pcl-targetEmptyTitle {\r
  margin: 8px 0 7px;\r
  color: var(--pcl-text);\r
  font-family: var(--pcl-serif);\r
  font-size: clamp(22px, 2vw, 27px);\r
  font-weight: 600;\r
  line-height: 1.15;\r
  letter-spacing: -0.03em;\r
  white-space: nowrap;\r
}\r
.pcl-targetEmptyBody { margin: 0; color: var(--pcl-muted); font-size: 12px; line-height: 1.65; max-width: 235px; }\r
.pcl-targetFacts { display: grid; gap: 7px; margin: 2px 0 14px; position: relative; z-index: 1; }\r
.pcl-targetFacts div { display: grid; gap: 1px; min-width: 0; }\r
.pcl-targetFacts dt { color: var(--pcl-muted); font-family: var(--pcl-mono); font-size: 9.5px; letter-spacing: 0.1em; text-transform: uppercase; }\r
.pcl-targetFacts dd { margin: 0; overflow: hidden; color: var(--pcl-text); font-family: var(--pcl-mono); font-size: 11.5px; line-height: 1.5; text-overflow: ellipsis; white-space: nowrap; }\r
.pcl-targetButton { width: 100%; min-height: 35px; padding: 7px 12px; font-size: 12px; }\r
.pcl-liveDot { display: inline-block; width: 6px; height: 6px; flex-shrink: 0; border-radius: 50%; background: var(--pcl-idle); }\r
.pcl-liveDot.is-on { background: var(--pcl-success); box-shadow: 0 0 0 3px color-mix(in srgb, var(--pcl-success) 17%, transparent); }\r
\r
.pcl-compactBar {\r
  display: flex;\r
  align-items: center;\r
  justify-content: space-between;\r
  gap: 12px;\r
  margin-top: 14px;\r
  padding: 11px 13px;\r
  border: 1px solid var(--pcl-line);\r
  border-radius: 14px;\r
  background: color-mix(in srgb, var(--pcl-surface) 78%, transparent);\r
}\r
.pcl-compactTarget { display: flex; align-items: center; gap: 10px; min-width: 0; }\r
.pcl-compactTargetCopy { display: flex; flex-direction: column; gap: 2px; min-width: 0; }\r
.pcl-compactTargetCopy strong { color: var(--pcl-text); font-size: 12px; font-weight: 650; line-height: 1.4; }\r
.pcl-compactTargetCopy small { overflow: hidden; color: var(--pcl-muted); font-family: var(--pcl-mono); font-size: 10.5px; line-height: 1.45; text-overflow: ellipsis; white-space: nowrap; }\r
\r
/* Navigation ------------------------------------------------------------------------------ */\r
.pcl-navRow {\r
  display: flex;\r
  align-items: center;\r
  justify-content: space-between;\r
  gap: 12px;\r
  border-bottom: 1px solid var(--pcl-line);\r
}\r
.pcl-tabs { display: flex; gap: 3px; min-width: 0; }\r
.pcl-tab {\r
  display: inline-flex;\r
  align-items: center;\r
  gap: 7px;\r
  margin-bottom: -1px;\r
  padding: 11px 15px 12px;\r
  border: 0;\r
  border-bottom: 2px solid transparent;\r
  border-radius: 11px 11px 0 0;\r
  background: transparent;\r
  color: var(--pcl-muted);\r
  font-size: 13.5px;\r
  font-weight: 650;\r
  white-space: nowrap;\r
  cursor: pointer;\r
  transition: color 0.15s ease, background-color 0.15s ease, border-color 0.15s ease;\r
}\r
.pcl-tab:hover { color: var(--pcl-text); background: var(--pcl-surface-2); }\r
.pcl-tab.is-active { border-bottom-color: var(--pcl-text); color: var(--pcl-text); }\r
.pcl-tabPanel { display: block; }\r
.pcl-tabCount, .pcl-countBubble {\r
  display: inline-flex;\r
  align-items: center;\r
  justify-content: center;\r
  min-width: 19px;\r
  height: 18px;\r
  padding: 0 6px;\r
  border: 1px solid var(--pcl-line);\r
  border-radius: 999px;\r
  background: var(--pcl-surface-2);\r
  color: var(--pcl-muted);\r
  font-family: var(--pcl-mono);\r
  font-variant-numeric: tabular-nums;\r
  font-size: 10px;\r
  font-weight: 600;\r
  line-height: 1;\r
}\r
.pcl-tab.is-active .pcl-tabCount { border-color: transparent; background: var(--pcl-text); color: var(--pcl-bg); }\r
.pcl-checkBtn {\r
  display: inline-flex;\r
  align-items: center;\r
  gap: 7px;\r
  flex-shrink: 0;\r
  padding: 7px 12px;\r
  border: 1px solid var(--pcl-line);\r
  border-radius: 999px;\r
  background: var(--pcl-surface);\r
  color: var(--pcl-text);\r
  font: inherit;\r
  font-size: 12px;\r
  font-weight: 600;\r
  cursor: pointer;\r
  transition: border-color 0.15s ease, background-color 0.15s ease;\r
}\r
.pcl-checkBtn:hover:not(:disabled) { border-color: var(--pcl-line-strong); background: var(--pcl-surface-2); }\r
.pcl-checkBtn:disabled { opacity: 0.48; cursor: not-allowed; }\r
.pcl-checkBtn.has-badge { border-color: color-mix(in srgb, var(--pcl-warn) 45%, var(--pcl-line)); }\r
.pcl-checkBtn .pcl-countBubble { border-color: transparent; background: var(--pcl-warn); color: var(--pcl-bg); }\r
\r
/* Discover section ------------------------------------------------------------------------ */\r
.pcl-section { display: flex; flex-direction: column; gap: 17px; padding-top: 21px; }\r
.pcl-kindGrid { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 9px; }\r
.pcl-kindPanel { display: flex; flex-direction: column; gap: 17px; }\r
.pcl-kindCard {\r
  display: flex;\r
  align-items: center;\r
  gap: 10px;\r
  min-width: 0;\r
  padding: 10px 11px;\r
  border: 1px solid var(--pcl-line);\r
  border-radius: 15px;\r
  background: var(--pcl-surface);\r
  color: var(--pcl-text);\r
  text-align: left;\r
  cursor: pointer;\r
  transition: transform 0.16s ease, border-color 0.16s ease, background-color 0.16s ease, box-shadow 0.16s ease;\r
}\r
.pcl-kindCard:hover { transform: translateY(-1px); border-color: var(--pcl-line-strong); background: color-mix(in srgb, var(--pcl-surface) 84%, var(--pcl-surface-2)); box-shadow: var(--pcl-shadow-sm); }\r
.pcl-kindCard.is-active {\r
  border-color: color-mix(in srgb, var(--pcl-kind-color) 52%, var(--pcl-text));\r
  background: color-mix(in srgb, var(--pcl-kind-color) 7%, var(--pcl-surface));\r
  box-shadow: var(--pcl-highlight), 0 10px 22px -20px color-mix(in srgb, var(--pcl-kind-color) 65%, var(--pcl-text));\r
}\r
.pcl-kindGlyph {\r
  display: grid;\r
  place-items: center;\r
  width: 35px;\r
  height: 35px;\r
  flex-shrink: 0;\r
  border: 1px solid color-mix(in srgb, var(--pcl-kind-color) 26%, transparent);\r
  border-radius: 11px;\r
  background: color-mix(in srgb, var(--pcl-kind-color) 15%, var(--pcl-surface));\r
  color: var(--pcl-kind-color);\r
}\r
.pcl-kindCopy { display: flex; flex-direction: column; gap: 1px; min-width: 0; overflow: hidden; }\r
.pcl-kindName { color: var(--pcl-text); font-size: 13px; font-weight: 650; white-space: nowrap; }\r
.pcl-kindHint { overflow: hidden; color: var(--pcl-muted); font-size: 10.5px; line-height: 1.45; text-overflow: ellipsis; white-space: nowrap; }\r
.pcl-kind-mod { --pcl-kind-color: #72a763; }\r
.pcl-kind-shader { --pcl-kind-color: #d3984d; }\r
.pcl-kind-resourcepack { --pcl-kind-color: #5c9ebf; }\r
.pcl-kind-modpack { --pcl-kind-color: #b67958; }\r
.pcl-kind-world { --pcl-kind-color: #8794cc; }\r
\r
.pcl-searchBar { display: flex; align-items: center; gap: 9px; flex-wrap: wrap; }\r
.pcl-searchField {\r
  display: flex;\r
  align-items: center;\r
  flex: 1 1 320px;\r
  gap: 9px;\r
  height: 46px;\r
  padding: 0 13px;\r
  border: 1px solid var(--pcl-line-strong);\r
  border-radius: 14px;\r
  background: var(--pcl-surface);\r
  color: var(--pcl-muted);\r
  transition: border-color 0.16s ease, box-shadow 0.16s ease, color 0.16s ease;\r
}\r
.pcl-searchField:focus-within {\r
  border-color: var(--pcl-accent);\r
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--pcl-accent) 18%, transparent);\r
  color: var(--pcl-text);\r
}\r
.pcl-searchField input {\r
  flex: 1;\r
  min-width: 0;\r
  height: 100%;\r
  padding: 0;\r
  border: 0;\r
  outline: 0;\r
  background: transparent;\r
  color: var(--pcl-text);\r
  font-size: 13.5px;\r
}\r
.pcl-searchField input::placeholder { color: color-mix(in srgb, var(--pcl-muted) 78%, transparent); }\r
.pcl-searchClear {\r
  display: grid;\r
  place-items: center;\r
  width: 24px;\r
  height: 24px;\r
  flex-shrink: 0;\r
  padding: 0;\r
  border: 0;\r
  border-radius: 50%;\r
  background: var(--pcl-surface-2);\r
  color: var(--pcl-muted);\r
  cursor: pointer;\r
  transition: background-color 0.14s ease, color 0.14s ease;\r
}\r
.pcl-searchClear:hover { color: var(--pcl-text); background: color-mix(in srgb, var(--pcl-line) 55%, var(--pcl-surface-2)); }\r
.pcl-searchSubmit { height: 46px; padding: 0 20px; border-radius: 14px; }\r
.pcl-sortSelect {\r
  position: relative;\r
  display: flex;\r
  align-items: center;\r
  gap: 7px;\r
  height: 46px;\r
  padding: 0 12px;\r
  border: 1px solid var(--pcl-line);\r
  border-radius: 14px;\r
  background: var(--pcl-surface);\r
  color: var(--pcl-muted);\r
  font-size: 11px;\r
  white-space: nowrap;\r
  transition: border-color 0.15s ease, box-shadow 0.15s ease;\r
}\r
.pcl-sortSelect:hover { border-color: var(--pcl-line-strong); }\r
.pcl-sortSelect:focus-within { border-color: var(--pcl-accent); box-shadow: 0 0 0 3px color-mix(in srgb, var(--pcl-accent) 14%, transparent); }\r
.pcl-sortSelect select {\r
  max-width: 130px;\r
  padding: 0 19px 0 0;\r
  border: 0;\r
  outline: 0;\r
  appearance: none;\r
  background: transparent;\r
  color: var(--pcl-text);\r
  font-size: 12.5px;\r
  font-weight: 600;\r
  cursor: pointer;\r
}\r
.pcl-sortSelect > svg { position: absolute; right: 10px; pointer-events: none; color: var(--pcl-muted); }\r
.pcl-sortSelect option { background: var(--pcl-surface); color: var(--pcl-text); }\r
.pcl-resultsMeta { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 6px 12px; margin-top: -4px; }\r
.pcl-filterLine { display: flex; align-items: center; gap: 8px; margin: 0; color: var(--pcl-muted); font-size: 11.5px; }\r
.pcl-resultCount { margin: 0; color: var(--pcl-muted); font-family: var(--pcl-mono); font-variant-numeric: tabular-nums; font-size: 10.5px; letter-spacing: 0.02em; }\r
\r
/* Cards ----------------------------------------------------------------------------------- */\r
.pcl-cardGrid { display: grid; grid-template-columns: repeat(auto-fill, minmax(264px, 1fr)); gap: 13px; }\r
.pcl-card {\r
  position: relative;\r
  display: flex;\r
  flex-direction: column;\r
  gap: 10px;\r
  min-height: 213px;\r
  overflow: hidden;\r
  padding: 17px 16px 13px;\r
  border: 1px solid var(--pcl-line);\r
  border-radius: 18px;\r
  background: var(--pcl-surface);\r
  color: var(--pcl-text);\r
  box-shadow: var(--pcl-highlight);\r
  transition: transform 0.17s ease, border-color 0.17s ease, background-color 0.17s ease, box-shadow 0.17s ease;\r
}\r
.pcl-card::before {\r
  content: "";\r
  position: absolute;\r
  inset: 0 auto auto 0;\r
  width: 100%;\r
  height: 2px;\r
  background: linear-gradient(90deg, var(--pcl-kind-color), transparent 68%);\r
  opacity: 0.58;\r
  transition: opacity 0.18s ease;\r
}\r
.pcl-card:hover { transform: translateY(-2px); border-color: var(--pcl-line-strong); background: color-mix(in srgb, var(--pcl-surface) 92%, var(--pcl-surface-2)); box-shadow: var(--pcl-highlight), var(--pcl-shadow); }\r
.pcl-card:hover::before { opacity: 0.94; }\r
.pcl-cardTop { display: flex; align-items: flex-start; gap: 10px; }\r
.pcl-cardHeading { display: flex; flex-direction: column; gap: 2px; min-width: 0; }\r
.pcl-cardTitle {\r
  padding: 0;\r
  border: 0;\r
  background: transparent;\r
  color: var(--pcl-text);\r
  font: inherit;\r
  font-size: 14.5px;\r
  font-weight: 650;\r
  line-height: 1.35;\r
  letter-spacing: -0.01em;\r
  text-align: left;\r
  overflow-wrap: anywhere;\r
  cursor: pointer;\r
}\r
.pcl-cardTitle:hover { text-decoration: underline; text-underline-offset: 3px; }\r
.pcl-cardAuthor { overflow: hidden; color: var(--pcl-muted); font-size: 11.5px; text-overflow: ellipsis; white-space: nowrap; }\r
.pcl-cardDesc {\r
  display: -webkit-box;\r
  margin: 0;\r
  overflow: hidden;\r
  color: var(--pcl-muted);\r
  font-size: 12.5px;\r
  line-height: 1.62;\r
  -webkit-box-orient: vertical;\r
  -webkit-line-clamp: 3;\r
  min-height: 3.05em;\r
}\r
.pcl-tagRow { display: flex; flex-wrap: wrap; gap: 5px; min-height: 20px; }\r
.pcl-tag {\r
  display: inline-block;\r
  padding: 2px 6px;\r
  border: 1px solid var(--pcl-line);\r
  border-radius: 6px;\r
  background: color-mix(in srgb, var(--pcl-surface-2) 70%, transparent);\r
  color: var(--pcl-muted);\r
  font-family: var(--pcl-mono);\r
  font-size: 10.5px;\r
  line-height: 1.45;\r
  white-space: nowrap;\r
}\r
.pcl-cardFooter { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-top: auto; padding-top: 3px; }\r
.pcl-cardStats { display: flex; align-items: center; gap: 10px; color: var(--pcl-muted); font-family: var(--pcl-mono); font-variant-numeric: tabular-nums; font-size: 11px; }\r
.pcl-installedTag {\r
  display: inline-flex;\r
  align-items: center;\r
  gap: 4px;\r
  max-width: 100%;\r
  overflow: hidden;\r
  padding: 2px 7px;\r
  border: 1px solid color-mix(in srgb, var(--pcl-success) 32%, var(--pcl-line));\r
  border-radius: 6px;\r
  background: color-mix(in srgb, var(--pcl-success) 9%, transparent);\r
  color: var(--pcl-success);\r
  font-size: 10.5px;\r
  font-weight: 650;\r
  line-height: 1.45;\r
  text-overflow: ellipsis;\r
  white-space: nowrap;\r
}\r
.pcl-cardStats span { display: inline-flex; align-items: center; gap: 4px; }\r
.pcl-cardAction {\r
  display: inline-flex;\r
  align-items: center;\r
  gap: 4px;\r
  padding: 4px 0 4px 4px;\r
  border: 0;\r
  background: transparent;\r
  color: var(--pcl-text);\r
  font: inherit;\r
  font-size: 11.5px;\r
  font-weight: 650;\r
  white-space: nowrap;\r
  cursor: pointer;\r
}\r
.pcl-cardAction:hover { color: var(--pcl-accent); }\r
.pcl-cardAction .pcl-icon { transition: transform 0.15s ease; }\r
.pcl-cardAction:hover .pcl-icon { transform: translateX(2px); }\r
\r
.pcl-projectIcon {\r
  display: grid;\r
  place-items: center;\r
  flex-shrink: 0;\r
  width: 43px;\r
  height: 43px;\r
  overflow: hidden;\r
  border: 1px solid color-mix(in srgb, var(--pcl-kind-color) 26%, var(--pcl-line));\r
  border-radius: 12px;\r
  background: color-mix(in srgb, var(--pcl-kind-color) 15%, var(--pcl-surface-2));\r
  color: var(--pcl-kind-color);\r
  font-family: var(--pcl-mono);\r
}\r
.pcl-projectIcon img { display: block; width: 100%; height: 100%; object-fit: cover; }\r
.pcl-projectIcon--lg { width: 60px; height: 60px; border-radius: 16px; }\r
.pcl-monogram { color: var(--pcl-text); font-size: 11px; font-weight: 700; letter-spacing: -0.02em; }\r
.pcl-projectIcon--lg .pcl-monogram { font-size: 17px; }\r
\r
.pcl-loadMoreRow { display: flex; align-items: center; justify-content: center; padding: 7px 0 0; }\r
.pcl-endMark { color: var(--pcl-muted); font-family: var(--pcl-mono); font-size: 10px; letter-spacing: 0.05em; opacity: 0.7; }\r
\r
/* Empty, error, skeleton ----------------------------------------------------------------- */\r
.pcl-empty {\r
  display: flex;\r
  align-items: center;\r
  gap: 20px;\r
  padding: 25px 27px;\r
  border: 1px dashed var(--pcl-line-strong);\r
  border-radius: 20px;\r
  background: color-mix(in srgb, var(--pcl-surface) 66%, transparent);\r
  color: var(--pcl-muted);\r
}\r
.pcl-emptyBlocks { width: 126px; height: auto; flex-shrink: 0; color: var(--pcl-muted); }\r
.pcl-emptyTitle { margin: 0 0 5px; color: var(--pcl-text); font-family: var(--pcl-serif); font-size: 24px; font-weight: 600; line-height: 1.15; letter-spacing: -0.025em; }\r
.pcl-emptyBody { max-width: 490px; margin: 0; color: var(--pcl-muted); font-size: 12.5px; line-height: 1.7; }\r
.pcl-emptyActions { display: flex; gap: 8px; margin-top: 12px; flex-wrap: wrap; }\r
.pcl-errorPanel {\r
  display: flex;\r
  align-items: flex-start;\r
  gap: 10px;\r
  padding: 13px 15px;\r
  border: 1px solid color-mix(in srgb, var(--pcl-danger) 28%, var(--pcl-line));\r
  border-radius: 13px;\r
  background: color-mix(in srgb, var(--pcl-danger) 7%, var(--pcl-surface));\r
  color: var(--pcl-text);\r
  font-size: 12.5px;\r
}\r
.pcl-errorPanel > div { flex: 1; min-width: 0; }\r
.pcl-errorPanel strong { font-weight: 650; }\r
.pcl-errorPanel p { margin: 3px 0 0; color: var(--pcl-muted); overflow-wrap: anywhere; }\r
.pcl-errorIcon { display: inline-flex; color: var(--pcl-danger); margin-top: 1px; }\r
.pcl-errorPanel .pcl-button { flex-shrink: 0; }\r
.pcl-inlineError { margin: 0; padding: 9px 11px; border: 1px solid color-mix(in srgb, var(--pcl-danger) 30%, var(--pcl-line)); border-radius: 10px; background: color-mix(in srgb, var(--pcl-danger) 8%, transparent); color: var(--pcl-danger); font-size: 12px; line-height: 1.55; overflow-wrap: anywhere; }\r
.pcl-inlineHint { margin: 0; color: var(--pcl-muted); font-size: 11.5px; line-height: 1.55; }\r
.pcl-callout { display: flex; align-items: flex-start; gap: 10px; padding: 12px 14px; border: 1px solid var(--pcl-line); border-radius: 13px; background: var(--pcl-surface-2); color: var(--pcl-text); font-size: 12.5px; line-height: 1.6; }\r
.pcl-callout > .pcl-icon, .pcl-callout > svg { flex-shrink: 0; color: var(--pcl-warn); margin-top: 2px; }\r
.pcl-callout--warn { border-color: color-mix(in srgb, var(--pcl-warn) 28%, var(--pcl-line)); background: color-mix(in srgb, var(--pcl-warn) 8%, var(--pcl-surface)); }\r
.pcl-callout--pack { border-color: color-mix(in srgb, var(--pcl-accent) 28%, var(--pcl-line)); background: color-mix(in srgb, var(--pcl-accent) 7%, var(--pcl-surface)); }\r
.pcl-callout--pack > div { min-width: 0; }\r
.pcl-callout--pack p { margin: 3px 0 0; color: var(--pcl-muted); font-size: 12px; overflow-wrap: anywhere; }\r
.pcl-calloutGlyph { display: inline-flex; color: var(--pcl-accent); flex-shrink: 0; margin-top: 1px; }\r
.pcl-note { display: flex; align-items: flex-start; gap: 10px; padding: 12px 14px; border: 1px solid var(--pcl-line); border-radius: 14px; background: var(--pcl-surface); }\r
.pcl-note--safe { border-color: color-mix(in srgb, var(--pcl-success) 22%, var(--pcl-line)); background: color-mix(in srgb, var(--pcl-success) 6%, var(--pcl-surface)); max-width: 580px; }\r
.pcl-noteIcon { display: inline-flex; flex-shrink: 0; margin-top: 1px; color: var(--pcl-success); }\r
.pcl-note strong { display: block; font-size: 12.5px; font-weight: 650; }\r
.pcl-note p { margin: 2px 0 0; color: var(--pcl-muted); font-size: 12px; line-height: 1.65; }\r
.pcl-warningList { display: flex; flex-direction: column; gap: 5px; margin: 0; padding: 0; list-style: none; color: var(--pcl-warn); font-size: 12px; }\r
.pcl-warningList li { display: flex; align-items: flex-start; gap: 6px; overflow-wrap: anywhere; }\r
.pcl-warningList--tight { margin-top: -3px; }\r
.pcl-quietText { margin: 0; color: var(--pcl-muted); font-size: 12.5px; line-height: 1.7; }\r
.pcl-quietText--center { text-align: center; padding: 25px 0; }\r
\r
.pcl-skeletonCard { pointer-events: none; }\r
.pcl-skeletonRow { display: flex; align-items: center; gap: 10px; }\r
.pcl-skeletonCol { display: flex; flex-direction: column; gap: 7px; flex: 1; }\r
.pcl-skeleton { display: block; border-radius: 8px; background: linear-gradient(90deg, var(--pcl-surface-2) 20%, color-mix(in srgb, var(--pcl-surface-2) 45%, var(--pcl-surface)) 48%, var(--pcl-surface-2) 78%); background-size: 220% 100%; animation: pcl-shimmer 1.45s linear infinite; }\r
.pcl-skeletonIcon { width: 43px; height: 43px; border-radius: 12px; flex-shrink: 0; }\r
.pcl-skeletonTitle { width: 62%; height: 14px; }\r
.pcl-skeletonShort { width: 34%; height: 9px; }\r
.pcl-skeletonLine { width: 96%; height: 11px; margin-top: 3px; }\r
.pcl-skeletonLine--short { width: 70%; }\r
\r
/* World import ---------------------------------------------------------------------------- */\r
.pcl-worldLayout { display: grid; grid-template-columns: minmax(0, 1fr) minmax(305px, 0.8fr); gap: clamp(22px, 4.3vw, 56px); align-items: start; }\r
.pcl-worldIntro { padding-top: 4px; }\r
.pcl-panelTitle { margin: 4px 0 11px; color: var(--pcl-text); font-family: var(--pcl-serif); font-size: clamp(28px, 3.05vw, 42px); font-weight: 600; line-height: 1.13; letter-spacing: -0.03em; text-wrap: balance; }\r
.pcl-panelLead { max-width: 640px; margin: 0; color: var(--pcl-muted); font-size: 13px; line-height: 1.75; text-wrap: pretty; }\r
.pcl-ruleList { display: grid; gap: 9px; margin: 20px 0; padding: 0; list-style: none; }\r
.pcl-ruleList li { display: flex; align-items: center; gap: 9px; color: var(--pcl-text); font-size: 12.5px; }\r
.pcl-ruleList li > span { display: grid; place-items: center; width: 21px; height: 21px; flex-shrink: 0; border: 1px solid color-mix(in srgb, var(--pcl-success) 32%, var(--pcl-line)); border-radius: 50%; color: var(--pcl-success); background: color-mix(in srgb, var(--pcl-success) 8%, transparent); }\r
.pcl-worldSide { display: flex; flex-direction: column; gap: 14px; min-width: 0; }\r
.pcl-formCard { display: flex; flex-direction: column; gap: 13px; padding: 17px; border: 1px solid var(--pcl-line); border-radius: 20px; background: var(--pcl-surface); box-shadow: var(--pcl-highlight), var(--pcl-shadow); }\r
.pcl-segmented { display: grid; grid-template-columns: 1fr 1fr; gap: 4px; padding: 4px; border: 1px solid var(--pcl-line); border-radius: 12px; background: var(--pcl-surface-2); }\r
.pcl-segmented button { display: inline-flex; align-items: center; justify-content: center; gap: 6px; padding: 7px 6px; border: 0; border-radius: 8px; background: transparent; color: var(--pcl-muted); font: inherit; font-size: 11.5px; font-weight: 600; cursor: pointer; transition: background-color 0.15s ease, color 0.15s ease, box-shadow 0.15s ease; }\r
.pcl-segmented button.is-active { background: var(--pcl-surface); color: var(--pcl-text); box-shadow: 0 3px 8px -5px color-mix(in srgb, var(--pcl-text) 50%, transparent); }\r
.pcl-field { display: flex; flex-direction: column; gap: 5px; min-width: 0; margin: 0; padding: 0; border: 0; }\r
.pcl-fieldLabel, .pcl-subLabel { display: block; margin: 0; color: var(--pcl-text); font-size: 11.5px; font-weight: 650; letter-spacing: 0.01em; }\r
.pcl-field > input, .pcl-inputWithButton input {\r
  width: 100%;\r
  min-width: 0;\r
  padding: 9px 11px;\r
  border: 1px solid var(--pcl-line);\r
  border-radius: 10px;\r
  outline: 0;\r
  background: var(--pcl-bg);\r
  color: var(--pcl-text);\r
  font: inherit;\r
  font-size: 12.5px;\r
  line-height: 1.5;\r
  transition: border-color 0.15s ease, box-shadow 0.15s ease;\r
}\r
.pcl-field > input::placeholder, .pcl-inputWithButton input::placeholder { color: color-mix(in srgb, var(--pcl-muted) 72%, transparent); }\r
.pcl-field > input:focus, .pcl-inputWithButton input:focus { border-color: var(--pcl-accent); box-shadow: 0 0 0 3px color-mix(in srgb, var(--pcl-accent) 15%, transparent); }\r
.pcl-fieldHint { margin: 1px 0 0; color: var(--pcl-muted); font-size: 11.5px; line-height: 1.55; }\r
.pcl-submitWide { width: 100%; min-height: 41px; }\r
.pcl-formFootnote { margin: 0; color: var(--pcl-muted); font-size: 11px; line-height: 1.55; }\r
.pcl-worldInstalled { padding: 4px 3px 0; }\r
.pcl-subhead { display: flex; align-items: center; gap: 8px; margin-bottom: 7px; }\r
.pcl-subhead h3 { margin: 0; color: var(--pcl-text); font-size: 12px; font-weight: 650; }\r
.pcl-countBadge { display: inline-flex; align-items: center; justify-content: center; min-width: 18px; height: 17px; padding: 0 5px; border: 1px solid var(--pcl-line); border-radius: 999px; color: var(--pcl-muted); font-family: var(--pcl-mono); font-size: 9.5px; }\r
.pcl-compactList { display: flex; flex-direction: column; gap: 4px; margin: 0; padding: 0; list-style: none; }\r
.pcl-compactList li { display: flex; align-items: center; gap: 9px; padding: 7px 0; }\r
.pcl-compactGlyph { display: grid; place-items: center; width: 29px; height: 29px; flex-shrink: 0; border-radius: 8px; background: color-mix(in srgb, var(--pcl-kind-color) 14%, var(--pcl-surface)); color: var(--pcl-kind-color); }\r
.pcl-compactCopy { display: flex; flex-direction: column; gap: 1px; flex: 1; min-width: 0; }\r
.pcl-compactCopy strong { overflow: hidden; color: var(--pcl-text); font-size: 12px; font-weight: 600; text-overflow: ellipsis; white-space: nowrap; }\r
.pcl-compactCopy small { overflow: hidden; color: var(--pcl-muted); font-family: var(--pcl-mono); font-size: 9.5px; text-overflow: ellipsis; white-space: nowrap; }\r
\r
/* Installed view -------------------------------------------------------------------------- */\r
.pcl-panelHead { display: flex; align-items: flex-start; justify-content: space-between; gap: 16px; flex-wrap: wrap; }\r
.pcl-panelHead > div { min-width: 0; }\r
.pcl-panelHeadActions { display: flex; align-items: center; justify-content: flex-end; flex-wrap: wrap; gap: 8px; }\r
.pcl-panelHead .pcl-panelTitle { margin-bottom: 8px; }\r
.pcl-inventory { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 9px; }\r
.pcl-inventoryCell { display: flex; align-items: center; gap: 9px; min-width: 0; padding: 10px 11px; border: 1px solid var(--pcl-line); border-radius: 14px; background: var(--pcl-surface); }\r
.pcl-inventoryGlyph { display: grid; place-items: center; width: 31px; height: 31px; flex-shrink: 0; border: 1px solid color-mix(in srgb, var(--pcl-kind-color) 24%, transparent); border-radius: 10px; background: color-mix(in srgb, var(--pcl-kind-color) 14%, var(--pcl-surface)); color: var(--pcl-kind-color); }\r
.pcl-inventoryCopy { display: flex; flex-direction: column; gap: 1px; flex: 1; min-width: 0; }\r
.pcl-inventoryCopy strong { color: var(--pcl-text); font-size: 11.5px; font-weight: 650; white-space: nowrap; }\r
.pcl-inventoryCopy small { overflow: hidden; color: var(--pcl-muted); font-family: var(--pcl-mono); font-size: 9px; text-overflow: ellipsis; white-space: nowrap; }\r
.pcl-inventoryNum { color: var(--pcl-text); font-family: var(--pcl-serif); font-variant-numeric: tabular-nums; font-size: 23px; font-weight: 600; line-height: 1; letter-spacing: -0.03em; white-space: nowrap; }\r
.pcl-inventoryNum em { color: var(--pcl-muted); font-family: var(--pcl-mono); font-size: 9.5px; font-style: normal; font-weight: 500; letter-spacing: 0; }\r
.pcl-filterPills { display: flex; flex-wrap: wrap; gap: 6px; }\r
.pcl-filterPills button { display: inline-flex; align-items: center; gap: 6px; padding: 5px 10px; border: 1px solid var(--pcl-line); border-radius: 999px; background: transparent; color: var(--pcl-muted); font: inherit; font-size: 11.5px; font-weight: 600; cursor: pointer; transition: background-color 0.15s ease, border-color 0.15s ease, color 0.15s ease; }\r
.pcl-filterPills button span { color: var(--pcl-muted); font-family: var(--pcl-mono); font-size: 9.5px; }\r
.pcl-filterPills button:hover { color: var(--pcl-text); border-color: var(--pcl-line-strong); }\r
.pcl-filterPills button.is-active { border-color: var(--pcl-text); background: var(--pcl-text); color: var(--pcl-bg); }\r
.pcl-filterPills button.is-active span { color: inherit; opacity: 0.68; }\r
.pcl-installList { display: flex; flex-direction: column; gap: 8px; }\r
.pcl-installRow { display: flex; align-items: center; gap: 12px; min-width: 0; padding: 13px 15px; border: 1px solid var(--pcl-line); border-radius: 16px; background: var(--pcl-surface); transition: border-color 0.15s ease, background-color 0.15s ease, box-shadow 0.15s ease; }\r
.pcl-installRow:hover { border-color: var(--pcl-line-strong); background: color-mix(in srgb, var(--pcl-surface) 92%, var(--pcl-surface-2)); box-shadow: var(--pcl-shadow-sm); }\r
.pcl-installRow.is-missing { opacity: 0.76; }\r
.pcl-installRow.is-disabled { opacity: 0.8; background: color-mix(in srgb, var(--pcl-surface) 88%, var(--pcl-surface-2)); }\r
.pcl-installGlyph { display: grid; place-items: center; width: 37px; height: 37px; flex-shrink: 0; border: 1px solid color-mix(in srgb, var(--pcl-kind-color) 25%, transparent); border-radius: 11px; background: color-mix(in srgb, var(--pcl-kind-color) 14%, var(--pcl-surface-2)); color: var(--pcl-kind-color); }\r
.pcl-installMain { display: flex; flex-direction: column; align-items: flex-start; gap: 4px; flex: 1; min-width: 0; }\r
.pcl-installTitleLine { display: flex; align-items: center; flex-wrap: wrap; gap: 6px; max-width: 100%; }\r
.pcl-installTitle { color: var(--pcl-text); font-size: 13.5px; font-weight: 650; line-height: 1.35; overflow-wrap: anywhere; }\r
.pcl-installMeta { display: flex; flex-wrap: wrap; gap: 3px 12px; color: var(--pcl-muted); font-size: 11.5px; line-height: 1.5; }\r
.pcl-pathCode { display: block; max-width: 100%; padding: 2px 5px; border-radius: 4px; background: var(--pcl-surface-2); color: var(--pcl-muted); font-family: var(--pcl-mono); font-size: 10.5px; line-height: 1.55; overflow-wrap: anywhere; }\r
.pcl-inventoryNote { display: flex; align-items: flex-start; gap: 7px; margin: 0; color: var(--pcl-muted); font-size: 11px; line-height: 1.6; }\r
.pcl-inventoryNote > svg { flex-shrink: 0; margin-top: 2px; }\r
\r
/* Updates view ---------------------------------------------------------------------------- */\r
.pcl-checking { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 10px; min-height: 190px; color: var(--pcl-muted); font-size: 12px; }\r
.pcl-updatesHeadline { display: flex; align-items: center; gap: 14px; padding: 20px 21px; border: 1px solid color-mix(in srgb, var(--pcl-success) 25%, var(--pcl-line)); border-radius: 18px; background: color-mix(in srgb, var(--pcl-success) 6%, var(--pcl-surface)); }\r
.pcl-bigTick { display: grid; place-items: center; width: 45px; height: 45px; flex-shrink: 0; border: 1px solid color-mix(in srgb, var(--pcl-success) 30%, var(--pcl-line)); border-radius: 50%; color: var(--pcl-success); background: color-mix(in srgb, var(--pcl-success) 10%, transparent); }\r
.pcl-updatesHeadline h3 { margin: 0 0 2px; font-family: var(--pcl-serif); font-size: 24px; font-weight: 600; letter-spacing: -0.02em; }\r
.pcl-updatesHeadline p { margin: 0 0 4px; color: var(--pcl-muted); font-size: 12px; line-height: 1.6; }\r
.pcl-updatesHeadline small { color: var(--pcl-muted); font-family: var(--pcl-mono); font-size: 10px; }\r
.pcl-packScans { display: flex; align-items: center; flex-wrap: wrap; gap: 6px; padding: 8px 10px; border: 1px solid var(--pcl-line); border-radius: 11px; background: color-mix(in srgb, var(--pcl-surface) 55%, transparent); }\r
.pcl-packScansLabel { color: var(--pcl-muted); font-family: var(--pcl-mono); font-size: 10px; letter-spacing: 0.04em; margin-right: 2px; }\r
.pcl-packScanChip { display: inline-flex; align-items: center; gap: 5px; padding: 2px 7px; border: 1px solid var(--pcl-line); border-radius: 7px; color: var(--pcl-muted); font-size: 10.5px; line-height: 1.55; }\r
.pcl-packScanChip strong { color: var(--pcl-text); font-weight: 600; max-width: 180px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }\r
.pcl-downloadStats { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 9px; }\r
.pcl-downloadStat { display: flex; align-items: baseline; justify-content: space-between; gap: 9px; padding: 11px 13px; border: 1px solid var(--pcl-line); border-radius: 12px; background: var(--pcl-surface); }\r
.pcl-downloadStat span { color: var(--pcl-muted); font-size: 11px; }\r
.pcl-downloadStat strong { font-family: var(--pcl-serif); font-variant-numeric: tabular-nums; font-size: 24px; line-height: 1; font-weight: 500; }\r
.pcl-downloadStat.is-active strong { color: var(--pcl-accent); }\r
.pcl-downloadStat.is-error strong { color: var(--pcl-danger); }\r
.pcl-downloadList { display: flex; flex-direction: column; gap: 9px; }\r
.pcl-downloadCard { display: flex; flex-direction: column; gap: 10px; padding: 13px 14px; border: 1px solid var(--pcl-line); border-left: 3px solid var(--pcl-line-strong); border-radius: 14px; background: var(--pcl-surface); }\r
.pcl-downloadCard.is-running { border-left-color: var(--pcl-accent); }\r
.pcl-downloadCard.is-done { border-left-color: var(--pcl-success); }\r
.pcl-downloadCard.is-error { border-left-color: var(--pcl-danger); }\r
.pcl-downloadHead { display: flex; align-items: flex-start; gap: 9px; }\r
.pcl-downloadGlyph { display: grid; place-items: center; width: 29px; height: 29px; flex-shrink: 0; border: 1px solid var(--pcl-line); border-radius: 9px; color: var(--pcl-muted); background: var(--pcl-surface-2); }\r
.pcl-downloadGlyph.is-error { color: var(--pcl-danger); }\r
.pcl-downloadGlyph.is-done { color: var(--pcl-success); }\r
.pcl-downloadTitle { display: flex; flex-direction: column; gap: 3px; min-width: 0; flex: 1; }\r
.pcl-downloadTitle > div { display: flex; align-items: center; flex-wrap: wrap; gap: 6px; }\r
.pcl-downloadTitle strong { font-size: 13px; font-weight: 650; }\r
.pcl-downloadTitle small { color: var(--pcl-muted); font-size: 11px; line-height: 1.5; overflow-wrap: anywhere; }\r
.pcl-downloadStatus { display: inline-flex; align-items: center; padding: 1px 6px; border: 1px solid var(--pcl-line); border-radius: 999px; color: var(--pcl-muted); font-family: var(--pcl-mono); font-size: 9.5px; }\r
.pcl-downloadStatus.is-running { color: var(--pcl-accent); border-color: color-mix(in srgb, var(--pcl-accent) 30%, var(--pcl-line)); }\r
.pcl-downloadStatus.is-done { color: var(--pcl-success); border-color: color-mix(in srgb, var(--pcl-success) 30%, var(--pcl-line)); }\r
.pcl-downloadStatus.is-error { color: var(--pcl-danger); border-color: color-mix(in srgb, var(--pcl-danger) 30%, var(--pcl-line)); }\r
.pcl-downloadMeta { display: flex; align-items: center; flex-wrap: wrap; gap: 4px 12px; color: var(--pcl-muted); font-family: var(--pcl-mono); font-size: 10px; line-height: 1.5; }\r
.pcl-downloadError { display: flex; align-items: flex-start; gap: 5px; margin: 0; color: var(--pcl-danger); font-size: 11.5px; line-height: 1.55; overflow-wrap: anywhere; }\r
.pcl-downloadResult { margin: 0; color: var(--pcl-muted); font-size: 11.5px; }\r
.pcl-downloadBackup { display: block; padding: 4px 6px; border-radius: 5px; background: var(--pcl-surface-2); color: var(--pcl-muted); font-family: var(--pcl-mono); font-size: 9.5px; line-height: 1.5; overflow-wrap: anywhere; }\r
.pcl-updatesHeadline.is-uncertain { border-color: color-mix(in srgb, var(--pcl-warn) 28%, var(--pcl-line)); background: color-mix(in srgb, var(--pcl-warn) 6%, var(--pcl-surface)); }\r
.pcl-updatesHeadline.is-uncertain .pcl-bigTick { color: var(--pcl-warn); border-color: color-mix(in srgb, var(--pcl-warn) 32%, var(--pcl-line)); background: color-mix(in srgb, var(--pcl-warn) 9%, transparent); }\r
.pcl-skippedBox { padding: 10px 13px; border: 1px dashed var(--pcl-line-strong); border-radius: 13px; background: color-mix(in srgb, var(--pcl-surface) 52%, transparent); }\r
.pcl-skippedBox h3 { display: flex; align-items: center; gap: 6px; margin: 0 0 6px; color: var(--pcl-muted); font-size: 11.5px; font-weight: 650; }\r
.pcl-skippedBox ul { display: flex; flex-direction: column; gap: 5px; margin: 0; padding: 0; list-style: none; }\r
.pcl-skippedBox li { display: flex; flex-wrap: wrap; gap: 3px 10px; font-size: 11.5px; line-height: 1.55; }\r
.pcl-skippedBox li strong { color: var(--pcl-text); font-weight: 600; }\r
.pcl-skippedBox li span { color: var(--pcl-muted); }\r
.pcl-snapshotsBox { display: flex; flex-direction: column; gap: 10px; padding: 13px 14px; border: 1px solid var(--pcl-line); border-radius: 14px; background: color-mix(in srgb, var(--pcl-surface) 70%, transparent); }\r
.pcl-snapshotsHead { display: flex; align-items: flex-start; justify-content: space-between; gap: 18px; flex-wrap: wrap; }\r
.pcl-snapshotsHead h3 { display: flex; align-items: center; gap: 6px; margin: 0 0 4px; font-size: 12.5px; font-weight: 680; }\r
.pcl-snapshotsHead p { margin: 0; max-width: 62ch; color: var(--pcl-muted); font-size: 11.5px; line-height: 1.6; }\r
.pcl-snapshotsHead small { max-width: 30ch; color: var(--pcl-muted); font-size: 10.5px; line-height: 1.55; }\r
.pcl-snapshotList { display: flex; flex-direction: column; gap: 7px; margin: 0; padding: 0; list-style: none; }\r
.pcl-snapshotList li { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 9px 11px; border: 1px solid var(--pcl-line); border-radius: 11px; background: var(--pcl-surface); transition: border-color 0.15s ease, background-color 0.15s ease; }\r
.pcl-snapshotList li:hover { border-color: var(--pcl-line-strong); background: color-mix(in srgb, var(--pcl-surface) 92%, var(--pcl-surface-2)); }\r
.pcl-snapshotCopy { display: flex; flex-direction: column; gap: 2px; min-width: 0; }\r
.pcl-snapshotCopy strong { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 12px; font-weight: 650; }\r
.pcl-snapshotCopy small { color: var(--pcl-muted); font-family: var(--pcl-mono); font-size: 10px; }\r
.pcl-updatesBar { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; }\r
.pcl-updatesBar > div { display: flex; flex-direction: column; gap: 2px; }\r
.pcl-updatesBar strong { font-size: 12.5px; font-weight: 650; }\r
.pcl-updatesBar small { color: var(--pcl-muted); font-family: var(--pcl-mono); font-size: 10px; }\r
.pcl-updateList { display: flex; flex-direction: column; gap: 8px; }\r
.pcl-updateRow {\r
  position: relative;\r
  display: flex;\r
  align-items: flex-start;\r
  gap: 10px;\r
  padding: 13px 14px;\r
  border: 1px solid var(--pcl-line);\r
  border-radius: 15px;\r
  background: var(--pcl-surface);\r
  cursor: pointer;\r
  transition: border-color 0.15s ease, background-color 0.15s ease;\r
}\r
.pcl-updateRow:hover { border-color: var(--pcl-line-strong); background: color-mix(in srgb, var(--pcl-surface) 92%, var(--pcl-surface-2)); }\r
.pcl-updateRow.is-selected { border-color: color-mix(in srgb, var(--pcl-accent) 42%, var(--pcl-line)); background: color-mix(in srgb, var(--pcl-accent) 3%, var(--pcl-surface)); }\r
.pcl-updateRow input { position: absolute; width: 1px; height: 1px; opacity: 0; pointer-events: none; }\r
.pcl-updateRow input:focus-visible + .pcl-checkBox { outline: 2px solid var(--pcl-accent); outline-offset: 2px; }\r
.pcl-checkBox { display: grid; place-items: center; width: 17px; height: 17px; flex-shrink: 0; margin-top: 2px; border: 1px solid var(--pcl-line-strong); border-radius: 5px; background: var(--pcl-bg); color: var(--pcl-bg); transition: background-color 0.14s ease, border-color 0.14s ease; }\r
.pcl-updateRow.is-selected .pcl-checkBox { border-color: var(--pcl-text); background: var(--pcl-text); }\r
.pcl-checkBox .pcl-icon { opacity: 0; transition: opacity 0.12s ease; }\r
.pcl-updateRow.is-selected .pcl-checkBox .pcl-icon { opacity: 1; }\r
.pcl-updateMain { display: flex; flex-direction: column; gap: 5px; min-width: 0; flex: 1; }\r
.pcl-updateTitleLine { display: flex; align-items: center; flex-wrap: wrap; gap: 6px; }\r
.pcl-updateTitleLine strong { font-size: 13px; font-weight: 650; }\r
.pcl-versionSwap { display: flex; align-items: center; flex-wrap: wrap; gap: 6px; color: var(--pcl-muted); font-family: var(--pcl-mono); font-size: 10.5px; }\r
.pcl-versionSwap strong { color: var(--pcl-text); font-weight: 650; }\r
.pcl-changelog { margin: 3px 0 0; color: var(--pcl-muted); font-size: 11.5px; line-height: 1.65; white-space: pre-wrap; overflow-wrap: anywhere; }\r
.pcl-changelog.is-empty { opacity: 0.72; }\r
.pcl-updatesFooter { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding-top: 4px; }\r
.pcl-updatesFooter > span { color: var(--pcl-muted); font-family: var(--pcl-mono); font-size: 10px; }\r
\r
/* Footer ---------------------------------------------------------------------------------- */\r
.pcl-footer { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 7px 18px; margin-top: 32px; padding-top: 13px; border-top: 1px solid var(--pcl-line); color: var(--pcl-muted); font-size: 11px; line-height: 1.6; }\r
.pcl-footerVersion { font-family: var(--pcl-mono); font-size: 9.5px; white-space: nowrap; }\r
\r
/* Modal & forms --------------------------------------------------------------------------- */\r
.pcl-overlay {\r
  position: fixed;\r
  inset: 0;\r
  z-index: 1400;\r
  display: flex;\r
  align-items: center;\r
  justify-content: center;\r
  padding: 22px;\r
  overflow-y: auto;\r
  background: color-mix(in srgb, var(--pcl-bg) 56%, transparent);\r
  -webkit-backdrop-filter: blur(5px);\r
  backdrop-filter: blur(5px);\r
  animation: pcl-fade 0.15s ease both;\r
}\r
.pcl-modal {\r
  position: relative;\r
  display: flex;\r
  flex-direction: column;\r
  width: min(100%, 720px);\r
  max-height: calc(100vh - 44px);\r
  overflow: hidden;\r
  border: 1px solid var(--pcl-line-strong);\r
  border-radius: 22px;\r
  outline: none;\r
  background: var(--pcl-surface);\r
  color: var(--pcl-text);\r
  box-shadow: var(--pcl-highlight), var(--pcl-shadow-lg);\r
  font-family: inherit;\r
  font-size: 14px;\r
  line-height: 1.55;\r
  animation: pcl-rise 0.2s ease both;\r
}\r
.pcl-modal--sm { width: min(100%, 440px); }\r
.pcl-modal--md { width: min(100%, 700px); }\r
.pcl-modal--lg { width: min(100%, 900px); }\r
.pcl-modalClose {\r
  position: absolute;\r
  z-index: 3;\r
  top: 13px;\r
  right: 13px;\r
  display: grid;\r
  place-items: center;\r
  width: 32px;\r
  height: 32px;\r
  padding: 0;\r
  border: 1px solid var(--pcl-line);\r
  border-radius: 50%;\r
  background: color-mix(in srgb, var(--pcl-surface) 88%, transparent);\r
  color: var(--pcl-muted);\r
  cursor: pointer;\r
  transition: background-color 0.15s ease, color 0.15s ease;\r
}\r
.pcl-modalClose:hover { background: var(--pcl-surface-2); color: var(--pcl-text); }\r
.pcl-modalClose:disabled { opacity: 0.4; cursor: not-allowed; }\r
.pcl-modalBody { display: flex; flex-direction: column; gap: 15px; min-height: 0; padding: 25px 28px 20px; overflow-y: auto; scrollbar-width: thin; scrollbar-color: var(--pcl-line-strong) transparent; }\r
.pcl-modalHead { padding-right: 28px; }\r
.pcl-modalHead h2, .pcl-confirmBody h2 { margin: 5px 0 6px; color: var(--pcl-text); font-family: var(--pcl-serif); font-size: 29px; font-weight: 600; line-height: 1.15; letter-spacing: -0.025em; }\r
.pcl-modalHead > p:last-child { margin: 0; color: var(--pcl-muted); font-size: 12.5px; line-height: 1.7; }\r
.pcl-modalFooter { flex-shrink: 0; padding: 12px 28px; border-top: 1px solid var(--pcl-line); background: color-mix(in srgb, var(--pcl-surface) 92%, var(--pcl-surface-2)); }\r
.pcl-modalFooter--split { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 10px; }\r
.pcl-modalActions { display: flex; align-items: center; justify-content: flex-end; flex-wrap: wrap; gap: 7px; }\r
.pcl-modalActions--right { justify-content: flex-end; }\r
.pcl-modalFootnote { margin: 0; padding: 0 28px 13px; color: var(--pcl-muted); font-size: 11px; line-height: 1.55; }\r
.pcl-modalErrorBar {\r
  display: flex;\r
  align-items: flex-start;\r
  gap: 7px;\r
  flex-shrink: 0;\r
  padding: 9px 28px;\r
  border-top: 1px solid color-mix(in srgb, var(--pcl-danger) 28%, var(--pcl-line));\r
  background: color-mix(in srgb, var(--pcl-danger) 9%, var(--pcl-surface));\r
  color: var(--pcl-danger);\r
  font-size: 12px;\r
  line-height: 1.55;\r
  overflow-wrap: anywhere;\r
}\r
.pcl-modalErrorBar > svg { flex-shrink: 0; margin-top: 2px; }\r
.pcl-modalLoading { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 11px; min-height: 230px; padding: 28px; color: var(--pcl-muted); font-size: 12px; }\r
.pcl-modalLoading .pcl-errorPanel { width: min(100%, 540px); }\r
\r
/* Config dialog --------------------------------------------------------------------------- */\r
.pcl-configLayout { display: grid; grid-template-columns: 244px minmax(0, 1fr); gap: 22px; align-items: start; }\r
.pcl-configAside { min-width: 0; }\r
.pcl-configAside .pcl-subLabel { margin-bottom: 8px; font-size: 10.5px; color: var(--pcl-muted); letter-spacing: 0.06em; text-transform: uppercase; }\r
.pcl-discoveredList { display: flex; flex-direction: column; gap: 5px; }\r
.pcl-discoveredRow {\r
  display: flex;\r
  align-items: center;\r
  gap: 8px;\r
  width: 100%;\r
  min-width: 0;\r
  padding: 8px;\r
  border: 1px solid var(--pcl-line);\r
  border-radius: 11px;\r
  background: transparent;\r
  color: var(--pcl-text);\r
  text-align: left;\r
  cursor: pointer;\r
  transition: border-color 0.15s ease, background-color 0.15s ease;\r
}\r
.pcl-discoveredRow:hover:not(:disabled) { background: var(--pcl-surface-2); border-color: var(--pcl-line-strong); }\r
.pcl-discoveredRow.is-active { border-color: var(--pcl-accent); background: color-mix(in srgb, var(--pcl-accent) 7%, var(--pcl-surface)); }\r
.pcl-discoveredRow:disabled { opacity: 0.48; cursor: not-allowed; }\r
.pcl-discoveredGlyph { display: inline-flex; flex-shrink: 0; color: var(--pcl-muted); }\r
.pcl-discoveredCopy { display: flex; flex-direction: column; gap: 1px; min-width: 0; flex: 1; }\r
.pcl-discoveredCopy strong { overflow: hidden; font-size: 12px; font-weight: 650; text-overflow: ellipsis; white-space: nowrap; }\r
.pcl-discoveredCopy small { overflow: hidden; color: var(--pcl-muted); font-family: var(--pcl-mono); font-size: 10px; text-overflow: ellipsis; white-space: nowrap; }\r
.pcl-discoveredBadge { flex-shrink: 0; padding: 2px 5px; border: 1px solid var(--pcl-line); border-radius: 6px; color: var(--pcl-muted); font-family: var(--pcl-mono); font-size: 9.5px; white-space: nowrap; }\r
.pcl-asideHint { margin: 11px 0 0; color: var(--pcl-muted); font-size: 10.5px; line-height: 1.65; }\r
.pcl-configMain { display: flex; flex-direction: column; gap: 13px; min-width: 0; }\r
.pcl-inputWithButton { display: flex; align-items: stretch; gap: 7px; }\r
.pcl-inputWithButton input { flex: 1; min-width: 0; }\r
.pcl-inputWithButton .pcl-button { flex-shrink: 0; padding: 7px 10px; font-size: 11.5px; }\r
.pcl-selectWrap { position: relative; }\r
.pcl-selectWrap select {\r
  width: 100%;\r
  padding: 9px 32px 9px 11px;\r
  border: 1px solid var(--pcl-line);\r
  border-radius: 10px;\r
  outline: 0;\r
  appearance: none;\r
  background: var(--pcl-bg);\r
  color: var(--pcl-text);\r
  font: inherit;\r
  font-size: 12.5px;\r
  line-height: 1.5;\r
  cursor: pointer;\r
}\r
.pcl-selectWrap select:focus { border-color: var(--pcl-accent); box-shadow: 0 0 0 3px color-mix(in srgb, var(--pcl-accent) 15%, transparent); }\r
.pcl-selectWrap select:disabled { opacity: 0.55; cursor: not-allowed; }\r
.pcl-selectWrap > svg { position: absolute; top: 50%; right: 10px; color: var(--pcl-muted); pointer-events: none; transform: translateY(-50%); }\r
.pcl-selectWrap option { background: var(--pcl-surface); color: var(--pcl-text); }\r
.pcl-fieldset { margin: 0; padding: 0; border: 0; min-width: 0; }\r
.pcl-radioCards { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 7px; margin-top: 6px; }\r
.pcl-radioCards--two { grid-template-columns: repeat(2, minmax(0, 1fr)); }\r
.pcl-radioCard { position: relative; display: flex; align-items: flex-start; gap: 7px; min-width: 0; padding: 9px; border: 1px solid var(--pcl-line); border-radius: 11px; background: transparent; cursor: pointer; transition: border-color 0.15s ease, background-color 0.15s ease; }\r
.pcl-radioCard:hover { border-color: var(--pcl-line-strong); }\r
.pcl-radioCard.is-active { border-color: var(--pcl-accent); background: color-mix(in srgb, var(--pcl-accent) 6%, var(--pcl-surface)); }\r
.pcl-radioCard input { position: absolute; width: 1px; height: 1px; opacity: 0; pointer-events: none; }\r
.pcl-radioDot { display: grid; place-items: center; width: 14px; height: 14px; flex-shrink: 0; margin-top: 2px; border: 1px solid var(--pcl-line-strong); border-radius: 50%; background: var(--pcl-bg); }\r
.pcl-radioCard.is-active .pcl-radioDot, .pcl-versionRow.is-selected .pcl-radioDot { border-color: var(--pcl-accent); box-shadow: inset 0 0 0 3px var(--pcl-bg); background: var(--pcl-accent); }\r
.pcl-radioCard input:focus-visible + .pcl-radioDot, .pcl-versionRow input:focus-visible + .pcl-radioDot { outline: 2px solid var(--pcl-accent); outline-offset: 2px; }\r
.pcl-radioCopy { display: flex; flex-direction: column; gap: 2px; min-width: 0; }\r
.pcl-radioCopy strong { color: var(--pcl-text); font-size: 11px; font-weight: 650; line-height: 1.4; }\r
.pcl-radioCopy small { color: var(--pcl-muted); font-size: 10.5px; line-height: 1.55; }\r
.pcl-toggleGroup { display: flex; flex-direction: column; gap: 2px; }\r
.pcl-toggleGroup > .pcl-fieldLabel { margin-bottom: 4px; }\r
.pcl-switchRow { display: flex; align-items: center; justify-content: space-between; gap: 16px; padding: 8px 0; }\r
.pcl-switchCopy { min-width: 0; }\r
.pcl-switchLabel { display: block; color: var(--pcl-text); font-size: 12px; font-weight: 650; line-height: 1.45; cursor: pointer; }\r
.pcl-switchDesc { margin: 2px 0 0; color: var(--pcl-muted); font-size: 11.5px; line-height: 1.55; }\r
.pcl-switch { position: relative; width: 35px; height: 20px; flex-shrink: 0; padding: 0; border: 1px solid var(--pcl-line-strong); border-radius: 999px; background: var(--pcl-surface-2); cursor: pointer; transition: background-color 0.16s ease, border-color 0.16s ease; }\r
.pcl-switchThumb { position: absolute; top: 2px; left: 2px; width: 14px; height: 14px; border-radius: 50%; background: var(--pcl-muted); transition: transform 0.16s ease, background-color 0.16s ease; }\r
.pcl-switch.is-on { border-color: var(--pcl-accent); background: var(--pcl-accent); }\r
.pcl-switch.is-on .pcl-switchThumb { transform: translateX(15px); background: var(--pcl-bg); }\r
\r
/* Detail dialog --------------------------------------------------------------------------- */\r
.pcl-detailHead { padding-right: 27px; }\r
.pcl-detailTitleRow { display: flex; align-items: center; gap: 13px; margin: 7px 0 11px; min-width: 0; }\r
.pcl-detailTitleRow > div:last-child { min-width: 0; }\r
.pcl-detailTitleRow h2 { margin: 0 0 3px; font-family: var(--pcl-serif); font-size: clamp(26px, 3.2vw, 37px); font-weight: 600; line-height: 1.12; letter-spacing: -0.03em; overflow-wrap: anywhere; }\r
.pcl-detailByline { display: flex; align-items: center; gap: 6px; margin: 0; color: var(--pcl-muted); font-size: 11.5px; }\r
.pcl-detailDesc { margin: 0 0 10px; color: var(--pcl-text); font-size: 14px; line-height: 1.65; }\r
.pcl-detailBadges { display: flex; align-items: center; flex-wrap: wrap; gap: 6px; }\r
.pcl-detailStat { display: inline-flex; align-items: center; gap: 4px; margin-left: 4px; color: var(--pcl-muted); font-family: var(--pcl-mono); font-size: 11px; }\r
.pcl-gallery { display: grid; grid-template-columns: 1.5fr 1fr; gap: 8px; height: 145px; overflow: hidden; border-radius: 14px; }\r
.pcl-gallery.is-single { grid-template-columns: 1fr; }\r
.pcl-gallery img { display: block; width: 100%; height: 100%; object-fit: cover; border: 1px solid var(--pcl-line); border-radius: 13px; background: var(--pcl-surface-2); }\r
.pcl-detailAbout p { margin: 5px 0 0; color: var(--pcl-muted); font-size: 12px; line-height: 1.75; white-space: pre-wrap; overflow-wrap: anywhere; display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 7; overflow: hidden; }\r
.pcl-versionSection { display: flex; flex-direction: column; gap: 8px; }\r
.pcl-versionHead { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 7px; }\r
.pcl-filterChip { display: inline-flex; align-items: center; gap: 7px; color: var(--pcl-muted); font-family: var(--pcl-mono); font-size: 10px; }\r
.pcl-versionList { display: flex; flex-direction: column; gap: 3px; }\r
.pcl-versionRow {\r
  position: relative;\r
  display: flex;\r
  align-items: center;\r
  gap: 9px;\r
  padding: 9px 10px;\r
  border: 1px solid transparent;\r
  border-radius: 11px;\r
  background: transparent;\r
  cursor: pointer;\r
  transition: background-color 0.14s ease, border-color 0.14s ease;\r
}\r
.pcl-versionRow:hover { background: var(--pcl-surface-2); }\r
.pcl-versionRow.is-selected { border-color: color-mix(in srgb, var(--pcl-accent) 45%, var(--pcl-line)); background: color-mix(in srgb, var(--pcl-accent) 6%, var(--pcl-surface)); }\r
.pcl-versionRow.is-disabled { opacity: 0.5; cursor: not-allowed; }\r
.pcl-versionRow input { position: absolute; width: 1px; height: 1px; opacity: 0; pointer-events: none; }\r
.pcl-versionMain { display: flex; flex-direction: column; gap: 2px; flex: 1; min-width: 0; }\r
.pcl-versionTitleLine { display: flex; align-items: center; flex-wrap: wrap; gap: 5px; }\r
.pcl-versionTitleLine strong { color: var(--pcl-text); font-size: 12.5px; font-weight: 650; overflow-wrap: anywhere; }\r
.pcl-versionMeta { display: flex; align-items: center; flex-wrap: wrap; gap: 4px 6px; color: var(--pcl-muted); font-family: var(--pcl-mono); font-size: 10.5px; line-height: 1.5; }\r
.pcl-versionSize { flex-shrink: 0; color: var(--pcl-muted); font-family: var(--pcl-mono); font-size: 10.5px; white-space: nowrap; }\r
.pcl-versionSection .pcl-textButton { margin-top: 1px; }\r
\r
/* Plan dialog ----------------------------------------------------------------------------- */\r
.pcl-planSummary { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 12px; padding: 13px 14px; border: 1px solid var(--pcl-line); border-radius: 15px; background: var(--pcl-surface-2); }\r
.pcl-planProject { display: flex; align-items: center; gap: 9px; min-width: 0; }\r
.pcl-planProject > div { display: flex; flex-direction: column; gap: 2px; min-width: 0; }\r
.pcl-planProject strong { font-size: 13px; font-weight: 650; overflow-wrap: anywhere; }\r
.pcl-planProject span { color: var(--pcl-muted); font-family: var(--pcl-mono); font-size: 11px; }\r
.pcl-planNumbers { display: flex; flex-direction: column; gap: 3px; text-align: right; }\r
.pcl-planNumbers strong { font-size: 11.5px; font-weight: 650; }\r
.pcl-planNumbers span { color: var(--pcl-muted); font-family: var(--pcl-mono); font-size: 10.5px; }\r
.pcl-planNodes { display: flex; flex-direction: column; gap: 6px; }\r
.pcl-planNode { display: flex; align-items: flex-start; gap: 10px; padding: 11px 12px; border: 1px solid var(--pcl-line); border-left: 3px solid var(--pcl-kind-color); border-radius: 12px; background: var(--pcl-surface); }\r
.pcl-planIndex { flex-shrink: 0; padding-top: 2px; color: var(--pcl-kind-color); font-family: var(--pcl-mono); font-size: 10px; font-weight: 650; }\r
.pcl-planNodeMain { display: flex; flex-direction: column; gap: 5px; min-width: 0; flex: 1; }\r
.pcl-planTitleLine { display: flex; align-items: center; flex-wrap: wrap; gap: 6px; }\r
.pcl-planTitleLine strong { font-size: 12.5px; font-weight: 650; overflow-wrap: anywhere; }\r
.pcl-planVersion { color: var(--pcl-muted); font-family: var(--pcl-mono); font-size: 11px; }\r
.pcl-planNodeMeta { display: flex; align-items: center; flex-wrap: wrap; gap: 5px 10px; color: var(--pcl-muted); font-size: 11.5px; }\r
.pcl-planWarn { display: flex; align-items: flex-start; gap: 5px; margin: 1px 0 0; color: var(--pcl-warn); font-size: 11px; line-height: 1.5; }\r
.pcl-planSkipped { padding: 10px 12px; border: 1px dashed var(--pcl-line); border-radius: 11px; }\r
.pcl-planSkipped .pcl-subLabel { font-size: 10.5px; color: var(--pcl-muted); }\r
.pcl-planSkipped ul { margin: 4px 0 0; padding-left: 16px; color: var(--pcl-muted); font-size: 11.5px; line-height: 1.65; }\r
.pcl-planNotes { display: flex; flex-direction: column; gap: 5px; }\r
.pcl-planNotes p { display: flex; align-items: flex-start; gap: 6px; margin: 0; color: var(--pcl-muted); font-size: 11px; line-height: 1.6; }\r
.pcl-planNotes p > svg { flex-shrink: 0; margin-top: 2px; color: var(--pcl-success); }\r
\r
/* Confirm dialog -------------------------------------------------------------------------- */\r
.pcl-confirmBody { align-items: flex-start; padding-top: 25px; gap: 8px; }\r
.pcl-confirmGlyph { display: grid; place-items: center; width: 42px; height: 42px; margin-bottom: 4px; border: 1px solid var(--pcl-line); border-radius: 13px; }\r
.pcl-confirmGlyph--danger { color: var(--pcl-danger); background: color-mix(in srgb, var(--pcl-danger) 9%, transparent); border-color: color-mix(in srgb, var(--pcl-danger) 26%, var(--pcl-line)); }\r
.pcl-confirmGlyph--accent { color: var(--pcl-accent); background: color-mix(in srgb, var(--pcl-accent) 9%, transparent); border-color: color-mix(in srgb, var(--pcl-accent) 26%, var(--pcl-line)); }\r
.pcl-confirmBody h2 { margin: 0; font-size: 25px; }\r
.pcl-confirmBody p { margin: 0; color: var(--pcl-muted); font-size: 12.5px; line-height: 1.72; }\r
.pcl-confirmList {\r
  width: 100%;\r
  max-height: 170px;\r
  margin: 2px 0 0;\r
  padding: 8px 10px 8px 25px;\r
  overflow-y: auto;\r
  border: 1px solid var(--pcl-line);\r
  border-radius: 10px;\r
  background: var(--pcl-surface-2);\r
  color: var(--pcl-text);\r
  font-size: 11.5px;\r
  line-height: 1.65;\r
}\r
.pcl-confirmList li { margin: 2px 0; overflow-wrap: anywhere; }\r
\r
/* Job dock and toast ---------------------------------------------------------------------- */\r
.pcl-jobDock {\r
  position: fixed;\r
  right: 24px;\r
  bottom: 20px;\r
  z-index: 1300;\r
  width: min(390px, calc(100vw - 32px));\r
  padding: 12px 13px 10px;\r
  border: 1px solid var(--pcl-line-strong);\r
  border-radius: 16px;\r
  background: var(--pcl-popover);\r
  color: var(--pcl-text);\r
  box-shadow: 0 22px 55px -24px rgba(0, 0, 0, 0.65);\r
  font-family: inherit;\r
  font-size: 13px;\r
  animation: pcl-rise 0.22s ease both;\r
}\r
.pcl-jobTop { display: flex; align-items: center; gap: 9px; }\r
.pcl-jobGlyph { display: grid; place-items: center; width: 29px; height: 29px; flex-shrink: 0; border: 1px solid var(--pcl-line); border-radius: 9px; background: var(--pcl-surface-2); color: var(--pcl-accent); }\r
.pcl-jobDock.is-done .pcl-jobGlyph { color: var(--pcl-success); }\r
.pcl-jobDock.is-error .pcl-jobGlyph { color: var(--pcl-danger); }\r
.pcl-jobCopy { display: flex; flex-direction: column; gap: 1px; flex: 1; min-width: 0; }\r
.pcl-jobCopy strong { font-size: 12.5px; font-weight: 650; }\r
.pcl-jobCopy span { overflow: hidden; color: var(--pcl-muted); font-size: 11.5px; line-height: 1.5; text-overflow: ellipsis; white-space: nowrap; }\r
.pcl-progress { position: relative; height: 6px; margin: 10px 0 7px; overflow: hidden; border-radius: 999px; background: var(--pcl-surface-2); }\r
.pcl-progress > span { display: block; height: 100%; border-radius: inherit; background: var(--pcl-accent); transition: width 0.25s ease; }\r
.pcl-progress.is-indeterminate > span { width: 36%; animation: pcl-indeterminate 1.35s ease-in-out infinite; }\r
.pcl-progress.is-error > span { background: var(--pcl-danger); }\r
.pcl-progress.is-warning > span { background: var(--pcl-warn); }\r
.pcl-jobDock.is-done .pcl-progress > span { background: var(--pcl-success); }\r
.pcl-jobDock.is-warning .pcl-jobGlyph { color: var(--pcl-warn); }\r
.pcl-jobDock.is-warning .pcl-progress > span { background: var(--pcl-warn); }\r
.pcl-jobBottom { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; color: var(--pcl-muted); font-size: 11.5px; line-height: 1.5; }\r
.pcl-jobBottom span:first-child { min-width: 0; overflow-wrap: anywhere; }\r
.pcl-jobBottom span:last-child { flex-shrink: 0; font-family: var(--pcl-mono); font-size: 9.5px; }\r
.pcl-jobBackup {\r
  display: flex;\r
  align-items: center;\r
  gap: 7px;\r
  margin-top: 8px;\r
  padding-top: 8px;\r
  border-top: 1px solid var(--pcl-line);\r
  color: var(--pcl-muted);\r
  font-size: 10.5px;\r
}\r
.pcl-jobBackup > span { flex-shrink: 0; }\r
.pcl-jobBackup code { flex: 1; min-width: 0; overflow: hidden; color: var(--pcl-text); font-family: var(--pcl-mono); font-size: 9.5px; text-overflow: ellipsis; white-space: nowrap; }\r
.pcl-jobCopyBtn { flex-shrink: 0; padding: 3px 8px; border: 1px solid var(--pcl-line); border-radius: 7px; background: transparent; color: var(--pcl-text); font: inherit; font-size: 10.5px; font-weight: 550; cursor: pointer; transition: background-color 0.14s ease, border-color 0.14s ease; }\r
.pcl-jobCopyBtn:hover { background: var(--pcl-surface-2); border-color: var(--pcl-line-strong); }\r
\r
/* Multi-source, AI, and dependency relations ---------------------------------------------- */\r
.pcl-pill--ai { border-color: color-mix(in srgb, var(--pcl-accent) 34%, var(--pcl-line)); color: var(--pcl-accent); background: color-mix(in srgb, var(--pcl-accent) 9%, transparent); }\r
.pcl-sourceRow { display: flex; align-items: center; flex-wrap: wrap; gap: 6px; }\r
.pcl-sourceRowLabel { margin-right: 2px; color: var(--pcl-muted); font-family: var(--pcl-mono); font-size: 10px; letter-spacing: 0.08em; text-transform: uppercase; }\r
.pcl-sourcePill { display: inline-flex; align-items: center; gap: 5px; padding: 4px 9px; border: 1px solid var(--pcl-line); border-radius: 999px; background: transparent; color: var(--pcl-muted); font: inherit; font-size: 11px; cursor: pointer; transition: border-color 0.15s ease, color 0.15s ease, background-color 0.15s ease; }\r
.pcl-sourcePill:hover { border-color: var(--pcl-line-strong); color: var(--pcl-text); }\r
.pcl-sourcePill.is-active { border-color: var(--pcl-text); background: var(--pcl-text); color: var(--pcl-bg); }\r
.pcl-sourceVia { font-family: var(--pcl-mono); font-size: 9.5px; opacity: 0.72; }\r
.pcl-sourceTag { display: inline-flex; align-items: center; gap: 4px; padding: 2px 6px; border: 1px solid var(--pcl-line); border-radius: 6px; background: color-mix(in srgb, var(--pcl-surface-2) 70%, transparent); color: var(--pcl-muted); font-family: var(--pcl-mono); font-size: 10px; line-height: 1.45; white-space: nowrap; }\r
.pcl-sourceTag i { width: 5px; height: 5px; border-radius: 50%; background: var(--pcl-accent); }\r
.pcl-sourceTag--curseforge i { background: var(--pcl-warn); }\r
.pcl-aiPanel { display: flex; flex-direction: column; gap: 9px; padding: 12px 14px; border: 1px solid var(--pcl-line); border-radius: 14px; background: linear-gradient(125deg, color-mix(in srgb, var(--pcl-accent) 4.5%, var(--pcl-surface)), var(--pcl-surface) 68%); box-shadow: var(--pcl-highlight); }\r
.pcl-aiHead { display: flex; align-items: center; gap: 8px; }\r
.pcl-aiGlyph { display: grid; place-items: center; width: 27px; height: 27px; flex-shrink: 0; border: 1px solid color-mix(in srgb, var(--pcl-accent) 28%, var(--pcl-line)); border-radius: 8px; color: var(--pcl-accent); background: color-mix(in srgb, var(--pcl-accent) 8%, transparent); }\r
.pcl-aiHeadCopy { display: flex; flex-direction: column; gap: 1px; min-width: 0; flex: 1; }\r
.pcl-aiHeadCopy strong { font-size: 12.5px; font-weight: 650; }\r
.pcl-aiHeadCopy small { color: var(--pcl-muted); font-size: 11px; line-height: 1.45; }\r
.pcl-aiStatus { flex-shrink: 0; padding: 2px 7px; border: 1px solid var(--pcl-line); border-radius: 999px; color: var(--pcl-muted); font-family: var(--pcl-mono); font-size: 9.5px; }\r
.pcl-aiPanel.is-ready .pcl-aiStatus { border-color: color-mix(in srgb, var(--pcl-success) 30%, var(--pcl-line)); color: var(--pcl-success); }\r
.pcl-aiForm { display: flex; align-items: stretch; gap: 7px; flex-wrap: wrap; }\r
.pcl-aiField { display: flex; align-items: center; gap: 7px; flex: 1 1 260px; min-width: 0; padding: 0 10px; border: 1px solid var(--pcl-line); border-radius: 10px; background: var(--pcl-bg); color: var(--pcl-muted); transition: border-color 0.15s ease, box-shadow 0.15s ease, color 0.15s ease; }\r
.pcl-aiField:focus-within { border-color: var(--pcl-accent); box-shadow: 0 0 0 3px color-mix(in srgb, var(--pcl-accent) 14%, transparent); color: var(--pcl-text); }\r
.pcl-aiField input { flex: 1; min-width: 0; height: 36px; border: 0; outline: 0; background: transparent; color: var(--pcl-text); font: inherit; font-size: 12px; }\r
.pcl-aiField input::placeholder { color: var(--pcl-muted); opacity: 0.8; }\r
.pcl-aiField input:disabled { opacity: 0.55; cursor: not-allowed; }\r
.pcl-aiNote { margin: 0; color: var(--pcl-muted); font-size: 10.5px; line-height: 1.55; }\r
.pcl-aiInterpret { display: flex; flex-direction: column; gap: 8px; padding: 10px 12px; border-left: 3px solid var(--pcl-accent); border-radius: 0 11px 11px 0; background: color-mix(in srgb, var(--pcl-accent) 5%, var(--pcl-surface)); }\r
.pcl-aiInterpret.is-heuristic { border-left-color: var(--pcl-warn); background: color-mix(in srgb, var(--pcl-warn) 5%, var(--pcl-surface)); }\r
.pcl-aiInterpretHead { display: flex; align-items: flex-start; flex-wrap: wrap; gap: 6px 9px; }\r
.pcl-aiBadge { display: inline-flex; align-items: center; gap: 4px; flex-shrink: 0; color: var(--pcl-accent); font-family: var(--pcl-mono); font-size: 10px; font-weight: 650; }\r
.pcl-aiInterpretHead p { margin: 0; flex: 1; min-width: 200px; color: var(--pcl-text); font-size: 12px; line-height: 1.6; }\r
.pcl-aiKeywords { display: flex; flex-wrap: wrap; gap: 5px; }\r
.pcl-aiKeywords code { padding: 2px 7px; border: 1px solid var(--pcl-line); border-radius: 6px; background: var(--pcl-bg); color: var(--pcl-muted); font-family: var(--pcl-mono); font-size: 10px; }\r
.pcl-aiError { margin: 0; color: var(--pcl-warn); font-size: 11px; line-height: 1.55; overflow-wrap: anywhere; }\r
.pcl-sourceError { align-items: flex-start; }\r
.pcl-sourceError p { margin: 3px 0 0; color: var(--pcl-muted); font-size: 11.5px; line-height: 1.55; overflow-wrap: anywhere; }\r
.pcl-aiTranslated { display: flex; align-items: flex-start; gap: 5px; margin: 5px 0 0; color: var(--pcl-muted); font-size: 10.5px; line-height: 1.55; }\r
.pcl-aiTranslated.is-busy { color: var(--pcl-accent); }\r
.pcl-aiTranslated.is-error { color: var(--pcl-warn); }\r
.pcl-detailAboutHead { display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap; }\r
.pcl-translatedTag { display: inline-flex; align-items: center; gap: 4px; padding: 2px 7px; border: 1px solid color-mix(in srgb, var(--pcl-accent) 26%, var(--pcl-line)); border-radius: 999px; color: var(--pcl-accent); font-size: 10px; font-weight: 600; }\r
.pcl-recommendToggle { position: relative; display: flex; align-items: flex-start; gap: 9px; padding: 11px 12px; border: 1px dashed color-mix(in srgb, var(--pcl-accent) 34%, var(--pcl-line)); border-radius: 12px; background: color-mix(in srgb, var(--pcl-accent) 4%, transparent); cursor: pointer; }\r
.pcl-recommendToggle input { position: absolute; width: 1px; height: 1px; opacity: 0; }\r
.pcl-recommendToggle .pcl-checkBox { margin-top: 1px; }\r
.pcl-recommendToggle input:checked + .pcl-checkBox { border-color: var(--pcl-text); background: var(--pcl-text); color: var(--pcl-bg); }\r
.pcl-recommendToggle input:checked + .pcl-checkBox .pcl-icon { opacity: 1; }\r
.pcl-recommendToggle input:focus-visible + .pcl-checkBox { outline: 2px solid var(--pcl-accent); outline-offset: 2px; }\r
.pcl-recommendCopy { display: flex; flex-direction: column; gap: 2px; min-width: 0; }\r
.pcl-recommendCopy strong { font-size: 12px; font-weight: 650; }\r
.pcl-recommendCopy small { color: var(--pcl-muted); font-size: 11px; line-height: 1.55; }\r
.pcl-planRelations { display: flex; align-items: center; gap: 9px; flex-wrap: wrap; padding: 10px 12px; border: 1px solid var(--pcl-line); border-radius: 12px; background: var(--pcl-surface-2); }\r
.pcl-relationRoot { display: flex; flex-direction: column; gap: 1px; min-width: 0; flex: 1 1 160px; }\r
.pcl-relationRoot span { color: var(--pcl-muted); font-family: var(--pcl-mono); font-size: 9px; letter-spacing: 0.08em; text-transform: uppercase; }\r
.pcl-relationRoot strong { font-size: 12px; font-weight: 650; overflow-wrap: anywhere; }\r
.pcl-relationArrow { flex-shrink: 0; display: inline-flex; color: var(--pcl-muted); }\r
.pcl-relationChips { display: flex; flex-wrap: wrap; gap: 5px; }\r
.pcl-relationChip { display: inline-flex; align-items: center; gap: 5px; padding: 3px 8px; border: 1px solid var(--pcl-line); border-radius: 999px; color: var(--pcl-muted); font-size: 10.5px; white-space: nowrap; }\r
.pcl-relationChip b { color: var(--pcl-text); font-family: var(--pcl-mono); font-weight: 650; }\r
.pcl-relationChip.is-required { border-color: color-mix(in srgb, var(--pcl-success) 30%, var(--pcl-line)); }\r
.pcl-relationChip.is-optional { border-color: color-mix(in srgb, var(--pcl-warn) 30%, var(--pcl-line)); }\r
.pcl-relationChip.is-ai { border-color: color-mix(in srgb, var(--pcl-accent) 34%, var(--pcl-line)); color: var(--pcl-accent); }\r
.pcl-aiCallout { display: flex; align-items: flex-start; gap: 9px; padding: 10px 12px; border: 1px solid color-mix(in srgb, var(--pcl-accent) 24%, var(--pcl-line)); border-radius: 12px; background: color-mix(in srgb, var(--pcl-accent) 4%, var(--pcl-surface)); }\r
.pcl-aiCallout.is-heuristic { border-color: color-mix(in srgb, var(--pcl-warn) 24%, var(--pcl-line)); background: color-mix(in srgb, var(--pcl-warn) 5%, var(--pcl-surface)); }\r
.pcl-aiCalloutGlyph { flex-shrink: 0; display: grid; place-items: center; width: 26px; height: 26px; border: 1px solid var(--pcl-line); border-radius: 8px; color: var(--pcl-accent); }\r
.pcl-aiCallout strong { display: block; font-size: 12px; font-weight: 650; }\r
.pcl-aiCallout p { margin: 3px 0 0; color: var(--pcl-text); font-size: 11.5px; line-height: 1.6; }\r
.pcl-aiCallout small { display: block; margin-top: 3px; color: var(--pcl-muted); font-size: 10.5px; line-height: 1.55; }\r
.pcl-aiCallout > div { flex: 1; min-width: 0; }\r
.pcl-aiDetails { margin-top: 7px; color: var(--pcl-muted); font-size: 11px; line-height: 1.55; }\r
.pcl-aiDetails summary { color: var(--pcl-text); font-weight: 600; cursor: pointer; }\r
.pcl-aiDetails ul { display: flex; flex-direction: column; gap: 4px; margin: 5px 0 0; padding: 0; list-style: none; }\r
.pcl-aiDetails li { display: flex; flex-wrap: wrap; gap: 2px 7px; overflow-wrap: anywhere; }\r
.pcl-aiDetails li strong { color: var(--pcl-text); font-weight: 600; }\r
.pcl-aiDetails li a { color: var(--pcl-accent); font-size: 10.5px; text-decoration: underline; text-underline-offset: 2px; }\r
.pcl-configTools { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; margin-top: 2px; }\r
.pcl-configTools .pcl-inlineHint { flex-basis: 100%; margin-top: 2px; }\r
.pcl-planNode.is-ai { border-left-color: var(--pcl-accent); background: color-mix(in srgb, var(--pcl-accent) 3%, var(--pcl-surface)); }\r
.pcl-planReason { display: flex; align-items: flex-start; gap: 5px; margin: 1px 0 0; color: var(--pcl-muted); font-size: 11px; line-height: 1.6; }\r
.pcl-planReason.is-ai { color: var(--pcl-accent); }\r
.pcl-planReason > svg { flex-shrink: 0; margin-top: 2px; }\r
\r
.pcl-toast {\r
  position: fixed;\r
  top: 70px;\r
  left: 50%;\r
  z-index: 1600;\r
  display: flex;\r
  align-items: flex-start;\r
  gap: 8px;\r
  width: max-content;\r
  max-width: min(560px, calc(100vw - 32px));\r
  padding: 10px 11px 10px 12px;\r
  border: 1px solid var(--pcl-line-strong);\r
  border-radius: 13px;\r
  background: var(--pcl-popover);\r
  color: var(--pcl-text);\r
  box-shadow: 0 20px 48px -24px rgba(0, 0, 0, 0.65);\r
  font-family: inherit;\r
  font-size: 12px;\r
  line-height: 1.55;\r
  transform: translateX(-50%);\r
  animation: pcl-toastIn 0.22s ease both;\r
}\r
.pcl-toastIcon { display: inline-flex; flex-shrink: 0; margin-top: 1px; color: var(--pcl-accent); }\r
.pcl-toast--success .pcl-toastIcon { color: var(--pcl-success); }\r
.pcl-toast--error { border-color: color-mix(in srgb, var(--pcl-danger) 38%, var(--pcl-line)); }\r
.pcl-toast--error .pcl-toastIcon { color: var(--pcl-danger); }\r
.pcl-toast--warning { border-color: color-mix(in srgb, var(--pcl-warn) 38%, var(--pcl-line)); }\r
.pcl-toast--warning .pcl-toastIcon { color: var(--pcl-warn); }\r
.pcl-toastText { flex: 1; min-width: 0; overflow-wrap: anywhere; }\r
.pcl-toastClose { display: grid; place-items: center; width: 21px; height: 21px; flex-shrink: 0; padding: 0; border: 0; border-radius: 50%; background: transparent; color: var(--pcl-muted); cursor: pointer; }\r
.pcl-toastClose:hover { background: var(--pcl-surface-2); color: var(--pcl-text); }\r
\r
/* Animation ------------------------------------------------------------------------------- */\r
@keyframes pcl-spin { to { transform: rotate(360deg); } }\r
@keyframes pcl-shimmer { to { background-position: -220% 0; } }\r
@keyframes pcl-fade { from { opacity: 0; } to { opacity: 1; } }\r
@keyframes pcl-rise { from { opacity: 0; transform: translateY(8px) scale(0.99); } to { opacity: 1; transform: translateY(0) scale(1); } }\r
@keyframes pcl-toastIn { from { opacity: 0; transform: translate(-50%, -6px); } to { opacity: 1; transform: translate(-50%, 0); } }\r
@keyframes pcl-indeterminate { 0% { transform: translateX(-120%); } 100% { transform: translateX(320%); } }\r
\r
/* Responsive ------------------------------------------------------------------------------ */\r
@media (max-width: 1080px) {\r
  .pcl-kindHint { display: none; }\r
  .pcl-kindCard { justify-content: center; }\r
  .pcl-kindCopy { align-items: flex-start; }\r
  .pcl-configLayout { grid-template-columns: 215px minmax(0, 1fr); gap: 17px; }\r
  .pcl-inventory { grid-template-columns: repeat(2, minmax(0, 1fr)); }\r
}\r
@media (max-width: 900px) {\r
  .pcl-hero { grid-template-columns: minmax(0, 1fr); gap: 24px; padding-top: 30px; }\r
  .pcl-targetCard { max-width: 640px; }\r
  .pcl-blockScene { width: 200px; }\r
  .pcl-worldLayout { grid-template-columns: minmax(0, 1fr); gap: 20px; }\r
  .pcl-configLayout { grid-template-columns: minmax(0, 1fr); gap: 16px; }\r
  .pcl-configAside .pcl-discoveredList { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); }\r
}\r
@media (max-width: 680px) {\r
  .pcl-shell { padding: 10px 14px 28px; }\r
  .pcl-vol { display: none; }\r
  .pcl-topLink span { display: none; }\r
  .pcl-topline { padding-bottom: 11px; }\r
  .pcl-hero { padding: 25px 0 22px; }\r
  .pcl-heroTitle { font-size: clamp(34px, 10.4vw, 43px); }\r
  .pcl-heroSub { margin-top: 21px; font-size: 13.5px; }\r
  .pcl-onboardCard { align-items: flex-start; flex-wrap: wrap; gap: 9px; }\r
  .pcl-onboardCta { width: 100%; padding-left: 48px; }\r
  .pcl-targetCard { padding: 16px 16px 16px; border-radius: 20px; }\r
  .pcl-targetCard::before { display: none; }\r
  .pcl-targetVersion { font-size: 38px; }\r
  .pcl-targetMain { gap: 4px; }\r
  .pcl-blockScene { width: 132px; margin-right: -22px; margin-bottom: -18px; }\r
  .pcl-targetMain--empty .pcl-blockScene { width: 112px; }\r
  .pcl-targetEmptyTitle { font-size: 22px; white-space: normal; }\r
  .pcl-targetEmptyBody { max-width: 178px; font-size: 11.5px; }\r
  .pcl-navRow { flex-wrap: wrap; gap: 4px 8px; padding-bottom: 6px; }\r
  .pcl-tabs { overflow-x: auto; max-width: 100%; scrollbar-width: none; }\r
  .pcl-tabs::-webkit-scrollbar { display: none; }\r
  .pcl-tab { padding: 10px 11px 10px; font-size: 12.5px; }\r
  .pcl-checkBtn { margin-left: auto; padding: 6px 10px; font-size: 11px; }\r
  .pcl-compactBar { align-items: flex-start; flex-wrap: wrap; }\r
  .pcl-compactTarget { flex: 1 1 220px; }\r
  .pcl-compactTargetCopy strong { font-size: 11.5px; }\r
  .pcl-section { gap: 14px; padding-top: 17px; }\r
  .pcl-kindGrid { grid-template-columns: none; grid-auto-flow: column; grid-auto-columns: minmax(128px, 1fr); overflow-x: auto; padding-bottom: 4px; scrollbar-width: thin; }\r
  .pcl-kindCard { flex-direction: column; align-items: flex-start; justify-content: flex-start; gap: 7px; padding: 9px 10px; }\r
  .pcl-kindHint { display: block; font-size: 10px; }\r
  .pcl-searchBar { align-items: stretch; }\r
  .pcl-searchField { flex-basis: 100%; }\r
  .pcl-searchSubmit { flex: 0 0 auto; padding: 0 14px; }\r
  .pcl-sortSelect { flex: 1; justify-content: space-between; }\r
  .pcl-sortSelect select { max-width: none; flex: 1; }\r
  .pcl-cardGrid { grid-template-columns: 1fr; }\r
  .pcl-card { min-height: 190px; }\r
  .pcl-inventory { gap: 7px; }\r
  .pcl-inventoryCell { padding: 9px 10px; gap: 7px; }\r
  .pcl-inventoryGlyph { width: 27px; height: 27px; }\r
  .pcl-inventoryNum { font-size: 20px; }\r
  .pcl-installRow { flex-wrap: wrap; align-items: flex-start; gap: 9px; padding: 12px; }\r
  .pcl-installMain { flex-basis: calc(100% - 50px); }\r
  .pcl-installRow > .pcl-button { margin-left: 49px; min-height: 30px; padding: 5px 9px; font-size: 11px; }\r
  .pcl-empty { flex-direction: column; align-items: flex-start; gap: 9px; padding: 19px 17px; }\r
  .pcl-emptyBlocks { width: 108px; }\r
  .pcl-emptyTitle { font-size: 23px; }\r
  .pcl-panelTitle { font-size: 30px; }\r
  .pcl-panelNumbers { text-align: left; }\r
  .pcl-planNumbers { text-align: left; }\r
  .pcl-radioCards { grid-template-columns: 1fr; }\r
  .pcl-configAside .pcl-discoveredList { grid-template-columns: 1fr; }\r
  .pcl-inputWithButton { flex-direction: column; align-items: stretch; }\r
  .pcl-gallery { height: 115px; }\r
  .pcl-detailTitleRow { align-items: flex-start; }\r
  .pcl-modalHead h2 { font-size: 26px; }\r
  .pcl-overlay { padding: 8px; align-items: center; }\r
  .pcl-modal { max-height: calc(100vh - 16px); border-radius: 18px; }\r
  .pcl-modalBody { padding: 21px 16px 16px; }\r
  .pcl-modalFooter { padding: 11px 16px; }\r
  .pcl-modalFootnote { padding: 0 16px 11px; }\r
  .pcl-modalErrorBar { padding: 8px 16px; font-size: 11.5px; }\r
  .pcl-modalHead { padding-right: 24px; }\r
  .pcl-detailHead { padding-right: 24px; }\r
  .pcl-modalClose { top: 10px; right: 10px; width: 30px; height: 30px; }\r
  .pcl-modalActions { flex: 1; justify-content: flex-end; }\r
  .pcl-footer { margin-top: 25px; }\r
  .pcl-jobDock { left: 10px; right: 10px; bottom: 10px; width: auto; }\r
  .pcl-toast { top: 60px; left: 12px; right: 12px; width: auto; max-width: none; transform: none; animation: none; }\r
}\r
\r
@media (max-width: 680px) {\r
  .pcl-aiPanel { padding: 11px; }\r
  .pcl-aiForm { flex-direction: column; align-items: stretch; }\r
  .pcl-aiForm .pcl-button { justify-content: center; }\r
  .pcl-aiStatus { display: none; }\r
  .pcl-planRelations { align-items: flex-start; flex-direction: column; }\r
  .pcl-relationArrow { display: none; }\r
  .pcl-recommendToggle { padding: 10px; }\r
  .pcl-downloadStats { grid-template-columns: repeat(2, minmax(0, 1fr)); }\r
  .pcl-downloadStat strong { font-size: 21px; }\r
  .pcl-radioCards--two { grid-template-columns: minmax(0, 1fr); }\r
}\r
\r
@media (prefers-reduced-motion: reduce) {\r
  .pcl-root *, .pcl-root *::before, .pcl-root *::after,\r
  .pcl-overlay *, .pcl-overlay *::before, .pcl-overlay *::after {\r
    animation-duration: 0.001ms !important;\r
    animation-iteration-count: 1 !important;\r
    transition-duration: 0.001ms !important;\r
    scroll-behavior: auto !important;\r
  }\r
}\r
\r
/* === Restrained Motion & Solver Feedback Polish === */\r
@keyframes pcl-fade-slide-up {\r
  from {\r
    opacity: 0;\r
    transform: translateY(6px);\r
  }\r
  to {\r
    opacity: 1;\r
    transform: translateY(0);\r
  }\r
}\r
\r
@keyframes pcl-modal-enter {\r
  from {\r
    opacity: 0;\r
    transform: translateY(8px) scale(0.985);\r
  }\r
  to {\r
    opacity: 1;\r
    transform: translateY(0) scale(1);\r
  }\r
}\r
\r
@keyframes pcl-progress-sheen {\r
  0% {\r
    background-position: 200% 0;\r
  }\r
  100% {\r
    background-position: -200% 0;\r
  }\r
}\r
\r
.pcl-card,\r
.pcl-downloadCard,\r
.pcl-updateCard,\r
.pcl-installedRow {\r
  transition: transform 180ms cubic-bezier(0.22, 1, 0.36, 1),\r
    box-shadow 180ms cubic-bezier(0.22, 1, 0.36, 1),\r
    border-color 180ms ease,\r
    background-color 180ms ease;\r
}\r
\r
.pcl-card:hover,\r
.pcl-downloadCard:hover {\r
  transform: translateY(-1px);\r
}\r
\r
.pcl-jobDock {\r
  animation: pcl-fade-slide-up 220ms cubic-bezier(0.22, 1, 0.36, 1) both;\r
}\r
\r
.pcl-toast {\r
  animation: pcl-fade-slide-up 200ms cubic-bezier(0.22, 1, 0.36, 1) both;\r
}\r
\r
.pcl-modal,\r
.pcl-dialog {\r
  animation: pcl-modal-enter 220ms cubic-bezier(0.22, 1, 0.36, 1) both;\r
}\r
\r
.pcl-progress > span {\r
  transition: width 260ms cubic-bezier(0.22, 1, 0.36, 1);\r
}\r
\r
.pcl-jobDock.is-running .pcl-progress > span,\r
.pcl-downloadCard.is-running .pcl-progress > span {\r
  background-image: linear-gradient(\r
    90deg,\r
    transparent 0%,\r
    rgba(255, 255, 255, 0.24) 50%,\r
    transparent 100%\r
  );\r
  background-size: 200% 100%;\r
  animation: pcl-progress-sheen 1.8s linear infinite;\r
}\r
\r
.pcl-downloadFallback {\r
  margin: 6px 0 0;\r
  padding: 5px 9px;\r
  border-radius: 7px;\r
  font-size: 12px;\r
  line-height: 1.45;\r
  background: rgba(59, 130, 246, 0.08);\r
  border: 1px solid rgba(59, 130, 246, 0.2);\r
  color: inherit;\r
}\r
\r
.pcl-downloadLimitNote {\r
  margin: 6px 0 0;\r
  padding: 5px 9px;\r
  border-radius: 7px;\r
  font-size: 12px;\r
  line-height: 1.45;\r
  display: flex;\r
  align-items: center;\r
  gap: 6px;\r
  background: rgba(217, 119, 6, 0.1);\r
  border: 1px solid rgba(217, 119, 6, 0.26);\r
  color: inherit;\r
}\r
\r
@media (prefers-reduced-motion: reduce) {\r
  .pcl-jobDock,\r
  .pcl-toast,\r
  .pcl-modal,\r
  .pcl-dialog,\r
  .pcl-jobDock.is-running .pcl-progress > span,\r
  .pcl-downloadCard.is-running .pcl-progress > span {\r
    animation: none !important;\r
  }\r
  .pcl-card,\r
  .pcl-downloadCard,\r
  .pcl-updateCard,\r
  .pcl-installedRow,\r
  .pcl-progress > span {\r
    transition: none !important;\r
  }\r
}\r
\r
/* === 1.7.0 Tab Switch Micro-Transition, GitHub Source Modal & Crash Diagnosis === */\r
@keyframes pcl-tab-enter {\r
  from {\r
    opacity: 0;\r
    transform: translateY(4px);\r
  }\r
  to {\r
    opacity: 1;\r
    transform: translateY(0);\r
  }\r
}\r
\r
.pcl-tabPanel.is-tab-entering {\r
  animation: pcl-tab-enter 185ms cubic-bezier(0.22, 1, 0.36, 1) both;\r
}\r
\r
.pcl-installActions {\r
  display: flex;\r
  align-items: center;\r
  gap: 8px;\r
  flex-shrink: 0;\r
}\r
\r
.pcl-githubForm {\r
  display: flex;\r
  flex-direction: column;\r
  gap: 12px;\r
}\r
\r
.pcl-githubGrid {\r
  display: grid;\r
  grid-template-columns: repeat(2, minmax(0, 1fr));\r
  gap: 10px;\r
}\r
\r
.pcl-githubPreviewRow {\r
  display: flex;\r
  align-items: center;\r
  flex-wrap: wrap;\r
  gap: 10px;\r
  margin-top: 2px;\r
}\r
\r
.pcl-githubPreviewBox {\r
  margin-top: 14px;\r
  padding: 12px 14px;\r
  border: 1px solid var(--pcl-line);\r
  border-radius: 12px;\r
  background: var(--pcl-surface-2);\r
  display: flex;\r
  flex-direction: column;\r
  gap: 10px;\r
}\r
\r
.pcl-githubModIds {\r
  margin: 0;\r
  font-size: 12px;\r
  color: var(--pcl-muted);\r
  font-family: var(--pcl-mono);\r
}\r
\r
.pcl-githubCandidatesHead {\r
  font-size: 13px;\r
}\r
\r
.pcl-githubCandidates {\r
  list-style: none;\r
  margin: 0;\r
  padding: 0;\r
  display: flex;\r
  flex-direction: column;\r
  gap: 8px;\r
}\r
\r
.pcl-githubCandidates li {\r
  display: flex;\r
  align-items: center;\r
  justify-content: space-between;\r
  gap: 10px;\r
  flex-wrap: wrap;\r
  padding: 8px 10px;\r
  border-radius: 9px;\r
  border: 1px solid var(--pcl-line);\r
  background: var(--pcl-surface);\r
}\r
\r
.pcl-githubCandTop {\r
  display: flex;\r
  align-items: center;\r
  gap: 8px;\r
  min-width: 0;\r
  flex-wrap: wrap;\r
}\r
\r
.pcl-githubCandTop code {\r
  font-family: var(--pcl-mono);\r
  font-size: 11.5px;\r
  color: var(--pcl-muted);\r
  word-break: break-all;\r
}\r
\r
.pcl-githubCandBadges {\r
  display: flex;\r
  align-items: center;\r
  gap: 6px;\r
}\r
\r
.pcl-githubAmbiguousList {\r
  margin: 6px 0 0;\r
  padding-left: 18px;\r
  font-size: 12px;\r
}\r
\r
.pcl-crashBox {\r
  margin-top: 16px;\r
  padding: 16px 18px;\r
  border: 1px solid var(--pcl-line);\r
  border-radius: 16px;\r
  background: var(--pcl-surface);\r
  display: flex;\r
  flex-direction: column;\r
  gap: 12px;\r
}\r
\r
.pcl-crashHead {\r
  display: flex;\r
  align-items: flex-start;\r
  justify-content: space-between;\r
  gap: 14px;\r
  flex-wrap: wrap;\r
}\r
\r
.pcl-crashHead h3 {\r
  margin: 0 0 4px;\r
  display: inline-flex;\r
  align-items: center;\r
  gap: 7px;\r
  font-size: 14px;\r
}\r
\r
.pcl-crashHead p {\r
  margin: 0;\r
  font-size: 12.5px;\r
  color: var(--pcl-muted);\r
  max-width: 640px;\r
}\r
\r
.pcl-crashHeadActions {\r
  display: flex;\r
  align-items: center;\r
  gap: 8px;\r
  flex-wrap: wrap;\r
}\r
\r
.pcl-crashResult {\r
  display: flex;\r
  flex-direction: column;\r
  gap: 10px;\r
  padding-top: 10px;\r
  border-top: 1px solid var(--pcl-line);\r
}\r
\r
.pcl-crashSummary {\r
  margin: 0;\r
  font-size: 13px;\r
  font-weight: 600;\r
}\r
\r
.pcl-crashFindings {\r
  list-style: none;\r
  margin: 0;\r
  padding: 0;\r
  display: flex;\r
  flex-direction: column;\r
  gap: 8px;\r
}\r
\r
.pcl-crashFinding {\r
  padding: 10px 12px;\r
  border: 1px solid var(--pcl-line);\r
  border-radius: 10px;\r
  background: var(--pcl-surface-2);\r
  display: flex;\r
  flex-direction: column;\r
  gap: 6px;\r
}\r
\r
.pcl-crashFindingTop {\r
  display: flex;\r
  align-items: center;\r
  gap: 8px;\r
  flex-wrap: wrap;\r
  font-size: 12.5px;\r
}\r
\r
.pcl-crashLoc {\r
  font-family: var(--pcl-mono);\r
  font-size: 11.5px;\r
  color: var(--pcl-muted);\r
}\r
\r
.pcl-crashExcerpt {\r
  display: block;\r
  padding: 6px 8px;\r
  border-radius: 7px;\r
  background: var(--pcl-surface);\r
  border: 1px solid var(--pcl-line);\r
  font-family: var(--pcl-mono);\r
  font-size: 11.5px;\r
  white-space: pre-wrap;\r
  word-break: break-word;\r
}\r
\r
.pcl-crashRelated {\r
  font-size: 12px;\r
  color: var(--pcl-muted);\r
}\r
\r
@media (max-width: 680px) {\r
  .pcl-githubGrid {\r
    grid-template-columns: 1fr;\r
  }\r
}\r
\r
@media (prefers-reduced-motion: reduce) {\r
  .pcl-tabPanel.is-tab-entering {\r
    animation: none !important;\r
  }\r
}\r
\r
/* === 1.7.7 UI Polish, Sliding Tab Indicator, Directional & Staggered Motion === */\r
.pcl-tabs {\r
  position: relative;\r
}\r
\r
.pcl-tabs.has-indicator .pcl-tab.is-active {\r
  border-bottom-color: transparent;\r
}\r
\r
.pcl-tabIndicator {\r
  position: absolute;\r
  bottom: -1px;\r
  left: 0;\r
  height: 2px;\r
  border-radius: 999px;\r
  background: var(--pcl-text);\r
  pointer-events: none;\r
  will-change: transform, width;\r
}\r
\r
.pcl-tabIndicator.is-animated {\r
  transition: transform 240ms cubic-bezier(0.22, 1, 0.36, 1),\r
    width 240ms cubic-bezier(0.22, 1, 0.36, 1);\r
}\r
\r
.pcl-tabCount,\r
.pcl-countBubble {\r
  transition: background-color 180ms ease, color 180ms ease, border-color 180ms ease, transform 180ms cubic-bezier(0.22, 1, 0.36, 1);\r
}\r
\r
@keyframes pcl-tab-enter-forward {\r
  from {\r
    opacity: 0;\r
    transform: translate3d(10px, 2px, 0);\r
  }\r
  to {\r
    opacity: 1;\r
    transform: translate3d(0, 0, 0);\r
  }\r
}\r
\r
@keyframes pcl-tab-enter-backward {\r
  from {\r
    opacity: 0;\r
    transform: translate3d(-10px, 2px, 0);\r
  }\r
  to {\r
    opacity: 1;\r
    transform: translate3d(0, 0, 0);\r
  }\r
}\r
\r
.pcl-tabPanel.is-tab-entering.is-dir-forward {\r
  animation: pcl-tab-enter-forward 210ms cubic-bezier(0.22, 1, 0.36, 1) both;\r
}\r
\r
.pcl-tabPanel.is-tab-entering.is-dir-backward {\r
  animation: pcl-tab-enter-backward 210ms cubic-bezier(0.22, 1, 0.36, 1) both;\r
}\r
\r
@keyframes pcl-item-enter {\r
  from {\r
    opacity: 0;\r
    transform: translateY(6px);\r
  }\r
  to {\r
    opacity: 1;\r
    transform: translateY(0);\r
  }\r
}\r
\r
.pcl-card,\r
.pcl-installRow,\r
.pcl-updateRow,\r
.pcl-downloadCard {\r
  animation: pcl-item-enter 220ms cubic-bezier(0.22, 1, 0.36, 1) both;\r
  animation-delay: calc(var(--pcl-stagger, 0) * 20ms);\r
}\r
\r
.pcl-installRow,\r
.pcl-updateRow {\r
  transition: transform 180ms cubic-bezier(0.22, 1, 0.36, 1),\r
    border-color 160ms ease,\r
    background-color 160ms ease,\r
    box-shadow 180ms cubic-bezier(0.22, 1, 0.36, 1);\r
}\r
\r
.pcl-installRow:hover,\r
.pcl-updateRow:hover {\r
  transform: translateY(-1px);\r
  box-shadow: var(--pcl-shadow-sm);\r
}\r
\r
.pcl-updateRow.is-selected {\r
  box-shadow: inset 0 1px 0 color-mix(in srgb, var(--pcl-accent) 18%, transparent),\r
    0 8px 20px -18px color-mix(in srgb, var(--pcl-accent) 55%, transparent);\r
}\r
\r
.pcl-checkBox {\r
  transition: background-color 160ms ease, border-color 160ms ease, transform 160ms cubic-bezier(0.34, 1.56, 0.64, 1);\r
}\r
\r
.pcl-updateRow:active .pcl-checkBox {\r
  transform: scale(0.92);\r
}\r
\r
.pcl-checkBox .pcl-icon {\r
  transform: scale(0.68);\r
  transition: opacity 140ms ease, transform 200ms cubic-bezier(0.34, 1.56, 0.64, 1);\r
}\r
\r
.pcl-updateRow.is-selected .pcl-checkBox .pcl-icon {\r
  transform: scale(1);\r
}\r
\r
.pcl-button:active:not(:disabled),\r
.pcl-checkBtn:active:not(:disabled),\r
.pcl-kindCard:active,\r
.pcl-filterPills button:active,\r
.pcl-segmented button:active,\r
.pcl-sourcePill:active {\r
  transform: scale(0.985);\r
}\r
\r
.pcl-changelog {\r
  display: -webkit-box;\r
  -webkit-line-clamp: 3;\r
  -webkit-box-orient: vertical;\r
  overflow: hidden;\r
}\r
\r
.pcl-updatesFooter {\r
  position: sticky;\r
  bottom: 14px;\r
  z-index: 20;\r
  padding: 11px 14px;\r
  border: 1px solid var(--pcl-line-strong);\r
  border-radius: 15px;\r
  background: color-mix(in srgb, var(--pcl-surface) 84%, transparent);\r
  -webkit-backdrop-filter: blur(12px);\r
  backdrop-filter: blur(12px);\r
  box-shadow: 0 14px 30px -18px rgba(0, 0, 0, 0.45);\r
}\r
\r
.pcl-updatesFooter > span {\r
  display: inline-flex;\r
  align-items: center;\r
  padding: 4px 10px;\r
  border: 1px solid var(--pcl-line);\r
  border-radius: 999px;\r
  background: var(--pcl-surface-2);\r
  color: var(--pcl-text);\r
  font-size: 11px;\r
  font-weight: 600;\r
}\r
\r
.pcl-checking {\r
  align-items: stretch;\r
  justify-content: flex-start;\r
  gap: 12px;\r
  min-height: 0;\r
  padding: 4px 0;\r
}\r
\r
.pcl-checkingHead {\r
  display: inline-flex;\r
  align-items: center;\r
  gap: 9px;\r
  color: var(--pcl-muted);\r
  font-size: 12px;\r
  font-weight: 600;\r
}\r
\r
.pcl-updateSkeletonList {\r
  display: flex;\r
  flex-direction: column;\r
  gap: 8px;\r
}\r
\r
.pcl-updateSkeleton {\r
  display: flex;\r
  align-items: flex-start;\r
  gap: 11px;\r
  padding: 14px 15px;\r
  border: 1px solid var(--pcl-line);\r
  border-radius: 15px;\r
  background: var(--pcl-surface);\r
  animation: pcl-item-enter 200ms cubic-bezier(0.22, 1, 0.36, 1) both;\r
  animation-delay: calc(var(--pcl-stagger, 0) * 40ms);\r
}\r
\r
.pcl-updateSkelCheck {\r
  width: 17px;\r
  height: 17px;\r
  flex-shrink: 0;\r
  margin-top: 2px;\r
  border-radius: 5px;\r
}\r
\r
.pcl-updateSkelBody {\r
  display: flex;\r
  flex-direction: column;\r
  gap: 8px;\r
  flex: 1;\r
  min-width: 0;\r
}\r
\r
.pcl-updateSkelTitle {\r
  width: 34%;\r
  height: 14px;\r
}\r
\r
.pcl-updateSkelMeta {\r
  width: 24%;\r
  height: 11px;\r
}\r
\r
.pcl-updateSkelLine {\r
  width: 78%;\r
  height: 11px;\r
}\r
\r
@media (prefers-reduced-motion: reduce) {\r
  .pcl-tabIndicator,\r
  .pcl-tabPanel.is-tab-entering.is-dir-forward,\r
  .pcl-tabPanel.is-tab-entering.is-dir-backward,\r
  .pcl-card,\r
  .pcl-installRow,\r
  .pcl-updateRow,\r
  .pcl-downloadCard,\r
  .pcl-updateSkeleton {\r
    animation: none !important;\r
    transition: none !important;\r
  }\r
  .pcl-installRow:hover,\r
  .pcl-updateRow:hover,\r
  .pcl-button:active:not(:disabled),\r
  .pcl-checkBtn:active:not(:disabled),\r
  .pcl-kindCard:active {\r
    transform: none !important;\r
  }\r
}\r
\r
/* ── Smart Studio (Increments 1, 2, 3) ───────────────────────────────── */\r
.pcl-studio {\r
  display: flex;\r
  flex-direction: column;\r
  gap: 18px;\r
  padding-bottom: 24px;\r
}\r
\r
.pcl-studioHero {\r
  display: flex;\r
  flex-direction: column;\r
  gap: 10px;\r
}\r
\r
.pcl-studioHeroTop {\r
  display: flex;\r
  align-items: flex-start;\r
  justify-content: space-between;\r
  gap: 16px;\r
  flex-wrap: wrap;\r
}\r
\r
.pcl-studioTargetChip {\r
  display: inline-flex;\r
  align-items: center;\r
  gap: 7px;\r
  padding: 6px 12px;\r
  border-radius: 999px;\r
  border: 1px solid var(--pcl-line-strong);\r
  background: color-mix(in srgb, var(--pcl-surface) 88%, var(--pcl-surface-2));\r
  box-shadow: var(--pcl-highlight), var(--pcl-shadow-sm);\r
  font-size: 12px;\r
  color: var(--pcl-text);\r
  white-space: nowrap;\r
}\r
\r
.pcl-studioTargetChip code {\r
  font-family: var(--pcl-mono);\r
  font-size: 11.5px;\r
  color: var(--pcl-accent);\r
}\r
\r
.pcl-studioDot {\r
  width: 3px;\r
  height: 3px;\r
  border-radius: 999px;\r
  background: var(--pcl-muted);\r
  opacity: 0.6;\r
}\r
\r
.pcl-studioSafety {\r
  display: flex;\r
  flex-wrap: wrap;\r
  gap: 8px;\r
}\r
\r
.pcl-studioNav {\r
  display: grid;\r
  grid-template-columns: repeat(4, minmax(0, 1fr));\r
  gap: 12px;\r
}\r
\r
.pcl-studioNavCard {\r
  position: relative;\r
  display: flex;\r
  flex-direction: column;\r
  align-items: flex-start;\r
  gap: 8px;\r
  padding: 15px 17px;\r
  border-radius: 16px;\r
  border: 1px solid var(--pcl-line);\r
  background: color-mix(in srgb, var(--pcl-surface) 92%, transparent);\r
  box-shadow: var(--pcl-highlight), var(--pcl-shadow-sm);\r
  color: var(--pcl-text);\r
  text-align: left;\r
  cursor: pointer;\r
  overflow: hidden;\r
  transition: transform 200ms cubic-bezier(0.22, 1, 0.36, 1),\r
              border-color 180ms ease,\r
              background 180ms ease,\r
              box-shadow 200ms ease;\r
}\r
\r
.pcl-studioNavCard::after {\r
  content: '';\r
  position: absolute;\r
  left: 16px;\r
  right: 16px;\r
  bottom: 0;\r
  height: 2px;\r
  border-radius: 2px;\r
  background: var(--pcl-accent);\r
  transform: scaleX(0);\r
  opacity: 0;\r
  transition: transform 220ms cubic-bezier(0.22, 1, 0.36, 1), opacity 180ms ease;\r
}\r
\r
.pcl-studioNavCard:hover {\r
  border-color: var(--pcl-line-strong);\r
  background: color-mix(in srgb, var(--pcl-surface) 84%, var(--pcl-surface-2));\r
  transform: translateY(-2px);\r
  box-shadow: var(--pcl-highlight), var(--pcl-shadow);\r
}\r
\r
.pcl-studioNavCard:active {\r
  transform: translateY(0) scale(0.992);\r
}\r
\r
.pcl-studioNavCard.is-active {\r
  border-color: color-mix(in srgb, var(--pcl-accent) 65%, var(--pcl-line-strong));\r
  background: linear-gradient(\r
    180deg,\r
    color-mix(in srgb, var(--pcl-accent) 12%, var(--pcl-surface)) 0%,\r
    color-mix(in srgb, var(--pcl-accent) 5%, var(--pcl-surface)) 100%\r
  );\r
  box-shadow: var(--pcl-highlight), 0 12px 30px -22px color-mix(in srgb, var(--pcl-accent) 60%, transparent);\r
}\r
\r
.pcl-studioNavCard.is-active::after {\r
  transform: scaleX(1);\r
  opacity: 1;\r
}\r
\r
.pcl-studioNavTop {\r
  display: flex;\r
  align-items: center;\r
  justify-content: space-between;\r
  gap: 8px;\r
  width: 100%;\r
}\r
\r
.pcl-studioNavTitle {\r
  display: inline-flex;\r
  align-items: center;\r
  gap: 8px;\r
  min-width: 0;\r
}\r
\r
.pcl-studioNavIcon {\r
  display: inline-flex;\r
  align-items: center;\r
  justify-content: center;\r
  width: 28px;\r
  height: 28px;\r
  border-radius: 9px;\r
  background: color-mix(in srgb, var(--pcl-surface-2) 85%, transparent);\r
  border: 1px solid var(--pcl-line);\r
  color: var(--pcl-accent);\r
  flex-shrink: 0;\r
}\r
\r
.pcl-studioNavCard.is-active .pcl-studioNavIcon {\r
  background: color-mix(in srgb, var(--pcl-accent) 18%, var(--pcl-surface));\r
  border-color: color-mix(in srgb, var(--pcl-accent) 45%, var(--pcl-line));\r
}\r
\r
.pcl-studioNavCard strong {\r
  font-size: 14px;\r
  font-weight: 600;\r
  color: var(--pcl-text);\r
}\r
\r
.pcl-studioNavCard small {\r
  font-size: 12.5px;\r
  color: var(--pcl-muted);\r
  line-height: 1.48;\r
}\r
\r
.pcl-studioBody {\r
  display: flex;\r
  flex-direction: column;\r
  gap: 16px;\r
}\r
\r
.pcl-studioBody.is-forward {\r
  animation: pcl-tab-enter-forward 240ms cubic-bezier(0.22, 1, 0.36, 1) both;\r
}\r
\r
.pcl-studioBody.is-backward {\r
  animation: pcl-tab-enter-backward 240ms cubic-bezier(0.22, 1, 0.36, 1) both;\r
}\r
\r
.pcl-studioCard {\r
  background: color-mix(in srgb, var(--pcl-surface) 94%, transparent);\r
  border: 1px solid var(--pcl-line);\r
  border-radius: 18px;\r
  padding: 20px 22px;\r
  box-shadow: var(--pcl-highlight), var(--pcl-shadow-sm);\r
  display: flex;\r
  flex-direction: column;\r
  gap: 16px;\r
}\r
\r
.pcl-studioCard--plan {\r
  border-color: color-mix(in srgb, var(--pcl-accent) 42%, var(--pcl-line-strong));\r
  animation: pcl-rise 240ms cubic-bezier(0.22, 1, 0.36, 1) both;\r
}\r
\r
.pcl-studioCardHead {\r
  display: flex;\r
  align-items: flex-start;\r
  justify-content: space-between;\r
  gap: 14px;\r
  flex-wrap: wrap;\r
}\r
\r
.pcl-studioCardHead h3 {\r
  margin: 0 0 4px;\r
  font-size: 16px;\r
  font-weight: 600;\r
  color: var(--pcl-text);\r
}\r
\r
.pcl-studioCardHead p {\r
  margin: 0;\r
  font-size: 13px;\r
  color: var(--pcl-muted);\r
  line-height: 1.5;\r
}\r
\r
/* Hardware telemetry grid */\r
.pcl-hwTelemetry {\r
  display: flex;\r
  flex-direction: column;\r
  gap: 12px;\r
  padding: 14px;\r
  border-radius: 14px;\r
  background: color-mix(in srgb, var(--pcl-surface-2) 72%, var(--pcl-bg));\r
  border: 1px solid var(--pcl-line);\r
  animation: pcl-rise 220ms cubic-bezier(0.22, 1, 0.36, 1) both;\r
}\r
\r
.pcl-hwGrid {\r
  display: grid;\r
  grid-template-columns: repeat(3, minmax(0, 1fr));\r
  gap: 10px;\r
}\r
\r
.pcl-hwMetric {\r
  display: flex;\r
  flex-direction: column;\r
  gap: 3px;\r
  padding: 11px 13px;\r
  border-radius: 12px;\r
  background: var(--pcl-surface);\r
  border: 1px solid var(--pcl-line);\r
  min-width: 0;\r
}\r
\r
.pcl-hwMetric span {\r
  font-size: 11px;\r
  font-weight: 600;\r
  letter-spacing: 0.06em;\r
  text-transform: uppercase;\r
  color: var(--pcl-muted);\r
}\r
\r
.pcl-hwMetric strong {\r
  font-size: 15px;\r
  font-weight: 700;\r
  color: var(--pcl-text);\r
  white-space: nowrap;\r
  overflow: hidden;\r
  text-overflow: ellipsis;\r
}\r
\r
.pcl-hwMetric small {\r
  font-size: 11.5px;\r
  color: var(--pcl-muted);\r
  white-space: nowrap;\r
  overflow: hidden;\r
  text-overflow: ellipsis;\r
}\r
\r
.pcl-hwFooter {\r
  display: flex;\r
  align-items: center;\r
  gap: 10px;\r
  flex-wrap: wrap;\r
}\r
\r
.pcl-hwNote {\r
  margin: 0;\r
  font-size: 12.5px;\r
  color: var(--pcl-muted);\r
}\r
\r
/* Performance tier selector */\r
.pcl-tierGrid {\r
  display: grid;\r
  grid-template-columns: repeat(4, minmax(0, 1fr));\r
  gap: 10px;\r
}\r
\r
.pcl-tierCard {\r
  display: flex;\r
  flex-direction: column;\r
  align-items: flex-start;\r
  gap: 7px;\r
  padding: 13px 14px;\r
  border-radius: 14px;\r
  border: 1px solid var(--pcl-line);\r
  background: color-mix(in srgb, var(--pcl-surface-2) 65%, var(--pcl-surface));\r
  color: var(--pcl-text);\r
  text-align: left;\r
  cursor: pointer;\r
  transition: transform 180ms cubic-bezier(0.22, 1, 0.36, 1),\r
              border-color 160ms ease,\r
              background 160ms ease,\r
              box-shadow 180ms ease;\r
}\r
\r
.pcl-tierCard:hover {\r
  border-color: var(--pcl-line-strong);\r
  transform: translateY(-2px);\r
}\r
\r
.pcl-tierCard:active {\r
  transform: scale(0.99);\r
}\r
\r
.pcl-tierCard.is-selected {\r
  border-color: color-mix(in srgb, var(--pcl-accent) 70%, var(--pcl-line-strong));\r
  background: color-mix(in srgb, var(--pcl-accent) 12%, var(--pcl-surface));\r
  box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--pcl-accent) 30%, transparent);\r
}\r
\r
.pcl-tierCardTop {\r
  display: flex;\r
  align-items: center;\r
  justify-content: space-between;\r
  gap: 8px;\r
  width: 100%;\r
}\r
\r
.pcl-tierCard strong {\r
  font-size: 13.5px;\r
  font-weight: 600;\r
}\r
\r
.pcl-tierCard small {\r
  font-size: 12px;\r
  color: var(--pcl-muted);\r
  line-height: 1.45;\r
}\r
\r
.pcl-tierBars {\r
  display: inline-flex;\r
  align-items: flex-end;\r
  gap: 3px;\r
  height: 12px;\r
}\r
\r
.pcl-tierBars i {\r
  display: block;\r
  width: 3px;\r
  border-radius: 2px;\r
  background: var(--pcl-line-strong);\r
}\r
\r
.pcl-tierBars i:nth-child(1) { height: 5px; }\r
.pcl-tierBars i:nth-child(2) { height: 7px; }\r
.pcl-tierBars i:nth-child(3) { height: 10px; }\r
.pcl-tierBars i:nth-child(4) { height: 12px; }\r
\r
.pcl-tierBars i.is-on {\r
  background: var(--pcl-accent);\r
}\r
\r
/* Segmented mode toggle */\r
.pcl-studioSegmented {\r
  display: inline-flex;\r
  padding: 4px;\r
  border-radius: 12px;\r
  background: color-mix(in srgb, var(--pcl-surface-2) 82%, var(--pcl-bg));\r
  border: 1px solid var(--pcl-line);\r
  gap: 4px;\r
}\r
\r
.pcl-studioSegBtn {\r
  display: inline-flex;\r
  align-items: center;\r
  gap: 6px;\r
  padding: 7px 14px;\r
  border: 0;\r
  border-radius: 9px;\r
  background: transparent;\r
  color: var(--pcl-muted);\r
  font: inherit;\r
  font-size: 13px;\r
  font-weight: 500;\r
  cursor: pointer;\r
  transition: background 160ms ease, color 160ms ease, box-shadow 160ms ease;\r
}\r
\r
.pcl-studioSegBtn:hover {\r
  color: var(--pcl-text);\r
}\r
\r
.pcl-studioSegBtn.is-active {\r
  background: var(--pcl-surface);\r
  color: var(--pcl-text);\r
  box-shadow: var(--pcl-highlight), var(--pcl-shadow-sm);\r
}\r
\r
/* Theme preset grid */\r
.pcl-themeGrid {\r
  display: grid;\r
  grid-template-columns: repeat(3, minmax(0, 1fr));\r
  gap: 10px;\r
}\r
\r
.pcl-themeCard {\r
  display: flex;\r
  flex-direction: column;\r
  align-items: flex-start;\r
  gap: 7px;\r
  padding: 13px 15px;\r
  border-radius: 14px;\r
  border: 1px solid var(--pcl-line);\r
  background: color-mix(in srgb, var(--pcl-surface-2) 62%, var(--pcl-surface));\r
  color: var(--pcl-text);\r
  text-align: left;\r
  cursor: pointer;\r
  transition: transform 180ms cubic-bezier(0.22, 1, 0.36, 1),\r
              border-color 160ms ease,\r
              background 160ms ease;\r
}\r
\r
.pcl-themeCard:hover {\r
  border-color: var(--pcl-line-strong);\r
  transform: translateY(-2px);\r
}\r
\r
.pcl-themeCard.is-selected {\r
  border-color: color-mix(in srgb, var(--theme-hue, var(--pcl-accent)) 68%, var(--pcl-line-strong));\r
  background: color-mix(in srgb, var(--theme-hue, var(--pcl-accent)) 11%, var(--pcl-surface));\r
}\r
\r
.pcl-themeCardTop {\r
  display: flex;\r
  align-items: center;\r
  gap: 8px;\r
}\r
\r
.pcl-themeIcon {\r
  display: inline-flex;\r
  align-items: center;\r
  justify-content: center;\r
  width: 26px;\r
  height: 26px;\r
  border-radius: 8px;\r
  background: color-mix(in srgb, var(--theme-hue, var(--pcl-accent)) 18%, var(--pcl-surface));\r
  color: var(--theme-hue, var(--pcl-accent));\r
  flex-shrink: 0;\r
}\r
\r
.pcl-themeCard strong {\r
  font-size: 13.5px;\r
  font-weight: 600;\r
}\r
\r
.pcl-themeCard small {\r
  font-size: 12px;\r
  color: var(--pcl-muted);\r
  line-height: 1.45;\r
}\r
\r
/* Rich resource cards with proxied thumbnails */\r
.pcl-studioSecHead {\r
  display: flex;\r
  align-items: center;\r
  justify-content: space-between;\r
  gap: 10px;\r
}\r
\r
.pcl-linkBtn {\r
  background: transparent;\r
  border: 0;\r
  padding: 2px 6px;\r
  font: inherit;\r
  font-size: 12px;\r
  font-weight: 500;\r
  color: var(--pcl-accent);\r
  cursor: pointer;\r
  border-radius: 6px;\r
}\r
\r
.pcl-linkBtn:hover {\r
  background: color-mix(in srgb, var(--pcl-accent) 12%, transparent);\r
}\r
\r
.pcl-studioResGrid {\r
  display: grid;\r
  grid-template-columns: repeat(2, minmax(0, 1fr));\r
  gap: 10px;\r
}\r
\r
.pcl-studioResCard {\r
  position: relative;\r
  display: flex;\r
  align-items: flex-start;\r
  gap: 12px;\r
  padding: 12px 14px;\r
  border-radius: 14px;\r
  border: 1px solid var(--pcl-line);\r
  background: color-mix(in srgb, var(--pcl-surface-2) 56%, var(--pcl-surface));\r
  cursor: pointer;\r
  animation: pcl-item-enter 220ms cubic-bezier(0.22, 1, 0.36, 1) var(--stagger, 0ms) both;\r
  transition: transform 170ms cubic-bezier(0.22, 1, 0.36, 1),\r
              border-color 160ms ease,\r
              background 160ms ease,\r
              box-shadow 170ms ease;\r
}\r
\r
.pcl-studioResCard:hover {\r
  border-color: var(--pcl-line-strong);\r
  transform: translateY(-1px);\r
  box-shadow: var(--pcl-shadow-sm);\r
}\r
\r
.pcl-studioResCard.is-checked {\r
  border-color: color-mix(in srgb, var(--pcl-accent) 55%, var(--pcl-line-strong));\r
  background: color-mix(in srgb, var(--pcl-accent) 8%, var(--pcl-surface));\r
}\r
\r
.pcl-studioCheckInput {\r
  margin-top: 4px;\r
  accent-color: var(--pcl-accent);\r
  flex-shrink: 0;\r
}\r
\r
.pcl-studioThumb {\r
  width: 44px;\r
  height: 44px;\r
  border-radius: 11px;\r
  border: 1px solid var(--pcl-line);\r
  background: color-mix(in srgb, var(--pcl-surface-2) 85%, var(--pcl-bg));\r
  color: var(--pcl-muted);\r
  display: inline-flex;\r
  align-items: center;\r
  justify-content: center;\r
  overflow: hidden;\r
  flex-shrink: 0;\r
}\r
\r
.pcl-studioThumb img {\r
  width: 100%;\r
  height: 100%;\r
  object-fit: cover;\r
  display: block;\r
}\r
\r
.pcl-studioResBody {\r
  display: flex;\r
  flex-direction: column;\r
  gap: 4px;\r
  min-width: 0;\r
  flex: 1;\r
}\r
\r
.pcl-studioResDesc {\r
  font-size: 12px;\r
  color: var(--pcl-muted);\r
  line-height: 1.45;\r
  display: -webkit-box;\r
  -webkit-line-clamp: 2;\r
  -webkit-box-orient: vertical;\r
  overflow: hidden;\r
}\r
\r
.pcl-studioResMeta {\r
  display: flex;\r
  align-items: center;\r
  gap: 10px;\r
  flex-wrap: wrap;\r
  font-size: 11.5px;\r
  color: var(--pcl-muted);\r
}\r
\r
.pcl-studioResMeta code {\r
  font-family: var(--pcl-mono);\r
  font-size: 11px;\r
  max-width: 200px;\r
  overflow: hidden;\r
  text-overflow: ellipsis;\r
  white-space: nowrap;\r
}\r
\r
/* Action rows, token badge, checklists & sticky bar */\r
.pcl-studioActionRow {\r
  display: flex;\r
  align-items: center;\r
  justify-content: space-between;\r
  gap: 12px;\r
  flex-wrap: wrap;\r
}\r
\r
.pcl-studioCheck {\r
  display: inline-flex;\r
  align-items: center;\r
  gap: 8px;\r
  font-size: 13px;\r
  color: var(--pcl-text);\r
  cursor: pointer;\r
}\r
\r
.pcl-studioCheck input {\r
  accent-color: var(--pcl-accent);\r
}\r
\r
.pcl-studioMuted {\r
  color: var(--pcl-muted);\r
  font-size: 12px;\r
}\r
\r
.pcl-tokenBadge {\r
  display: inline-flex;\r
  align-items: center;\r
  gap: 7px;\r
  padding: 6px 12px;\r
  border-radius: 999px;\r
  font-size: 12px;\r
  font-weight: 500;\r
  border: 1px solid var(--pcl-line-strong);\r
  background: color-mix(in srgb, var(--pcl-surface-2) 80%, var(--pcl-surface));\r
  color: var(--pcl-muted);\r
}\r
\r
.pcl-tokenBadge.is-ai {\r
  border-color: color-mix(in srgb, var(--pcl-accent) 60%, var(--pcl-line-strong));\r
  background: color-mix(in srgb, var(--pcl-accent) 13%, var(--pcl-surface));\r
  color: var(--pcl-text);\r
}\r
\r
.pcl-tokenMain {\r
  white-space: nowrap;\r
}\r
\r
.pcl-studioPlanSection {\r
  display: flex;\r
  flex-direction: column;\r
  gap: 9px;\r
}\r
\r
.pcl-studioPlanSection h4 {\r
  margin: 0;\r
  font-size: 12.5px;\r
  font-weight: 600;\r
  letter-spacing: 0.02em;\r
  color: var(--pcl-muted);\r
}\r
\r
.pcl-studioChecklist {\r
  display: flex;\r
  flex-direction: column;\r
  gap: 8px;\r
}\r
\r
.pcl-studioRow {\r
  display: flex;\r
  align-items: flex-start;\r
  gap: 10px;\r
  padding: 11px 13px;\r
  border-radius: 12px;\r
  border: 1px solid var(--pcl-line);\r
  background: color-mix(in srgb, var(--pcl-surface-2) 58%, var(--pcl-surface));\r
  cursor: pointer;\r
  transition: border-color 150ms ease, background 150ms ease;\r
}\r
\r
.pcl-studioRow:hover {\r
  border-color: var(--pcl-line-strong);\r
}\r
\r
.pcl-studioRow.is-checked {\r
  border-color: color-mix(in srgb, var(--pcl-accent) 45%, var(--pcl-line-strong));\r
  background: color-mix(in srgb, var(--pcl-accent) 6%, var(--pcl-surface));\r
}\r
\r
.pcl-studioRow input {\r
  margin-top: 3px;\r
  accent-color: var(--pcl-accent);\r
}\r
\r
.pcl-studioRowBody {\r
  display: flex;\r
  flex-direction: column;\r
  gap: 3px;\r
  min-width: 0;\r
}\r
\r
.pcl-studioRowTitle {\r
  display: flex;\r
  align-items: center;\r
  gap: 7px;\r
  flex-wrap: wrap;\r
}\r
\r
.pcl-studioRowTitle strong {\r
  font-size: 13.5px;\r
  color: var(--pcl-text);\r
}\r
\r
.pcl-studioRowTitle code {\r
  font-family: var(--pcl-mono);\r
  font-size: 12px;\r
  color: var(--pcl-text);\r
}\r
\r
.pcl-studioRowBody small {\r
  font-size: 12px;\r
  color: var(--pcl-muted);\r
}\r
\r
.pcl-studioStickyBar {\r
  position: sticky;\r
  bottom: 10px;\r
  z-index: 4;\r
  display: flex;\r
  align-items: center;\r
  justify-content: space-between;\r
  gap: 14px;\r
  padding: 12px 16px;\r
  margin-top: 4px;\r
  border-radius: 14px;\r
  border: 1px solid color-mix(in srgb, var(--pcl-accent) 40%, var(--pcl-line-strong));\r
  background: color-mix(in srgb, var(--pcl-popover) 88%, transparent);\r
  backdrop-filter: blur(12px);\r
  -webkit-backdrop-filter: blur(12px);\r
  box-shadow: var(--pcl-highlight), var(--pcl-shadow);\r
  flex-wrap: wrap;\r
}\r
\r
.pcl-studioStickyMeta {\r
  display: flex;\r
  flex-direction: column;\r
  gap: 2px;\r
}\r
\r
.pcl-studioStickyMeta strong {\r
  font-size: 13.5px;\r
  color: var(--pcl-text);\r
}\r
\r
.pcl-studioStickyMeta small {\r
  font-size: 11.5px;\r
  color: var(--pcl-muted);\r
}\r
\r
.pcl-studioField {\r
  display: flex;\r
  flex-direction: column;\r
  gap: 6px;\r
}\r
\r
.pcl-studioField label {\r
  font-size: 12.5px;\r
  font-weight: 500;\r
  color: var(--pcl-muted);\r
}\r
\r
.pcl-studioTextarea {\r
  width: 100%;\r
  resize: vertical;\r
  min-height: 70px;\r
  padding: 10px 13px;\r
  border-radius: 12px;\r
  border: 1px solid var(--pcl-line);\r
  background: color-mix(in srgb, var(--pcl-surface-2) 65%, var(--pcl-bg));\r
  color: var(--pcl-text);\r
  font: inherit;\r
  font-size: 13px;\r
  transition: border-color 160ms ease, box-shadow 160ms ease;\r
}\r
\r
.pcl-studioTextarea:focus {\r
  outline: none;\r
  border-color: var(--pcl-accent);\r
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--pcl-accent) 18%, transparent);\r
}\r
\r
/* Increment 3: Localizer stats, savings bar & per-mod bars */\r
.pcl-locOptions {\r
  display: grid;\r
  grid-template-columns: repeat(2, minmax(0, 1fr));\r
  gap: 9px 16px;\r
  padding: 13px 15px;\r
  border-radius: 14px;\r
  background: color-mix(in srgb, var(--pcl-surface-2) 64%, var(--pcl-bg));\r
  border: 1px solid var(--pcl-line);\r
}\r
\r
.pcl-locReport {\r
  display: flex;\r
  flex-direction: column;\r
  gap: 13px;\r
  animation: pcl-rise 220ms cubic-bezier(0.22, 1, 0.36, 1) both;\r
}\r
\r
.pcl-locStats {\r
  display: grid;\r
  grid-template-columns: repeat(4, minmax(0, 1fr));\r
  gap: 10px;\r
}\r
\r
.pcl-locStat {\r
  display: flex;\r
  flex-direction: column;\r
  gap: 4px;\r
  padding: 12px 14px;\r
  border-radius: 13px;\r
  background: color-mix(in srgb, var(--pcl-surface-2) 64%, var(--pcl-surface));\r
  border: 1px solid var(--pcl-line);\r
}\r
\r
.pcl-locStat.is-highlight {\r
  border-color: color-mix(in srgb, var(--pcl-accent) 50%, var(--pcl-line-strong));\r
  background: color-mix(in srgb, var(--pcl-accent) 10%, var(--pcl-surface));\r
}\r
\r
.pcl-locStat strong {\r
  font-size: 19px;\r
  font-weight: 700;\r
  color: var(--pcl-text);\r
  font-variant-numeric: tabular-nums;\r
}\r
\r
.pcl-locStat span {\r
  font-size: 12px;\r
  color: var(--pcl-muted);\r
}\r
\r
.pcl-locSavings {\r
  display: flex;\r
  flex-direction: column;\r
  gap: 8px;\r
  padding: 12px 14px;\r
  border-radius: 12px;\r
  background: color-mix(in srgb, var(--pcl-success) 7%, var(--pcl-surface));\r
  border: 1px solid color-mix(in srgb, var(--pcl-success) 32%, var(--pcl-line));\r
  font-size: 12.5px;\r
  color: var(--pcl-text);\r
  line-height: 1.5;\r
}\r
\r
.pcl-locSavingsBar {\r
  height: 7px;\r
  border-radius: 999px;\r
  background: color-mix(in srgb, var(--pcl-success) 22%, var(--pcl-surface-2));\r
  overflow: hidden;\r
}\r
\r
.pcl-locSavingsFill {\r
  height: 100%;\r
  border-radius: 999px;\r
  background: linear-gradient(90deg, var(--pcl-accent), color-mix(in srgb, var(--pcl-accent) 70%, var(--pcl-success)));\r
  transition: width 360ms cubic-bezier(0.22, 1, 0.36, 1);\r
}\r
\r
.pcl-locModList {\r
  display: flex;\r
  flex-direction: column;\r
  gap: 7px;\r
}\r
\r
.pcl-locModRow {\r
  display: flex;\r
  align-items: center;\r
  justify-content: space-between;\r
  gap: 14px;\r
  padding: 10px 13px;\r
  border-radius: 11px;\r
  background: color-mix(in srgb, var(--pcl-surface-2) 56%, var(--pcl-surface));\r
  border: 1px solid var(--pcl-line);\r
  font-size: 12.5px;\r
  animation: pcl-item-enter 200ms cubic-bezier(0.22, 1, 0.36, 1) var(--stagger, 0ms) both;\r
}\r
\r
.pcl-locModInfo {\r
  display: flex;\r
  flex-direction: column;\r
  gap: 5px;\r
  min-width: 0;\r
  flex: 1;\r
}\r
\r
.pcl-locModInfo code {\r
  font-family: var(--pcl-mono);\r
  font-size: 12px;\r
  color: var(--pcl-text);\r
  overflow: hidden;\r
  text-overflow: ellipsis;\r
  white-space: nowrap;\r
}\r
\r
.pcl-locMiniBar {\r
  height: 4px;\r
  max-width: 240px;\r
  border-radius: 999px;\r
  background: var(--pcl-line);\r
  overflow: hidden;\r
}\r
\r
.pcl-locMiniBar i {\r
  display: block;\r
  height: 100%;\r
  border-radius: 999px;\r
  background: var(--pcl-success);\r
}\r
\r
.pcl-locModCount {\r
  color: var(--pcl-muted);\r
  white-space: nowrap;\r
  font-variant-numeric: tabular-nums;\r
}\r
\r
.pcl-locLayers {\r
  display: grid;\r
  grid-template-columns: repeat(3, minmax(0, 1fr));\r
  gap: 12px;\r
}\r
\r
.pcl-locLayer {\r
  display: flex;\r
  flex-direction: column;\r
  gap: 7px;\r
  padding: 14px 15px;\r
  border-radius: 14px;\r
  background: color-mix(in srgb, var(--pcl-surface-2) 58%, var(--pcl-surface));\r
  border: 1px solid var(--pcl-line);\r
}\r
\r
.pcl-locLayer strong {\r
  font-size: 13px;\r
  color: var(--pcl-text);\r
}\r
\r
.pcl-locLayer p {\r
  margin: 0;\r
  font-size: 12.5px;\r
  color: var(--pcl-muted);\r
  line-height: 1.5;\r
}\r
.pcl-locLayerSamples {\r
  opacity: 0.78;\r
  font-size: 11.5px;\r
  word-break: break-word;\r
}\r
\r
@media (max-width: 920px) {\r
  .pcl-studioNav,\r
  .pcl-tierGrid,\r
  .pcl-themeGrid,\r
  .pcl-hwGrid,\r
  .pcl-studioResGrid,\r
  .pcl-locStats,\r
  .pcl-locLayers,\r
  .pcl-locOptions {\r
    grid-template-columns: 1fr;\r
  }\r
}\r
\r
@media (prefers-reduced-motion: reduce) {\r
  .pcl-studioNavCard,\r
  .pcl-studioNavCard::after,\r
  .pcl-tierCard,\r
  .pcl-themeCard,\r
  .pcl-studioResCard,\r
  .pcl-studioBody,\r
  .pcl-studioCard--plan,\r
  .pcl-hwTelemetry,\r
  .pcl-locReport,\r
  .pcl-locModRow,\r
  .pcl-locSavingsFill {\r
    transition: none !important;\r
    animation: none !important;\r
  }\r
}\r
\r
.pcl-studioChips {\r
  display: flex;\r
  flex-wrap: wrap;\r
  gap: 7px;\r
}\r
\r
.pcl-studioChipBtn {\r
  display: inline-flex;\r
  align-items: center;\r
  padding: 5px 11px;\r
  border-radius: 999px;\r
  border: 1px solid var(--pcl-line);\r
  background: color-mix(in srgb, var(--pcl-surface-2) 72%, var(--pcl-surface));\r
  color: var(--pcl-text);\r
  font: inherit;\r
  font-size: 12px;\r
  cursor: pointer;\r
  transition: border-color 150ms ease, background 150ms ease, transform 150ms ease;\r
}\r
\r
.pcl-studioChipBtn:hover {\r
  border-color: color-mix(in srgb, var(--pcl-accent) 60%, var(--pcl-line-strong));\r
  background: color-mix(in srgb, var(--pcl-accent) 12%, var(--pcl-surface));\r
  transform: translateY(-1px);\r
}\r
\r
/* Instance Health Audit Banner inside Smart Studio */\r
.pcl-instanceAudit {\r
  display: flex;\r
  flex-direction: column;\r
  gap: 8px;\r
  padding: 12px 14px;\r
  border-radius: 12px;\r
  background: var(--pcl-surface-2, rgba(255, 255, 255, 0.04));\r
  border: 1px solid var(--pcl-border, rgba(128, 128, 128, 0.2));\r
  margin-bottom: 14px;\r
}\r
.pcl-instanceAuditTop {\r
  display: flex;\r
  flex-wrap: wrap;\r
  align-items: center;\r
  gap: 8px;\r
}\r
.pcl-auditDiagList {\r
  display: flex;\r
  flex-wrap: wrap;\r
  gap: 6px;\r
}\r
.pcl-auditDiagItem {\r
  font-size: 12px;\r
  line-height: 1.4;\r
  color: var(--pcl-muted, #94a3b8);\r
}\r
.pcl-auditDiagItem.is-error {\r
  color: #f87171;\r
}\r
.pcl-auditDiagItem.is-warn {\r
  color: #fbbf24;\r
}\r
\r
/* v2.0.0 Instance Health Audit Dashboard & SVG Gauge */\r
.pcl-auditDashboard {\r
  display: flex;\r
  flex-direction: column;\r
  gap: 16px;\r
  animation: pcl-rise 220ms cubic-bezier(0.22, 1, 0.36, 1) both;\r
}\r
\r
.pcl-auditHeroRow {\r
  display: flex;\r
  align-items: center;\r
  gap: 18px;\r
  flex-wrap: wrap;\r
}\r
\r
.pcl-healthGauge {\r
  position: relative;\r
  display: grid;\r
  place-items: center;\r
  width: 88px;\r
  height: 88px;\r
  flex-shrink: 0;\r
}\r
\r
.pcl-healthGaugeNum {\r
  position: absolute;\r
  display: flex;\r
  flex-direction: column;\r
  align-items: center;\r
  line-height: 1;\r
}\r
\r
.pcl-healthGaugeNum strong {\r
  font-size: 22px;\r
  font-weight: 700;\r
  color: var(--pcl-text);\r
  font-variant-numeric: tabular-nums;\r
}\r
\r
.pcl-healthGaugeNum span {\r
  font-size: 10px;\r
  color: var(--pcl-muted);\r
  margin-top: 2px;\r
}\r
\r
.pcl-auditStatsGrid {\r
  display: grid;\r
  grid-template-columns: repeat(4, minmax(0, 1fr));\r
  gap: 10px;\r
  flex: 1;\r
  min-width: 240px;\r
}\r
\r
.pcl-locModRow {\r
  cursor: pointer;\r
}\r
\r
.pcl-locModRow.is-checked {\r
  border-color: color-mix(in srgb, var(--pcl-accent) 40%, var(--pcl-line));\r
}\r
\r
@media (max-width: 1120px) {\r
  .pcl-studioNav {\r
    grid-template-columns: repeat(2, minmax(0, 1fr));\r
  }\r
  .pcl-auditStatsGrid {\r
    grid-template-columns: repeat(2, minmax(0, 1fr));\r
  }\r
}\r
\r
@media (max-width: 920px) {\r
  .pcl-auditStatsGrid {\r
    grid-template-columns: 1fr;\r
  }\r
}\r
.pcl-aiRepair { border: 1px solid color-mix(in srgb, var(--pcl-accent) 30%, var(--pcl-line)); border-radius: 16px; padding: 16px; background: color-mix(in srgb, var(--pcl-accent) 5%, var(--pcl-surface)); }\r
.pcl-aiRepair .pcl-studioSecHead { align-items: flex-start; gap: 16px; }\r
.pcl-aiRepair .pcl-studioSecHead > div { min-width: 0; }\r
.pcl-aiRepairPlan { display: grid; gap: 14px; margin-top: 14px; }\r
.pcl-aiRepairDiagnosis { display: grid; gap: 7px; padding: 13px 14px; border: 1px solid var(--pcl-line); border-radius: 13px; background: var(--pcl-surface-2); }\r
.pcl-aiRepairDiagnosis p { margin: 0; white-space: pre-wrap; overflow-wrap: anywhere; line-height: 1.7; }\r
.pcl-aiRepairManual { border-left: 3px solid var(--pcl-warn); padding-left: 12px; }\r
.pcl-aiRepairManual ul { margin: 7px 0 0; padding-left: 20px; line-height: 1.7; }\r
.pcl-aiRepair details ul { margin: 6px 0 0; padding-left: 18px; line-height: 1.6; }\r
@media (max-width: 720px) {\r
  .pcl-aiRepair .pcl-studioSecHead { flex-direction: column; align-items: stretch; }\r
}\r
\r
/* === 2.1.3 Detail tabs, related add-ons and motion refinement === */\r
@keyframes pcl-overlay-in { from { opacity: 0; } to { opacity: 1; } }\r
.pcl-overlay { animation: pcl-overlay-in 180ms ease both; }\r
.pcl-modal--xl { width: min(100%, 1040px); }\r
@keyframes pcl-detail-tab-in {\r
  from { opacity: 0; transform: translate3d(0, 10px, 0) scale(0.995); }\r
  to { opacity: 1; transform: translate3d(0, 0, 0) scale(1); }\r
}\r
@keyframes pcl-spark-pop {\r
  0% { transform: scale(0.7) rotate(-18deg); opacity: 0.3; }\r
  60% { transform: scale(1.16) rotate(6deg); opacity: 1; }\r
  100% { transform: scale(1) rotate(0); opacity: 1; }\r
}\r
@keyframes pcl-count-pop { from { transform: scale(0.6); opacity: 0; } to { transform: scale(1); opacity: 1; } }\r
@keyframes pcl-dot-pulse { 0%, 100% { opacity: 0.25; transform: scale(0.8); } 50% { opacity: 1; transform: scale(1.2); } }\r
@keyframes pcl-glow-drift {\r
  from { transform: translate3d(-20px, -10px, 0) scale(0.92); opacity: 0.35; }\r
  to { transform: translate3d(90px, 26px, 0) scale(1.08); opacity: 0.55; }\r
}\r
@keyframes pcl-related-card-in {\r
  from { opacity: 0; transform: translate3d(0, 14px, 0) scale(0.985); }\r
  to { opacity: 1; transform: translate3d(0, 0, 0) scale(1); }\r
}\r
.pcl-detailTabBar { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; margin: 2px 0; }\r
.pcl-detailTabs { display: inline-flex; gap: 4px; padding: 4px; border: 1px solid var(--pcl-line); border-radius: 14px; background: color-mix(in srgb, var(--pcl-surface-2) 75%, var(--pcl-bg)); box-shadow: var(--pcl-highlight); }\r
.pcl-detailTab { display: inline-flex; align-items: center; gap: 7px; padding: 8px 15px; border: 0; border-radius: 10px; background: transparent; color: var(--pcl-muted); font: inherit; font-size: 12.5px; font-weight: 600; cursor: pointer; transition: color 180ms ease, background 220ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 220ms ease, transform 180ms cubic-bezier(0.22, 1, 0.36, 1); }\r
.pcl-detailTab:hover { color: var(--pcl-text); transform: translateY(-1px); }\r
.pcl-detailTab.is-active { color: var(--pcl-text); background: linear-gradient(135deg, color-mix(in srgb, var(--pcl-accent) 20%, var(--pcl-surface)), var(--pcl-surface)); box-shadow: 0 6px 16px -12px color-mix(in srgb, var(--pcl-accent) 70%, transparent), inset 0 0 0 1px color-mix(in srgb, var(--pcl-accent) 30%, var(--pcl-line)); }\r
.pcl-detailTab--addons .pcl-detailTabSpark { display: inline-grid; place-items: center; color: var(--pcl-accent); }\r
.pcl-detailTab--addons.is-active .pcl-detailTabSpark { animation: pcl-spark-pop 420ms cubic-bezier(0.34, 1.56, 0.64, 1) both; }\r
.pcl-detailTabCount { display: inline-grid; place-items: center; min-width: 18px; height: 18px; padding: 0 5px; border-radius: 999px; background: color-mix(in srgb, var(--pcl-accent) 22%, transparent); color: var(--pcl-text); font-family: var(--pcl-mono); font-size: 10px; font-weight: 700; animation: pcl-count-pop 300ms cubic-bezier(0.34, 1.56, 0.64, 1) both; }\r
.pcl-detailTabLoading { width: 7px; height: 7px; border-radius: 50%; background: var(--pcl-accent); animation: pcl-dot-pulse 1.1s ease-in-out infinite; }\r
.pcl-detailTabHint { color: var(--pcl-muted); font-size: 10.5px; line-height: 1.4; }\r
.pcl-detailTabPanel { display: flex; flex-direction: column; gap: 15px; animation: pcl-detail-tab-in 260ms cubic-bezier(0.22, 1, 0.36, 1) both; }\r
.pcl-detailTabPanel--addons { gap: 14px; }\r
.pcl-related { display: flex; flex-direction: column; gap: 14px; position: relative; }\r
.pcl-relatedHero { position: relative; overflow: hidden; display: flex; align-items: flex-start; gap: 14px; padding: 18px; border: 1px solid color-mix(in srgb, var(--pcl-accent) 34%, var(--pcl-line)); border-radius: 20px; background: radial-gradient(120% 160% at 0% 0%, color-mix(in srgb, var(--pcl-accent) 22%, transparent), transparent 58%), linear-gradient(135deg, color-mix(in srgb, var(--pcl-accent) 8%, var(--pcl-surface-2)), var(--pcl-surface)); box-shadow: var(--pcl-highlight); }\r
.pcl-relatedGlow { position: absolute; inset: -40% auto auto 15%; width: 300px; height: 300px; border-radius: 50%; background: radial-gradient(circle, color-mix(in srgb, var(--pcl-accent) 28%, transparent), transparent 65%); filter: blur(18px); opacity: 0.5; pointer-events: none; animation: pcl-glow-drift 9s ease-in-out infinite alternate; }\r
.pcl-relatedHeroMain { display: flex; align-items: flex-start; gap: 14px; min-width: 0; flex: 1; position: relative; z-index: 1; }\r
.pcl-relatedHeroCopy { display: flex; flex-direction: column; gap: 6px; min-width: 0; }\r
.pcl-relatedEyebrow { display: inline-flex; align-items: center; gap: 5px; margin: 0; color: var(--pcl-accent); font-family: var(--pcl-mono); font-size: 10px; letter-spacing: 0.09em; font-weight: 700; }\r
.pcl-relatedHeroCopy h3 { margin: 0; font-size: clamp(18px, 2.4vw, 23px); line-height: 1.25; letter-spacing: -0.01em; }\r
.pcl-relatedHeroCopy p { margin: 0; color: var(--pcl-muted); font-size: 12px; line-height: 1.65; }\r
.pcl-relatedChips { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 2px; }\r
.pcl-relatedCacheTag { display: inline-flex; align-items: center; gap: 4px; padding: 2px 8px; border: 1px solid var(--pcl-line); border-radius: 999px; background: color-mix(in srgb, var(--pcl-surface) 70%, transparent); color: var(--pcl-muted); font-family: var(--pcl-mono); font-size: 10px; }\r
.pcl-relatedCacheTag.is-fresh { border-color: color-mix(in srgb, var(--pcl-success) 34%, var(--pcl-line)); color: var(--pcl-success); }\r
.pcl-relatedRefresh { position: relative; z-index: 1; flex-shrink: 0; }\r
.pcl-relatedRefresh .pcl-icon { transition: transform 260ms cubic-bezier(0.22, 1, 0.36, 1); }\r
.pcl-relatedRefresh:hover .pcl-icon { transform: rotate(-70deg); }\r
.pcl-relatedLoading { display: flex; flex-direction: column; gap: 10px; }\r
.pcl-relatedLoading > p { display: flex; align-items: center; justify-content: center; gap: 7px; margin: 0; color: var(--pcl-muted); font-size: 11.5px; }\r
.pcl-relatedSkeletonGrid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 11px; }\r
.pcl-relatedSkeleton { display: flex; flex-direction: column; gap: 9px; padding: 14px; border: 1px solid var(--pcl-line); border-radius: 16px; background: var(--pcl-surface-2); animation: pcl-detail-tab-in 260ms cubic-bezier(0.22, 1, 0.36, 1) both; animation-delay: calc(var(--pcl-stagger, 0) * 60ms); }\r
.pcl-relatedSkeletonIcon { width: 42px; height: 42px; border-radius: 12px; }\r
.pcl-relatedSkeletonLine { height: 10px; width: 100%; border-radius: 6px; }\r
.pcl-relatedSkeletonLine.is-title { width: 55%; height: 13px; }\r
.pcl-relatedSkeletonLine.is-short { width: 72%; }\r
.pcl-relatedSkeletonIcon, .pcl-relatedSkeletonLine { background: linear-gradient(100deg, var(--pcl-surface-2) 20%, color-mix(in srgb, var(--pcl-line) 45%, var(--pcl-surface)) 40%, var(--pcl-surface-2) 60%); background-size: 240% 100%; animation: pcl-shimmer 1.5s linear infinite; }\r
.pcl-relatedError, .pcl-relatedEmpty { display: flex; align-items: center; gap: 12px; padding: 14px 16px; border: 1px solid var(--pcl-line); border-radius: 16px; background: var(--pcl-surface-2); }\r
.pcl-relatedError { border-color: color-mix(in srgb, var(--pcl-warn) 30%, var(--pcl-line)); }\r
.pcl-relatedErrorGlyph { display: grid; place-items: center; width: 34px; height: 34px; border-radius: 11px; flex-shrink: 0; background: color-mix(in srgb, var(--pcl-warn) 12%, transparent); color: var(--pcl-warn); }\r
.pcl-relatedError > div, .pcl-relatedEmpty > div { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 3px; }\r
.pcl-relatedError strong, .pcl-relatedEmpty strong { font-size: 12.5px; }\r
.pcl-relatedError p, .pcl-relatedEmpty p { margin: 0; color: var(--pcl-muted); font-size: 11.5px; line-height: 1.6; }\r
.pcl-relatedStale { padding: 0 2px; }\r
.pcl-relatedToolbar { display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap; color: var(--pcl-muted); font-size: 11.5px; }\r
.pcl-relatedToolbarActions { display: flex; align-items: center; gap: 12px; }\r
.pcl-relatedToolbar .pcl-textButton { font-size: 11.5px; }\r
.pcl-relatedToolbar .pcl-textButton:disabled { opacity: 0.4; cursor: not-allowed; }\r
.pcl-relatedGrid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; align-items: stretch; }\r
.pcl-relatedCard { position: relative; display: flex; flex-direction: column; gap: 9px; min-width: 0; padding: 14px 14px 12px; border: 1px solid var(--pcl-line); border-radius: 16px; background: linear-gradient(155deg, color-mix(in srgb, var(--pcl-surface-2) 85%, var(--pcl-surface)), var(--pcl-surface)); overflow: hidden; animation: pcl-related-card-in 320ms cubic-bezier(0.22, 1, 0.36, 1) both; animation-delay: calc(var(--pcl-stagger, 0) * 45ms); transition: transform 220ms cubic-bezier(0.22, 1, 0.36, 1), border-color 180ms ease, box-shadow 220ms ease, background-color 180ms ease; }\r
.pcl-relatedCard:hover { transform: translateY(-2px); border-color: color-mix(in srgb, var(--pcl-accent) 34%, var(--pcl-line)); box-shadow: 0 18px 34px -26px color-mix(in srgb, #000 30%, transparent); }\r
.pcl-relatedCard.is-checked { border-color: color-mix(in srgb, var(--pcl-accent) 62%, var(--pcl-line)); background: linear-gradient(155deg, color-mix(in srgb, var(--pcl-accent) 9%, var(--pcl-surface-2)), var(--pcl-surface)); box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--pcl-accent) 22%, transparent), 0 14px 30px -26px color-mix(in srgb, var(--pcl-accent) 70%, transparent); }\r
.pcl-relatedCardTop { display: flex; gap: 9px; align-items: flex-start; }\r
.pcl-relatedCheck { display: flex; align-items: center; gap: 8px; cursor: pointer; flex-shrink: 0; }\r
.pcl-relatedCheck input { width: 15px; height: 15px; accent-color: var(--pcl-accent); cursor: pointer; }\r
.pcl-relatedCardHeading { display: flex; flex-direction: column; gap: 3px; min-width: 0; flex: 1; }\r
.pcl-relatedTitle { border: 0; padding: 0; background: transparent; color: var(--pcl-text); font: inherit; font-size: 13.5px; font-weight: 650; text-align: left; line-height: 1.35; cursor: pointer; overflow-wrap: anywhere; }\r
.pcl-relatedTitle:hover { text-decoration: underline; text-underline-offset: 3px; }\r
.pcl-relatedCardHeading small { display: flex; flex-wrap: wrap; align-items: center; gap: 4px; color: var(--pcl-muted); font-size: 10.5px; }\r
.pcl-relatedCardBadges { display: flex; flex-wrap: wrap; gap: 5px; align-items: center; }\r
.pcl-relatedBlock { display: flex; flex-direction: column; gap: 4px; }\r
.pcl-relatedLabel { color: var(--pcl-muted); font-family: var(--pcl-mono); font-size: 9.5px; font-weight: 700; letter-spacing: 0.06em; text-transform: uppercase; }\r
.pcl-relatedBlock p { margin: 0; font-size: 12px; line-height: 1.65; overflow-wrap: anywhere; }\r
.pcl-relatedHighlights { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 4px; }\r
.pcl-relatedHighlights li { position: relative; padding-left: 14px; font-size: 12px; line-height: 1.55; overflow-wrap: anywhere; }\r
.pcl-relatedHighlights li::before { content: ''; position: absolute; left: 2px; top: 0.55em; width: 5px; height: 5px; border-radius: 2px; background: var(--pcl-accent); transform: rotate(45deg); }\r
.pcl-relatedDeps { padding-top: 8px; margin-top: auto; border-top: 1px dashed var(--pcl-line); color: var(--pcl-muted); font-size: 10.5px; line-height: 1.5; overflow-wrap: anywhere; }\r
.pcl-relatedCardIndex { position: absolute; right: 12px; top: 10px; font-family: var(--pcl-mono); font-size: 9.5px; color: color-mix(in srgb, var(--pcl-muted) 55%, transparent); pointer-events: none; }\r
.pcl-relatedExcluded { color: var(--pcl-muted); font-size: 11px; }\r
.pcl-relatedExcluded summary { cursor: pointer; width: max-content; max-width: 100%; }\r
.pcl-relatedExcluded ul { margin: 7px 0 0; padding-left: 0; list-style: none; display: flex; flex-direction: column; gap: 4px; }\r
.pcl-relatedExcluded li { display: flex; flex-wrap: wrap; gap: 6px; line-height: 1.5; }\r
.pcl-relatedExcluded li strong { color: var(--pcl-text); font-weight: 600; }\r
.pcl-relatedNote { display: flex; align-items: center; gap: 6px; margin: 0; color: var(--pcl-muted); font-size: 10.5px; line-height: 1.5; }\r
.pcl-related.is-loading .pcl-relatedGrid { opacity: 0.6; transition: opacity 180ms ease; }\r
@media (max-width: 820px) {\r
  .pcl-relatedGrid, .pcl-relatedSkeletonGrid { grid-template-columns: 1fr; }\r
  .pcl-relatedHero { flex-wrap: wrap; }\r
  .pcl-relatedHeroMain { flex: 1 1 100%; }\r
}\r
@media (max-width: 680px) {\r
  .pcl-detailTabBar { align-items: flex-start; }\r
  .pcl-detailTabHint { display: none; }\r
  .pcl-detailTab { padding: 7px 11px; font-size: 12px; }\r
  .pcl-relatedHeroMain { flex-wrap: wrap; }\r
}\r
@media (prefers-reduced-motion: reduce) {\r
  .pcl-overlay,\r
  .pcl-detailTabPanel,\r
  .pcl-relatedCard,\r
  .pcl-relatedSkeleton,\r
  .pcl-relatedSkeletonIcon,\r
  .pcl-relatedSkeletonLine,\r
  .pcl-relatedGlow,\r
  .pcl-detailTabLoading,\r
  .pcl-detailTab--addons.is-active .pcl-detailTabSpark { animation: none !important; }\r
  .pcl-relatedCard:hover { transform: none; }\r
}\r
/* === 2.1.4 Curated top picks + refined search desk === */\r
@keyframes pcl-maint-pulse {\r
  0%, 100% { box-shadow: 0 0 0 2px color-mix(in srgb, var(--pcl-success) 22%, transparent); }\r
  50% { box-shadow: 0 0 0 4px color-mix(in srgb, var(--pcl-success) 7%, transparent); }\r
}\r
.pcl-searchDesk { position: relative; overflow: hidden; display: flex; flex-direction: column; gap: 13px; padding: 20px 20px 16px; border: 1px solid var(--pcl-line); border-radius: 22px; background: linear-gradient(152deg, color-mix(in srgb, var(--pcl-accent) 7%, var(--pcl-surface)), var(--pcl-surface) 46%, color-mix(in srgb, var(--pcl-surface-2) 88%, var(--pcl-surface))); box-shadow: var(--pcl-shadow-sm), var(--pcl-highlight); }\r
.pcl-searchDeskGlow { position: absolute; right: -70px; top: -160px; width: 380px; height: 280px; border-radius: 50%; background: radial-gradient(circle, color-mix(in srgb, var(--pcl-accent) 26%, transparent), transparent 70%); filter: blur(22px); opacity: 0.55; pointer-events: none; }\r
.pcl-searchDeskHead { position: relative; display: flex; align-items: flex-end; justify-content: space-between; gap: 16px; flex-wrap: wrap; }\r
.pcl-searchDeskTitle { display: flex; flex-direction: column; gap: 5px; }\r
.pcl-searchDeskEyebrow { display: flex; align-items: center; gap: 6px; margin: 0; color: var(--pcl-accent); font-family: var(--pcl-mono); font-size: 10px; font-weight: 700; letter-spacing: 0.12em; }\r
.pcl-searchDeskEyebrow i { display: inline-block; width: 18px; height: 1px; border-radius: 2px; background: var(--pcl-accent); }\r
.pcl-searchDeskTitle h3 { margin: 0; font-size: clamp(19px, 2.3vw, 24px); font-weight: 700; letter-spacing: -0.015em; line-height: 1.2; }\r
.pcl-searchDeskHint { margin: 0; max-width: 430px; color: var(--pcl-muted); font-size: 11.5px; line-height: 1.6; }\r
.pcl-deskBar { position: relative; display: flex; align-items: stretch; gap: 10px; flex-wrap: wrap; }\r
.pcl-deskField { position: relative; display: flex; align-items: center; gap: 10px; flex: 1 1 380px; min-width: 0; height: 56px; padding: 0 12px 0 8px; border: 1px solid var(--pcl-line-strong); border-radius: 16px; background: color-mix(in srgb, var(--pcl-bg) 62%, var(--pcl-surface)); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--pcl-text) 5%, transparent); transition: border-color 180ms ease, box-shadow 180ms ease, background-color 180ms ease; }\r
.pcl-deskField:focus-within { border-color: color-mix(in srgb, var(--pcl-accent) 62%, var(--pcl-line)); background: var(--pcl-surface); box-shadow: 0 0 0 4px color-mix(in srgb, var(--pcl-accent) 12%, transparent); }\r
.pcl-deskFieldIcon { display: grid; place-items: center; width: 40px; height: 40px; flex-shrink: 0; border-radius: 12px; background: color-mix(in srgb, var(--pcl-accent) 12%, transparent); color: var(--pcl-accent); }\r
.pcl-deskFieldLabel { position: absolute; top: 8px; left: 58px; color: var(--pcl-muted); font-family: var(--pcl-mono); font-size: 9px; font-weight: 650; letter-spacing: 0.09em; text-transform: uppercase; pointer-events: none; }\r
.pcl-deskField input { flex: 1; min-width: 0; height: 52px; padding: 14px 0 0; border: 0; outline: 0; background: transparent; color: var(--pcl-text); font: inherit; font-size: 15px; font-weight: 500; }\r
.pcl-deskField input::placeholder { color: var(--pcl-muted); opacity: 0.75; font-weight: 400; }\r
.pcl-deskClear { display: grid; place-items: center; width: 26px; height: 26px; flex-shrink: 0; padding: 0; border: 0; border-radius: 50%; background: var(--pcl-surface-2); color: var(--pcl-muted); cursor: pointer; transition: background-color 150ms ease, color 150ms ease, transform 180ms cubic-bezier(0.22, 1, 0.36, 1); }\r
.pcl-deskClear:hover { background: color-mix(in srgb, var(--pcl-text) 12%, var(--pcl-surface-2)); color: var(--pcl-text); transform: rotate(90deg); }\r
.pcl-deskSubmit { display: inline-flex; align-items: center; justify-content: center; gap: 7px; min-width: 108px; height: 56px; padding: 0 20px; border: 1px solid transparent; border-radius: 16px; background: linear-gradient(140deg, var(--pcl-text), color-mix(in srgb, var(--pcl-text) 78%, var(--pcl-accent))); color: var(--pcl-bg); font: inherit; font-size: 13.5px; font-weight: 700; cursor: pointer; box-shadow: 0 12px 24px -18px color-mix(in srgb, var(--pcl-text) 55%, transparent), var(--pcl-highlight); transition: transform 180ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 180ms ease, filter 180ms ease; }\r
.pcl-deskSubmit:hover { transform: translateY(-1px); filter: brightness(1.04); box-shadow: 0 16px 30px -18px color-mix(in srgb, var(--pcl-accent) 60%, transparent); }\r
.pcl-deskSubmit:active { transform: translateY(0) scale(0.985); }\r
.pcl-deskSort { position: relative; display: flex; align-items: center; gap: 7px; height: 56px; padding: 0 12px; border: 1px solid var(--pcl-line); border-radius: 16px; background: color-mix(in srgb, var(--pcl-surface) 75%, transparent); color: var(--pcl-muted); font-size: 11px; white-space: nowrap; transition: border-color 160ms ease, background-color 160ms ease; }\r
.pcl-deskSort:hover, .pcl-deskSort:focus-within { border-color: var(--pcl-line-strong); background: var(--pcl-surface); }\r
.pcl-deskSortLabel { font-family: var(--pcl-mono); font-size: 9.5px; letter-spacing: 0.06em; text-transform: uppercase; }\r
.pcl-deskSort select { appearance: none; -webkit-appearance: none; border: 0; outline: 0; background: transparent; color: var(--pcl-text); font: inherit; font-size: 12px; font-weight: 600; cursor: pointer; padding: 0 16px 0 0; }\r
.pcl-deskSort > .pcl-icon:last-child { position: absolute; right: 10px; pointer-events: none; color: var(--pcl-muted); }\r
.pcl-deskSplit { display: flex; align-items: center; gap: 10px; color: var(--pcl-muted); }\r
.pcl-deskSplit::before, .pcl-deskSplit::after { content: ''; flex: 1; height: 1px; background: linear-gradient(90deg, transparent, var(--pcl-line)); }\r
.pcl-deskSplit::after { background: linear-gradient(90deg, var(--pcl-line), transparent); }\r
.pcl-deskSplit span { font-family: var(--pcl-mono); font-size: 9.5px; letter-spacing: 0.08em; text-transform: uppercase; white-space: nowrap; }\r
.pcl-aiDesk { position: relative; display: flex; flex-direction: column; gap: 9px; padding: 13px 14px; border: 1px solid color-mix(in srgb, var(--pcl-accent) 24%, var(--pcl-line)); border-radius: 16px; background: linear-gradient(120deg, color-mix(in srgb, var(--pcl-accent) 7%, var(--pcl-surface-2)), color-mix(in srgb, var(--pcl-surface-2) 82%, transparent)); }\r
.pcl-aiDesk.is-local { border-color: var(--pcl-line); background: var(--pcl-surface-2); }\r
.pcl-aiDesk .pcl-aiGlyph { width: 32px; height: 32px; border-radius: 10px; background: linear-gradient(140deg, color-mix(in srgb, var(--pcl-accent) 20%, transparent), color-mix(in srgb, var(--pcl-accent) 6%, transparent)); }\r
.pcl-aiDesk .pcl-aiHeadCopy strong { font-size: 13px; }\r
.pcl-aiDesk .pcl-aiHeadCopy small { font-size: 11px; }\r
.pcl-aiDesk .pcl-aiStatus { padding: 3px 9px; }\r
.pcl-aiDesk .pcl-aiForm { gap: 8px; }\r
.pcl-aiDesk .pcl-aiField { position: relative; display: flex; align-items: center; gap: 8px; flex: 1 1 320px; min-width: 0; height: 44px; padding: 0 12px; border: 1px solid var(--pcl-line); border-radius: 12px; background: color-mix(in srgb, var(--pcl-bg) 55%, var(--pcl-surface)); color: var(--pcl-muted); transition: border-color 160ms ease, box-shadow 160ms ease, background-color 160ms ease; }\r
.pcl-aiDesk .pcl-aiField:focus-within { border-color: color-mix(in srgb, var(--pcl-accent) 58%, var(--pcl-line)); background: var(--pcl-surface); box-shadow: 0 0 0 3px color-mix(in srgb, var(--pcl-accent) 11%, transparent); }\r
.pcl-aiFieldIcon { display: grid; place-items: center; flex-shrink: 0; color: var(--pcl-accent); }\r
.pcl-aiDesk .pcl-aiField input { flex: 1; min-width: 0; height: 42px; border: 0; outline: 0; background: transparent; color: var(--pcl-text); font: inherit; font-size: 13px; }\r
.pcl-aiSubmit { display: inline-flex; align-items: center; justify-content: center; gap: 7px; min-width: 128px; height: 44px; padding: 0 16px; border: 1px solid color-mix(in srgb, var(--pcl-accent) 42%, var(--pcl-line)); border-radius: 12px; background: linear-gradient(140deg, color-mix(in srgb, var(--pcl-accent) 22%, var(--pcl-surface)), color-mix(in srgb, var(--pcl-accent) 9%, var(--pcl-surface))); color: var(--pcl-text); font: inherit; font-size: 12.5px; font-weight: 650; cursor: pointer; box-shadow: var(--pcl-highlight), 0 10px 22px -18px color-mix(in srgb, var(--pcl-accent) 70%, transparent); transition: transform 160ms cubic-bezier(0.22, 1, 0.36, 1), border-color 160ms ease, background-color 160ms ease, box-shadow 160ms ease; }\r
.pcl-aiSubmit:hover:not(:disabled) { transform: translateY(-1px); border-color: color-mix(in srgb, var(--pcl-accent) 70%, var(--pcl-line)); box-shadow: 0 12px 26px -16px color-mix(in srgb, var(--pcl-accent) 75%, transparent); }\r
.pcl-aiSubmit:active:not(:disabled) { transform: scale(0.985); }\r
.pcl-aiSubmit:disabled { opacity: 0.45; cursor: not-allowed; }\r
.pcl-aiDesk .pcl-aiNote { padding-left: 40px; }\r
.pcl-relatedStats { display: flex; flex-wrap: wrap; gap: 6px; }\r
.pcl-relatedStats > span { display: inline-flex; align-items: center; gap: 5px; padding: 4px 10px; border: 1px solid var(--pcl-line); border-radius: 999px; background: color-mix(in srgb, var(--pcl-surface-2) 70%, transparent); color: var(--pcl-muted); font-size: 10.5px; line-height: 1.4; }\r
.pcl-relatedStats > span .pcl-icon { color: var(--pcl-accent); }\r
.pcl-picksSection, .pcl-restSection { display: flex; flex-direction: column; gap: 11px; }\r
.pcl-relatedSectionHead { display: flex; align-items: flex-end; justify-content: space-between; gap: 10px; flex-wrap: wrap; }\r
.pcl-relatedSectionHead h4 { display: flex; align-items: center; gap: 6px; margin: 0; font-size: 14px; font-weight: 700; letter-spacing: -0.01em; }\r
.pcl-relatedSectionHead h4 .pcl-icon { color: var(--pcl-accent); }\r
.pcl-relatedSectionHead p { margin: 3px 0 0; color: var(--pcl-muted); font-size: 11px; line-height: 1.5; }\r
.pcl-relatedSectionCount { display: inline-grid; place-items: center; min-width: 26px; height: 26px; padding: 0 8px; border: 1px solid color-mix(in srgb, var(--pcl-accent) 30%, var(--pcl-line)); border-radius: 999px; background: color-mix(in srgb, var(--pcl-accent) 9%, transparent); color: var(--pcl-text); font-family: var(--pcl-mono); font-size: 11px; font-weight: 700; }\r
.pcl-relatedGrid--picks { grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); }\r
.pcl-relatedCard.is-featured { border-color: color-mix(in srgb, var(--pcl-accent) 40%, var(--pcl-line)); background: linear-gradient(155deg, color-mix(in srgb, var(--pcl-accent) 10%, var(--pcl-surface-2)), color-mix(in srgb, var(--pcl-surface) 88%, var(--pcl-accent))); box-shadow: 0 16px 34px -30px color-mix(in srgb, var(--pcl-accent) 55%, transparent); }\r
.pcl-relatedCard.is-featured .pcl-relatedCardIndex { display: none; }\r
.pcl-relatedRankBadge { display: inline-flex; align-items: center; align-self: flex-start; gap: 4px; padding: 2px 7px; border-radius: 6px; background: linear-gradient(135deg, var(--pcl-accent), color-mix(in srgb, var(--pcl-accent) 65%, var(--pcl-text) 25%)); color: var(--pcl-bg); font-family: var(--pcl-mono); font-size: 9px; font-weight: 800; letter-spacing: 0.07em; }\r
.pcl-relatedMaint { display: inline-flex; align-items: center; gap: 5px; padding: 2px 8px; border: 1px solid var(--pcl-line); border-radius: 999px; background: color-mix(in srgb, var(--pcl-surface) 70%, transparent); color: var(--pcl-muted); font-size: 10px; font-weight: 600; line-height: 1.5; }\r
.pcl-relatedMaint i { width: 5px; height: 5px; border-radius: 50%; background: var(--pcl-muted); }\r
.pcl-relatedMaint.is-active { border-color: color-mix(in srgb, var(--pcl-success) 32%, var(--pcl-line)); background: color-mix(in srgb, var(--pcl-success) 8%, transparent); color: var(--pcl-success); }\r
.pcl-relatedMaint.is-active i { background: var(--pcl-success); animation: pcl-maint-pulse 2.4s ease-in-out infinite; }\r
.pcl-relatedMaint.is-recent { color: color-mix(in srgb, var(--pcl-success) 75%, var(--pcl-text)); border-color: color-mix(in srgb, var(--pcl-success) 20%, var(--pcl-line)); }\r
.pcl-relatedMaint.is-recent i { background: color-mix(in srgb, var(--pcl-success) 75%, var(--pcl-text)); }\r
.pcl-relatedMaint.is-aging { border-color: color-mix(in srgb, var(--pcl-warn) 28%, var(--pcl-line)); color: var(--pcl-warn); }\r
.pcl-relatedMaint.is-aging i { background: var(--pcl-warn); }\r
.pcl-relatedMaint.is-stale { opacity: 0.78; }\r
.pcl-relatedScore { display: inline-flex; align-items: center; gap: 5px; color: var(--pcl-muted); font-size: 10px; white-space: nowrap; }\r
.pcl-relatedScoreBar { display: inline-block; width: 44px; height: 4px; border-radius: 999px; background: var(--pcl-line); overflow: hidden; }\r
.pcl-relatedScoreBar i { display: block; height: 100%; border-radius: inherit; background: linear-gradient(90deg, color-mix(in srgb, var(--pcl-accent) 55%, transparent), var(--pcl-accent)); transition: width 350ms cubic-bezier(0.22, 1, 0.36, 1); }\r
.pcl-relatedSort { display: inline-flex; gap: 2px; padding: 3px; border: 1px solid var(--pcl-line); border-radius: 10px; background: color-mix(in srgb, var(--pcl-surface-2) 75%, var(--pcl-bg)); }\r
.pcl-relatedSort button { border: 0; border-radius: 7px; padding: 5px 9px; background: transparent; color: var(--pcl-muted); font: inherit; font-size: 10.5px; font-weight: 600; cursor: pointer; white-space: nowrap; transition: color 150ms ease, background-color 150ms ease; }\r
.pcl-relatedSort button:hover { color: var(--pcl-text); }\r
.pcl-relatedSort button.is-active { background: var(--pcl-surface); color: var(--pcl-text); box-shadow: inset 0 0 0 1px var(--pcl-line), 0 1px 4px rgba(0, 0, 0, 0.25); }\r
@media (max-width: 680px) {\r
  .pcl-searchDesk { padding: 16px 14px 14px; border-radius: 18px; }\r
  .pcl-deskField { flex-basis: 100%; }\r
  .pcl-deskSubmit, .pcl-deskSort { flex: 1; }\r
  .pcl-aiDesk .pcl-aiForm { flex-direction: column; }\r
  .pcl-aiSubmit { width: 100%; }\r
  .pcl-aiDesk .pcl-aiNote { padding-left: 0; }\r
  .pcl-deskSplit span { white-space: normal; text-align: center; }\r
}\r
@media (prefers-reduced-motion: reduce) {\r
  .pcl-relatedMaint.is-active i { animation: none !important; }\r
  .pcl-deskSubmit, .pcl-aiSubmit, .pcl-deskClear, .pcl-relatedScoreBar i { transition: none !important; }\r
  .pcl-deskSubmit:hover, .pcl-aiSubmit:hover:not(:disabled), .pcl-deskClear:hover { transform: none; }\r
}\r
/* === 2.1.5 Credit links, expandable description and fuller gallery === */\r
.pcl-gallery--grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 8px; height: auto; overflow: visible; border-radius: 0; }\r
.pcl-gallery--grid.is-single { grid-template-columns: minmax(0, 440px); }\r
.pcl-galleryItem { position: relative; display: block; aspect-ratio: 16 / 9; overflow: hidden; border: 1px solid var(--pcl-line); border-radius: 13px; background: var(--pcl-surface-2); }\r
.pcl-galleryItem img { display: block; width: 100%; height: 100%; object-fit: cover; border: 0; border-radius: 0; transition: transform 260ms cubic-bezier(0.22, 1, 0.36, 1); }\r
.pcl-galleryItem:hover img { transform: scale(1.045); }\r
.pcl-galleryZoom { position: absolute; right: 7px; bottom: 7px; display: grid; place-items: center; width: 24px; height: 24px; border-radius: 7px; background: rgba(0, 0, 0, 0.58); color: #fff; opacity: 0; transition: opacity 160ms ease; }\r
.pcl-galleryItem:hover .pcl-galleryZoom, .pcl-galleryItem:focus-visible .pcl-galleryZoom { opacity: 1; }\r
.pcl-detailAbout p.is-expanded { display: block; -webkit-line-clamp: unset; overflow: visible; }\r
.pcl-aboutToggle { display: inline-flex; align-items: center; gap: 4px; margin-top: 6px; font-size: 11.5px; }\r
.pcl-aboutNote { display: flex; align-items: center; gap: 5px; margin: 8px 0 0; color: var(--pcl-muted); font-size: 11px; line-height: 1.5; }\r
.pcl-detailRefs { display: flex; flex-direction: column; gap: 9px; padding: 13px 14px; border: 1px solid var(--pcl-line); border-radius: 14px; background: color-mix(in srgb, var(--pcl-surface-2) 60%, transparent); }\r
.pcl-detailRefsHead { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; flex-wrap: wrap; }\r
.pcl-detailRefsHead .pcl-subLabel { display: inline-flex; align-items: center; gap: 6px; }\r
.pcl-detailRefsHead > span { color: var(--pcl-muted); font-size: 10.5px; line-height: 1.45; }\r
.pcl-detailRefRow { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; }\r
.pcl-detailWikiRow { padding-top: 9px; border-top: 1px dashed var(--pcl-line); }\r
.pcl-detailWikiLabel { color: var(--pcl-muted); font-family: var(--pcl-mono); font-size: 9.5px; letter-spacing: 0.06em; text-transform: uppercase; margin-right: 2px; }\r
.pcl-detailRefChip { display: inline-flex; align-items: center; gap: 6px; padding: 5px 10px; border: 1px solid var(--pcl-line); border-radius: 10px; background: var(--pcl-surface); color: var(--pcl-text); font-size: 11px; font-weight: 600; line-height: 1.4; text-decoration: none; transition: border-color 160ms ease, background-color 160ms ease, transform 160ms cubic-bezier(0.22, 1, 0.36, 1); }\r
.pcl-detailRefChip:hover { border-color: color-mix(in srgb, var(--pcl-accent) 55%, var(--pcl-line)); background: color-mix(in srgb, var(--pcl-accent) 7%, var(--pcl-surface)); transform: translateY(-1px); }\r
.pcl-detailRefChip.is-primary { border-color: color-mix(in srgb, var(--pcl-accent) 45%, var(--pcl-line)); background: color-mix(in srgb, var(--pcl-accent) 12%, var(--pcl-surface)); }\r
.pcl-detailRefChip .pcl-icon { color: var(--pcl-accent); }\r
.pcl-detailWikiMark { display: inline-grid; place-items: center; min-width: 20px; height: 20px; padding: 0 4px; border-radius: 6px; background: color-mix(in srgb, var(--pcl-accent) 16%, transparent); color: var(--pcl-accent); font-family: var(--pcl-mono); font-size: 9px; font-weight: 700; }\r
.pcl-aiSourceBtn .pcl-icon { color: var(--pcl-accent); }\r
@media (prefers-reduced-motion: reduce) {\r
  .pcl-galleryItem img, .pcl-detailRefChip { transition: none !important; }\r
  .pcl-galleryItem:hover img, .pcl-detailRefChip:hover { transform: none; }\r
}\r
/* === 2.1.6 Bulk AI source matching dialog === */\r
.pcl-sourceMatchBody { gap: 13px; }\r
.pcl-sourceMatchToolbar { display: flex; align-items: center; justify-content: space-between; gap: 8px; color: var(--pcl-muted); font-size: 11.5px; }\r
.pcl-sourceMatchToolbar > div { display: flex; gap: 12px; }\r
.pcl-sourceMatchToolbar .pcl-textButton { margin-top: 0; }\r
.pcl-sourceMatchList { display: flex; flex-direction: column; gap: 8px; }\r
.pcl-sourceMatchRow { display: flex; align-items: flex-start; gap: 10px; padding: 11px 12px; border: 1px solid var(--pcl-line); border-radius: 13px; background: color-mix(in srgb, var(--pcl-surface-2) 65%, var(--pcl-surface)); }\r
.pcl-sourceMatchRow.is-checked { border-color: color-mix(in srgb, var(--pcl-accent) 40%, var(--pcl-line)); }\r
.pcl-sourceMatchRow.is-unmatched { opacity: 0.72; }\r
.pcl-sourceMatchCheck { display: flex; align-items: center; padding-top: 2px; }\r
.pcl-sourceMatchCheck input { width: 16px; height: 16px; accent-color: var(--pcl-accent); cursor: pointer; }\r
.pcl-sourceMatchCheck input:disabled { cursor: not-allowed; }\r
.pcl-sourceMatchMain { min-width: 0; flex: 1; display: flex; flex-direction: column; gap: 4px; }\r
.pcl-sourceMatchTitle { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; }\r
.pcl-sourceMatchTitle strong { font-size: 13px; }\r
.pcl-sourceMatchMain code { font-family: var(--pcl-mono); font-size: 10.5px; color: var(--pcl-muted); overflow-wrap: anywhere; }\r
.pcl-sourceMatchMain p { margin: 0; font-size: 12px; line-height: 1.6; overflow-wrap: anywhere; }\r
.pcl-sourceMatchMain small { color: var(--pcl-muted); font-size: 10.5px; line-height: 1.5; }\r
/* === 2.2.1 Version picker: search, compatibility filter, badges and motion === */\r
.pcl-versionHeadTitle { display: flex; align-items: center; flex-wrap: wrap; gap: 8px; }\r
.pcl-versionCount { color: var(--pcl-muted); font-family: var(--pcl-mono); font-size: 10px; }\r
.pcl-versionHeadActions { display: flex; align-items: center; flex-wrap: wrap; gap: 6px; }\r
.pcl-versionToggle {\r
  display: inline-flex;\r
  align-items: center;\r
  gap: 5px;\r
  padding: 4px 9px;\r
  border: 1px solid var(--pcl-line);\r
  border-radius: 999px;\r
  background: var(--pcl-surface-2);\r
  color: var(--pcl-muted);\r
  font-family: inherit;\r
  font-size: 10.5px;\r
  cursor: pointer;\r
  transition: border-color 0.16s ease, color 0.16s ease, background-color 0.16s ease, transform 0.16s ease;\r
}\r
.pcl-versionToggle:hover { color: var(--pcl-text); border-color: color-mix(in srgb, var(--pcl-accent) 34%, var(--pcl-line)); }\r
.pcl-versionToggle:active { transform: scale(0.97); }\r
.pcl-versionToggle.is-active {\r
  border-color: color-mix(in srgb, var(--pcl-accent) 46%, var(--pcl-line));\r
  background: color-mix(in srgb, var(--pcl-accent) 10%, var(--pcl-surface));\r
  color: var(--pcl-accent);\r
}\r
.pcl-versionToggle:focus-visible { outline: 2px solid var(--pcl-accent); outline-offset: 2px; }\r
.pcl-versionSearch {\r
  display: flex;\r
  align-items: center;\r
  gap: 7px;\r
  padding: 6px 10px;\r
  border: 1px solid var(--pcl-line);\r
  border-radius: 11px;\r
  background: var(--pcl-surface-2);\r
  color: var(--pcl-muted);\r
  transition: border-color 0.16s ease, box-shadow 0.16s ease, background-color 0.16s ease;\r
}\r
.pcl-versionSearch:focus-within {\r
  border-color: color-mix(in srgb, var(--pcl-accent) 55%, var(--pcl-line));\r
  background: var(--pcl-surface);\r
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--pcl-accent) 13%, transparent);\r
}\r
.pcl-versionSearch input {\r
  flex: 1;\r
  min-width: 0;\r
  border: 0;\r
  outline: none;\r
  background: transparent;\r
  color: var(--pcl-text);\r
  font-family: inherit;\r
  font-size: 12px;\r
}\r
.pcl-versionSearch input::placeholder { color: color-mix(in srgb, var(--pcl-muted) 78%, transparent); }\r
.pcl-versionSearch input::-webkit-search-cancel-button { display: none; }\r
.pcl-versionSearchClear {\r
  display: inline-grid;\r
  place-items: center;\r
  width: 20px;\r
  height: 20px;\r
  flex-shrink: 0;\r
  border: 0;\r
  border-radius: 50%;\r
  background: transparent;\r
  color: var(--pcl-muted);\r
  cursor: pointer;\r
  transition: background-color 0.15s ease, color 0.15s ease;\r
}\r
.pcl-versionSearchClear:hover { background: color-mix(in srgb, var(--pcl-line) 55%, var(--pcl-surface-2)); color: var(--pcl-text); }\r
.pcl-versionEmpty {\r
  display: flex;\r
  align-items: center;\r
  flex-wrap: wrap;\r
  gap: 8px;\r
  padding: 14px 12px;\r
  border: 1px dashed var(--pcl-line);\r
  border-radius: 12px;\r
  color: var(--pcl-muted);\r
  font-size: 12px;\r
}\r
.pcl-versionEmpty .pcl-textButton { margin: 0 0 0 auto; }\r
.pcl-versionRow {\r
  animation: pcl-versionRowIn 0.28s cubic-bezier(0.22, 0.8, 0.3, 1) backwards;\r
  animation-delay: calc(var(--pcl-vindex, 0) * 24ms);\r
  transition: background-color 0.16s ease, border-color 0.16s ease, transform 0.16s ease, box-shadow 0.16s ease;\r
}\r
.pcl-versionRow:hover:not(.is-disabled) { transform: translateY(-1px); box-shadow: 0 5px 12px -9px color-mix(in srgb, var(--pcl-text) 55%, transparent); }\r
.pcl-versionRow.is-selected {\r
  box-shadow: inset 3px 0 0 var(--pcl-accent), 0 6px 14px -11px color-mix(in srgb, var(--pcl-accent) 70%, transparent);\r
}\r
.pcl-versionRow:has(input:focus-visible) { outline: 2px solid var(--pcl-accent); outline-offset: 1px; }\r
.pcl-versionBadge { display: inline-flex; align-items: center; gap: 3px; animation: pcl-versionBadgePop 0.24s ease backwards; }\r
.pcl-versionSide { display: flex; align-items: center; gap: 8px; flex-shrink: 0; }\r
.pcl-versionCheckMark {\r
  display: inline-grid;\r
  place-items: center;\r
  width: 18px;\r
  height: 18px;\r
  border-radius: 50%;\r
  background: var(--pcl-accent);\r
  color: var(--pcl-bg);\r
  opacity: 0;\r
  transform: scale(0.4);\r
  transition: opacity 0.18s ease, transform 0.22s cubic-bezier(0.34, 1.56, 0.64, 1);\r
}\r
.pcl-versionRow.is-selected .pcl-versionCheckMark { opacity: 1; transform: scale(1); }\r
.pcl-versionRow.is-selected .pcl-radioDot { border-color: var(--pcl-accent); box-shadow: inset 0 0 0 3px var(--pcl-bg), inset 0 0 0 7px var(--pcl-accent); }\r
@keyframes pcl-versionRowIn {\r
  from { opacity: 0; transform: translateY(7px) scale(0.992); }\r
  to { opacity: 1; transform: translateY(0) scale(1); }\r
}\r
@keyframes pcl-versionBadgePop {\r
  from { opacity: 0; transform: scale(0.8); }\r
  to { opacity: 1; transform: scale(1); }\r
}\r
/* Softer tactile feedback on shared controls */\r
.pcl-pill { transition: border-color 0.16s ease, background-color 0.16s ease, color 0.16s ease; }\r
.pcl-button, .pcl-textButton { transition: transform 0.14s ease, background-color 0.16s ease, border-color 0.16s ease, color 0.16s ease, box-shadow 0.16s ease; }\r
.pcl-button:active:not(:disabled), .pcl-textButton:active:not(:disabled) { transform: scale(0.975); }\r
@media (prefers-reduced-motion: reduce) {\r
  .pcl-versionRow { animation: none; transition: background-color 0.1s ease, border-color 0.1s ease, box-shadow 0.1s ease; }\r
  .pcl-versionRow:hover:not(.is-disabled) { transform: none; }\r
  .pcl-versionBadge { animation: none; }\r
  .pcl-versionCheckMark { transition: opacity 0.1s ease; transform: none; }\r
  .pcl-button:active:not(:disabled), .pcl-textButton:active:not(:disabled), .pcl-versionToggle:active { transform: none; }\r
}\r
\r
.pcl-versionAdaptNote {\r
  display: flex;\r
  align-items: flex-start;\r
  gap: 7px;\r
  padding: 9px 11px;\r
  border: 1px solid color-mix(in srgb, var(--pcl-warn) 34%, var(--pcl-line));\r
  border-radius: 11px;\r
  background: color-mix(in srgb, var(--pcl-warn) 8%, var(--pcl-surface));\r
  color: var(--pcl-text);\r
  font-size: 11.5px;\r
  line-height: 1.6;\r
  animation: pcl-fade 0.22s ease backwards;\r
}\r
.pcl-versionAdaptNote svg { flex-shrink: 0; margin-top: 2px; color: var(--pcl-warn); }\r
@media (prefers-reduced-motion: reduce) {\r
  .pcl-versionAdaptNote { animation: none; }\r
}\r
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
  "search.deskEyebrow": "SEARCH DESK",
  "search.deskTitle": "搜索与发现",
  "search.deskHint": "普通搜索按名称匹配；需要按整句描述找资源时，用下面的 AI 搜索。",
  "search.fieldLabel": "搜索资源",
  "search.aiSplit": "或让 AI 理解你的整句需求",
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
  "installed.disable": "禁用",
  "installed.enable": "启用",
  "installed.disabled": "已禁用",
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
  "installed.confirmDisableTitle": "禁用这个模组？",
  "installed.confirmDisableBody": "「{title}」会重命名为 .jar.disabled：游戏下次启动时不再加载它，文件保留且可随时在「已安装」里重新启用。",
  "installed.confirmDisable": "确认禁用",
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
  "updateReason.disabled": "模组已禁用，启用后再检查更新",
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
  "detail.versionSearchPlaceholder": "搜索版本号、游戏版本或加载器…",
  "detail.clearVersionSearch": "清除版本搜索",
  "detail.compatibleOnly": "仅看适配（{n}）",
  "detail.versionCount": "显示 {shown} / {total} 个版本",
  "detail.recommendedVersion": "推荐",
  "detail.installedVersion": "已安装",
  "detail.noMatchingVersions": "没有符合当前筛选条件的版本。",
  "detail.resetVersionFilter": "重置筛选",
  "detail.adaptableVersion": "可适配 · {version}",
  "detail.adaptableVersionHint": "此整合包版本需要其他加载器或游戏版本；安装时会自动基于已安装版本「{version}」克隆加载器配置，无需切换当前实例。",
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
  "job.type.disable": "禁用模组",
  "job.type.enable": "启用模组",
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
  "job.phase.applying": "执行操作",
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
  "job.disableDone": "模组已禁用，下次启动游戏生效。",
  "job.enableDone": "模组已重新启用。",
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
  "studio.repair.title": "AI 深度修复（模型实际参与）",
  "studio.repair.desc": "让当前 DSH 模型读取真实崩溃日志、已装/禁用模组、依赖、options 与快照，自主诊断并给出可执行的修复动作；先预览，再确认，执行前自动快照。",
  "studio.repair.planBtn": "让 AI 分析并修复",
  "studio.repair.planning": "AI 正在读取日志并规划修复…",
  "studio.repair.ready": "AI 已生成修复方案，请检查后确认",
  "studio.repair.started": "AI 修复任务已启动，执行前会自动创建快照",
  "studio.repair.noAi": "需要先在 DSH 中配置可用模型；AI 修复必须由模型实际参与。",
  "studio.repair.confidence": "置信度 {pct}%",
  "studio.repair.diagnosis": "AI 诊断",
  "studio.repair.rollbackPlan": "AI 选择回滚到快照 {id}。确认后会先创建安全快照。",
  "studio.repair.actionsCount": "可执行修复动作（{n}）",
  "studio.repair.manualSteps": "需要你手动完成",
  "studio.repair.rejectedCount": "AI 方案中有 {n} 项被安全校验拒绝",
  "studio.repair.applyBtn": "确认并执行 AI 修复",
  "studio.repair.cancelBtn": "取消方案",
  "studio.repair.evidence": "模型已读取 {files} 份日志证据、{findings} 条规则线索；本次规划约 {tokens} Tokens。",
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
  "studio.loc.statQualityIssues": "疑似低质量/OOC 译文",
  "studio.loc.allCoveredBanner": "已由汉化包 {pack} 覆盖全部 {covered} 条英文词条（覆盖率 100%），当前无需重复翻译。",
  "studio.loc.existingPackBanner": "检测到已有汉化包 {pack}（已覆盖 {covered} 条，当前总汉化率 {pct}%），剩余 {remaining} 条新增或未覆盖词条可增量补全。",
  "studio.loc.allTranslated": "太棒了！当前实例所有已扫描模组的语言文件均已完整包含简体中文。",
  "studio.loc.modMissingCount": "缺 {missing} / {total} 条",
  "studio.loc.layerSafe": "安全架构",
  "studio.loc.layer1Title": "第一层：标准语言文件资源包（推荐）",
  "studio.loc.layer1Desc": "提取缺失的 assets/<ns>/lang/en_us.json 词条，批量翻译并生成独立可开关的中文资源包，零侵入不改 JAR。",
  "studio.loc.layer2Title": "第二层：任务书与脚本本地化",
  "studio.loc.layer2Desc": "识别 config/ftbquests、kubejs 与 Patchouli 引导书的英文文本并生成对应本地化覆写。",
  "studio.loc.layer3Title": "第三层：硬编码文本扫描与字典导出",
  "studio.loc.layer3Desc": "只读扫描模组 .class 常量池中的硬编码英文：GUI 按钮与标签、单行/多行提示语、带占位符的文本，按 UI/提示/按键/配置分类交给 AI 翻译，结果写入资源包内的 dsh-hardcoded-dictionary.json（供配套运行时桥接或外部工具读取）；绝不修改或重打包任何模组 JAR。",
  "studio.loc.detected": "已检测到",
  "studio.loc.optLayer2": "包含第二层（FTB Quests 任务书与 KubeJS）",
  "studio.loc.optLayer3": "包含第三层（只读扫描 .class 硬编码英文并导出字典，不改 JAR）",
  "studio.loc.optQualityAudit": "扫描低质量/OOC 译文并重新生成高质量汉化（应用时 AI 复审既有译文）",
  "studio.loc.qualityDetected": "发现 {n} 条疑似低质量/OOC 译文（乱码、漏译、占位符损坏、机翻重复等），生成时会绕过旧缓存并重新翻译为符合原著的高质量译文。",
  "studio.loc.optUseAi": "启用 AI 紧凑索引批处理翻译（关闭则 0 Token 仅用本地缓存与术语库）",
  "studio.loc.optAutoEnable": "生成后自动写入 options.txt 启用汉化资源包并设为简体中文",
  "studio.loc.aiFallbackNote": "当前未配置 AI 模型：仍可 0 Token 导出本地翻译缓存与内置 Minecraft 术语库词条。",
  "studio.loc.savedBadge": "先进省 Token 协议：较传统 JSON 方案节省 {pct}%（原需 ~{naive}）",
  "studio.loc.savingsDetail": "零消耗优化明细：本地缓存命中 {cache} 条 · 内置 MC 术语库命中 {glossary} 条 · 跨模组去重省去 {dedup} 条 · 实际需 AI 翻译仅 {unique} 条唯一词条",
  "studio.loc.hardcodedCount": "硬编码 {n} 条",
  "studio.loc.hardcodedCovered": "硬编码已覆盖 {n} 条",
  "studio.loc.hardcodedSamples": "未覆盖样例：{samples}",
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
  "ai.addonTitle": "AI 附属模组搜索",
  "ai.addonSubtitle": "用 AI 读懂你的想法，搜索某个模组的附属 / 扩展模组；先看清它能做什么、新增了什么内容，再决定安装。",
  "ai.addonPlaceholder": "例如：给我当前整合包找咒术回战的附属模组 / 机械动力有什么附属",
  "ai.addonButton": "AI 搜索附属",
  "ai.addonSearching": "AI 正在搜索附属并解读内容…",
  "ai.addonReady": "AI 已找出以下可安装的附属模组，并阅读了它们的真实介绍。",
  "ai.addonOffline": "需先在 DSH 配置可用模型才能使用 AI 附属模组搜索。",
  "ai.addonQuick": "从已安装模组快速搜索：",
  "ai.addonQuickSuffix": "{name} 的附属模组",
  "ai.addonFound": "为「{name}」找到 {n} 个可安装的附属模组",
  "ai.addonSummary": "AI 搜索解读：{summary}",
  "ai.addonQueries": "实际搜索词",
  "ai.addonCompatible": "适配 {mc} · {loader}",
  "ai.addonVersion": "将安装 {version}",
  "ai.addonDepends": "必需前置：{deps}",
  "ai.addonNoDepends": "无必需前置（安装时仍会自动解析依赖）",
  "ai.addonTakeaway": "它是什么",
  "ai.addonHighlights": "新增 / 改动内容",
  "ai.addonCompat": "兼容提示",
  "ai.addonDetail": "查看详情",
  "ai.addonSelectAll": "全选可安装",
  "ai.addonClear": "清空选择",
  "ai.addonSelected": "已选 {n} 个附属模组",
  "ai.addonInstall": "安装所选（{n}）",
  "ai.addonConfirmTitle": "确认安装 {n} 个附属模组？",
  "ai.addonConfirmBody": "将按当前实例（{mc} · {loader}）解析兼容版本与必需前置，安装前自动创建快照，可在“更新”页回退。",
  "ai.addonConfirm": "确认并安装",
  "ai.addonCancel": "取消",
  "ai.addonStarted": "已开始安装 {n} 个附属模组，任务进度见下载管理。",
  "ai.addonNoneSelected": "请先勾选要安装的附属模组。",
  "ai.addonNoResult": "没有搜到适配当前实例的附属模组。可以换个说法，或让 AI 更具体地描述基础模组。",
  "ai.addonError": "AI 附属模组搜索失败：{message}",
  "ai.addonPlanError": "AI 规划阶段未成功，已改用基础关键词搜索：{message}",
  "ai.addonSummarizeError": "候选已找到，但 AI 内容解读失败（显示原始简介）：{message}",
  "ai.addonSearchErrors": "{n} 个查询失败，结果可能不完整。",
  "ai.addonSafety": "候选均来自真实目录检索，并已确认存在适配当前实例的版本；安装前仍会逐项校验并自动快照。",
  "detail.translating": "AI 正在生成中文简介…",
  "ai.learned": "已从学习库命中（0 Token）",
  "installed.aiMatchSource": "AI 匹配来源",
  "installed.matchAllSources": "AI 匹配全部来源（{n}）",
  "installed.matchAllSourcesHint": "自动分析尚未识别来源的本地模组，并尝试匹配 Modrinth / CurseForge / GitHub",
  "installed.matchingAllSources": "AI 正在匹配全部来源…",
  "sourceMatch.title": "AI 全部来源匹配结果",
  "sourceMatch.subtitle": "检测到 {n} 个尚未识别来源的本地模组，AI 结合 JAR 元数据、真实目录和 GitHub 发布资产验证后匹配成功 {matched} 个。",
  "sourceMatch.remaining": "还有 {n} 个本地模组未处理，可稍后再次点击「AI 匹配全部来源」继续。",
  "sourceMatch.unmatched": "未找到可靠来源",
  "sourceMatch.unmatchedReason": "真实目录与 GitHub 验证后未找到可靠来源。",
  "sourceMatch.selected": "已选 {n} 个",
  "sourceMatch.selectAll": "全选",
  "sourceMatch.clear": "清空",
  "sourceMatch.type.catalog": "项目关联",
  "sourceMatch.type.github": "GitHub Releases",
  "sourceMatch.note.catalog": "关联到 {source} 项目「{project}」后，可使用原页面信息与后续更新检查。",
  "sourceMatch.note.github": "绑定 {repo} 的 Release 资产规则（{glob}）用于更新检查。",
  "sourceMatch.confidence": "置信度：{level}",
  "sourceMatch.confidence.high": "高",
  "sourceMatch.confidence.medium": "中",
  "sourceMatch.confidence.low": "低",
  "sourceMatch.safety": "仅预览，不会删除或修改模组文件；应用后会更新台账与来源关联，可在之后手动解除 GitHub 绑定或重新识别。",
  "sourceMatch.apply": "应用所选匹配（{n}）",
  "sourceMatch.applying": "正在应用匹配…",
  "sourceMatch.cancel": "取消",
  "sourceMatch.noMatch": "这次没有找到可靠的来源匹配，可稍后重试或手动填写。",
  "sourceMatch.applied": "已应用 {n} 个来源匹配。",
  "sourceMatch.appliedWithSkipped": "已应用 {applied} 个来源匹配，{skipped} 个未能应用。",
  "detail.openSourcePage": "打开原页面",
  "detail.aboutExpand": "展开完整简介",
  "detail.aboutCollapse": "收起简介",
  "detail.summaryOnly": "该来源仅提供摘要简介，完整介绍请打开原页面查看。",
  "detail.linksLabel": "出处与百科",
  "detail.linksHint": "尊重原作者：查看原页面、源码与社区百科",
  "detail.openOn": "在 {source} 打开原页面",
  "detail.sourceCode": "源代码 / 仓库",
  "detail.issues": "问题反馈",
  "detail.modWiki": "模组官方 Wiki",
  "detail.wikisLabel": "百科参考",
  "detail.mcmodWiki": "MC百科",
  "detail.minecraftWiki": "Minecraft Wiki",
  "detail.minecraftWikiZh": "中文 Minecraft Wiki",
  "detail.wikiSearchHint": "在百科中搜索「{title}」",
  "detail.openImage": "在新标签页查看原图",
  "detail.tabsLabel": "模组详情视图",
  "detail.tabOverview": "模组详情",
  "detail.tabAddons": "关联附属",
  "detail.tabsHint": "打开卡片就会自动关联附属，已缓存的会直接显示",
  "related.eyebrow": "RELATED ADDONS",
  "related.heroTitle": "为 {title} 拓展",
  "related.heroDesc": "AI 已整理的关联附属，适配当前实例。",
  "related.cached": "已缓存 · {time} 更新",
  "related.fresh": "由 AI 刚刚整理",
  "related.refresh": "刷新关联",
  "related.refreshing": "AI 正在重新整理…",
  "related.generatingHint": "首次打开需要一点时间，AI 正在整理关联附属；结果会被缓存，下次直接秒开。",
  "related.errorTitle": "关联附属暂时没有加载出来",
  "related.retry": "重试",
  "related.emptyTitle": "暂时没有找到可安装的关联附属",
  "related.emptyBody": "可能已装齐或当前版本暂无可用附属，可以尝试刷新关联。",
  "related.noAi": "需先在 DSH 配置可用模型，才能生成关联附属。",
  "related.selected": "已选 {n} 项",
  "related.selectAll": "全选",
  "related.clear": "清空",
  "related.install": "安装所选附属（{n}）",
  "related.installing": "正在创建安装任务…",
  "related.installNote": "安装前自动创建快照 · 自动解析必需前置 · 可在更新页回退",
  "related.stale": "刷新失败，正在显示上次缓存：{message}",
  "related.compatible": "适配 {mc} · {loader}",
  "related.highlights": "新增 / 改动内容",
  "related.takeaway": "它是什么",
  "related.compat": "兼容提示",
  "related.deps": "必需前置：{deps}",
  "related.noDeps": "无必需前置",
  "related.excludedCount": "已排除 {n} 个不属于本模组的候选，点击查看",
  "related.gridLabel": "{count} 个可安装的关联附属候选",
  "related.picksTitle": "精品精选",
  "related.picksHint": "综合维护活跃度与下载量选出，排在最前",
  "related.restTitle": "全部关联附属",
  "related.restHint": "按综合推荐排序，共 {n} 个",
  "related.sortLabel": "排序",
  "related.sort.recommended": "综合推荐",
  "related.sort.updated": "最近维护",
  "related.sort.downloads": "下载最多",
  "related.statTotal": "{n} 个可安装",
  "related.statPicks": "{n} 个精品",
  "related.statActive": "{n} 个近期活跃",
  "related.statDownloads": "累计下载 {n}",
  "related.topRank": "TOP {rank}",
  "related.scoreLabel": "精品指数 {score}",
  "related.maintenance.active": "近期活跃",
  "related.maintenance.recent": "维护中",
  "related.maintenance.aging": "较久未更",
  "related.maintenance.stale": "长期未更",
  "related.maintenance.unknown": "更新时间未知",
  "related.maintenanceDays": "{n} 天前更新",
  "related.maintenanceUnknown": "资料未给出更新时间",
  "related.metrics": "下载 {downloads} · {maintenance}",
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
  "error.AI_REPAIR_FAILED": "AI 修复规划请求失败，请稍后重试。",
  "error.AI_REPAIR_INVALID": "AI 没有返回可解析的修复方案，请重试。",
  "error.AI_REPAIR_PLAN_EXPIRED": "这个 AI 修复方案已失效，请重新生成。",
  "error.AI_REPAIR_INVALID_EDIT": "AI 提议的配置文件修改已失效或被安全校验拒绝。",
  "error.PLAN_TARGET_CHANGED": "当前实例或游戏目录已变化，请重新生成修复方案。",
  "error.ROLLBACK_FAILED": "AI 修复选择的快照回滚失败。",
  "error.NOTHING_TO_REPAIR": "AI 没有给出可执行的修复动作。",
  "error.ADDON_SEARCH_EXPIRED": "这个附属模组搜索结果已过期，请重新搜索后再安装。",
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
  "search.deskEyebrow": "SEARCH DESK",
  "search.deskTitle": "Search & discover",
  "search.deskHint": "Plain search matches names; use AI search below when you want to describe a request in a full sentence.",
  "search.fieldLabel": "Search resources",
  "search.aiSplit": "or let AI understand your request",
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
  "installed.disable": "Disable",
  "installed.enable": "Enable",
  "installed.disabled": "Disabled",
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
  "installed.confirmDisableTitle": "Disable this mod?",
  "installed.confirmDisableBody": '"{title}" will be renamed to .jar.disabled. Minecraft will not load it on the next launch; the file is kept and you can re-enable it from Installed at any time.',
  "installed.confirmDisable": "Disable mod",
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
  "updateReason.disabled": "Mod is disabled; enable it to check for updates",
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
  "detail.versionSearchPlaceholder": "Search version, game version or loader…",
  "detail.clearVersionSearch": "Clear version search",
  "detail.compatibleOnly": "Compatible only ({n})",
  "detail.versionCount": "Showing {shown} / {total} versions",
  "detail.recommendedVersion": "Recommended",
  "detail.installedVersion": "Installed",
  "detail.noMatchingVersions": "No version matches the current filters.",
  "detail.resetVersionFilter": "Reset filters",
  "detail.adaptableVersion": "Adapts · {version}",
  "detail.adaptableVersionHint": 'This pack version targets another loader or game version. Installation will clone the loader profile from your installed version "{version}" automatically without switching the current instance.',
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
  "job.type.disable": "Disabling mods",
  "job.type.enable": "Enabling mods",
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
  "job.phase.applying": "Applying changes",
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
  "job.disableDone": "Mod disabled. Restart the game to apply.",
  "job.enableDone": "Mod re-enabled.",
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
  "studio.repair.title": "AI deep repair (model-driven)",
  "studio.repair.desc": "The configured DSH model reads real crash reports, active/disabled mods, dependencies, options and snapshots, diagnoses the problem and proposes concrete repair actions. Preview first, confirm, then apply with an automatic snapshot.",
  "studio.repair.planBtn": "Ask AI to diagnose & repair",
  "studio.repair.planning": "AI is reading logs and planning the repair…",
  "studio.repair.ready": "AI produced a repair plan. Review it before confirming.",
  "studio.repair.started": "AI repair job started; a snapshot is created before changes.",
  "studio.repair.noAi": "Configure an available DSH model first; AI repair requires real model participation.",
  "studio.repair.confidence": "Confidence {pct}%",
  "studio.repair.diagnosis": "AI diagnosis",
  "studio.repair.rollbackPlan": "AI chose to roll back to snapshot {id}. A safety snapshot is created before restoring.",
  "studio.repair.actionsCount": "Concrete repair actions ({n})",
  "studio.repair.manualSteps": "Steps you need to do manually",
  "studio.repair.rejectedCount": "{n} model suggestions were rejected by safety validation",
  "studio.repair.applyBtn": "Confirm and apply AI repair",
  "studio.repair.cancelBtn": "Discard plan",
  "studio.repair.evidence": "The model read {files} log file(s) and {findings} rule clue(s); planning estimated about {tokens} tokens.",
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
  "studio.loc.statQualityIssues": "Suspect low-quality/OOC translations",
  "studio.loc.allCoveredBanner": "Localization pack {pack} already covers all {covered} English entries (100% coverage). No re-translation needed.",
  "studio.loc.existingPackBanner": "Detected existing pack {pack} ({covered} covered, {pct}% total coverage); {remaining} new or uncovered entries can be incrementally translated.",
  "studio.loc.allTranslated": "Great news! All scanned mod language files already have complete zh_cn coverage.",
  "studio.loc.modMissingCount": "{missing} / {total} missing",
  "studio.loc.layerSafe": "Safe Architecture",
  "studio.loc.layer1Title": "Layer 1: Standard Language Resource Pack (Recommended)",
  "studio.loc.layer1Desc": "Extracts missing assets/<ns>/lang/en_us.json keys, translates in batches, and generates a toggleable Chinese resource pack without modifying JARs.",
  "studio.loc.layer2Title": "Layer 2: Quest Books & Script Localization",
  "studio.loc.layer2Desc": "Detects English strings in config/ftbquests, kubejs, and Patchouli books to generate non-destructive localization overrides.",
  "studio.loc.layer3Title": "Layer 3: Hardcoded Text Scan & Dictionary Export",
  "studio.loc.layer3Desc": "Read-only scan of hardcoded English in .class constant pools: GUI labels and buttons, single- and multi-line tooltips, placeholders; categorized (UI/tooltip/keybind) for AI translation and written to dsh-hardcoded-dictionary.json inside the pack for a companion runtime bridge or external tools. Never modifies or repacks mod JARs.",
  "studio.loc.detected": "Detected",
  "studio.loc.optLayer2": "Include Layer 2 (FTB Quests & KubeJS lang)",
  "studio.loc.optLayer3": "Include Layer 3 (read-only .class hardcoded scan & dictionary export, never edits JARs)",
  "studio.loc.optQualityAudit": "Scan low-quality/OOC translations and regenerate high-quality ones (AI reviews existing translations on apply)",
  "studio.loc.qualityDetected": "Found {n} suspect low-quality/OOC translations (garbled text, untranslated residue, broken placeholders, repetitive MT wording). Applying regenerates them with source-faithful Chinese names and bypasses stale cache.",
  "studio.loc.optUseAi": "Enable compact-indexed AI batch translation (off = 0-token cache & glossary only)",
  "studio.loc.optAutoEnable": "Auto-enable generated pack in options.txt and set lang:zh_cn",
  "studio.loc.aiFallbackNote": "AI is not configured: you can still export 0-token cached & built-in Minecraft glossary entries.",
  "studio.loc.savedBadge": "Compact protocol saves ~{pct}% tokens (vs ~{naive} naive)",
  "studio.loc.savingsDetail": "0-token savings: {cache} cache hits · {glossary} MC glossary hits · {dedup} deduped · {unique} unique strings to translate",
  "studio.loc.hardcodedCount": "{n} hardcoded",
  "studio.loc.hardcodedCovered": "{n} hardcoded covered",
  "studio.loc.hardcodedSamples": "Uncovered samples: {samples}",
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
  "ai.addonTitle": "AI addon search",
  "ai.addonSubtitle": "Let AI understand your request and find add-ons / expansions for a mod. Read what each one does and what content it adds before installing.",
  "ai.addonPlaceholder": "e.g. find add-ons for Jujutsu Craft in my pack / expansions for Create",
  "ai.addonButton": "AI search addons",
  "ai.addonSearching": "AI is searching add-ons and reading their content…",
  "ai.addonReady": "AI found these installable add-ons and read their real descriptions.",
  "ai.addonOffline": "Configure an available DSH model before using AI addon search.",
  "ai.addonQuick": "Search from an installed mod:",
  "ai.addonQuickSuffix": "add-ons for {name}",
  "ai.addonFound": "Found {n} installable add-ons for “{name}”",
  "ai.addonSummary": "AI interpretation: {summary}",
  "ai.addonQueries": "Queries actually searched",
  "ai.addonCompatible": "Matches {mc} · {loader}",
  "ai.addonVersion": "Installs {version}",
  "ai.addonDepends": "Required dependencies: {deps}",
  "ai.addonNoDepends": "No required dependencies (still resolved automatically on install)",
  "ai.addonTakeaway": "What it is",
  "ai.addonHighlights": "Added / changed content",
  "ai.addonCompat": "Compatibility notes",
  "ai.addonDetail": "Details",
  "ai.addonSelectAll": "Select all installable",
  "ai.addonClear": "Clear selection",
  "ai.addonSelected": "{n} add-on(s) selected",
  "ai.addonInstall": "Install selected ({n})",
  "ai.addonConfirmTitle": "Install {n} addon mod(s)?",
  "ai.addonConfirmBody": "Compatible versions and required dependencies will be resolved for the current instance ({mc} · {loader}). A snapshot is created before installing and can be rolled back on the Updates tab.",
  "ai.addonConfirm": "Confirm and install",
  "ai.addonCancel": "Cancel",
  "ai.addonStarted": "Started installing {n} addon mod(s). See Downloads for progress.",
  "ai.addonNoneSelected": "Select at least one add-on to install first.",
  "ai.addonNoResult": "No add-ons compatible with the current instance were found. Try rephrasing, or make the base mod more specific.",
  "ai.addonError": "AI addon search failed: {message}",
  "ai.addonPlanError": "AI planning did not succeed; fell back to basic keyword search: {message}",
  "ai.addonSummarizeError": "Candidates were found, but the AI content summary failed; showing raw descriptions: {message}",
  "ai.addonSearchErrors": "{n} query(ies) failed; results may be incomplete.",
  "ai.addonSafety": "Candidates come from real catalog searches and were checked for a version compatible with the current instance; every install is validated and snapshotted.",
  "detail.translating": "AI is generating a Chinese introduction…",
  "ai.learned": "Reused from learned library (0 tokens)",
  "installed.aiMatchSource": "AI match source",
  "installed.matchAllSources": "AI match all sources ({n})",
  "installed.matchAllSourcesHint": "Automatically analyse local mods with unknown origin and try to match Modrinth / CurseForge / GitHub",
  "installed.matchingAllSources": "AI is matching all sources…",
  "sourceMatch.title": "AI source match results",
  "sourceMatch.subtitle": "Detected {n} local mods with unknown origin; AI verified JAR metadata, real catalogs and GitHub release assets and matched {matched}.",
  "sourceMatch.remaining": "{n} local mods were not processed yet; click “AI match all sources” again later to continue.",
  "sourceMatch.unmatched": "No reliable source found",
  "sourceMatch.unmatchedReason": "No reliable source was verified against catalogs and GitHub.",
  "sourceMatch.selected": "{n} selected",
  "sourceMatch.selectAll": "Select all",
  "sourceMatch.clear": "Clear",
  "sourceMatch.type.catalog": "Project link",
  "sourceMatch.type.github": "GitHub Releases",
  "sourceMatch.note.catalog": "Linked to {source} project “{project}” — original page and future update checks become available.",
  "sourceMatch.note.github": "Binds the release asset rule ({glob}) of {repo} for update checks.",
  "sourceMatch.confidence": "Confidence: {level}",
  "sourceMatch.confidence.high": "high",
  "sourceMatch.confidence.medium": "medium",
  "sourceMatch.confidence.low": "low",
  "sourceMatch.safety": "Preview only — no mod files are deleted or modified. Applying updates the ledger and source links; GitHub bindings can be removed later.",
  "sourceMatch.apply": "Apply selected matches ({n})",
  "sourceMatch.applying": "Applying matches…",
  "sourceMatch.cancel": "Cancel",
  "sourceMatch.noMatch": "No reliable source match was found this time. Try again later or fill it in manually.",
  "sourceMatch.applied": "Applied {n} source matches.",
  "sourceMatch.appliedWithSkipped": "Applied {applied} source matches; {skipped} could not be applied.",
  "detail.openSourcePage": "Open original page",
  "detail.aboutExpand": "Show full description",
  "detail.aboutCollapse": "Collapse description",
  "detail.summaryOnly": "This source only provides a summary; open the original page for the full description.",
  "detail.linksLabel": "Source & references",
  "detail.linksHint": "Credit the author: original page, source code and community wikis",
  "detail.openOn": "Open original page on {source}",
  "detail.sourceCode": "Source code / repository",
  "detail.issues": "Issue tracker",
  "detail.modWiki": "Official mod wiki",
  "detail.wikisLabel": "Wiki references",
  "detail.mcmodWiki": "MCMod Wiki",
  "detail.minecraftWiki": "Minecraft Wiki",
  "detail.minecraftWikiZh": "Chinese Minecraft Wiki",
  "detail.wikiSearchHint": "Search “{title}” on the wiki",
  "detail.openImage": "Open original image in a new tab",
  "detail.tabsLabel": "Mod detail views",
  "detail.tabOverview": "Overview",
  "detail.tabAddons": "Related add-ons",
  "detail.tabsHint": "Related add-ons are linked automatically when you open a mod; cached results appear instantly",
  "related.eyebrow": "RELATED ADDONS",
  "related.heroTitle": "Expand {title}",
  "related.heroDesc": "AI-curated related add-ons matched to the current instance.",
  "related.cached": "Cached · updated {time}",
  "related.fresh": "Freshly curated by AI",
  "related.refresh": "Refresh links",
  "related.refreshing": "AI is re-curating…",
  "related.generatingHint": "The first open takes a moment while AI curates related add-ons. The result is cached, so later opens are instant.",
  "related.errorTitle": "Related add-ons could not be loaded",
  "related.retry": "Retry",
  "related.emptyTitle": "No installable related add-ons found",
  "related.emptyBody": "They may all be installed, or none is available for this version. Try refreshing the links.",
  "related.noAi": "Configure an available DSH model to generate related add-ons.",
  "related.selected": "{n} selected",
  "related.selectAll": "Select all",
  "related.clear": "Clear",
  "related.install": "Install selected add-ons ({n})",
  "related.installing": "Creating the install job…",
  "related.installNote": "Automatic snapshot · required dependencies resolved · roll back from Updates",
  "related.stale": "Refresh failed; showing the last cached result: {message}",
  "related.compatible": "Matches {mc} · {loader}",
  "related.highlights": "Added / changed content",
  "related.takeaway": "What it is",
  "related.compat": "Compatibility notes",
  "related.deps": "Required dependencies: {deps}",
  "related.noDeps": "No required dependencies",
  "related.excludedCount": "{n} unrelated candidate(s) excluded — click to inspect",
  "related.gridLabel": "{count} installable related add-on candidates",
  "related.picksTitle": "Top picks",
  "related.picksHint": "Chosen by maintenance activity and downloads, pinned first",
  "related.restTitle": "All related add-ons",
  "related.restHint": "Sorted by overall recommendation · {n} total",
  "related.sortLabel": "Sort",
  "related.sort.recommended": "Recommended",
  "related.sort.updated": "Recently updated",
  "related.sort.downloads": "Most downloaded",
  "related.statTotal": "{n} installable",
  "related.statPicks": "{n} top picks",
  "related.statActive": "{n} recently active",
  "related.statDownloads": "{n} downloads",
  "related.topRank": "TOP {rank}",
  "related.scoreLabel": "Pick score {score}",
  "related.maintenance.active": "Active recently",
  "related.maintenance.recent": "Maintained",
  "related.maintenance.aging": "Aging",
  "related.maintenance.stale": "Stale",
  "related.maintenance.unknown": "Update date unknown",
  "related.maintenanceDays": "Updated {n} days ago",
  "related.maintenanceUnknown": "No update date provided",
  "related.metrics": "{downloads} downloads · {maintenance}",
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
  "error.AI_REPAIR_FAILED": "The AI repair-planning request failed. Please try again.",
  "error.AI_REPAIR_INVALID": "AI did not return a parsable repair plan. Please try again.",
  "error.AI_REPAIR_PLAN_EXPIRED": "This AI repair plan expired. Generate a new preview.",
  "error.AI_REPAIR_INVALID_EDIT": "The proposed configuration edit is no longer valid or was rejected by safety validation.",
  "error.PLAN_TARGET_CHANGED": "The current instance or game directory changed. Generate a new repair plan.",
  "error.ROLLBACK_FAILED": "The snapshot rollback selected by the AI repair plan failed.",
  "error.NOTHING_TO_REPAIR": "The AI did not return any executable repair action.",
  "error.ADDON_SEARCH_EXPIRED": "This addon search result expired. Search again before installing.",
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
      className: "pcl-deskBar",
      role: "search",
      onSubmit: (event) => {
        event.preventDefault();
        onSubmitted(draft.trim());
      },
      children: [
        /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("label", { className: "pcl-deskField", children: [
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "pcl-srOnly", children: t("search.placeholder") }),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "pcl-deskFieldIcon", "aria-hidden": "true", children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Icon, { name: "search", size: 18 }) }),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "pcl-deskFieldLabel", "aria-hidden": "true", children: t("search.fieldLabel") }),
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
          draft ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("button", { type: "button", className: "pcl-deskClear", onClick: () => {
            onDraft("");
            onClear();
          }, "aria-label": t("search.clear"), children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Icon, { name: "close", size: 13 }) }) : null
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("button", { type: "submit", className: "pcl-deskSubmit", children: [
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Icon, { name: "search", size: 15 }),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { children: t("search.submit") })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("label", { className: "pcl-deskSort", children: [
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Icon, { name: "sliders", size: 14 }),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "pcl-deskSortLabel", children: t("search.sortLabel") }),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("select", { value: sort, onChange: (event) => onSort(event.target.value), "aria-label": t("search.sortLabel"), children: SORTS.map((sortKey) => /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("option", { value: sortKey, children: t(`sort.${sortKey}`) }, sortKey)) }),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Icon, { name: "chevron", size: 13 })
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
      /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "pcl-searchDesk", children: [
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "pcl-searchDeskGlow", "aria-hidden": "true" }),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "pcl-searchDeskHead", children: [
          /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "pcl-searchDeskTitle", children: [
            /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("p", { className: "pcl-searchDeskEyebrow", children: [
              /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("i", { "aria-hidden": "true" }),
              t("search.deskEyebrow")
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("h3", { children: t("search.deskTitle") })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("p", { className: "pcl-searchDeskHint", children: t("search.deskHint") })
        ] }),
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
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "pcl-deskSplit", children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { children: t("search.aiSplit") }) }),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: `pcl-aiDesk ${aiAvailable ? "is-ready" : "is-local"}`, children: [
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
              /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "pcl-aiFieldIcon", "aria-hidden": "true", children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Icon, { name: "spark", size: 14 }) }),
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
            /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("button", { type: "submit", className: "pcl-aiSubmit", disabled: !aiAvailable || aiBusy || !aiDraft.trim(), children: [
              aiBusy ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Spinner, {}) : /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Icon, { name: "spark", size: 15 }),
              /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { children: aiBusy ? t("ai.searching") : t("ai.search") })
            ] })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("p", { className: "pcl-aiNote", children: aiAvailable ? t("ai.privacy") : t("ai.offlineNote") })
        ] })
      ] }),
      search.queryPlan && (search.queryPlan.aiMode !== "off" || search.queryPlan.summaryZh || search.queryPlan.summaryEn) ? /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: `pcl-aiInterpret is-${search.queryPlan.aiMode ?? "off"}`, children: [
        /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "pcl-aiInterpretHead", children: [
          /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("span", { className: "pcl-aiBadge", children: [
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Icon, { name: "spark", size: 12 }),
            search.queryPlan.aiMode === "llm" ? t("ai.interpreted") : search.queryPlan.aiMode === "learned" ? t("ai.learned") : search.queryPlan.aiMode === "local-alias" ? t("ai.localIndex") : t("ai.heuristic")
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
function InstalledView({ t, lang, installed, inventory, target, onRemove, onDisable, onEnable, onEditGitHub, onAiMatchSource, onMatchAllSources, matchingSources = false, onGoDiscover, busy, adopting, onAdopt }) {
  const [filter, setFilter] = import_react3.default.useState("all");
  const filtered = filter === "all" ? installed : installed.filter((entry) => entry.kind === filter);
  const kindsPresent = KINDS.filter((kind) => kind !== "world" || installed.some((entry) => entry.kind === "world") || target.valid);
  const totalFiles = INVENTORY_KEYS.reduce((sum, [key]) => sum + (inventory?.[key]?.total ?? 0), 0);
  const trackedFiles = INVENTORY_KEYS.reduce((sum, [key]) => sum + (inventory?.[key]?.tracked ?? 0), 0);
  const packCount = installed.filter((entry) => entry.kind === "modpack").length;
  const unmatchedLocalCount = installed.filter((entry) => entry.kind === "mod" && entry.source === "local" && !entry.externalSource).length;
  return /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("section", { className: "pcl-section", "aria-labelledby": "pcl-installed-heading", children: [
    /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "pcl-panelHead", children: [
      /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { children: [
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("p", { className: "pcl-microEyebrow", children: t("installed.eyebrow") }),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("h2", { className: "pcl-panelTitle", id: "pcl-installed-heading", children: t("installed.title") }),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("p", { className: "pcl-panelLead", children: fill(t("installed.summary"), { count: installed.length }) })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "pcl-panelHeadActions", children: [
        target.valid && onMatchAllSources && unmatchedLocalCount > 0 ? /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("button", { type: "button", className: "pcl-button pcl-button--ink pcl-aiSourceBtn", onClick: onMatchAllSources, disabled: busy || matchingSources, title: t("installed.matchAllSourcesHint"), children: [
          matchingSources ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Spinner, {}) : /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Icon, { name: "spark", size: 16 }),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { children: matchingSources ? t("installed.matchingAllSources") : fill(t("installed.matchAllSources"), { n: unmatchedLocalCount }) })
        ] }) : null,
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
      return /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("article", { className: `pcl-installRow pcl-kind-${entry.kind} ${!entry.exists ? "is-missing" : ""} ${entry.disabled ? "is-disabled" : ""}`, style: { "--pcl-stagger": Math.min(index, 10) }, children: [
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "pcl-installGlyph", children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(KindIcon, { kind: entry.kind, size: 20 }) }),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "pcl-installMain", children: [
          /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "pcl-installTitleLine", children: [
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "pcl-installTitle", children: entry.title }),
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Pill, { tone: "neutral", children: kindLabel(t, entry.kind) }),
            entry.disabled ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Pill, { tone: "warn", children: t("installed.disabled") }) : null,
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
          entry.kind === "mod" && entry.source === "local" && !entry.externalSource && onAiMatchSource ? /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("button", { type: "button", className: "pcl-button pcl-button--outline pcl-button--sm pcl-aiSourceBtn", onClick: () => onAiMatchSource(entry), disabled: busy, children: [
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Icon, { name: "spark", size: 14 }),
            t("installed.aiMatchSource")
          ] }) : null,
          entry.kind === "mod" && entry.source === "local" && onEditGitHub ? /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("button", { type: "button", className: "pcl-button pcl-button--outline pcl-button--sm", onClick: () => onEditGitHub(entry), disabled: busy, children: [
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Icon, { name: "sliders", size: 14 }),
            entry.externalSource ? t("installed.githubEdit") : t("installed.githubSource")
          ] }) : null,
          entry.kind === "mod" && entry.exists && entry.disabled && onEnable ? /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("button", { type: "button", className: "pcl-button pcl-button--outline pcl-button--sm", onClick: () => onEnable(entry), disabled: busy, children: [
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Icon, { name: "check", size: 14 }),
            t("installed.enable")
          ] }) : null,
          entry.kind === "mod" && entry.exists && !entry.disabled && onDisable ? /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("button", { type: "button", className: "pcl-button pcl-button--outline pcl-button--sm", onClick: () => onDisable(entry), disabled: busy, children: [
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Icon, { name: "shield", size: 14 }),
            t("installed.disable")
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
  const [aiRepairLoading, setAiRepairLoading] = import_react4.default.useState(false);
  const [aiRepairApplying, setAiRepairApplying] = import_react4.default.useState(false);
  const [aiRepairPlan, setAiRepairPlan] = import_react4.default.useState(null);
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
  const [locQualityAudit, setLocQualityAudit] = import_react4.default.useState(true);
  const [locUseAi, setLocUseAi] = import_react4.default.useState(true);
  const [locAutoEnable, setLocAutoEnable] = import_react4.default.useState(true);
  const [locSelectedMods, setLocSelectedMods] = import_react4.default.useState(() => /* @__PURE__ */ new Set());
  import_react4.default.useEffect(() => {
    setAuditData(null);
    setAiRepairPlan(null);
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
  async function planAiRepair() {
    if (!target.valid) return;
    setAiRepairLoading(true);
    setAiRepairPlan(null);
    try {
      const plan = await api("/studio/repair/preview", { method: "POST", body: {} });
      setAiRepairPlan(plan);
      onToast?.("success", t("studio.repair.ready"));
    } catch (error) {
      onToast?.("error", errorText(t, error));
    } finally {
      setAiRepairLoading(false);
    }
  }
  async function applyAiRepair() {
    if (!aiRepairPlan?.planId) return;
    setAiRepairApplying(true);
    try {
      const started = await api("/studio/repair/apply", { method: "POST", body: { planId: aiRepairPlan.planId } });
      onStartJob?.(started);
      setAiRepairPlan(null);
      onToast?.("success", t("studio.repair.started"));
    } catch (error) {
      onToast?.("error", errorText(t, error));
    } finally {
      setAiRepairApplying(false);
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
          includeLayer3: locIncludeLayer3,
          qualityAudit: locQualityAudit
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
          qualityAudit: locQualityAudit,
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
        /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "pcl-studioPlanSection pcl-aiRepair", children: [
          /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "pcl-studioSecHead", children: [
            /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { children: [
              /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("h4", { children: [
                /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Icon, { name: "spark", size: 15 }),
                " ",
                t("studio.repair.title")
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("p", { className: "pcl-studioMuted", children: t("studio.repair.desc") })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
              "button",
              {
                type: "button",
                className: "pcl-button pcl-button--ink",
                disabled: !target.valid || aiRepairLoading || !aiAvailable,
                onClick: () => void planAiRepair(),
                children: [
                  aiRepairLoading ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Spinner, {}) : /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Icon, { name: "spark", size: 14 }),
                  aiRepairLoading ? t("studio.repair.planning") : t("studio.repair.planBtn")
                ]
              }
            )
          ] }),
          !aiAvailable ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("small", { className: "pcl-studioMuted", children: t("studio.repair.noAi") }) : null,
          aiRepairLoading ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(StudioSkeletonGrid, { count: 2 }) : null,
          !aiRepairLoading && aiRepairPlan ? /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "pcl-aiRepairPlan", children: [
            /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "pcl-aiRepairDiagnosis", children: [
              /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Pill, { tone: (aiRepairPlan.confidence ?? 0) >= 0.7 ? "success" : "warn", children: fill(t("studio.repair.confidence"), { pct: Math.round((aiRepairPlan.confidence ?? 0) * 100) }) }),
              /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("strong", { children: t("studio.repair.diagnosis") }),
              /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("p", { children: lang === "en" ? aiRepairPlan.diagnosisEn : aiRepairPlan.diagnosisZh }),
              aiRepairPlan.strategyZh ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("p", { className: "pcl-studioMuted", children: lang === "en" ? aiRepairPlan.strategyEn : aiRepairPlan.strategyZh }) : null
            ] }),
            aiRepairPlan.rollbackSnapshotId ? /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "pcl-callout pcl-callout--warn", children: [
              /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Icon, { name: "restore", size: 16 }),
              /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { children: fill(t("studio.repair.rollbackPlan"), { id: aiRepairPlan.rollbackSnapshotId }) })
            ] }) : null,
            aiRepairPlan.actions.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { children: [
              /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "pcl-studioSecHead", children: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("h4", { children: fill(t("studio.repair.actionsCount"), { n: aiRepairPlan.actions.length }) }) }),
              /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "pcl-studioChecklist", children: aiRepairPlan.actions.map((action) => /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "pcl-studioRow", children: /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "pcl-studioRowBody", children: [
                /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "pcl-studioRowTitle", children: [
                  /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Pill, { tone: "neutral", children: action.type }),
                  /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("strong", { children: action.labelZh })
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("small", { children: action.reasonZh })
              ] }) }, action.id)) })
            ] }) : null,
            aiRepairPlan.manualSteps?.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "pcl-aiRepairManual", children: [
              /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("strong", { children: t("studio.repair.manualSteps") }),
              /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("ul", { children: aiRepairPlan.manualSteps.map((step, idx) => /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("li", { children: step }, idx)) })
            ] }) : null,
            aiRepairPlan.rejected?.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("details", { className: "pcl-studioMuted", children: [
              /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("summary", { children: fill(t("studio.repair.rejectedCount"), { n: aiRepairPlan.rejected.length }) }),
              /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("ul", { children: aiRepairPlan.rejected.map((item, idx) => /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("li", { children: item }, idx)) })
            ] }) : null,
            /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "pcl-studioActionRow", children: [
              /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
                "button",
                {
                  type: "button",
                  className: "pcl-button pcl-button--ink",
                  disabled: !aiRepairPlan.canApply || aiRepairApplying,
                  onClick: () => void applyAiRepair(),
                  children: [
                    aiRepairApplying ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Spinner, {}) : /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Icon, { name: "shield", size: 14 }),
                    t("studio.repair.applyBtn")
                  ]
                }
              ),
              /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
                "button",
                {
                  type: "button",
                  className: "pcl-button pcl-button--subtle",
                  disabled: aiRepairApplying,
                  onClick: () => setAiRepairPlan(null),
                  children: t("studio.repair.cancelBtn")
                }
              )
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("small", { className: "pcl-studioMuted", children: fill(t("studio.repair.evidence"), {
              files: aiRepairPlan.evidence?.crashFiles?.length ?? 0,
              findings: aiRepairPlan.evidence?.ruleFindings ?? 0,
              tokens: aiRepairPlan.tokenEstimate?.totalTokens ?? 0
            }) })
          ] }) : null
        ] }),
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
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("input", { type: "checkbox", checked: locQualityAudit, onChange: (e) => setLocQualityAudit(e.target.checked) }),
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { children: t("studio.loc.optQualityAudit") })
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
          /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "pcl-locStat", children: [
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { children: t("studio.loc.statQualityIssues") }),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("strong", { children: (locReport.qualityAudit?.heuristicIssues ?? 0).toLocaleString() })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "pcl-locStat is-highlight", children: [
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { children: t("studio.loc.statTokens") }),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("strong", { children: (locUseAi && aiAvailable ? locReport.tokenEstimate.totalTokens : 0).toLocaleString() })
          ] })
        ] }),
        (locReport.qualityAudit?.heuristicIssues ?? 0) > 0 ? /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "pcl-callout pcl-callout--warn", children: [
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Icon, { name: "warning", size: 16 }),
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { children: fill(t("studio.loc.qualityDetected"), { n: locReport.qualityAudit.heuristicIssues }) })
        ] }) : null,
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
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Pill, { tone: locReport?.layer3Detected?.hardcodedStrings > 0 ? "warn" : "neutral", children: locReport?.layer3Detected?.hardcodedStrings > 0 ? fill(t("studio.loc.hardcodedCount"), { n: locReport.layer3Detected.hardcodedStrings }) : locReport?.layer3Detected?.coveredHardcodedStrings > 0 ? fill(t("studio.loc.hardcodedCovered"), { n: locReport.layer3Detected.coveredHardcodedStrings }) : t("studio.badge.ready") })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("p", { children: t("studio.loc.layer3Desc") }),
          Array.isArray(locReport?.layer3Detected?.samples) && locReport.layer3Detected.samples.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("p", { className: "pcl-locLayerSamples", children: fill(t("studio.loc.hardcodedSamples"), { samples: locReport.layer3Detected.samples.slice(0, 3).join(" / ") }) }) : null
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
function GalleryStrip({ urls, t }) {
  const [failed, setFailed] = import_react5.default.useState(() => /* @__PURE__ */ new Set());
  const visible = urls.filter((url) => !failed.has(url)).slice(0, 6);
  if (visible.length === 0) return null;
  return /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: `pcl-gallery pcl-gallery--grid ${visible.length === 1 ? "is-single" : ""}`, children: visible.map((url, index) => {
    const safe = safeExternalUrl(url);
    const image = /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("img", { src: proxyImage(url), alt: "", loading: "lazy", onError: () => setFailed((previous) => new Set(previous).add(url)) });
    return safe ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("a", { className: "pcl-galleryItem", href: safe, target: "_blank", rel: "noreferrer noopener", title: t("detail.openImage"), children: [
      image,
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "pcl-galleryZoom", "aria-hidden": "true", children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "external", size: 13 }) })
    ] }, `${url}-${index}`) : /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: "pcl-galleryItem", children: image }, `${url}-${index}`);
  }) });
}
function RelatedAddonsView({
  t,
  lang,
  target,
  project,
  related,
  loading,
  error,
  aiAvailable,
  selected,
  onToggle,
  onSelectAll,
  onClear,
  onRefresh,
  onRetry,
  onInstall,
  onOpenAddon,
  installing
}) {
  const addons = related?.addons ?? [];
  const cachedTime = related?.generatedAt ? formatDate(related.generatedAt, lang) : "";
  const allSelected = addons.length > 0 && selected.size === addons.length;
  const [sortMode, setSortMode] = import_react5.default.useState("recommended");
  import_react5.default.useEffect(() => {
    setSortMode("recommended");
  }, [project?.id]);
  const topPicks = addons.filter((item) => item.topPick);
  const restAddons = import_react5.default.useMemo(() => {
    const rest = addons.filter((item) => !item.topPick);
    if (sortMode === "updated") {
      return [...rest].sort((a, b) => (a.maintenance?.daysSinceUpdate ?? Number.MAX_SAFE_INTEGER) - (b.maintenance?.daysSinceUpdate ?? Number.MAX_SAFE_INTEGER) || (Number(b.downloads) || 0) - (Number(a.downloads) || 0));
    }
    if (sortMode === "downloads") {
      return [...rest].sort((a, b) => (Number(b.downloads) || 0) - (Number(a.downloads) || 0));
    }
    return rest;
  }, [related, sortMode]);
  const maintenanceLabel = (addon) => t(`related.maintenance.${addon.maintenance?.labelKey ?? "unknown"}`);
  const renderAddonCard = (addon, index, featured) => {
    const checked = selected.has(addon.id);
    const maintenanceKey = addon.maintenance?.labelKey ?? "unknown";
    const days = addon.maintenance?.daysSinceUpdate;
    const maintenanceDetail = days === null || days === void 0 ? t("related.maintenanceUnknown") : fill(t("related.maintenanceDays"), { n: days });
    return /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)(
      "article",
      {
        className: `pcl-relatedCard ${featured ? "is-featured" : ""} ${checked ? "is-checked" : ""}`,
        style: { "--pcl-stagger": Math.min(index, 12) },
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "pcl-relatedCardTop", children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("label", { className: "pcl-relatedCheck", children: [
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("input", { type: "checkbox", checked, onChange: () => onToggle(addon.id), "aria-label": addon.title, disabled: installing }),
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(ProjectIcon, { title: addon.title, iconUrl: addon.iconUrl, kind: "mod" })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "pcl-relatedCardHeading", children: [
              featured ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("span", { className: "pcl-relatedRankBadge", children: [
                /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "spark", size: 11 }),
                fill(t("related.topRank"), { rank: addon.rank ?? index + 1 })
              ] }) : null,
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("button", { type: "button", className: "pcl-relatedTitle", onClick: () => onOpenAddon?.({ projectId: addon.id, kind: "mod", seed: { ...addon, projectType: "mod" } }), children: addon.title }),
              /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("small", { children: [
                fill(t("detail.by"), { author: addon.author || "—" }),
                /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { "aria-hidden": "true", children: "·" }),
                /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "download", size: 11 }),
                formatNumber(addon.downloads)
              ] })
            ] })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "pcl-relatedCardBadges", children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("span", { className: `pcl-relatedMaint is-${maintenanceKey}`, title: maintenanceDetail, children: [
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("i", { "aria-hidden": "true" }),
              maintenanceLabel(addon)
            ] }),
            typeof addon.qualityScore === "number" ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("span", { className: "pcl-relatedScore", title: t("related.picksHint"), children: [
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "pcl-relatedScoreBar", children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("i", { style: { width: `${Math.max(0, Math.min(100, addon.qualityScore))}%` } }) }),
              fill(t("related.scoreLabel"), { score: addon.qualityScore })
            ] }) : null,
            target?.valid ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)(Pill, { tone: "success", children: [
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "check", size: 12 }),
              fill(t("related.compatible"), { mc: target.minecraftVersion, loader: loaderLabel(target.loader) })
            ] }) : null,
            addon.versionNumber ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Pill, { tone: "neutral", children: addon.versionNumber }) : null,
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "pcl-tag", children: addon.sourceLabel })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "pcl-relatedBlock", children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("strong", { className: "pcl-relatedLabel", children: t("related.takeaway") }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("p", { children: addon.summaryZh })
          ] }),
          addon.highlightsZh?.length ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "pcl-relatedBlock", children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("strong", { className: "pcl-relatedLabel", children: t("related.highlights") }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("ul", { className: "pcl-relatedHighlights", children: addon.highlightsZh.map((line, i) => /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("li", { children: line }, i)) })
          ] }) : null,
          /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "pcl-relatedBlock", children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("strong", { className: "pcl-relatedLabel", children: t("related.compat") }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("p", { children: addon.compatibilityNoteZh })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: "pcl-relatedDeps", children: addon.requires?.length ? fill(t("related.deps"), { deps: addon.requires.map((dep) => dep.title).join("、") }) : t("related.noDeps") }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "pcl-relatedCardIndex", "aria-hidden": "true", children: String(addon.rank ?? index + 1).padStart(2, "0") })
        ]
      },
      addon.id
    );
  };
  return /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: `pcl-related ${loading ? "is-loading" : ""}`, children: [
    /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "pcl-relatedHero", children: [
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "pcl-relatedGlow", "aria-hidden": "true" }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "pcl-relatedHeroMain", children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(ProjectIcon, { title: project.title, iconUrl: project.iconUrl, kind: "mod", size: "lg" }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "pcl-relatedHeroCopy", children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("p", { className: "pcl-relatedEyebrow", children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "spark", size: 12 }),
            t("related.eyebrow")
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("h3", { children: fill(t("related.heroTitle"), { title: project.title }) }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("p", { children: related?.summaryZh || (loading ? t("related.generatingHint") : t("related.heroDesc")) }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "pcl-relatedChips", children: [
            target?.valid ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("span", { className: "pcl-filterChip", children: [
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "pcl-liveDot is-on", "aria-hidden": "true" }),
              target.minecraftVersion,
              " · ",
              loaderLabel(target.loader)
            ] }) : null,
            related?.cached ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("span", { className: "pcl-relatedCacheTag", children: [
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "clock", size: 12 }),
              fill(t("related.cached"), { time: cachedTime })
            ] }) : related ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("span", { className: "pcl-relatedCacheTag is-fresh", children: [
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "spark", size: 12 }),
              t("related.fresh")
            ] }) : null
          ] })
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)(
        "button",
        {
          type: "button",
          className: "pcl-button pcl-button--subtle pcl-button--sm pcl-relatedRefresh",
          onClick: onRefresh,
          disabled: loading || installing || !aiAvailable,
          title: !aiAvailable ? t("related.noAi") : t("related.refresh"),
          children: [
            loading ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Spinner, {}) : /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "refresh", size: 14 }),
            loading ? t("related.refreshing") : t("related.refresh")
          ]
        }
      )
    ] }),
    loading && addons.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "pcl-relatedLoading", role: "status", "aria-live": "polite", children: [
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: "pcl-relatedSkeletonGrid", children: [0, 1, 2, 3].map((idx) => /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "pcl-relatedSkeleton", style: { "--pcl-stagger": idx }, children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "pcl-relatedSkeletonIcon" }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "pcl-relatedSkeletonLine is-title" }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "pcl-relatedSkeletonLine" }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "pcl-relatedSkeletonLine is-short" })
      ] }, idx)) }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("p", { children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Spinner, {}),
        t("related.generatingHint")
      ] })
    ] }) : null,
    error && addons.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "pcl-relatedError", role: "alert", children: [
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "pcl-relatedErrorGlyph", children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "warning", size: 18 }) }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("strong", { children: t("related.errorTitle") }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("p", { children: !aiAvailable ? t("related.noAi") : error })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("button", { type: "button", className: "pcl-button pcl-button--subtle pcl-button--sm", onClick: onRetry, children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "refresh", size: 14 }),
        t("related.retry")
      ] })
    ] }) : null,
    related?.refreshError ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("p", { className: "pcl-aiError pcl-relatedStale", children: fill(t("related.stale"), { message: related.refreshError }) }) : null,
    related && addons.length === 0 && !loading ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "pcl-relatedEmpty", children: [
      /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("strong", { children: t("related.emptyTitle") }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("p", { children: t("related.emptyBody") })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("button", { type: "button", className: "pcl-button pcl-button--subtle pcl-button--sm", onClick: onRefresh, disabled: !aiAvailable, children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "refresh", size: 14 }),
        t("related.refresh")
      ] })
    ] }) : null,
    related && addons.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)(import_jsx_runtime5.Fragment, { children: [
      /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "pcl-relatedStats", children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("span", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "check", size: 12 }),
          fill(t("related.statTotal"), { n: addons.length })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("span", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "spark", size: 12 }),
          fill(t("related.statPicks"), { n: topPicks.length })
        ] }),
        typeof related.stats?.recentlyUpdated === "number" ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("span", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "activity", size: 12 }),
          fill(t("related.statActive"), { n: related.stats.recentlyUpdated })
        ] }) : null,
        typeof related.stats?.totalDownloads === "number" ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("span", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "download", size: 12 }),
          fill(t("related.statDownloads"), { n: formatNumber(related.stats.totalDownloads) })
        ] }) : null
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "pcl-relatedToolbar", children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("span", { children: [
          fill(t("related.selected"), { n: selected.size }),
          " / ",
          addons.length
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "pcl-relatedToolbarActions", children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("button", { type: "button", className: "pcl-textButton", onClick: onSelectAll, disabled: allSelected || installing, children: t("related.selectAll") }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("button", { type: "button", className: "pcl-textButton", onClick: onClear, disabled: selected.size === 0 || installing, children: t("related.clear") })
        ] })
      ] }),
      topPicks.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("section", { className: "pcl-picksSection", "aria-label": t("related.picksTitle"), children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "pcl-relatedSectionHead", children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("h4", { children: [
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "spark", size: 15 }),
              t("related.picksTitle")
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("p", { children: t("related.picksHint") })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "pcl-relatedSectionCount", children: topPicks.length })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: "pcl-relatedGrid pcl-relatedGrid--picks", role: "group", "aria-label": fill(t("related.gridLabel"), { count: topPicks.length }), children: topPicks.map((addon, index) => renderAddonCard(addon, index, true)) })
      ] }) : null,
      restAddons.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("section", { className: "pcl-restSection", "aria-label": t("related.restTitle"), children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "pcl-relatedSectionHead", children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("h4", { children: t("related.restTitle") }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("p", { children: fill(t("related.restHint"), { n: restAddons.length }) })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: "pcl-relatedSort", role: "group", "aria-label": t("related.sortLabel"), children: ["recommended", "updated", "downloads"].map((mode) => /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("button", { type: "button", className: sortMode === mode ? "is-active" : "", "aria-pressed": sortMode === mode, onClick: () => setSortMode(mode), children: t(`related.sort.${mode}`) }, mode)) })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: "pcl-relatedGrid", role: "group", "aria-label": fill(t("related.gridLabel"), { count: restAddons.length }), children: restAddons.map((addon, index) => renderAddonCard(addon, index, false)) })
      ] }) : null,
      related.excludedMismatches?.length ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("details", { className: "pcl-relatedExcluded", children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("summary", { children: fill(t("related.excludedCount"), { n: related.excludedMismatches.length }) }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("ul", { children: related.excludedMismatches.map((item) => /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("li", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("strong", { children: item.title }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { children: item.reasonZh })
        ] }, item.id)) })
      ] }) : null,
      /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("p", { className: "pcl-relatedNote", children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "shield", size: 13 }),
        t("related.installNote")
      ] })
    ] }) : null
  ] });
}
function DetailDialog({ t, lang, target, projectId, kind, seed, installedEntry = null, aiAvailable = false, onClose, onPlan, onJobStarted, onOpenAddon }) {
  const [detail, setDetail] = import_react5.default.useState(null);
  const [loading, setLoading] = import_react5.default.useState(true);
  const [error, setError] = import_react5.default.useState(null);
  const [selectedVersionId, setSelectedVersionId] = import_react5.default.useState(null);
  const [versionLimit, setVersionLimit] = import_react5.default.useState(6);
  const [versionQuery, setVersionQuery] = import_react5.default.useState("");
  const [versionCompatibleOnly, setVersionCompatibleOnly] = import_react5.default.useState(false);
  const [planning, setPlanning] = import_react5.default.useState(false);
  const [planError, setPlanError] = import_react5.default.useState(null);
  const [withRecommendations, setWithRecommendations] = import_react5.default.useState(true);
  const [translation, setTranslation] = import_react5.default.useState(null);
  const [translationBusy, setTranslationBusy] = import_react5.default.useState(false);
  const [translationError, setTranslationError] = import_react5.default.useState(null);
  const [aboutExpanded, setAboutExpanded] = import_react5.default.useState(false);
  const [detailTab, setDetailTab] = import_react5.default.useState("overview");
  const [related, setRelated] = import_react5.default.useState(null);
  const [relatedLoading, setRelatedLoading] = import_react5.default.useState(false);
  const [relatedError, setRelatedError] = import_react5.default.useState(null);
  const [relatedSelected, setRelatedSelected] = import_react5.default.useState(() => /* @__PURE__ */ new Set());
  const [relatedInstalling, setRelatedInstalling] = import_react5.default.useState(false);
  const relatedEpoch = import_react5.default.useRef(0);
  const relatedAbortRef = import_react5.default.useRef(null);
  const relatedLoadedKey = import_react5.default.useRef(null);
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
      setVersionQuery("");
      setVersionCompatibleOnly(false);
      setSelectedVersionId(result.target.valid ? result.suggestedVersionId : null);
      setPlanError(null);
      setTranslation(null);
      setTranslationError(null);
      setDetailTab("overview");
      setAboutExpanded(false);
      setRelated(null);
      setRelatedError(null);
      setRelatedSelected(/* @__PURE__ */ new Set());
      setRelatedLoading(false);
      relatedLoadedKey.current = null;
      relatedEpoch.current += 1;
      relatedAbortRef.current?.abort();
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
  const loadRelated = import_react5.default.useCallback(async ({ refresh = false, force = false } = {}) => {
    if (!detail?.project || detail.kind !== "mod") return;
    const key = `${detail.project.id}|${target?.gameDir ?? ""}|${target?.versionId ?? ""}|${lang}`;
    if (!force && !refresh && relatedLoadedKey.current === key) return;
    relatedAbortRef.current?.abort();
    const controller = new AbortController();
    relatedAbortRef.current = controller;
    const epoch = ++relatedEpoch.current;
    setRelatedLoading(true);
    setRelatedError(null);
    try {
      const result = await api("/addons/related", {
        method: "POST",
        body: { projectId: detail.project.id, refresh },
        signal: controller.signal
      });
      if (controller.signal.aborted || epoch !== relatedEpoch.current) return;
      setRelated(result);
      setRelatedSelected(/* @__PURE__ */ new Set());
      relatedLoadedKey.current = key;
    } catch (cause) {
      if (cause?.name === "AbortError" || controller.signal.aborted || epoch !== relatedEpoch.current) return;
      setRelatedError(errorText(t, cause));
    } finally {
      if (epoch === relatedEpoch.current) setRelatedLoading(false);
    }
  }, [detail?.project?.id, detail?.kind, target?.gameDir, target?.versionId, lang]);
  import_react5.default.useEffect(() => {
    if (detail?.kind !== "mod" || !detail?.project) return void 0;
    void loadRelated();
    return () => {
      relatedAbortRef.current?.abort();
      relatedAbortRef.current = null;
    };
  }, [detail?.kind, detail?.project?.id, target?.gameDir, target?.versionId, lang, loadRelated]);
  function toggleRelated(id) {
    setRelatedSelected((previous) => {
      const next = new Set(previous);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }
  async function installRelated() {
    if (!related?.searchId || relatedSelected.size === 0 || relatedInstalling) return;
    setRelatedInstalling(true);
    setRelatedError(null);
    try {
      const started = await api("/addons/install", {
        method: "POST",
        body: { searchId: related.searchId, projectIds: [...relatedSelected] }
      });
      if (onJobStarted) onJobStarted(started);
      else onClose?.();
    } catch (cause) {
      setRelatedError(errorText(t, cause));
    } finally {
      setRelatedInstalling(false);
    }
  }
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
  const normalizedVersionQuery = versionQuery.trim().toLowerCase();
  const visibleVersions = versions.filter((version) => {
    if (versionCompatibleOnly && detail?.target?.valid && !version.compatible) return false;
    if (!normalizedVersionQuery) return true;
    const haystack = [
      version.versionNumber ?? "",
      version.name ?? "",
      ...version.gameVersions ?? [],
      ...version.loaders ?? [],
      version.versionType ?? ""
    ].join(" ").toLowerCase();
    return haystack.includes(normalizedVersionQuery);
  });
  const selectedVersion = versions.find((version) => version.id === selectedVersionId) ?? null;
  const canInstall = Boolean(detail?.target?.valid && selectedVersion && (selectedVersion.compatible || detail.kind === "modpack" && selectedVersion.adaptable));
  const translatedActive = Boolean(translation?.translated);
  const shownDescription = translatedActive && translation.descriptionZh ? translation.descriptionZh : project?.description ?? "";
  const shownBody = translatedActive && translation.bodyZh ? translation.bodyZh : project?.body ?? "";
  const aboutText = shownBody || shownDescription;
  const aboutClampable = aboutText.length > 300 || aboutText.split("\n").length > 7;
  const encodedTitle = encodeURIComponent(project?.title ?? "");
  const wikiSearchLinks = project?.title ? [
    { key: "mcmod", label: t("detail.mcmodWiki"), url: `https://search.mcmod.cn/s?key=${encodedTitle}`, mark: "MC" },
    { key: "minecraft-wiki", label: t("detail.minecraftWiki"), url: `https://minecraft.wiki/w/Special:Search?search=${encodedTitle}`, mark: "EN" },
    { key: "zh-minecraft-wiki", label: t("detail.minecraftWikiZh"), url: `https://zh.minecraft.wiki/w/Special:Search?search=${encodedTitle}`, mark: "中" }
  ] : [];
  const sourceLinks = project ? [
    { key: "webpage", label: fill(t("detail.openOn"), { source: project.sourceLabel || "Modrinth" }), url: safeExternalUrl(project.webpageUrl), primary: true },
    { key: "source", label: t("detail.sourceCode"), url: safeExternalUrl(project.sourceUrl) },
    { key: "issues", label: t("detail.issues"), url: safeExternalUrl(project.issuesUrl) },
    { key: "wiki", label: t("detail.modWiki"), url: safeExternalUrl(project.wikiUrl) }
  ].filter((item) => item.url) : [];
  return /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Modal, { titleId, onClose, size: detail?.kind === "mod" ? "xl" : "lg", closeLabel: t("common.close"), closeDisabled: planning, children: loading ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "pcl-modalLoading", role: "status", children: [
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
      /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "pcl-detailTabBar", children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)(
          "div",
          {
            className: "pcl-detailTabs",
            role: "tablist",
            "aria-label": t("detail.tabsLabel"),
            onKeyDown: (event) => {
              if (detail.kind !== "mod" || !["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
              event.preventDefault();
              const next = event.key === "ArrowLeft" || event.key === "Home" ? "overview" : "addons";
              setDetailTab(next);
              event.currentTarget.querySelector(`[data-detail-tab="${next}"]`)?.focus();
            },
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)(
                "button",
                {
                  type: "button",
                  role: "tab",
                  "data-detail-tab": "overview",
                  id: "pcl-detail-tab-overview",
                  "aria-selected": detailTab === "overview",
                  "aria-controls": "pcl-detail-panel-overview",
                  tabIndex: detailTab === "overview" ? 0 : -1,
                  className: `pcl-detailTab ${detailTab === "overview" ? "is-active" : ""}`,
                  onClick: () => setDetailTab("overview"),
                  children: [
                    /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "cube", size: 15 }),
                    /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { children: t("detail.tabOverview") })
                  ]
                }
              ),
              detail.kind === "mod" ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)(
                "button",
                {
                  type: "button",
                  role: "tab",
                  "data-detail-tab": "addons",
                  id: "pcl-detail-tab-addons",
                  "aria-selected": detailTab === "addons",
                  "aria-controls": "pcl-detail-panel-addons",
                  tabIndex: detailTab === "addons" ? 0 : -1,
                  className: `pcl-detailTab pcl-detailTab--addons ${detailTab === "addons" ? "is-active" : ""}`,
                  onClick: () => setDetailTab("addons"),
                  children: [
                    /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "pcl-detailTabSpark", children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "spark", size: 15 }) }),
                    /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { children: t("detail.tabAddons") }),
                    relatedLoading && !related ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "pcl-detailTabLoading", "aria-hidden": "true" }) : related?.addons?.length ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "pcl-detailTabCount", children: related.addons.length }) : null
                  ]
                }
              ) : null
            ]
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "pcl-detailTabHint", children: detail.kind === "mod" ? t("detail.tabsHint") : "" })
      ] }),
      detailTab === "overview" ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "pcl-detailTabPanel", id: "pcl-detail-panel-overview", role: "tabpanel", "aria-labelledby": "pcl-detail-tab-overview", children: [
        project.gallery?.length ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(GalleryStrip, { urls: project.gallery, t }) : null,
        aboutText ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("section", { className: "pcl-detailAbout", children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "pcl-detailAboutHead", children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("h3", { className: "pcl-subLabel", children: t("detail.about") }),
            translatedActive ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("span", { className: "pcl-translatedTag", children: [
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "spark", size: 12 }),
              t("detail.aiTranslated")
            ] }) : null
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("p", { className: aboutExpanded ? "is-expanded" : "", children: aboutText }),
          aboutClampable ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("button", { type: "button", className: "pcl-textButton pcl-aboutToggle", onClick: () => setAboutExpanded((value) => !value), children: [
            aboutExpanded ? t("detail.aboutCollapse") : t("detail.aboutExpand"),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "chevron", size: 13 })
          ] }) : null,
          !project.body ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("p", { className: "pcl-aboutNote", children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "info", size: 13 }),
            t("detail.summaryOnly")
          ] }) : null
        ] }) : null,
        sourceLinks.length > 0 || wikiSearchLinks.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("section", { className: "pcl-detailRefs", "aria-label": t("detail.linksLabel"), children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "pcl-detailRefsHead", children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("h3", { className: "pcl-subLabel", children: [
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "external", size: 14 }),
              t("detail.linksLabel")
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { children: t("detail.linksHint") })
          ] }),
          sourceLinks.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: "pcl-detailRefRow", children: sourceLinks.map((item) => /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("a", { className: `pcl-detailRefChip ${item.primary ? "is-primary" : ""}`, href: item.url, target: "_blank", rel: "noreferrer noopener", children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "external", size: 13 }),
            item.label
          ] }, item.key)) }) : null,
          wikiSearchLinks.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "pcl-detailRefRow pcl-detailWikiRow", children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "pcl-detailWikiLabel", children: t("detail.wikisLabel") }),
            wikiSearchLinks.map((item) => /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)(
              "a",
              {
                className: "pcl-detailRefChip pcl-detailRefChip--wiki",
                href: item.url,
                target: "_blank",
                rel: "noreferrer noopener",
                title: fill(t("detail.wikiSearchHint"), { title: project.title }),
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "pcl-detailWikiMark", "aria-hidden": "true", children: item.mark }),
                  item.label
                ]
              },
              item.key
            ))
          ] }) : null
        ] }) : null,
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("section", { className: "pcl-versionSection", children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "pcl-versionHead", children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "pcl-versionHeadTitle", children: [
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("h3", { className: "pcl-subLabel", children: t("detail.versions") }),
              versions.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "pcl-versionCount", children: fill(t("detail.versionCount"), { shown: visibleVersions.length, total: versions.length }) }) : null
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "pcl-versionHeadActions", children: [
              detail.target.valid ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("span", { className: "pcl-filterChip", children: [
                /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "pcl-liveDot is-on", "aria-hidden": "true" }),
                detail.target.minecraftVersion,
                " · ",
                loaderLabel(detail.target.loader)
              ] }) : null,
              versions.length > 0 && detail.target.valid ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)(
                "button",
                {
                  type: "button",
                  className: `pcl-versionToggle ${versionCompatibleOnly ? "is-active" : ""}`,
                  "aria-pressed": versionCompatibleOnly,
                  onClick: () => {
                    setVersionCompatibleOnly((value) => !value);
                    setVersionLimit(6);
                  },
                  children: [
                    /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "shield", size: 12 }),
                    fill(t("detail.compatibleOnly"), { n: detail.compatibleCount ?? versions.filter((version) => version.compatible).length })
                  ]
                }
              ) : null
            ] })
          ] }),
          versions.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "pcl-versionSearch", children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "search", size: 14 }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
              "input",
              {
                type: "search",
                value: versionQuery,
                placeholder: t("detail.versionSearchPlaceholder"),
                "aria-label": t("detail.versionSearchPlaceholder"),
                onChange: (event) => {
                  setVersionQuery(event.target.value);
                  setVersionLimit(6);
                }
              }
            ),
            versionQuery ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
              "button",
              {
                type: "button",
                className: "pcl-versionSearchClear",
                "aria-label": t("detail.clearVersionSearch"),
                onClick: () => {
                  setVersionQuery("");
                  setVersionLimit(6);
                },
                children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "close", size: 12 })
              }
            ) : null
          ] }) : null,
          versions.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "pcl-callout pcl-callout--warn", children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "info", size: 17 }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { children: t("detail.noVersions") })
          ] }) : visibleVersions.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "pcl-versionEmpty", role: "status", children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "search", size: 16 }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { children: t("detail.noMatchingVersions") }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
              "button",
              {
                type: "button",
                className: "pcl-textButton",
                onClick: () => {
                  setVersionQuery("");
                  setVersionCompatibleOnly(false);
                  setVersionLimit(6);
                },
                children: t("detail.resetVersionFilter")
              }
            )
          ] }) : /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "pcl-versionList", role: "radiogroup", "aria-labelledby": `${versionGroup}-label`, children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { id: `${versionGroup}-label`, className: "pcl-srOnly", children: t("detail.versions") }),
            visibleVersions.slice(0, versionLimit).map((version, index) => {
              const disabled = Boolean(detail.target.valid && !version.compatible && !(detail.kind === "modpack" && version.adaptable));
              const checked = selectedVersionId === version.id;
              const isSuggested = version.id === detail.suggestedVersionId;
              const isInstalled = installedEntry?.versionId === version.id;
              const primaryFile = version.files.find((file) => file.primary) ?? version.files[0];
              return /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("label", { className: `pcl-versionRow ${checked ? "is-selected" : ""} ${disabled ? "is-disabled" : ""}`, style: { "--pcl-vindex": Math.min(index, 10) }, children: [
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
                    detail.target.valid && version.compatible ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Pill, { tone: "neutral", children: t("detail.compatible") }) : null,
                    detail.kind === "modpack" && version.adaptable && !version.compatible ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)(Pill, { tone: "warn", className: "pcl-versionBadge", children: [
                      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "spark", size: 10 }),
                      fill(t("detail.adaptableVersion"), { version: version.adaptableInstance?.versionId ?? "" })
                    ] }) : null,
                    isSuggested ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)(Pill, { tone: "ai", className: "pcl-versionBadge", children: [
                      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "spark", size: 10 }),
                      t("detail.recommendedVersion")
                    ] }) : null,
                    isInstalled ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)(Pill, { tone: "success", className: "pcl-versionBadge", children: [
                      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "check", size: 10 }),
                      t("detail.installedVersion")
                    ] }) : null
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
                /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("span", { className: "pcl-versionSide", children: [
                  primaryFile ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "pcl-versionSize", children: formatBytes(primaryFile.size) }) : null,
                  /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "pcl-versionCheckMark", "aria-hidden": "true", children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "check", size: 11 }) })
                ] })
              ] }, version.id);
            })
          ] }),
          visibleVersions.length > versionLimit ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("button", { type: "button", className: "pcl-textButton", onClick: () => setVersionLimit((limit) => limit + 12), children: fill(t("detail.showMoreVersions"), { n: visibleVersions.length - versionLimit }) }) : null,
          detail.kind === "modpack" && selectedVersion?.adaptable && !selectedVersion.compatible ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "pcl-versionAdaptNote", role: "note", children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "info", size: 14 }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { children: fill(t("detail.adaptableVersionHint"), { version: selectedVersion.adaptableInstance?.versionId ?? "" }) })
          ] }) : null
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
      ] }, "overview") : /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: "pcl-detailTabPanel pcl-detailTabPanel--addons", id: "pcl-detail-panel-addons", role: "tabpanel", "aria-labelledby": "pcl-detail-tab-addons", children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
        RelatedAddonsView,
        {
          t,
          lang,
          target,
          project,
          related,
          loading: relatedLoading,
          error: relatedError,
          aiAvailable,
          selected: relatedSelected,
          onToggle: toggleRelated,
          onSelectAll: () => setRelatedSelected(new Set((related?.addons ?? []).map((item) => item.id))),
          onClear: () => setRelatedSelected(/* @__PURE__ */ new Set()),
          onRefresh: () => void loadRelated({ refresh: true, force: true }),
          onRetry: () => void loadRelated({ force: true }),
          onInstall: () => void installRelated(),
          onOpenAddon,
          installing: relatedInstalling
        }
      ) }, "addons")
    ] }),
    planError && detailTab === "overview" ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "pcl-modalErrorBar", role: "alert", children: [
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "warning", size: 15 }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { children: planError })
    ] }) : null,
    /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("footer", { className: "pcl-modalFooter pcl-modalFooter--split", children: [
      safeExternalUrl(project.webpageUrl) ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("a", { className: "pcl-textLink", href: safeExternalUrl(project.webpageUrl), target: "_blank", rel: "noreferrer noopener", children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "external", size: 14 }),
        t("detail.openSourcePage")
      ] }) : /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", {}),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "pcl-modalActions", children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("button", { type: "button", className: "pcl-button pcl-button--quiet", onClick: onClose, children: t("common.cancel") }),
        detailTab === "overview" ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("button", { type: "button", className: "pcl-button pcl-button--ink", onClick: () => void planSelected(), disabled: !canInstall || planning, children: [
          planning ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Spinner, {}) : /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "download", size: 16 }),
          planning ? t("detail.planning") : installedEntry && selectedVersionId === installedEntry.versionId ? t("detail.reinstall") : detail.kind === "mod" && withRecommendations ? t("detail.planWithRecs") : t("detail.installSelected")
        ] }) : /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("button", { type: "button", className: "pcl-button pcl-button--ink", onClick: () => void installRelated(), disabled: relatedSelected.size === 0 || relatedInstalling || relatedLoading || !related?.searchId, children: [
          relatedInstalling ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Spinner, {}) : /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "download", size: 16 }),
          relatedInstalling ? t("related.installing") : fill(t("related.install"), { n: relatedSelected.size })
        ] })
      ] })
    ] }),
    detailTab === "overview" && !canInstall && !planning ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("p", { className: "pcl-modalFootnote", children: t("detail.requiresTarget") }) : null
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
function GitHubBindingDialog({ t, entry, onClose, onSaved, autoAiMatch = false }) {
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
  const autoAiMatchDone = import_react5.default.useRef(false);
  import_react5.default.useEffect(() => {
    if (!autoAiMatch || autoAiMatchDone.current) return;
    autoAiMatchDone.current = true;
    void runAiMatch();
  }, [autoAiMatch]);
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
function SourceMatchDialog({ t, lang, result, onClose, onApply, applying = false }) {
  const matchedResults = (result?.results ?? []).filter((item) => item.matched);
  const [selected, setSelected] = import_react5.default.useState(() => new Set(matchedResults.map((item) => item.entryId)));
  const titleId = import_react5.default.useId();
  if (!result) return null;
  const toggle = (entryId) => setSelected((previous) => {
    const next = new Set(previous);
    if (next.has(entryId)) next.delete(entryId);
    else next.add(entryId);
    return next;
  });
  const applySelected = () => {
    const matches = matchedResults.filter((item) => selected.has(item.entryId)).map((item) => ({ entryId: item.entryId, proposal: item.proposal }));
    onApply?.(matches);
  };
  return /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)(Modal, { titleId, onClose, size: "lg", closeLabel: t("common.close"), closeDisabled: applying, children: [
    /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "pcl-modalBody pcl-sourceMatchBody", children: [
      /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("header", { className: "pcl-modalHead", children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("p", { className: "pcl-microEyebrow", children: "AI SOURCE MATCH" }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("h2", { id: titleId, children: t("sourceMatch.title") }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("p", { children: fill(t("sourceMatch.subtitle"), { n: result.candidateTotal ?? 0, matched: result.matchedCount ?? matchedResults.length }) })
      ] }),
      result.remaining > 0 ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "pcl-callout pcl-callout--warn", children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "info", size: 16 }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { children: fill(t("sourceMatch.remaining"), { n: result.remaining }) })
      ] }) : null,
      matchedResults.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "pcl-sourceMatchToolbar", children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("span", { children: [
          fill(t("sourceMatch.selected"), { n: selected.size }),
          " / ",
          matchedResults.length
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("button", { type: "button", className: "pcl-textButton", onClick: () => setSelected(new Set(matchedResults.map((item) => item.entryId))), disabled: applying, children: t("sourceMatch.selectAll") }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("button", { type: "button", className: "pcl-textButton", onClick: () => setSelected(/* @__PURE__ */ new Set()), disabled: applying || selected.size === 0, children: t("sourceMatch.clear") })
        ] })
      ] }) : null,
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: "pcl-sourceMatchList", children: (result.results ?? []).map((item) => {
        const matched = Boolean(item.matched && item.proposal);
        const checked = matched && selected.has(item.entryId);
        return /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("article", { className: `pcl-sourceMatchRow ${matched ? "is-matched" : "is-unmatched"} ${checked ? "is-checked" : ""}`, children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("label", { className: "pcl-sourceMatchCheck", children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("input", { type: "checkbox", checked, disabled: !matched || applying, onChange: () => toggle(item.entryId), "aria-label": item.title }) }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "pcl-sourceMatchMain", children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "pcl-sourceMatchTitle", children: [
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("strong", { children: item.title }),
              matched ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Pill, { tone: item.proposal.type === "github" ? "success" : "ai", children: t(`sourceMatch.type.${item.proposal.type}`) }) : /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Pill, { tone: "warn", children: t("sourceMatch.unmatched") })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("code", { children: item.fileName }),
            matched ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)(import_jsx_runtime5.Fragment, { children: [
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("p", { children: item.proposal.type === "github" ? fill(t("sourceMatch.note.github"), { repo: `${item.proposal.owner}/${item.proposal.repo}`, glob: item.proposal.binding?.assetGlob ?? "*.jar" }) : fill(t("sourceMatch.note.catalog"), { source: item.proposal.source === "curseforge" ? "CurseForge" : "Modrinth", project: item.proposal.title ?? item.proposal.projectSlug ?? item.proposal.projectId }) }),
              /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("small", { children: [
                fill(t("sourceMatch.confidence"), { level: t(`sourceMatch.confidence.${item.proposal.confidence ?? "low"}`) }),
                item.proposal.reasonZh ? ` · ${item.proposal.reasonZh}` : ""
              ] })
            ] }) : /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("p", { children: item.reasonZh ?? t("sourceMatch.unmatchedReason") })
          ] })
        ] }, item.entryId);
      }) }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("p", { className: "pcl-aiNote", children: t("sourceMatch.safety") })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("footer", { className: "pcl-modalFooter", children: /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "pcl-modalActions pcl-modalActions--right", children: [
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("button", { type: "button", className: "pcl-button pcl-button--quiet", onClick: onClose, disabled: applying, children: t("sourceMatch.cancel") }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("button", { type: "button", className: "pcl-button pcl-button--ink", onClick: applySelected, disabled: applying || selected.size === 0, children: [
        applying ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Spinner, {}) : /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "spark", size: 15 }),
        applying ? t("sourceMatch.applying") : fill(t("sourceMatch.apply"), { n: selected.size })
      ] })
    ] }) })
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
  const [githubAutoMatch, setGithubAutoMatch] = import_react6.default.useState(false);
  const [sourceMatchResult, setSourceMatchResult] = import_react6.default.useState(null);
  const [sourceMatching, setSourceMatching] = import_react6.default.useState(false);
  const [sourceMatchApplying, setSourceMatchApplying] = import_react6.default.useState(false);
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
    if (["update", "rollback", "install", "remove", "disable", "enable"].includes(finished.type)) {
      diagnosisEpochRef.current += 1;
      setCrashDiagnosis(null);
    }
    await loadBootstrap();
    if (finished.type === "install") {
      showToast("success", fill(tRef.current("job.installDone"), { count: finished.result?.installed?.length ?? 0 }));
    } else if (finished.type === "pack_build") {
      const installedCount = finished.result?.installed?.length ?? 0;
      const failedCount = finished.result?.failures?.length ?? 0;
      if (failedCount > 0) {
        showToast("warning", fill(tRef.current("job.installDone"), { count: installedCount }));
      } else {
        showToast("success", fill(tRef.current("job.installDone"), { count: installedCount }));
      }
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
    } else if (finished.type === "disable") {
      showToast("success", tRef.current("job.disableDone"));
    } else if (finished.type === "enable") {
      showToast("success", tRef.current("job.enableDone"));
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
    setGithubAutoMatch(false);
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
      else if (confirm.type === "disable") started = await api("/disable", { method: "POST", body: { entryIds: confirm.ids } });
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
  async function matchAllSources() {
    if (sourceMatching) return;
    setSourceMatching(true);
    try {
      const result = await api("/sources/preview", { method: "POST", body: {} });
      setSourceMatchResult(result);
      if ((result.matchedCount ?? 0) === 0) showToast("info", tRef.current("sourceMatch.noMatch"));
    } catch (error) {
      showToast("error", fill(tRef.current("toast.actionError"), { message: errorText(tRef.current, error) }));
    } finally {
      setSourceMatching(false);
    }
  }
  async function applySourceMatches(matches) {
    if (!Array.isArray(matches) || matches.length === 0 || sourceMatchApplying) return;
    setSourceMatchApplying(true);
    try {
      const result = await api("/sources/apply", { method: "POST", body: { matches } });
      setSourceMatchResult(null);
      await loadBootstrap({ resetUpdates: true });
      const applied = result.applied?.length ?? 0;
      const skipped = result.skipped?.length ?? 0;
      showToast(skipped > 0 ? "warning" : "success", skipped > 0 ? fill(tRef.current("sourceMatch.appliedWithSkipped"), { applied, skipped }) : fill(tRef.current("sourceMatch.applied"), { n: applied }));
    } catch (error) {
      showToast("error", fill(tRef.current("toast.actionError"), { message: errorText(tRef.current, error) }));
    } finally {
      setSourceMatchApplying(false);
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
  function requestDisable(entry) {
    setConfirm({
      type: "disable",
      ids: [entry.id],
      title: tRef.current("installed.confirmDisableTitle"),
      body: fill(tRef.current("installed.confirmDisableBody"), { title: entry.title }),
      confirmLabel: tRef.current("installed.confirmDisable"),
      tone: "accent"
    });
  }
  async function enableMod(entry) {
    try {
      const started = await api("/enable", { method: "POST", body: { entryIds: [entry.id] } });
      acceptJob(started);
    } catch (error) {
      showToast("error", fill(tRef.current("toast.actionError"), { message: errorText(tRef.current, error) }));
    }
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
            onDisable: requestDisable,
            onEnable: (entry) => void enableMod(entry),
            onEditGitHub: setGithubTarget,
            onAiMatchSource: (entry) => {
              setGithubAutoMatch(true);
              setGithubTarget(entry);
            },
            onMatchAllSources: () => void matchAllSources(),
            matchingSources: sourceMatching,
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
        onJobStarted: (started) => {
          setDetailTarget(null);
          acceptJob(started);
        },
        onClose: () => setDetailTarget(null),
        onPlan: (chosen) => {
          setPlan(chosen);
          setDetailTarget(null);
        },
        onOpenAddon: (next) => setDetailTarget(next)
      }
    ) : null,
    plan ? /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(PlanDialog, { t, lang, plan, onClose: () => setPlan(null), onConfirm: (chosen) => void confirmPlan(chosen), submitting: planSubmitting }) : null,
    githubTarget ? /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
      GitHubBindingDialog,
      {
        t,
        entry: githubTarget,
        autoAiMatch: githubAutoMatch,
        onClose: () => {
          setGithubAutoMatch(false);
          setGithubTarget(null);
        },
        onSaved: (mode, result) => void handleGitHubSaved(mode, result)
      }
    ) : null,
    sourceMatchResult ? /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
      SourceMatchDialog,
      {
        t,
        lang,
        result: sourceMatchResult,
        onClose: () => setSourceMatchResult(null),
        onApply: (matches) => void applySourceMatches(matches),
        applying: sourceMatchApplying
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
