export const DEFAULT_SCENARIOS = [
  {
    id: 's1', name: 'Тревога разлуки', on: true, locked: false, verified: true,
    trigger: 'Пульс > 110 (30 с) + лай ≥ 4/мин',
    escalate: true,
    steps: [
      { kind: 'sound', name: 'Звуки «Тихий дом»', on: true, dur: 8 },
      { kind: 'voice', name: 'Голос «Тихо»', on: true, dur: 5 },
      { kind: 'treat', name: 'Лакомство 1 шт', on: true, dur: 3 }
    ]
  },
  {
    id: 's2', name: 'Громкий шум за окном', on: true, locked: false, verified: true,
    trigger: 'Микрофон > 75 дБ + скачок пульса +20',
    escalate: true,
    steps: [
      { kind: 'voice', name: 'Голос «Хорошо»', on: true, dur: 5 },
      { kind: 'sound', name: 'Белый шум 60 с', on: true, dur: 8 }
    ]
  },
  {
    id: 's3', name: 'Скука и деструктивность', on: true, locked: false, verified: true,
    trigger: 'Низкая активность + скуление',
    escalate: false,
    steps: [
      { kind: 'sound', name: 'Игровая музыка', on: true, dur: 8 },
      { kind: 'voice', name: 'Голос «Место»', on: true, dur: 5 },
      { kind: 'treat', name: 'Лакомство 1 шт', on: true, dur: 3 }
    ]
  },
  {
    id: 's4', name: 'Ночная тишина', on: true, locked: false, verified: true,
    trigger: '23:00–07:00, любой эпизод лая',
    escalate: false,
    steps: [{ kind: 'sound', name: 'Мягкие звуки', on: true, dur: 8 }]
  },
  {
    id: 's5', name: 'Салюты и гроза', on: false, locked: true, verified: true,
    trigger: 'Резкий шум > 90 дБ + паника',
    escalate: true,
    steps: [
      { kind: 'sound', name: 'Маскирующий шум', on: true, dur: 10 },
      { kind: 'voice', name: 'Голос «Ко мне»', on: true, dur: 5 },
      { kind: 'treat', name: 'Лакомство 2 шт', on: true, dur: 3 }
    ]
  }
];

export const STEP_KINDS = [
  { kind: 'sound', name: 'Успокаивающие звуки', dur: 8 },
  { kind: 'voice', name: 'Голос «Тихо»', dur: 5 },
  { kind: 'treat', name: 'Лакомство 1 шт', dur: 3 }
];

export const PLAYLIST = ['Тихий дом', 'Белый шум', 'Колыбельная для собак'];