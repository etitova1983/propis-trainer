export interface Animal {
  id: string;
  name: string;
  bodyColor: string;
  earColor: string;
  noseColor: string;
  type: 'cat'|'bunny'|'bear'|'fox'|'puppy'|'owl'|'elephant'|'penguin'|'piglet'|'panda';
}

export const animals: Animal[] = [
  { id: 'cat', name: 'Котик', bodyColor: '#FFD5A0', earColor: '#FFB347', noseColor: '#FF9999', type: 'cat' },
  { id: 'bunny', name: 'Зайчик', bodyColor: '#D5E8F7', earColor: '#B4D6F0', noseColor: '#FFB0C0', type: 'bunny' },
  { id: 'bear', name: 'Мишка', bodyColor: '#D4B896', earColor: '#C4A67D', noseColor: '#8B6C5C', type: 'bear' },
  { id: 'fox', name: 'Лисичка', bodyColor: '#FFD0A0', earColor: '#FF9955', noseColor: '#333', type: 'fox' },
  { id: 'puppy', name: 'Щенок', bodyColor: '#E8D5C0', earColor: '#C4A77D', noseColor: '#333', type: 'puppy' },
  { id: 'owl', name: 'Совёнок', bodyColor: '#C8B8A8', earColor: '#A09080', noseColor: '#F2B138', type: 'owl' },
  { id: 'elephant', name: 'Слонёнок', bodyColor: '#B8C8D8', earColor: '#98B0C8', noseColor: '#90A0B0', type: 'elephant' },
  { id: 'penguin', name: 'Пингвин', bodyColor: '#36454F', earColor: '#2D3A44', noseColor: '#F2B138', type: 'penguin' },
  { id: 'piglet', name: 'Поросёнок', bodyColor: '#FFD0D0', earColor: '#FFB0B8', noseColor: '#FF9090', type: 'piglet' },
  { id: 'panda', name: 'Панда', bodyColor: '#F5F5F5', earColor: '#333', noseColor: '#333', type: 'panda' },
];

export function getAnimalForIndex(index: number): Animal {
  return animals[index % animals.length] ?? animals[0];
}
