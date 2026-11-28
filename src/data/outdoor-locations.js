import { outdoorMap } from './outdoor-map.js';
export { outdoorMap };

// Prepared placement scenarios. Map geometry comes from OpenStreetMap.
export const outdoorProfiles = [
  { id: 'balanced', label: 'Все потоки', weights: { visibility: .45, footfall: .30, traffic: .25 } },
  { id: 'pedestrians', label: 'Пешеходы', weights: { visibility: .35, footfall: .55, traffic: .10 } },
  { id: 'drivers', label: 'Автомобили', weights: { visibility: .35, footfall: .05, traffic: .60 } },
];

export const outdoorLocations = [
  { id: 'pushkin', name: 'Пушкинская площадь', district: 'Тверской', latitude: 55.7651, longitude: 37.6047, format: 'Цифровой ситиформат', dimensions: '1,2 × 1,8 м', color: '#3872ba', visibility: 95, footfall: 62000, traffic: 34000, metro: 90, exposure: 18, insight: 'Поток от метро и пешеходного перехода проходит перед экраном. Конструкция видна с двух направлений.' },
  { id: 'arbat', name: 'Новый Арбат', district: 'Арбат', latitude: 55.7521, longitude: 37.5910, format: 'Остановочный павильон', dimensions: '1,2 × 1,8 м', color: '#df8c4a', visibility: 87, footfall: 38000, traffic: 56000, metro: 430, exposure: 24, insight: 'Долгий контакт у остановки. Поверхность хорошо работает на ожидающих транспорт и проходящих вдоль улицы.' },
  { id: 'smolensk', name: 'Смоленская площадь', district: 'Хамовники', latitude: 55.7472, longitude: 37.5812, format: 'Цифровой билборд', dimensions: '6 × 3 м', color: '#8d70bd', visibility: 92, footfall: 29000, traffic: 96000, metro: 150, exposure: 12, insight: 'Открытый обзор с подъезда к перекрёстку. Замедление транспорта увеличивает время контакта с рекламой.' },
  { id: 'kutuzov', name: 'Кутузовский проспект', district: 'Дорогомилово', latitude: 55.7409, longitude: 37.5420, format: 'Щит у магистрали', dimensions: '6 × 3 м', color: '#ba674c', visibility: 90, footfall: 14500, traffic: 138000, metro: 610, exposure: 9, insight: 'Высокий автомобильный поток. Короткий контакт требует крупного изображения и лаконичного сообщения.' },
  { id: 'city', name: 'Москва-Сити', district: 'Пресненский', latitude: 55.7501, longitude: 37.5408, format: 'Уличный LED-экран', dimensions: '8 × 4 м', color: '#388b8b', visibility: 94, footfall: 68000, traffic: 58000, metro: 180, exposure: 21, insight: 'Деловая аудитория и плотный пешеходный поток между башнями, метро и торговой галереей.' },
  { id: 'belorusskaya', name: 'Белорусская площадь', district: 'Тверской', latitude: 55.7756, longitude: 37.5835, format: 'Городской билборд', dimensions: '6 × 3 м', color: '#4e8b59', visibility: 86, footfall: 57000, traffic: 85000, metro: 120, exposure: 15, insight: 'Смешанный поток у транспортного узла. Поверхность попадает в маршрут пассажиров и водителей.' },
  { id: 'vdnh', name: 'Проспект Мира, ВДНХ', district: 'Останкинский', latitude: 55.8220, longitude: 37.6429, format: 'Двусторонний ситиформат', dimensions: '1,2 × 1,8 м', color: '#6ba48d', visibility: 88, footfall: 49000, traffic: 73000, metro: 230, exposure: 19, insight: 'Локация объединяет прогулочный и транзитный потоки. По выходным увеличивается доля посетителей парка.' },
  { id: 'sokolniki', name: 'Сокольническая площадь', district: 'Сокольники', latitude: 55.7900, longitude: 37.6790, format: 'Подсвеченный ситиформат', dimensions: '1,2 × 1,8 м', color: '#c4ad4a', visibility: 82, footfall: 31000, traffic: 26000, metro: 160, exposure: 22, insight: 'Прогулочная аудитория у парка и метро. Комфортное расстояние до поверхности помогает рассмотреть детали.' },
  { id: 'taganskaya', name: 'Таганская площадь', district: 'Таганский', latitude: 55.7415, longitude: 37.6521, format: 'Цифровой ситиформат', dimensions: '1,2 × 1,8 м', color: '#9379bd', visibility: 89, footfall: 44000, traffic: 67000, metro: 110, exposure: 16, insight: 'Пешеходы идут от метро к пересадкам и магазинам. Экран находится в прямом поле зрения на подходе.' },
  { id: 'gorky', name: 'Вход в Парк Горького', district: 'Якиманка', latitude: 55.7293, longitude: 37.6016, format: 'Панорамная поверхность', dimensions: '6 × 3 м', color: '#cb8a74', visibility: 91, footfall: 53000, traffic: 22000, metro: 540, exposure: 27, insight: 'Длительный визуальный контакт на прогулочном маршруте. Вечером и в выходные преобладает досуговая аудитория.' },
].map(location => ({ ...location, image: `/images/outdoor/${location.id}.webp`, thumbnail: `/images/outdoor/${location.id}-thumb.webp` }));

export function locationScore(location, profileId = 'balanced') {
  const profile = outdoorProfiles.find(item => item.id === profileId);
  if (!profile) throw new RangeError(`Unknown outdoor audience: ${profileId}`);
  const components = {
    visibility: location.visibility,
    footfall: Math.min(100, location.footfall / 600),
    traffic: Math.min(100, location.traffic / 1500),
  };
  if (Object.values(components).some(value => !Number.isFinite(value) || value < 0 || value > 100)) {
    throw new RangeError(`Invalid placement metrics: ${location.id}`);
  }
  return Math.round(Object.entries(profile.weights).reduce((sum, [key, weight]) => sum + components[key] * weight, 0));
}

// Positions are selected on the published map artwork, without geocoding claims.
const artworkPositions = {
  pushkin: [.491, .440], arbat: [.462, .478], smolensk: [.445, .492],
  kutuzov: [.397, .506], city: [.384, .487], belorusskaya: [.462, .405],
  vdnh: [.544, .303], sokolniki: [.598, .374], taganskaya: [.552, .505],
  gorky: [.478, .535],
};

export function locationMapPoint(location) {
  const [x, y] = artworkPositions[location.id];
  return {
    x: (x - outdoorMap.crop.left) / outdoorMap.crop.width * outdoorMap.worldWidth,
    y: (y - outdoorMap.crop.top) / outdoorMap.crop.height * outdoorMap.worldHeight,
  };
}
