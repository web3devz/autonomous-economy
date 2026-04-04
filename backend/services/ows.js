import { execFile } from 'child_process';
import { promisify } from 'util';
import { createRequire } from 'module';

const execFileAsync = promisify(execFile);
const OWS_CMD = process.env.OWS_BIN || 'ows';
const require = createRequire(import.meta.url);

let owsCore = null;
try {
  owsCore = require('@open-wallet-standard/core');
} catch {
  // SDK is optional at runtime; CLI fallback remains available.
}

export function owsEnabled() {
  return process.env.USE_OWS === 'true';
}

async function runOws(args) {
  const { stdout } = await execFileAsync(OWS_CMD, args, { timeout: 30000 });
  return stdout?.trim() || '';
}

function hasSdk() {
  return Boolean(owsCore?.createWallet && owsCore?.listWallets && owsCore?.signMessage);
}

function walletExists(walletName) {
  const wallets = owsCore.listWallets();
  return wallets.some((w) => w.name === walletName || w.id === walletName);
}

export async function checkOwsStatus() {
  if (!owsEnabled()) return { enabled: false };

  if (hasSdk()) {
    try {
      const wallets = owsCore.listWallets();
      return {
        enabled: true,
        ok: true,
        mode: 'sdk',
        wallet_count: wallets.length
      };
    } catch (e) {
      return { enabled: true, ok: false, mode: 'sdk', error: e.message };
    }
  }

  try {
    const out = await runOws(['wallet', 'list']);
    return { enabled: true, ok: true, output: out, mode: 'cli' };
  } catch (e) {
    return { enabled: true, ok: false, mode: 'unavailable', error: e.message };
  }
}

export async function ensureOwsWallet(walletName) {
  if (!owsEnabled()) return { mode: 'simulated' };

  if (hasSdk()) {
    if (!walletExists(walletName)) {
      owsCore.createWallet(walletName);
    }
    return { mode: 'sdk', walletName };
  }

  await runOws(['wallet', 'create', '--name', walletName]).catch(() => {});
  const info = await runOws(['wallet', 'list']);
  return { mode: 'cli', walletName, info };
}

export async function signPaymentProof({ walletName, payload }) {
  if (!owsEnabled()) {
    return { mode: 'simulated', signature: `SIM_SIG_${Buffer.from(payload).toString('base64').slice(0, 24)}` };
  }

  if (hasSdk()) {
    try {
      if (!walletExists(walletName)) {
        owsCore.createWallet(walletName);
      }
      const result = owsCore.signMessage(walletName, process.env.OWS_CHAIN || 'evm', payload);
      return { mode: 'ows', signature: result.signature };
    } catch (e) {
      // Keep the system running even if strict signing cannot be performed.
      return {
        mode: 'simulated-fallback',
        signature: `SIM_SIG_${Buffer.from(payload).toString('base64').slice(0, 24)}`,
        error: e.message
      };
    }
  }

  try {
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
  } catch (e) {
    return {
      mode: 'simulated-fallback',
      signature: `SIM_SIG_${Buffer.from(payload).toString('base64').slice(0, 24)}`,
      error: e.message
    };
  }
}
