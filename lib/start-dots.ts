// Start dot positions as fractions of glyph bounding box [x, y]
// Arrow direction in degrees (0=right, 90=down, 180=left, 270=up)
export interface StartDot {
  x: number; y: number; angle: number;
}

const upper: Record<string, StartDot> = {
  'А': {x:0.15,y:0.95,angle:315}, 'Б': {x:0.85,y:0.1,angle:180},
  'В': {x:0.15,y:0.1,angle:90}, 'Г': {x:0.15,y:0.1,angle:0},
  'Д': {x:0.3,y:0.1,angle:90}, 'Е': {x:0.7,y:0.3,angle:135},
  'Ё': {x:0.7,y:0.3,angle:135}, 'Ж': {x:0.5,y:0.1,angle:90},
  'З': {x:0.6,y:0.15,angle:135}, 'И': {x:0.15,y:0.95,angle:315},
  'Й': {x:0.15,y:0.95,angle:315}, 'К': {x:0.15,y:0.1,angle:90},
  'Л': {x:0.15,y:0.95,angle:315}, 'М': {x:0.15,y:0.95,angle:315},
  'Н': {x:0.15,y:0.1,angle:90}, 'О': {x:0.7,y:0.1,angle:180},
  'П': {x:0.15,y:0.1,angle:90}, 'Р': {x:0.15,y:0.1,angle:90},
  'С': {x:0.75,y:0.15,angle:180}, 'Т': {x:0.15,y:0.1,angle:0},
  'У': {x:0.15,y:0.1,angle:45}, 'Ф': {x:0.5,y:0.1,angle:90},
  'Х': {x:0.2,y:0.1,angle:120}, 'Ц': {x:0.15,y:0.1,angle:90},
  'Ч': {x:0.15,y:0.15,angle:90}, 'Ш': {x:0.1,y:0.1,angle:90},
  'Щ': {x:0.1,y:0.1,angle:90}, 'Ъ': {x:0.15,y:0.1,angle:0},
  'Ы': {x:0.15,y:0.1,angle:90}, 'Ь': {x:0.15,y:0.1,angle:90},
  'Э': {x:0.3,y:0.15,angle:45}, 'Ю': {x:0.15,y:0.1,angle:90},
  'Я': {x:0.85,y:0.1,angle:180},
};

const lower: Record<string, StartDot> = {
  'а': {x:0.75,y:0.15,angle:180}, 'б': {x:0.5,y:0.1,angle:180},
  'в': {x:0.15,y:0.95,angle:315}, 'г': {x:0.15,y:0.15,angle:0},
  'д': {x:0.75,y:0.15,angle:180}, 'е': {x:0.7,y:0.45,angle:135},
  'ё': {x:0.7,y:0.45,angle:135}, 'ж': {x:0.5,y:0.1,angle:90},
  'з': {x:0.5,y:0.1,angle:120}, 'и': {x:0.15,y:0.15,angle:90},
  'й': {x:0.15,y:0.15,angle:90}, 'к': {x:0.15,y:0.15,angle:90},
  'л': {x:0.15,y:0.95,angle:315}, 'м': {x:0.15,y:0.95,angle:315},
  'н': {x:0.15,y:0.15,angle:90}, 'о': {x:0.7,y:0.15,angle:180},
  'п': {x:0.15,y:0.15,angle:90}, 'р': {x:0.15,y:0.15,angle:90},
  'с': {x:0.75,y:0.15,angle:180}, 'т': {x:0.15,y:0.15,angle:0},
  'у': {x:0.15,y:0.15,angle:45}, 'ф': {x:0.5,y:0.15,angle:90},
  'х': {x:0.2,y:0.15,angle:120}, 'ц': {x:0.15,y:0.15,angle:90},
  'ч': {x:0.15,y:0.15,angle:90}, 'ш': {x:0.1,y:0.15,angle:90},
  'щ': {x:0.1,y:0.15,angle:90}, 'ъ': {x:0.15,y:0.15,angle:0},
  'ы': {x:0.15,y:0.15,angle:90}, 'ь': {x:0.15,y:0.15,angle:90},
  'э': {x:0.3,y:0.15,angle:45}, 'ю': {x:0.15,y:0.15,angle:90},
  'я': {x:0.85,y:0.15,angle:180},
};

export function getStartDot(letter: string): StartDot {
  return upper[letter] ?? lower[letter] ?? { x: 0.15, y: 0.15, angle: 90 };
}

export function getStartDotForSyllable(syllable: string): StartDot {
  const firstLetter = syllable?.[0] ?? 'а';
  return getStartDot(firstLetter);
}
