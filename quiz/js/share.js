// Public results contain only the selected type codes, not answer history or preferences.
export function buildResultURL(pageURL, selfCode, idealCode = null) {
  const valid = /^[FG][TI][CB][RP]$/;
  if (!valid.test(selfCode) || (idealCode !== null && !valid.test(idealCode))) {
    throw new Error('Invalid personality code');
  }
  const url = new URL('../result/' + selfCode + '/', pageURL);
  if (idealCode) url.searchParams.set('ideal', idealCode);
  return url.href;
}
export function isLocalURL(value) {
  const { protocol, hostname } = new URL(value);
  return !['http:', 'https:'].includes(protocol) ||
    /^(localhost|127\.|0\.0\.0\.0$|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|169\.254\.|\[::1\]$|\[f[cd][0-9a-f]{2}:|\[fe[89ab][0-9a-f]:)/i.test(hostname) ||
    /\.(local|localhost|test|invalid)$/i.test(hostname);
}
export function socialShareURL(platform, resultURL, text) {
  if (isLocalURL(resultURL)) throw new Error('A public result URL is required');
  const urls = {
    line: 'https://social-plugins.line.me/lineit/share',
    threads: 'https://www.threads.com/intent/post',
  };
  if (!Object.hasOwn(urls, platform)) throw new Error('Unknown sharing platform');
  const share = new URL(urls[platform]);
  share.searchParams.set('url', resultURL);
  share.searchParams.set('text', text);
  return share.href;
}
