//! JS bindings for `lib/instance-profile.js`: generated from the signatures in `port.rs` by rust-anything.
//! Regenerate with `rust-anything refresh` after changing them.

use napi_derive::napi;

pub mod js;
pub mod port;
pub mod wire;

#[allow(unused_imports)]
use serde_json::Value;

/// rusty_alloc: faster than the system allocator per call, and batches on all cores do
/// not serialize on it.
#[cfg(feature = "global-allocator")]
#[global_allocator]
static GLOBAL: rusty_alloc_api::RustyAlloc = rusty_alloc_api::RustyAlloc;

pub mod utf16;

fn panic_message(payload: &(dyn std::any::Any + Send)) -> String {
    payload
        .downcast_ref::<&str>()
        .map(|s| (*s).to_string())
        .or_else(|| payload.downcast_ref::<String>().cloned())
        .unwrap_or_else(|| "unknown panic".into())
}

#[allow(dead_code)]
fn run<T>(f: impl FnOnce() -> Result<T, String>) -> napi::Result<T> {
    match std::panic::catch_unwind(std::panic::AssertUnwindSafe(f)) {
        Ok(result) => result.map_err(napi::Error::from_reason),
        Err(payload) => Err(napi::Error::from_reason(format!(
            "Rust panic: {}",
            panic_message(&*payload)
        ))),
    }
}

/// `normalizeIdToken`.
#[napi(js_name = "normalizeIdToken")]
pub fn normalize_id_token(value: String) -> napi::Result<String> {
    crate::run(move || {
        let value = crate::js::from_json(&value)?;
        let out = port::normalize_id_token(value)?;
        crate::js::to_json(&out)
    })
}

/// `normalizeBilingualToken`.
#[napi(js_name = "normalizeBilingualToken")]
pub fn normalize_bilingual_token(value: String) -> napi::Result<String> {
    crate::run(move || {
        let value = crate::js::from_json(&value)?;
        let out = port::normalize_bilingual_token(value)?;
        crate::js::to_json(&out)
    })
}

/// `isPclDisabledModName`.
#[napi(js_name = "isPclDisabledModName")]
pub fn is_pcl_disabled_mod_name(name: String) -> napi::Result<String> {
    crate::run(move || {
        let name = crate::js::from_json(&name)?;
        let out = port::is_pcl_disabled_mod_name(name)?;
        crate::js::to_json(&out)
    })
}

/// `restorePclDisabledModName`.
#[napi(js_name = "restorePclDisabledModName")]
pub fn restore_pcl_disabled_mod_name(name: String) -> napi::Result<String> {
    crate::run(move || {
        let name = crate::js::from_json(&name)?;
        let out = port::restore_pcl_disabled_mod_name(name)?;
        crate::js::to_json(&out)
    })
}

/// `sanitizeOptionTweak`.
#[napi(js_name = "sanitizeOptionTweak")]
pub fn sanitize_option_tweak(key: String, raw_value: String) -> napi::Result<String> {
    crate::run(move || {
        let key = crate::js::from_json(&key)?;
        let raw_value = crate::js::from_json(&raw_value)?;
        let out = port::sanitize_option_tweak(key, raw_value)?;
        crate::js::to_json(&out)
    })
}

/// `parseOptionsTxt`.
#[napi(js_name = "parseOptionsTxt")]
pub fn parse_options_txt(content: String) -> napi::Result<String> {
    crate::run(move || {
        let content = crate::js::from_json(&content)?;
        let out = port::parse_options_txt(content)?;
        crate::js::to_json(&out)
    })
}

/// `applyOptionsTxtUpdates`.
#[napi(js_name = "applyOptionsTxtUpdates")]
pub fn apply_options_txt_updates(content: String, updates: String) -> napi::Result<String> {
    crate::run(move || {
        let content = crate::js::from_json(&content)?;
        let updates = crate::js::from_json(&updates)?;
        let out = port::apply_options_txt_updates(content, updates)?;
        crate::js::to_json(&out)
    })
}

/// `parseMcVersionParts`.
#[napi(js_name = "parseMcVersionParts")]
pub fn parse_mc_version_parts(mc_version: String) -> napi::Result<String> {
    crate::run(move || {
        let mc_version = crate::js::from_json(&mc_version)?;
        let out = port::parse_mc_version_parts(mc_version)?;
        crate::js::to_json(&out)
    })
}

