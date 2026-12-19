//! JS bindings for `lib/zip.js`: generated from the signatures in `port.rs` by rust-anything.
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

/// `crc32`.
#[napi(js_name = "crc32")]
pub fn crc32(data: String) -> napi::Result<String> {
    crate::run(move || {
        let data = crate::js::from_json(&data)?;
        let out = port::crc32(data)?;
        crate::js::to_json(&out)
    })
}

/// `listZipEntries`.
#[napi(js_name = "listZipEntries")]
pub fn list_zip_entries(buffer: String) -> napi::Result<String> {
    crate::run(move || {
        let buffer = crate::js::from_json(&buffer)?;
        let out = port::list_zip_entries(buffer)?;
        crate::js::to_json(&out)
    })
}

/// `validateZipLimits`.
#[napi(js_name = "validateZipLimits")]
pub fn validate_zip_limits(entries: String, options: String) -> napi::Result<String> {
    crate::run(move || {
        let entries = crate::js::from_json(&entries)?;
        let options = crate::js::from_json(&options)?;
        let out = port::validate_zip_limits(entries, options)?;
        crate::js::to_json(&out)
    })
}

/// `readZipEntry`.
#[napi(js_name = "readZipEntry")]
pub fn read_zip_entry(buffer: String, entry: String, options: String) -> napi::Result<String> {
    crate::run(move || {
        let buffer = crate::js::from_json(&buffer)?;
        let entry = crate::js::from_json(&entry)?;
        let options = crate::js::from_json(&options)?;
        let out = port::read_zip_entry(buffer, entry, options)?;
        crate::js::to_json(&out)
    })
}

/// `findWorldRoot`.
#[napi(js_name = "findWorldRoot")]
pub fn find_world_root(entries: String) -> napi::Result<String> {
    crate::run(move || {
        let entries = crate::js::from_json(&entries)?;
        let out = port::find_world_root(entries)?;
        crate::js::to_json(&out)
    })
}

/// `buildZip`.
#[napi(js_name = "buildZip")]
pub fn build_zip(inputs: String) -> napi::Result<String> {
    crate::run(move || {
        let inputs = crate::js::from_json(&inputs)?;
        let out = port::build_zip(inputs)?;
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

static S_CRC32_0: wire::Schema = wire::Schema::Dyn;
static S_CRC32_OUT: wire::Schema = wire::Schema::Dyn;

/// `crc32` over the binary wire.
#[napi(js_name = "crc32Wire")]
pub fn crc32_wire() -> napi::Result<f64> {
    wire_io(|r, w| {
        let data: serde_json::Value = wire::read_value(r, &S_CRC32_0)?;
        let out = &port::crc32(data)?;
        wire::write_value(w, out, &S_CRC32_OUT)?;
        Ok(())
    })
}

static S_LIST_ZIP_ENTRIES_0: wire::Schema = wire::Schema::Dyn;
static S_LIST_ZIP_ENTRIES_OUT: wire::Schema = wire::Schema::Dyn;

/// `listZipEntries` over the binary wire.
#[napi(js_name = "listZipEntriesWire")]
pub fn list_zip_entries_wire() -> napi::Result<f64> {
    wire_io(|r, w| {
        let buffer: serde_json::Value = wire::read_value(r, &S_LIST_ZIP_ENTRIES_0)?;
        let out = &port::list_zip_entries(buffer)?;
        wire::write_value(w, out, &S_LIST_ZIP_ENTRIES_OUT)?;
        Ok(())
    })
}

static S_VALIDATE_ZIP_LIMITS_0: wire::Schema = wire::Schema::Dyn;
static S_VALIDATE_ZIP_LIMITS_OUT: wire::Schema = wire::Schema::Dyn;

/// `validateZipLimits` over the binary wire.
#[napi(js_name = "validateZipLimitsWire")]
pub fn validate_zip_limits_wire() -> napi::Result<f64> {
    wire_io(|r, w| {
        let entries: serde_json::Value = wire::read_value(r, &S_VALIDATE_ZIP_LIMITS_0)?;
        let options: Option<serde_json::Value> = wire::read_dyn_opt(r)?;
        let out = &port::validate_zip_limits(entries, options)?;
        wire::write_value(w, out, &S_VALIDATE_ZIP_LIMITS_OUT)?;
        Ok(())
    })
}

static S_READ_ZIP_ENTRY_0: wire::Schema = wire::Schema::Dyn;
static S_READ_ZIP_ENTRY_1: wire::Schema = wire::Schema::Dyn;
static S_READ_ZIP_ENTRY_OUT: wire::Schema = wire::Schema::Dyn;

/// `readZipEntry` over the binary wire.
#[napi(js_name = "readZipEntryWire")]
pub fn read_zip_entry_wire() -> napi::Result<f64> {
    wire_io(|r, w| {
        let buffer: serde_json::Value = wire::read_value(r, &S_READ_ZIP_ENTRY_0)?;
        let entry: serde_json::Value = wire::read_value(r, &S_READ_ZIP_ENTRY_1)?;
        let options: Option<serde_json::Value> = wire::read_dyn_opt(r)?;
        let out = &port::read_zip_entry(buffer, entry, options)?;
        wire::write_value(w, out, &S_READ_ZIP_ENTRY_OUT)?;
        Ok(())
    })
}

static S_FIND_WORLD_ROOT_0: wire::Schema = wire::Schema::Dyn;
static S_FIND_WORLD_ROOT_OUT: wire::Schema = wire::Schema::Dyn;

/// `findWorldRoot` over the binary wire.
#[napi(js_name = "findWorldRootWire")]
pub fn find_world_root_wire() -> napi::Result<f64> {
    wire_io(|r, w| {
        let entries: serde_json::Value = wire::read_value(r, &S_FIND_WORLD_ROOT_0)?;
        let out = &port::find_world_root(entries)?;
        wire::write_value(w, out, &S_FIND_WORLD_ROOT_OUT)?;
        Ok(())
    })
}

static S_BUILD_ZIP_0: wire::Schema = wire::Schema::Dyn;
static S_BUILD_ZIP_OUT: wire::Schema = wire::Schema::Dyn;

/// `buildZip` over the binary wire.
#[napi(js_name = "buildZipWire")]
pub fn build_zip_wire() -> napi::Result<f64> {
    wire_io(|r, w| {
        let inputs: serde_json::Value = wire::read_value(r, &S_BUILD_ZIP_0)?;
        let out = &port::build_zip(inputs)?;
        wire::write_value(w, out, &S_BUILD_ZIP_OUT)?;
        Ok(())
    })
}
