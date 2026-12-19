import { writeFileSync } from 'node:fs';
const U = { $undefined: true };
const cases = [];
const add = (label, args) => { cases.push({ fn: 'analyzeCrashText', args }); };
const NU = [];

// ---- Mixin conflict variants ----
const mixinCrash = [
  '---- Minecraft Crash Report ----',
  'Time: 2025-06-01 12:05:00',
  'org.spongepowered.asm.mixin.transformer.throwables.MixinTransformerError: An unexpected critical error was encountered',
  'Caused by: org.spongepowered.asm.mixin.injection.throwables.InvalidInjectionException: Critical injection failure on com.tacz.guns.client.renderer.GunRenderer in mixins.arcana.json from mod ArCana',
  'Suspected Mods: Arcana (arcana), Timeless and Classics Zero (tacz)',
].join('\n');
add('mixin-crash', ['crash-reports/crash-2025-06-01-new.txt', mixinCrash, 1, [
  { title: 'TACZ', modId: 'tacz', versionNumber: '1.1.4' },
  { title: 'Arcana', modId: 'Arcana', versionNumber: '2.0.0', projectSlug: 'arcana-project' },
]]);
add('mixin-crash-defaults', ['logs/latest.log', mixinCrash]);
add('mixin-config-infer', ['f.txt', 'MixinApplyError: mixins.arcana.json failed for target class com.example.mod.FooBar\nnext line', 5, []]);
add('mixin-config-dotted', ['f.txt', 'MixinApplyError: arcana.mixins.json failed', 1, [{ title: 'Arcana', modId: 'arcana' }]]);
add('mixin-config-prefix', ['f.txt', 'MixinApplyError: mixin.foo.mixins.json failed', 1, []]);
add('mixin-from-mod-only', ['f.txt', 'InvalidInjectionException: Critical injection failure from mod Foo_Mod-2', 1, [{ modId: 'foo_mod-2', title: 'Foo' }]]);
add('mixin-no-culprit', ['f.txt', 'MixinApplyError targeting class com.example.Thing', 1, [{ title: 'Thing', modId: 'thing' }]]);
add('mixin-on-fallback', ['f.txt', 'MixinApplyError on net.minecraft.server.MinecraftServer', 1, [{ title: 'Minecraft Server', modId: 'server' }]]);
add('mixin-window-4th-line', ['f.txt', 'MixinApplyError: boom\nline2\nline3\nfrom mod windowfour\nfrom mod toolate', 1, []]);
add('mixin-dedupe', ['f.txt', 'MixinApplyError from mod dupmod in dup.mixins.json\nMixinApplyError from mod dupmod in dup.mixins.json', 1, []]);
add('mixin-two-targets', ['f.txt', 'MixinApplyError from mod amod in a.mixins.json\nMixinApplyError from mod amod in a.mixins.json targeting class com.x.Y', 1, []]);
add('mixin-long-excerpt', ['f.txt', 'MixinApplyError from mod longmod ' + 'x'.repeat(400), 1, []]);
add('mixin-trim-excerpt', ['f.txt', '   \t MixinApplyError from mod trimmix   \u00a0\ufeff', 1, []]);

