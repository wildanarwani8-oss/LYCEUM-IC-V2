import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const waitCell = new Int32Array(new SharedArrayBuffer(4));

/** Cross-process lock. A crashed owner leaves a lock; timeout fails closed. */
export function withFileLock<T>(resourcePath: string, operation: () => T, timeoutMs = 10_000): T {
  fs.mkdirSync(path.dirname(resourcePath), { recursive: true });
  const lockPath = `${resourcePath}.lock`;
  const owner = `${process.pid}:${crypto.randomUUID()}`;
  const deadline = Date.now() + timeoutMs;
  let descriptor: number | undefined;
  while (descriptor === undefined) {
    let createdLock = false;
    try {
      descriptor = fs.openSync(lockPath, 'wx', 0o600);
      createdLock = true;
      fs.writeFileSync(descriptor, owner, 'utf8');
      fs.fsyncSync(descriptor);
    } catch (error) {
      if (descriptor !== undefined) {
        try { fs.closeSync(descriptor); } catch { /* best effort */ }
        descriptor = undefined;
      }
      if (createdLock) {
        try { fs.unlinkSync(lockPath); } catch { /* best effort cleanup of our failed acquisition */ }
        throw error;
      }
      if ((error as NodeJS.ErrnoException).code !== 'EEXIST') throw error;
      if (Date.now() >= deadline) throw new Error(`Timed out waiting for storage lock: ${path.basename(resourcePath)}`);
      Atomics.wait(waitCell, 0, 0, 20);
    }
  }
  try {
    return operation();
  } finally {
    try { fs.closeSync(descriptor); } catch { /* best effort */ }
    try {
      if (fs.readFileSync(lockPath, 'utf8') === owner) fs.unlinkSync(lockPath);
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error;
    }
  }
}

/** Durable same-directory replace with a unique staging name. */
export function atomicWriteFile(targetPath: string, content: string | Buffer, mode = 0o600): void {
  fs.mkdirSync(path.dirname(targetPath), { recursive: true });
  const temporaryPath = `${targetPath}.${process.pid}.${crypto.randomUUID()}.tmp`;
  let descriptor: number | undefined;
  try {
    descriptor = fs.openSync(temporaryPath, 'wx', mode);
    fs.writeFileSync(descriptor, content);
    fs.fsyncSync(descriptor);
    fs.closeSync(descriptor);
    descriptor = undefined;
    fs.renameSync(temporaryPath, targetPath);
    try {
      const directory = fs.openSync(path.dirname(targetPath), 'r');
      try { fs.fsyncSync(directory); } finally { fs.closeSync(directory); }
    } catch (error) {
      const code = (error as NodeJS.ErrnoException).code;
      if (!['EINVAL', 'ENOTSUP', 'EOPNOTSUPP', 'EBADF', 'EPERM'].includes(code ?? '')) throw error;
    }
  } catch (error) {
    if (descriptor !== undefined) {
      try { fs.closeSync(descriptor); } catch { /* best effort */ }
    }
    try { fs.unlinkSync(temporaryPath); } catch { /* best effort */ }
    throw error;
  }
}
