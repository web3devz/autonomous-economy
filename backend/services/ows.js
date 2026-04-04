import { execFile } from 'child_process';
import { promisify } from 'util';

const execFileAsync = promisify(execFile);
const OWS_CMD = process.env.OWS_BIN || 'ows';

export function owsEnabled() {
  return process.env.USE_OWS === 'true';
}

async function runOws(args) {
  const { stdout } = await execFileAsync(OWS_CMD, args, { timeout: 30000 });
  return stdout?.trim() || '';
}

export async function checkOwsStatus() {
  if (!owsEnabled()) return { enabled: false };
  try {
    const out = await runOws(['wallet', 'list']);
    return { enabled: true, ok: true, output: out, mode: 'strict-ows' };
  } catch (e) {
    return { enabled: true, ok: false, mode: 'strict-ows', error: e.message };
  }
}

export async function ensureOwsWallet(walletName) {
  if (!owsEnabled()) return { mode: 'simulated' };
  await runOws(['wallet', 'create', '--name', walletName]).catch(() => {});
  const info = await runOws(['wallet', 'list']);
  return { mode: 'ows', walletName, info };
}

export async function signPaymentProof({ walletName, payload }) {
  if (!owsEnabled()) {
    return { mode: 'simulated', signature: `SIM_SIG_${Buffer.from(payload).toString('base64').slice(0, 24)}` };
  }

  const out = await runOws([
    'sign',
    'message',
    '--wallet',
    walletName,
    '--chain',
    process.env.OWS_CHAIN || 'evm',
    '--message',
    payload
  ]);

  return { mode: 'ows', signature: out };
}