// ---- Java version mismatch ----
const javaLine = 'java.lang.UnsupportedClassVersionError: com/example/Foo has been compiled by a more recent version of the Java Runtime (class file version 61.0), this version of the Java Runtime only recognizes class file versions up to 52.0';
add('java-both', ['f.txt', javaLine, 3, []]);
add('java-both-window', ['f.txt', 'UnsupportedClassVersionError: boom\nclass file version 55\nrecognizes class file versions up to 61', 1, []]);
add('java-required-only', ['f.txt', 'UnsupportedClassVersionError: x class file version 65.9', 1, []]);
add('java-current-only', ['f.txt', 'UnsupportedClassVersionError: x recognizes class file versions up to 61.1', 1, []]);
add('java-neither', ['f.txt', 'UnsupportedClassVersionError: boom', 1, []]);
add('java-53', ['f.txt', 'UnsupportedClassVersionError class file version 53', 1, []]);
add('java-80', ['f.txt', 'UnsupportedClassVersionError class file version 80', 1, []]);
add('java-81', ['f.txt', 'UnsupportedClassVersionError class file version 81', 1, []]);
add('java-51', ['f.txt', 'UnsupportedClassVersionError class file version 51', 1, []]);
add('java-leading-zero', ['f.txt', 'UnsupportedClassVersionError class file version 065', 1, []]);
add('java-huge', ['f.txt', 'UnsupportedClassVersionError class file version ' + '9'.repeat(400) + ' recognizes class file versions up to ' + '1'.repeat(400), 1, []]);
add('java-boundary-no', ['f.txt', 'XUnsupportedClassVersionError class file version 61\nUnsupportedClassVersionErrorY class file version 61', 1, []]);
add('java-window-3rd-line', ['f.txt', 'UnsupportedClassVersionError x\nline2\nclass file version 60 recognizes class file versions up to 55\nclass file version 64', 1, []]);

// ---- OOM ----
add('oom-heap', ['f.txt', 'java.lang.OutOfMemoryError: Java heap space', 1, []]);
add('oom-metaspace', ['f.txt', 'java.lang.OutOfMemoryError: Metaspace', 1, []]);
add('oom-direct', ['f.txt', 'OutOfMemoryError: Direct buffer memory', 1, []]);
add('oom-other', ['f.txt', 'OutOfMemoryError: Requested array size exceeds VM limit', 1, []]);
add('oom-dedupe-and-distinct', ['f.txt', 'OutOfMemoryError: Java heap space\nOutOfMemoryError: Java heap space\nOutOfMemoryError: Direct buffer memory\nOutOfMemoryError: Metaspace', 1, []]);
add('oom-boundary-no', ['f.txt', 'XOutOfMemoryError\nOutOfMemoryErrorX', 1, []]);
add('oom-meta-case', ['f.txt', 'outofmemoryerror: metaSPACE', 1, []]);

// ---- Missing sodium/embeddium ----
add('sodium-slash', ['f.txt', 'java.lang.NoClassDefFoundError: net/caffeinemc/mods/sodium/api/memory/MemoryIntrinsics', 1, []]);
add('sodium-old', ['f.txt', 'Error loading class: me/jellysquid/mods/sodium/client/Foo', 1, []]);
add('sodium-dot', ['f.txt', 'ClassNotFoundException: net.caffeinemc.mods.sodium.Bar', 1, []]);
add('sodium-no-prefix', ['f.txt', 'net/caffeinemc/mods/sodium/Foo', 1, []]);
add('sodium-any-chars', ['f.txt', 'Error loading class: foo bar baz net.caffeinemc.mods.sodium.X', 1, []]);

// ---- Missing dependency ----
add('missing-mods-exception', ['f.txt', 'net.fabricmc.loader.impl.FormattedException: MissingModsException\nMod ID: \'foomod\'\nrequires foo', 1, []]);
add('missing-resolution-failed', ['f.txt', 'ModResolutionException: Mod resolution failed\nline\nRequires version 1.2.3 of mod \'barmod\'\nmore', 1, []]);
add('missing-mod-lower', ['f.txt', 'x\nMissing or unsupported mandatory dependencies:\n missing mod QuxMod', 1, []]);
add('missing-requires-mod', ['f.txt', 'Missing or unsupported mandatory dependencies:\nRequires mod `bazmod`', 1, []]);
add('missing-needs', ['f.txt', 'ModResolutionException: needs mod xmod', 1, []]);
add('missing-ignored-word', ['f.txt', 'MissingModsException: Mod ID: the', 1, []]);
add('missing-short-id', ['f.txt', 'MissingModsException: missing mod a', 1, []]);
add('missing-long-id', ['f.txt', 'ModResolutionException: missing mod ' + 'a'.repeat(45), 1, []]);
add('missing-quoted', ['f.txt', 'MissingModsException\nMod ID: "quotedmod"\nrequires x', 1, []]);
add('missing-window-8', ['f.txt', 'ModResolutionException: x\n1\n2\n3\n4\n5\n6\nRequires mod windowdep\nRequires mod toolatedep', 1, []]);
add('missing-case', ['f.txt', 'MOD RESOLUTION FAILED\nREQUIRES MOD CaseMod', 1, []]);

