// >>> rust-anything: ai-rs is on. `rust-anything disable ../rust/ai-rs` removes this block.
// @ts-ignore
const __rustAnything_ai_rs = ((p) => p && p.env.RUST_ANYTHING_MODE !== 'old' && p.env.RUST_ANYTHING_UNIT_AI !== 'original' && (() => { try { const m = p.getBuiltinModule('node:module'); const at = p.getBuiltinModule('node:path').join(import.meta.dirname, "../rust/ai-rs/index.cjs"); return m.createRequire(at)(at) } catch (e) { if (p.env.RUST_ANYTHING_MODE === 'new') throw e } })())(globalThis.process)
// @ts-ignore
if (__rustAnything_ai_rs) { containsCjk = __rustAnything_ai_rs.containsCjk; extractJsonObject = __rustAnything_ai_rs.extractJsonObject; heuristicSearchPlan = __rustAnything_ai_rs.heuristicSearchPlan; normalizeSearchPlan = __rustAnything_ai_rs.normalizeSearchPlan; estimateTextTokens = __rustAnything_ai_rs.estimateTextTokens; estimateAiUsage = __rustAnything_ai_rs.estimateAiUsage }
// <<< rust-anything: ai-rs
/** Optional bridge to DSH's configured model plus deterministic fallbacks for offline use. */

import { PclBoxError } from './errors.js';

export function containsCjk(text) {
  return /[\u3400-\u9fff\uf900-\ufaff]/u.test(String(text ?? ''));
}

/** Extracts the first JSON object from a model reply, tolerating code fences and prose. */
export function extractJsonObject(text) {
  if (typeof text !== 'string') return null;
  const cleaned = text.replace(/^```(?:json)?\s*/iu, '').replace(/```\s*$/u, '').trim();
  try {
    const value = JSON.parse(cleaned);
    if (value && typeof value === 'object' && !Array.isArray(value)) return value;
  } catch {
    // Models sometimes wrap JSON in a short sentence or code block; try the broadest object slice.
  }
  const start = cleaned.indexOf('{');
  const end = cleaned.lastIndexOf('}');
  if (start >= 0 && end > start) {
    try {
      const value = JSON.parse(cleaned.slice(start, end + 1));
      if (value && typeof value === 'object' && !Array.isArray(value)) return value;
    } catch {
      // Fall through to balanced-brace scanning in case trailing prose contains braces.
    }
    let depth = 0;
    let inString = false;
    let escaped = false;
    for (let i = start; i < cleaned.length; i += 1) {
      const ch = cleaned[i];
      if (inString) {
        if (escaped) escaped = false;
        else if (ch === '\\') escaped = true;
        else if (ch === '"') inString = false;
        continue;
      }
      if (ch === '"') inString = true;
      else if (ch === '{') depth += 1;
      else if (ch === '}') {
        depth -= 1;
        if (depth === 0) {
          try {
            const value = JSON.parse(cleaned.slice(start, i + 1));
            if (value && typeof value === 'object' && !Array.isArray(value)) return value;
          } catch {
            // Keep scanning if this slice wasn't valid JSON.
          }
          break;
        }
      }
    }
  }
  return null;
}

const CJK_GLOSSARY = [
  [/优化|流畅|帧数|性能|卡顿|提速/u, ['optimization', 'performance']],
  [/光影|着色|画质|光照/u, ['shaders']],
  [/材质|纹理|资源包|像素/u, ['resource pack']],
  [/地形|群系|生物群系|世界生成|地图|冒险/u, ['world generation', 'adventure']],
  [/界面|菜单|按钮|ui/iu, ['ui']],
  [/建筑|建造/u, ['building']],
  [/科技|机械|工业|自动化/u, ['technology', 'automation']],
  [/魔法|法术/u, ['magic']],
  [/农业|种田|农场|食物/u, ['farming']],
  [/战斗|武器|pvp|怪物/iu, ['combat']],
  [/整合包|模组包/u, ['optimized modpack']],
  [/小地图|地图界面/u, ['minimap']],
  [/家具|装饰/u, ['decoration']],
  [/存储|仓库|箱子/u, ['storage']],
  [/音效|声音|音乐/u, ['audio']],
  [/任务|进度/u, ['quests']],
  [/附属|联动|扩展/u, ['addon']],
  [/实用|辅助|工具/u, ['utility']],
  [/简易|简单|轻量/u, ['lightweight']],
];