/// `resolveLoaderKey`.
#[napi(js_name = "resolveLoaderKey")]
pub fn resolve_loader_key(target: String) -> napi::Result<String> {
    crate::run(move || {
        let target = crate::js::from_json(&target)?;
        let out = port::resolve_loader_key(target)?;
        crate::js::to_json(&out)
    })
}

/// `resolveDependencySlug`.
#[napi(js_name = "resolveDependencySlug")]
pub fn resolve_dependency_slug(mod_id: String, loader: Option<String>) -> napi::Result<String> {
    crate::run(move || {
        let mod_id = crate::js::from_json(&mod_id)?;
        let out = port::resolve_dependency_slug(mod_id, loader)?;
        crate::js::to_json(&out)
    })
}

// ---- the binary wire ------------------------------------------------------------------------

type WireBuffers = (
    napi::bindgen_prelude::Uint8Array,
    napi::bindgen_prelude::Uint8Array,
    napi::bindgen_prelude::Uint32Array,
);

thread_local! {
    static WIRE: std::cell::RefCell<Option<WireBuffers>> = const { std::cell::RefCell::new(None) };
    static PENDING: std::cell::RefCell<Vec<u8>> = const { std::cell::RefCell::new(Vec::new()) };
    static SCRATCH: std::cell::RefCell<Vec<u8>> = const { std::cell::RefCell::new(Vec::new()) };
}

/// Registers the argument, result and argument-length buffers `index.cjs` uses.
#[napi(js_name = "rustAnythingWireInit")]
pub fn rust_anything_wire_init(
    input: napi::bindgen_prelude::Uint8Array,
    output: napi::bindgen_prelude::Uint8Array,
    mut len: napi::bindgen_prelude::Uint32Array,
) {
    WIRE.with(|w| {
        let mut w = w.borrow_mut();
        if let Some((_, _, old)) = w.as_mut() {
            // SAFETY: the call is synchronous; JS does not touch `wLen` until it returns.
            let old = unsafe { old.as_mut() };
            if let Some(owner) = old.get_mut(1) {
                *owner = 0;
            }
        }
        // SAFETY: the call is synchronous; JS does not touch `wLen` until it returns.
        if let Some(owner) = unsafe { len.as_mut() }.get_mut(1) {
            *owner = 1;
        }
        *w = Some((input, output, len));
    });
}

/// Copies a result that did not fit into the (now larger) result buffer.
#[napi(js_name = "rustAnythingWireFlush")]
pub fn rust_anything_wire_flush() -> f64 {
    let bytes = PENDING.with(|p| std::mem::take(&mut *p.borrow_mut()));
    WIRE.with(|w| {
        let mut w = w.borrow_mut();
        let Some((_, output, _)) = w.as_mut() else {
            return -1.0;
        };
        // SAFETY: the call is synchronous; JS does not touch `output` until it returns.
        let out = unsafe { output.as_mut() };
        let n = bytes.len().min(out.len());
        out[..n].copy_from_slice(&bytes[..n]);
        n as f64
    })
}

/// Reads the argument bytes (`wLen[0]` of them), runs `f`, and writes its result; a negative
/// return is the size of a result that did not fit, kept for `rustAnythingWireFlush`.
fn wire_io(
    f: impl FnOnce(&mut wire::Reader, &mut wire::Writer) -> Result<(), String>,
) -> napi::Result<f64> {
    WIRE.with(|cell| {
        let mut guard = cell.borrow_mut();
        let Some((input, output, len)) = guard.as_mut() else {
            return Err(napi::Error::from_reason(
                "rust-anything: the wire buffers are not registered",
            ));
        };
        let len = (len.first().copied().unwrap_or(0) as usize).min(input.len());
        let mut w = wire::Writer(SCRATCH.with(|s| std::mem::take(&mut *s.borrow_mut())));
        w.0.clear();
        let result = run(|| f(&mut wire::Reader::new(&input[..len]), &mut w));
        let keep = |w: wire::Writer| SCRATCH.with(|s| *s.borrow_mut() = w.0);
        match result {
            // A result of another shape than the TS type: JS runs the call through JSON.
            Err(e) if e.reason.starts_with(wire::MISMATCH) => {
                keep(w);
                return Ok(f64::NAN);
            }
            Err(e) => {
                keep(w);
                let mut m = wire::Writer::default();
                m.string16(&e.reason);
                // SAFETY: the call is synchronous; JS does not touch `output` until it returns.
                let out = unsafe { output.as_mut() };
                if m.0.len() > out.len() {
                    return Err(e);
                }
                out[..m.0.len()].copy_from_slice(&m.0);
                return Ok(f64::INFINITY);
            }
            Ok(()) => {}
        }
        // SAFETY: the call is synchronous; JS does not touch `output` until it returns.
        let out = unsafe { output.as_mut() };
        let n = w.0.len();
        if n > out.len() {
            PENDING.with(|p| *p.borrow_mut() = w.0);
            return Ok(-(n as f64));
        }
        out[..n].copy_from_slice(&w.0);
        keep(w);
        Ok(n as f64)
    })
}

