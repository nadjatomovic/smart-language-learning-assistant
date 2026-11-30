import os from 'node:os';
import path from 'node:path';
export const PIPE = process.platform === 'win32' ? '\\\\.\\pipe\\slla-progress-v7' : path.join(os.tmpdir(), `slla-progress-v7-${process.getuid()}.sock`);