/** Deterministic Chinese-to-English expansion used when the LLM is absent or fails. */
export function heuristicSearchPlan(kind, query) {
  const original = String(query ?? '').trim().slice(0, 400);
  const terms = [];
  for (const [pattern, words] of CJK_GLOSSARY) {
    if (pattern.test(original)) {
      for (const word of words) if (!terms.includes(word)) terms.push(word);
    }
  }
  const keywords = [];
  if (terms.length > 0) {
    keywords.push(terms.slice(0, 2).join(' '));
    if (terms.length > 2) keywords.push(terms[2]);
    if (!keywords.includes(terms[0])) keywords.push(terms[0]);
  } else if (original) {
    keywords.push(original);
  }
  return {
    keywords,
    summaryZh: terms.length > 0
      ? `按中文关键词理解：${terms.join('、')}`
      : (original ? '直接使用原始关键词搜索。' : '浏览当前实例适配的热门内容。'),
    summaryEn: terms.length > 0
      ? `Chinese request expanded to: ${terms.join(', ')}`
      : (original ? 'Searching with the original keywords.' : 'Browsing popular content for this instance.'),
    aiMode: terms.length > 0 ? 'heuristic' : 'off',
  };
}

/** Validates and normalizes the JSON requested from the model. */
export function normalizeSearchPlan(value, query) {
  if (!value || typeof value !== 'object') return null;
  const original = String(query ?? '').trim().slice(0, 400);
  const seen = new Set();
  const keywords = [];
  for (const item of Array.isArray(value.keywords) ? value.keywords : []) {
    if (typeof item !== 'string') continue;
    const keyword = item.trim().replace(/\s+/gu, ' ').slice(0, 100);
    if (!keyword || containsCjk(keyword) || seen.has(keyword.toLowerCase())) continue;
    seen.add(keyword.toLowerCase());
    keywords.push(keyword);
    if (keywords.length >= 3) break;
  }
  if (keywords.length === 0 && original && !containsCjk(original)) keywords.push(original);
  if (keywords.length === 0) return null;
  return {
    keywords,
    summaryZh: typeof value.summary_zh === 'string' ? value.summary_zh.slice(0, 300) : '',
    summaryEn: typeof value.summary_en === 'string' ? value.summary_en.slice(0, 300) : '',
    aiMode: 'llm',
  };
}

function optionalService(ctx, name) {
  try {
    return ctx.get?.(name) ?? null;
  } catch {
    return null;
  }
}

/**
 * Creates a small one-shot LLM bridge from the live DSH services.
 * No provider-specific SDK or secret is needed; DSH keeps model selection and auth.
 */
export function createHostAi(ctx) {
  const getLlm = () => optionalService(ctx, 'llm');
  const getDefaults = () => optionalService(ctx, 'agentDefaultModel');
  return {
    isAvailable() {
      const llm = getLlm();
      const defaults = getDefaults();
      return Boolean(llm && typeof llm.stream === 'function' && defaults && typeof defaults.currentSelection === 'function');
    },
    model() {
      try {
        return getDefaults()?.currentSelection?.() ?? null;
      } catch {
        return null;
      }
    },
    async complete({ system, prompt, messages, signal, maxTokens = 1200 }) {
      const llm = getLlm();
      const defaults = getDefaults();
      if (!llm || typeof llm.stream !== 'function' || !defaults || typeof defaults.currentSelection !== 'function') {
        throw new PclBoxError('AI_UNAVAILABLE', '当前 DSH 配置中没有可用的默认模型。');
      }
      const selection = defaults.currentSelection();
      if (!selection?.provider || !selection?.model) {
        throw new PclBoxError('AI_UNAVAILABLE', '当前 DSH 没有可用的默认模型。');
      }
      let resolvedSystem = system;
      let resolvedPrompt = prompt;
      if (resolvedPrompt == null && Array.isArray(messages)) {
        const sysParts = [];
        const userParts = [];
        for (const msg of messages) {
          const content = typeof msg?.content === 'string' ? msg.content : '';
          if (!content) continue;
          if (msg.role === 'system') sysParts.push(content);
          else userParts.push(content);
        }
        if (resolvedSystem == null && sysParts.length > 0) resolvedSystem = sysParts.join('\n');
        resolvedPrompt = userParts.join('\n');
      }
      let currentMaxTokens = Math.max(1, Number(maxTokens) || 1200);
      let lastReasonKind = 'stop';
      let lastFailure = null;
      // Reasoning-capable models may consume the entire completion budget before
      // emitting answer text. Retry with a larger budget instead of failing with
      // "no content / max-tokens" and losing the whole localization batch.
      for (let attempt = 0; attempt < 3; attempt += 1) {
        let text = '';
        let reasonKind = 'stop';
        let failure = null;
        for await (const chunk of llm.stream({
          provider: selection.provider,
          model: selection.model,
          messages: [{ role: 'user', content: [{ type: 'text', text: String(resolvedPrompt ?? '') }] }],
          system: resolvedSystem,
          maxTokens: currentMaxTokens,
          signal,
        })) {
          if (chunk.type === 'text-delta' && typeof chunk.text === 'string') text += chunk.text;
          else if (chunk.type === 'finish') {
            reasonKind = chunk.reason?.kind ?? 'stop';
            failure = chunk.reason?.failure ?? null;
          }
        }
        lastReasonKind = reasonKind;
        lastFailure = failure;
        if (reasonKind === 'error') {
          throw new PclBoxError('AI_FAILED', failure?.message ?? failure?.code ?? 'AI 辅助请求失败。');
        }
        if (reasonKind === 'aborted') throw new PclBoxError('ABORTED', 'AI 辅助请求已取消。', { status: 499 });
        const answer = text.trim();
        if (answer) return answer;
        if (reasonKind === 'max-tokens' && attempt < 2 && currentMaxTokens < 16384) {
          currentMaxTokens = Math.min(16384, Math.max(currentMaxTokens * 2, 4096));
          continue;
        }
        const detail = failure?.message ?? failure?.code ?? '';
        throw new PclBoxError('AI_EMPTY', `模型没有返回正文（结束原因：${reasonKind}${detail ? `：${detail}` : ''}）。`);
      }
      throw new PclBoxError('AI_EMPTY', `模型没有返回正文（结束原因：${lastReasonKind}${lastFailure?.message ? `：${lastFailure.message}` : ''}）。`);
    },
  };
}