static S_NORMALIZE_ID_TOKEN_0: wire::Schema = wire::Schema::Dyn;
static S_NORMALIZE_ID_TOKEN_OUT: wire::Schema = wire::Schema::Dyn;

/// `normalizeIdToken` over the binary wire.
#[napi(js_name = "normalizeIdTokenWire")]
pub fn normalize_id_token_wire() -> napi::Result<f64> {
    wire_io(|r, w| {
        let value: serde_json::Value = wire::read_value(r, &S_NORMALIZE_ID_TOKEN_0)?;
        let out = &port::normalize_id_token(value)?;
        wire::write_value(w, out, &S_NORMALIZE_ID_TOKEN_OUT)?;
        Ok(())
    })
}

static S_NORMALIZE_BILINGUAL_TOKEN_0: wire::Schema = wire::Schema::Dyn;
static S_NORMALIZE_BILINGUAL_TOKEN_OUT: wire::Schema = wire::Schema::Dyn;

/// `normalizeBilingualToken` over the binary wire.
#[napi(js_name = "normalizeBilingualTokenWire")]
pub fn normalize_bilingual_token_wire() -> napi::Result<f64> {
    wire_io(|r, w| {
        let value: serde_json::Value = wire::read_value(r, &S_NORMALIZE_BILINGUAL_TOKEN_0)?;
        let out = &port::normalize_bilingual_token(value)?;
        wire::write_value(w, out, &S_NORMALIZE_BILINGUAL_TOKEN_OUT)?;
        Ok(())
    })
}

static S_IS_PCL_DISABLED_MOD_NAME_0: wire::Schema = wire::Schema::Dyn;
static S_IS_PCL_DISABLED_MOD_NAME_OUT: wire::Schema = wire::Schema::Dyn;

/// `isPclDisabledModName` over the binary wire.
#[napi(js_name = "isPclDisabledModNameWire")]
pub fn is_pcl_disabled_mod_name_wire() -> napi::Result<f64> {
    wire_io(|r, w| {
        let name: serde_json::Value = wire::read_value(r, &S_IS_PCL_DISABLED_MOD_NAME_0)?;
        let out = &port::is_pcl_disabled_mod_name(name)?;
        wire::write_value(w, out, &S_IS_PCL_DISABLED_MOD_NAME_OUT)?;
        Ok(())
    })
}

static S_RESTORE_PCL_DISABLED_MOD_NAME_0: wire::Schema = wire::Schema::Dyn;
static S_RESTORE_PCL_DISABLED_MOD_NAME_OUT: wire::Schema = wire::Schema::Dyn;

/// `restorePclDisabledModName` over the binary wire.
#[napi(js_name = "restorePclDisabledModNameWire")]
pub fn restore_pcl_disabled_mod_name_wire() -> napi::Result<f64> {
    wire_io(|r, w| {
        let name: serde_json::Value = wire::read_value(r, &S_RESTORE_PCL_DISABLED_MOD_NAME_0)?;
        let out = &port::restore_pcl_disabled_mod_name(name)?;
        wire::write_value(w, out, &S_RESTORE_PCL_DISABLED_MOD_NAME_OUT)?;
        Ok(())
    })
}

static S_SANITIZE_OPTION_TWEAK_0: wire::Schema = wire::Schema::Dyn;
static S_SANITIZE_OPTION_TWEAK_1: wire::Schema = wire::Schema::Dyn;
static S_SANITIZE_OPTION_TWEAK_OUT: wire::Schema = wire::Schema::Dyn;

/// `sanitizeOptionTweak` over the binary wire.
#[napi(js_name = "sanitizeOptionTweakWire")]
pub fn sanitize_option_tweak_wire() -> napi::Result<f64> {
    wire_io(|r, w| {
        let key: serde_json::Value = wire::read_value(r, &S_SANITIZE_OPTION_TWEAK_0)?;
        let raw_value: serde_json::Value = wire::read_value(r, &S_SANITIZE_OPTION_TWEAK_1)?;
        let out = &port::sanitize_option_tweak(key, raw_value)?;
        wire::write_value(w, out, &S_SANITIZE_OPTION_TWEAK_OUT)?;
        Ok(())
    })
}

