/**
 * Small, self-curated Chinese-name index for zero-token exact-name lookups.
 * This is intentionally modest and independent: no PCL/HMCL snapshots or
 * third-party curated datasets are copied. General Chinese requests still use
 * the DSH model and local glossary.
 */

export const LOCAL_MOD_ALIASES = Object.freeze([
  ['钠扩展', 'sodium extra'],
  ['钠附加', 'sodium extra'],
  ['钠选项', 'reeses sodium options'],
  ['钠动态光源', 'sodium dynamic lights'],
  ['钠', 'sodium'],
  ['锂', 'lithium'],
  ['氪', 'krypton'],
  ['铟', 'indium'],
  ['磷', 'phosphor'],
  ['铷', 'rubidium'],
  ['铁氧体磁芯', 'ferritecore'],
  ['实体剔除', 'entityculling'],
  ['虹膜光影', 'iris shaders'],
  ['虹膜', 'iris'],
  ['高清修复', 'optifine'],
  ['机械动力', 'create'],
  ['农夫乐事', "farmer's delight"],
  ['苹果皮', 'appleskin'],
  ['物品管理器', 'jei'],
  ['配方管理器', 'jei'],
  ['投影', 'litematica'],
  ['迷你hud', 'minihud'],
  ['小地图', 'xaero minimap'],
  ['世界地图', 'xaero world map'],
  ['暮色森林', 'twilight forest'],
  ['植物魔法', 'botania'],
  ['通用机械', 'mekanism'],
  ['应用能源2', 'applied energistics 2'],
  ['精炼存储', 'refined storage'],
  ['沉浸工程', 'immersive engineering'],
  ['匠魂', 'tinkers construct'],
  ['帕秋莉手册', 'patchouli'],
  ['世界编辑', 'worldedit'],
  ['动态光源', 'lamb dynamic lights'],
  ['更好的f3', 'betterf3'],
  ['鼠标微调', 'mouse tweaks'],
  ['脚步声', 'presence footsteps'],
  ['落叶', 'falling leaves'],
  ['遥远的地平线', 'distant horizons'],
  ['现代修复', 'modernfix'],
  ['模组菜单', 'mod menu'],
  ['地毯', 'carpet'],
  ['传送石碑', 'waystones'],
  ['搬运', 'carry on'],
  ['更好的战斗', 'better combat'],
  ['饰品栏', 'curios'],
  ['玉', 'jade'],
].sort((left, right) => right[0].length - left[0].length));

/**
 * Returns a local query plan when the user typed a known Chinese mod name.
 * Single-character aliases only match an exact query to avoid false positives.
 */
export function localAliasSearchPlan(kind, query) {
  const text = String(query ?? '').trim();
  if (!text) return null;
  const targets = [];
  const matched = [];
  for (const [alias, target] of LOCAL_MOD_ALIASES) {
    const hit = alias.length === 1
      ? text.toLowerCase() === alias
      : text.toLowerCase().includes(alias);
    if (!hit) continue;
    matched.push(alias);
    if (!targets.includes(target)) targets.push(target);
    if (targets.length >= 3) break;
  }
  if (targets.length === 0) return null;
  return {
    keywords: targets,
    summaryZh: `本地中文名索引命中：${matched.join('、')} → ${targets.join('；')}`,
    summaryEn: `Local Chinese name index matched: ${matched.join(', ')} → ${targets.join('; ')}`,
    aiMode: 'local-alias',
  };
}