/** Exposes DSH's configured web search to the compatibility research step. */
export function createHostWeb(ctx) {
  const getWeb = () => optionalService(ctx, 'web');
  const getDefaults = () => optionalService(ctx, 'agentDefaultModel');
  return {
    async search(query, { maxResults = 4, signal } = {}) {
      const web = getWeb();
      if (!web || typeof web.search !== 'function') {
        throw new PclBoxError('WEB_UNAVAILABLE', '当前 DSH 没有可用的网络搜索服务。');
      }
      let llmProvider;
      try {
        llmProvider = getDefaults()?.currentSelection?.()?.provider;
      } catch {
        llmProvider = undefined;
      }
      const result = await web.search({
        query,
        maxResults: Math.max(1, Math.min(Number(maxResults) || 4, 8)),
        ...(llmProvider ? { llmProvider } : {}),
      }, signal);
      return (result.sources ?? []).slice(0, maxResults).map((source) => ({
        title: String(source.title ?? '').slice(0, 240),
        url: String(source.url ?? ''),
        snippet: String(source.snippet ?? source.summary ?? '').slice(0, 600),
      })).filter((source) => /^https?:\/\//iu.test(source.url));
    },
  };
}

/** Estimates LLM token count for mixed CJK/ASCII text (~1.5 CJK chars/token, ~4 ASCII chars/token). */
export function estimateTextTokens(text) {
  const value = String(text ?? '');
  if (!value) return 0;
  let cjk = 0;
  let other = 0;
  for (const ch of value) {
    const code = ch.codePointAt(0) ?? 0;
    if ((code >= 0x3400 && code <= 0x9fff) || (code >= 0xf900 && code <= 0xfaff) || (code >= 0x3000 && code <= 0x303f)) {
      cjk += 1;
    } else {
      other += 1;
    }
  }
  return Math.max(1, Math.ceil(cjk / 1.5 + other / 4));
}

/** Computes a transparent pre-flight token usage estimate for an optional AI step. */
export function estimateAiUsage({
  useAi = false,
  aiAvailable = false,
  systemPrompt = '',
  userPrompt = '',
  expectedOutputTokens = 0,
  batches = 1,
  label = '',
} = {}) {
  const willUseAi = Boolean(useAi && aiAvailable);
  const perBatchInput = estimateTextTokens(systemPrompt) + estimateTextTokens(userPrompt);
  const inputTokens = willUseAi ? perBatchInput * Math.max(1, Number(batches) || 1) : 0;
  const outputTokens = willUseAi ? Math.max(0, Math.round(Number(expectedOutputTokens) || 0)) : 0;
  return {
    willUseAi,
    mode: willUseAi ? 'ai' : 'local',
    inputTokens,
    outputTokens,
    totalTokens: inputTokens + outputTokens,
    batches: willUseAi ? Math.max(1, Number(batches) || 1) : 0,
    label,
  };
}
