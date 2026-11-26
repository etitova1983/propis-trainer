export const capitalGroups: Record<string, string[]> = {
  'Овалы': ['О', 'С', 'Э'],
  'Палочки': ['Г', 'П', 'Т', 'Н', 'И', 'Й', 'Ш', 'Щ', 'Ц'],
  'Петли': ['В', 'Б', 'Д', 'З', 'У', 'Р'],
  'Крючки': ['К', 'Л', 'М', 'А', 'Я'],
  'Сложные': ['Ж', 'Ф', 'Х', 'Ч', 'Е', 'Ё', 'Ъ', 'Ь', 'Ы', 'Ю'],
};

export const lowercaseGroups: Record<string, string[]> = {
  'Овалы': ['о', 'с', 'э'],
  'Палочки': ['г', 'п', 'т', 'н', 'и', 'й', 'ш', 'щ', 'ц'],
  'Петли': ['в', 'б', 'д', 'з', 'у', 'р'],
  'Крючки': ['к', 'л', 'м', 'а', 'я'],
  'Сложные': ['ж', 'ф', 'х', 'ч', 'е', 'ё', 'ъ', 'ь', 'ы', 'ю'],
};

export const allCapitals = Object.values(capitalGroups).flat();
export const allLowercase = Object.values(lowercaseGroups).flat();

export const syllables: string[] = [
  'об','ов','ог','од','ож','ок','ол','он','ор','ос',
  'оч','оё','мл','кл','бл','вм','дл','бя','вя','ля',
  'ев','ед','её','еж','ез','ем','бы','вы','сд',
  'ъя','ья','ье','чи','бр','ве','уз','ув','уд',
  'жи','ши','ча','ща','чу','щу','чк','чн',
  'ма','мо','му','ла','ло','лу',
  'ам','ом','ум','ан','он','ун',
];

export const words: string[] = [
  'мама','дом','кот','мир','лес','сом','мак','сок','ёж','кит',
  'лиса','слон','утка','коза','волк','рыба','сова',
];

export type LevelType = 1 | 2 | 3 | 4;

export function getLevelItems(level: LevelType, uppercase: boolean): string[] {
  switch(level) {
    case 1: return uppercase ? allCapitals : allLowercase;
    case 2: return uppercase ? allCapitals : allLowercase;
    case 3: return syllables;
    case 4: return words;
  }
}

export function getLevelName(level: LevelType): string {
  switch(level) {
    case 1: return 'Крупные буквы';
    case 2: return 'Строчка';
    case 3: return 'Слоги';
    case 4: return 'Слова';
  }
}

export const descenders = new Set(['д','у','з','р','ф','щ','ц','Д','У','З','Р','Ф','Щ','Ц']);
export const ascenders = new Set(['б','Б','В','Г','Д','Е','Ё','Ж','З','И','Й','К','Л','М','Н','О','П','Р','С','Т','У','Ф','Х','Ц','Ч','Ш','Щ','Ъ','Ы','Ь','Э','Ю','Я','А']);

export function isUppercase(ch: string): boolean {
  return ch === ch?.toUpperCase() && ch !== ch?.toLowerCase();
}
