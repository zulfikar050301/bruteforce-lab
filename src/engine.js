export const CHARSETS = { pin: '0123456789', password: 'abcdefghijklmnopqrstuvwxyz' };

export function combinationAt(index, alphabet, length) {
  let result = '';
  for (let i = 0; i < length; i++) {
    result = alphabet[index % alphabet.length] + result;
    index = Math.floor(index / alphabet.length);
  }
  return result;
}

export function validateTarget(target, mode) {
  const alphabet = CHARSETS[mode];
  if (target.length < 1 || target.length > 6) return 'Gunakan 1–6 karakter agar simulasi tetap mudah diamati.';
  if ([...target].some(c => !alphabet.includes(c))) return mode === 'pin' ? 'PIN hanya boleh berisi angka 0–9.' : 'Gunakan huruf kecil a–z tanpa spasi.';
  return '';
}

export function targetPosition(target, alphabet) {
  return [...target].reduce((index, c) => index * alphabet.length + alphabet.indexOf(c), 0) + 1;
}