// ---- Duplicate mod ----
add('dup-exception', ['f.txt', 'java.lang.RuntimeException: DuplicateModsFoundException\nmod id: \'jei\'\nmore', 1, []]);
add('dup-ids', ['f.txt', 'Duplicate mod IDs detected: Found duplicate mod foobar', 1, []]);
add('dup-generic', ['f.txt', 'Duplicate mod IDs', 1, []]);
add('dup-mod-id-window', ['f.txt', 'DuplicateModsFoundException\nline\nline\nline\nmod id: toolate', 1, []]);
add('dup-found-dup', ['f.txt', 'Found duplicate mod dupmod-x', 1, []]);

// ---- GPU ----
add('gpu-glfw', ['f.txt', 'GLFW error 65542: WGL: The driver does not appear to support OpenGL', 1, []]);
add('gpu-pixel', ['f.txt', '# A fatal error has been detected: Pixel format not accelerated', 1, []]);
add('gpu-wgl', ['f.txt', 'WGL:  the driver does not appear to support opengl', 1, []]);
add('gpu-nv', ['f.txt', 'C:\\Windows\\System32\\nvoglv64.dll', 1, []]);
add('gpu-ati', ['f.txt', 'libatio6axx.so', 1, []]);
add('gpu-intel', ['f.txt', 'ig9icd64.dll and igxeicd64.dll and amdocl64.so', 1, []]);

// ---- ABI ----
add('abi-nosuchmethod', ['f.txt', "java.lang.NoSuchMethodError: 'void com.foo.Bar.baz()'\n\tat com.example.mod.Addon.call(Addon.java:1)\n\tat net.minecraft.Main.run(Main.java:2)", 1, [{ title: 'Addon', modId: 'example' }]]);
add('abi-nosuchfield', ['f.txt', 'NoSuchFieldError: field\n\tat com.acme.Thing$Inner.run(Thing.java:9)', 1, []]);
add('abi-incompatible', ['f.txt', 'IncompatibleClassChangeError: x\n\tat com.acme.Thing.run(Thing.java:9)', 1, []]);
add('abi-abstract', ['f.txt', 'AbstractMethodError: x\n\tat com.acme.Thing.run(Thing.java:9)', 1, []]);
add('abi-no-frame', ['f.txt', 'NoSuchMethodError: x', 1, []]);
add('abi-window-7', ['f.txt', 'NoSuchMethodError: x\n1\n2\n3\n4\n5\n6\n\tat com.acme.Thing.run(Thing.java:9)\n\tat com.acme.Late.run(Late.java:1)', 1, []]);
add('abi-boundary-no', ['f.txt', 'XNoSuchMethodError\nNoSuchMethodErrorX', 1, []]);

// ---- Suspected mods parsing ----
add('suspected-many', ['f.txt', 'Suspected Mods: Alpha (alpha), Beta (beta)\nSuspected Mod: Gamma (gamma), Alpha (alpha)\nSuspected Mods: none\nSuspected Mods: NONE\nSuspected Mods:   \nSuspected Mod:  Spaced Mod (spaced) ,  , Other', 1, []]);
add('suspected-crlf', ['f.txt', 'MixinApplyError from mod mixmod\r\nSuspected Mods: MixMod (mixmod),  Other Mod (other)\r\nSuspected Mod:  alone', 1, []]);
add('suspected-trailing-space', ['f.txt', 'Suspected Mods:   foo bar   \n  Suspected Mod: baz', 1, []]);

