// ESM consumers get the CommonJS `module.exports` class as the default import.
import b2CloudStorage from '../../index.js';

const b2 = new b2CloudStorage({ auth: { accountId: 'id', applicationKey: 'key' } });
export const options: b2CloudStorage.Options = { auth: b2.auth };
