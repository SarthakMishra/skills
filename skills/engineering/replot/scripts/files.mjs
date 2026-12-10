import { createHash, randomUUID } from 'node:crypto';
import {
  closeSync,
  existsSync,
  fsyncSync,
  mkdirSync,
  openSync,
  readFileSync,
  realpathSync,
  renameSync,
  statSync,
  unlinkSync,
  writeFileSync,
} from 'node:fs';
import { dirname, isAbsolute, join, relative, resolve, sep } from 'node:path';

export function hash(body) {
  return createHash('sha256').update(body).digest('hex');
}

export function json(value) {
  return `${JSON.stringify(value, null, 2)}\n`;
}

export function resolveLocal(root, path) {
  if (typeof path !== 'string' || !path.trim() || isAbsolute(path))
    throw new Error('Record paths must be relative to the inquiry directory');
  const actual = resolve(root, path);
  const local = relative(root, actual);
  if (
    !local ||
    local === '..' ||
    local.startsWith(`..${sep}`) ||
    isAbsolute(local)
  )
    throw new Error(`Path is outside the inquiry: ${path}`);
  return { actual, local: local.split(sep).join('/') };
}

export function snapshot(root, path) {
  const { actual } = resolveLocal(root, path);
  const { local } = resolveLocal(root, relative(root, realpathSync(actual)));
  if (
    !statSync(actual).isFile() ||
    local === 'runtime/control.json' ||
    local.startsWith('runtime/control.json.')
  )
    throw new Error(`Not an evidence file: ${path}`);
  const body = readFileSync(actual);
  if (body.length === 0) throw new Error(`Empty artifact: ${path}`);
  return { body, pin: { path: local, hash: hash(body) } };
}

export function writeAtomic(path, contents) {
  const temporary = `${path}.${randomUUID()}.tmp`;
  const fd = openSync(temporary, 'wx', 0o600);
  try {
    try {
      writeFileSync(fd, contents);
      fsyncSync(fd);
    } finally {
      closeSync(fd);
    }
    renameSync(temporary, path);
  } catch (error) {
    unlinkSync(temporary);
    throw error;
  }
}

export function withLock(path, operation) {
  const lock = `${path}.lock`;
  let fd;
  try {
    fd = openSync(lock, 'wx', 0o600);
  } catch (error) {
    if (error.code === 'EEXIST')
      throw new Error(
        `Control record is locked: ${lock}; check the writer before recovery`,
      );
    throw error;
  }
  try {
    writeFileSync(fd, `${process.pid}\n`);
    return operation();
  } finally {
    closeSync(fd);
    unlinkSync(lock);
  }
}

export function ledgerPath(root) {
  return join(root, 'runtime', 'control.json');
}

export function readLedger(root) {
  const path = ledgerPath(root);
  if (!existsSync(path))
    throw new Error(
      `Missing ledger: ${path}. Initialize a new inquiry explicitly or recover the existing ledger from backup.`,
    );
  requireCanonicalParent(path);
  if (realpathSync(path) !== path)
    throw new Error(`Refusing a symlinked ledger: ${path}`);
  return parseLedger(readFileSync(path, 'utf8'), path);
}

export function parseLedger(body, label) {
  const ledger = JSON.parse(body);
  if (
    ledger?.version !== 2 ||
    typeof ledger.inquiry !== 'string' ||
    !Array.isArray(ledger.events) ||
    !Array.isArray(ledger.observations) ||
    !Array.isArray(ledger.aliases)
  )
    throw new Error(`Invalid ledger: ${label}`);
  return ledger;
}

export function readObject(body, label) {
  const data = JSON.parse(body);
  if (data === null || typeof data !== 'object' || Array.isArray(data))
    throw new Error(`${label} must contain a JSON object`);
  return data;
}

export function requireCanonicalParent(path) {
  if (realpathSync(dirname(path)) !== dirname(path))
    throw new Error(`Use the canonical directory for ${path}`);
}

export function createDirectories(root, path) {
  const { local } = resolveLocal(root, path);
  let current = root;
  for (const segment of local.split('/')) {
    current = join(current, segment);
    if (!existsSync(current)) mkdirSync(current);
    if (realpathSync(current) !== current || !statSync(current).isDirectory())
      throw new Error(`Use a real directory within ${root}: ${current}`);
  }
}