// ---- text coercions ----
add('text-null', ['f.txt', null, 1, []]);
add('text-undefined', ['f.txt', U, 1, []]);
add('text-number', ['f.txt', 12345, 1, []]);
add('text-bool', ['f.txt', true, 1, []]);
add('text-array-join', ['f.txt', ['MixinApplyError from mod arrmod', 'Suspected Mods: Arr (arr)'], 1, []]);
add('text-array-nested', ['f.txt', ['x', ['MixinApplyError from mod nested'], null, U], 1, []]);
add('text-object', ['f.txt', { a: 1 }, 1, []]);
add('text-empty', ['f.txt', '', 1, []]);
add('text-newlines', ['f.txt', '\n\nMixinApplyError from mod nlmod\n\n', 1, []]);
add('text-cr-only', ['f.txt', 'foo\rGLFW error here', 1, []]);
add('text-unicode-excerpt', ['f.txt', 'MixinApplyError from mod uni ' + '😀'.repeat(200), 1, []]);
add('text-num-marker', ['f.txt', { $num: 'NaN' }, 1, []]);
add('text-utf16', ['f.txt', { $utf16: Array.from('MixinApplyError from mod utfmod 😀', (c) => c.charCodeAt(0)) }, 1, []]);

// ---- startLine variants ----
add('start-zero', ['f.txt', 'GLFW error', 0, []]);
add('start-negative', ['f.txt', 'line1\nGLFW error', -5, []]);
add('start-float', ['f.txt', 'GLFW error\nPixel format not accelerated', 2.5, []]);
add('start-nan', ['f.txt', 'GLFW error', { $num: 'NaN' }, []]);
add('start-inf', ['f.txt', 'GLFW error', { $num: 'Infinity' }, []]);
add('start-neg-inf', ['f.txt', 'GLFW error', { $num: '-Infinity' }, []]);
add('start-neg-zero', ['f.txt', 'GLFW error', { $num: '-0' }, []]);
add('start-huge', ['f.txt', 'GLFW error', 9007199254740992, []]);

// ---- recentUpdates variants ----
add('updates-nullish-entries', ['f.txt', 'MixinApplyError from mod tgt targeting class com.example.Target', 1, [null, U, 1, 'str', [1, 2], { title: 'NoMod' }, { modId: 'tgt' }, { projectSlug: 'TargetSlug' }, { title: 'TargetTitle' }]]);
add('updates-missing-title', ['f.txt', 'MixinApplyError from mod matchme', 1, [{ modId: 'matchme' }, { title: null, projectSlug: 'matchme', versionNumber: null }, { modId: 'matchme', title: 'Has Title', versionNumber: '3.2.1' }]]);
add('updates-nonstring-values', ['f.txt', 'MixinApplyError from mod 123', 1, [{ modId: 123, title: { a: 1 }, projectSlug: ['p'] }]]);
add('updates-nonmatch', ['f.txt', 'MixinApplyError from mod nope', 1, [{ title: 'Other', modId: 'other' }]]);
add('updates-token-match', ['f.txt', 'MixinApplyError targeting class com.example.goodmod.Thing', 1, [{ title: 'goodmod', modId: 'goodmod', versionNumber: '1.0' }]]);
add('updates-object-throws', ['f.txt', 'anything', 1, { modId: 'x' }]);
add('updates-number-throws', ['f.txt', 'anything', 1, 5]);
add('updates-string-throws', ['f.txt', 'anything', 1, 'abc']);

// ---- combined ordering ----
add('combined-kinds', ['f.txt', [
  'MixinApplyError from mod first',
  'UnsupportedClassVersionError class file version 61 recognizes class file versions up to 52',
  'OutOfMemoryError: Metaspace',
  'OutOfMemoryError: Java heap space',
  'Error loading class: net/caffeinemc/mods/sodium/Foo',
  'MissingModsException',
  'Mod ID: \'depone\'',
  'DuplicateModsFoundException',
  'mod id: dupone',
  'GLFW error',
  'NoSuchMethodError: x',
  '\tat com.acme.Thing.run(Thing.java:9)',
  'Suspected Mods: Combined (combined)',
].join('\n'), 10, [{ title: 'First', modId: 'first', versionNumber: '1' }]]);

writeFileSync(new URL('./test-inputs.jsonl', import.meta.url), cases.map((c) => JSON.stringify(c)).join('\n') + '\n', 'utf8');
process.stdout.write('wrote ' + cases.length + ' input cases\n');