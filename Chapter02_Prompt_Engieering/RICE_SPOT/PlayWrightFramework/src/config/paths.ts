import { resolve } from 'node:path';

export const FRAMEWORK_ROOT = resolve(__dirname, '../..');
export const AUTH_STATE_PATH = resolve(FRAMEWORK_ROOT, 'playwright/.auth/user.json');
