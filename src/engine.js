export const CHARSETS = { pin: '0123456789', password: 'abcdefghijklmnopqrstuvwxyz' };

export const CHARACTER_GROUPS = {
  numbers: { label: 'Angka', example: '0–9', characters: CHARSETS.pin },
  lowercase: { label: 'Huruf kecil', example: 'a–z', characters: CHARSETS.password },
  uppercase: { label: 'Huruf besar', example: 'A–Z', characters: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ' },
  symbols: { label: 'Simbol', example: '! @ # &', characters: Array.from({ length: 94 }, (_, i) => String.fromCharCode(33 + i)).filter(c => !/[a-z0-9]/i.test(c)).join('') },
};

export function buildAlphabet(groups) {
  return Object.keys(CHARACTER_GROUPS).filter(key => groups.includes(key)).map(key => CHARACTER_GROUPS[key].characters).join('');
}

export function combinationAt(index, alphabet, length) {
  let result = '';
  for (let i = 0; i < length; i++) {
    result = alphabet[index % alphabet.length] + result;
    index = Math.floor(index / alphabet.length);
  }
  return result;
}

export function validateTarget(target, mode, alphabet = CHARSETS[mode], length = target.length) {
  if (!Number.isInteger(length) || length < 1 || length > 6 || target.length < 1 || target.length > 6) return 'Gunakan 1–6 karakter agar simulasi tetap mudah diamati.';
  if (!alphabet.length) return 'Pilih minimal satu jenis karakter.';
  if (target.length !== length) return `Target harus terdiri dari ${length} karakter sesuai panjang yang dipilih.`;
  if ([...target].some(c => !alphabet.includes(c))) return mode === 'pin' ? 'PIN hanya boleh berisi angka 0–9.' : 'Target hanya boleh memakai jenis karakter yang dipilih, tanpa spasi.';
  return '';
}

export function targetPosition(target, alphabet) {
  return [...target].reduce((index, c) => index * alphabet.length + alphabet.indexOf(c), 0) + 1;
}
