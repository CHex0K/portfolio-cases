const media = '/media/unauthorized-trade';

// Screen interiors share the background plate's original coordinate system.
export const tradeRoomLayout = {
  width: 1672, height: 941, image: '/images/trade-panorama-room-v2.webp',
  console: { left: 552, top: 373, width: 996, height: 380 },
  cameras: {
    embankment: { left: 500, top: 79, width: 357, height: 202 },
    square: { left: 899, top: 79, width: 360, height: 202 },
  },
  standby: { left: 1304, top: 79, width: 345, height: 202 },
};

export const tradeRecordings = [
  {
    id: 'embankment', number: '01', title: 'Набережная', light: 'Вечер',
    duration: 27.366341, source: `${media}/embankment.mp4`,
    poster: `${media}/embankment-01.webp`, detail: `${media}/embankment-detail.webp`,
    object: 'Светящиеся воздушные шары',
    description: 'Объект перемещается вдоль набережной. Алгоритм выделяет его красной рамкой среди прохожих.',
    detailCaption: 'Область обнаружения на первом ключевом кадре',
    moments: [0.25, 5.25, 16.25, 25.25].map((time, index) => ({
      time, image: `${media}/embankment-${String(index + 1).padStart(2, '0')}.webp`,
    })),
  },
  {
    id: 'square', number: '02', title: 'Площадь', light: 'День',
    duration: 18.5, source: `${media}/square.mp4`,
    poster: `${media}/square-01.webp`, detail: `${media}/square-detail.webp`,
    object: 'Воздушные шары у лестницы',
    description: 'Объект находится в глубине кадра, за пешеходной площадью. Рамка показывает выделенную алгоритмом область.',
    detailCaption: 'Область обнаружения на первом ключевом кадре',
    moments: [0.5, 1.5, 2.5, 4.0].map((time, index) => ({
      time, image: `${media}/square-${String(index + 1).padStart(2, '0')}.webp`,
    })),
  },
];
