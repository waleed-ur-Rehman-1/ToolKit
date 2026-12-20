import { Router } from 'express';
import dnsPromises from 'node:dns/promises';
import tls from 'node:tls';

const router = Router();

async function fetchChain(start) {
  let current = start;
  const chain = [];
  let lastRes = null;

  for (let i = 0; i < 6; i++) {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), 7000);
    try {
      const r = await fetch(current, {
        redirect: 'manual',
        signal: ctrl.signal,
        headers: { 'user-agent': 'Mozilla/5.0 (compatible; NonaFileScanner/1.0)' },
      });
      clearTimeout(t);
      chain.push({ url: current, status: r.status });
      lastRes = r;
      const loc = r.headers.get('location');
      if (loc && r.status >= 300 && r.status < 400) {
        current = new URL(loc, current).toString();
        continue;
      }
      break;
    } catch (e) {
      clearTimeout(t);
      chain.push({ url: current, status: 0, error: e.message });
      break;
    }
  }

  return { chain, finalUrl: current, res: lastRes };
}

function getTls(host) {
  return new Promise((resolve) => {
    const socket = tls.connect(
      { host, port: 443, servername: host, timeout: 5000 },
      () => {
        try {
          const cert = socket.getPeerCertificate();
          const validTo = new Date(cert.valid_to);
          resolve({
            subject: cert.subject?.CN || '',
            issuer: cert.issuer?.O || cert.issuer?.CN || '',
            validTo: cert.valid_to,
            daysLeft: Math.round((validTo - Date.now()) / 86400000),
          });
        } catch {
          resolve(null);
        }
        socket.end();
      }
    );
    socket.on('error', () => resolve(null));
    socket.on('timeout', () => {
      socket.destroy();
      resolve(null);
    });
  });
}

router.post('/redirect', async (req, res, next) => {
  try {
    const { url } = req.body || {};
    if (!url) return res.status(400).json({ message: 'url required' });
    let target = url;
    if (!/^https?:\/\//i.test(target)) target = 'https://' + target;
    const { chain, finalUrl } = await fetchChain(target);
    const status = chain.length ? chain[chain.length - 1].status : 0;
    res.json({ finalUrl, status, chain });
  } catch (e) {
    next(e);
  }
});

router.post('/scan', async (req, res, next) => {
  try {
    let { url } = req.body || {};
    if (!url) return res.status(400).json({ message: 'url required' });
    if (!/^https?:\/\//i.test(url)) url = 'https://' + url;

    let parsed;
    try {
      parsed = new URL(url);
    } catch {
      return res.status(400).json({ message: 'Invalid URL' });
    }

    const { chain, finalUrl, res: lastRes } = await fetchChain(url);
    const headers = lastRes ? Object.fromEntries(lastRes.headers.entries()) : {};

    const securityKeys = [
      'strict-transport-security',
      'content-security-policy',
      'x-frame-options',
      'x-content-type-options',
      'referrer-policy',
    ];
    const security = {};
    securityKeys.forEach((k) => {
      security[k] = Boolean(headers[k]);
    });

    let dns = null;
    try {
      const host = new URL(finalUrl).hostname;
      dns = {
        a: await dnsPromises.resolve4(host).catch(() => []),
        aaaa: await dnsPromises.resolve6(host).catch(() => []),
      };
    } catch {}

    let tlsInfo = null;
    if (finalUrl.startsWith('https')) {
      try {
        tlsInfo = await getTls(new URL(finalUrl).hostname);
      } catch {}
    }

    const flags = [];
    let score = 100;

    if (!finalUrl.startsWith('https')) {
      flags.push('Site does not use HTTPS');
      score -= 30;
    }
    securityKeys.forEach((k) => {
      if (!security[k]) {
        flags.push('Missing header: ' + k);
        score -= 7;
      }
    });
    if (tlsInfo && typeof tlsInfo.daysLeft === 'number' && tlsInfo.daysLeft < 14) {
      flags.push('TLS certificate expires in ' + tlsInfo.daysLeft + ' days');
      score -= 10;
    }
    const status = chain.length ? chain[chain.length - 1].status : 0;
    if (status >= 400) {
      flags.push('Final response status ' + status);
      score -= 15;
    }

    res.json({
      url,
      finalUrl,
      status,
      chain,
      security,
      dns,
      tls: tlsInfo,
      flags,
      score: Math.max(0, score),
    });
  } catch (e) {
    next(e);
  }
});

export default router;