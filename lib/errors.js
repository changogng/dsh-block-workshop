/** Error helpers that keep a stable machine code alongside a user-readable message. */

export class PclBoxError extends Error {
  /**
   * @param {string} code machine-readable error code.
   * @param {string} message user-readable explanation.
   * @param {{ status?: number, details?: Record<string, unknown> }} [options]
   */
  constructor(code, message, options = {}) {
    super(message);
    this.name = 'PclBoxError';
    this.code = code;
    this.status = options.status ?? 400;
    this.details = options.details ?? {};
  }

  toJSON() {
    return { code: this.code, message: this.message, details: this.details };
  }
}

/** @param {unknown} error @returns {error is NodeJS.ErrnoException} */
export function isErrno(error) {
  return Boolean(error && typeof error === 'object' && 'code' in error);
}

/** Wraps non-domain failures without leaking stacks over HTTP. */
export function asPclBoxError(error) {
  if (error instanceof PclBoxError) return error;
  if (isErrno(error) && error.code === 'ENOENT') {
    return new PclBoxError('NOT_FOUND', '找不到请求的文件或目录。', { status: 404 });
  }
  if (isErrno(error) && (error.code === 'EACCES' || error.code === 'EPERM')) {
    return new PclBoxError('ACCESS_DENIED', '没有权限读取或写入目标文件。', { status: 403 });
  }
  const message = error instanceof Error ? error.message : String(error);
  return new PclBoxError('INTERNAL_ERROR', message || '操作失败。', { status: 500 });
}