static S_PARSE_OPTIONS_TXT_0: wire::Schema = wire::Schema::Dyn;
static S_PARSE_OPTIONS_TXT_OUT: wire::Schema = wire::Schema::Dyn;

/// `parseOptionsTxt` over the binary wire.
#[napi(js_name = "parseOptionsTxtWire")]
pub fn parse_options_txt_wire() -> napi::Result<f64> {
    wire_io(|r, w| {
        let content: serde_json::Value = wire::read_value(r, &S_PARSE_OPTIONS_TXT_0)?;
        let out = &port::parse_options_txt(content)?;
        wire::write_value(w, out, &S_PARSE_OPTIONS_TXT_OUT)?;
        Ok(())
    })
}

static S_APPLY_OPTIONS_TXT_UPDATES_0: wire::Schema = wire::Schema::Dyn;
static S_APPLY_OPTIONS_TXT_UPDATES_1: wire::Schema = wire::Schema::Dyn;
static S_APPLY_OPTIONS_TXT_UPDATES_OUT: wire::Schema = wire::Schema::Dyn;

/// `applyOptionsTxtUpdates` over the binary wire.
#[napi(js_name = "applyOptionsTxtUpdatesWire")]
pub fn apply_options_txt_updates_wire() -> napi::Result<f64> {
    wire_io(|r, w| {
        let content: serde_json::Value = wire::read_value(r, &S_APPLY_OPTIONS_TXT_UPDATES_0)?;
        let updates: serde_json::Value = wire::read_value(r, &S_APPLY_OPTIONS_TXT_UPDATES_1)?;
        let out = &port::apply_options_txt_updates(content, updates)?;
        wire::write_value(w, out, &S_APPLY_OPTIONS_TXT_UPDATES_OUT)?;
        Ok(())
    })
}

static S_PARSE_MC_VERSION_PARTS_0: wire::Schema = wire::Schema::Dyn;
static S_PARSE_MC_VERSION_PARTS_OUT: wire::Schema = wire::Schema::Dyn;

/// `parseMcVersionParts` over the binary wire.
#[napi(js_name = "parseMcVersionPartsWire")]
pub fn parse_mc_version_parts_wire() -> napi::Result<f64> {
    wire_io(|r, w| {
        let mc_version: serde_json::Value = wire::read_value(r, &S_PARSE_MC_VERSION_PARTS_0)?;
        let out = &port::parse_mc_version_parts(mc_version)?;
        wire::write_value(w, out, &S_PARSE_MC_VERSION_PARTS_OUT)?;
        Ok(())
    })
}

static S_RESOLVE_LOADER_KEY_0: wire::Schema = wire::Schema::Dyn;
static S_RESOLVE_LOADER_KEY_OUT: wire::Schema = wire::Schema::Dyn;

/// `resolveLoaderKey` over the binary wire.
#[napi(js_name = "resolveLoaderKeyWire")]
pub fn resolve_loader_key_wire() -> napi::Result<f64> {
    wire_io(|r, w| {
        let target: serde_json::Value = wire::read_value(r, &S_RESOLVE_LOADER_KEY_0)?;
        let out = &port::resolve_loader_key(target)?;
        wire::write_value(w, out, &S_RESOLVE_LOADER_KEY_OUT)?;
        Ok(())
    })
}

static S_RESOLVE_DEPENDENCY_SLUG_0: wire::Schema = wire::Schema::Dyn;
static S_RESOLVE_DEPENDENCY_SLUG_OUT: wire::Schema = wire::Schema::Dyn;

/// `resolveDependencySlug` over the binary wire.
#[napi(js_name = "resolveDependencySlugWire")]
pub fn resolve_dependency_slug_wire() -> napi::Result<f64> {
    wire_io(|r, w| {
        let mod_id: serde_json::Value = wire::read_value(r, &S_RESOLVE_DEPENDENCY_SLUG_0)?;
        let loader: Option<String> = r.opt_js(|r| r.string16())?;
        let out = &port::resolve_dependency_slug(mod_id, loader)?;
        wire::write_value(w, out, &S_RESOLVE_DEPENDENCY_SLUG_OUT)?;
        Ok(())
    })
}
