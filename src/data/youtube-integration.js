export const youtubeIntegration = {
  videoId: 'QjvpjXdgugA',
  title: "10 People Vs World's Deadliest Laser Maze for $250,000",
  channel: 'MrBeast',
  sourceDuration: 1559,
  start: 748,
  end: 789,
  brand: 'PRIME',
  product: 'PRIME Hydration',
  category: 'Напиток для гидратации',
  format: 'Нативная интеграция',
  clip: '/media/youtube-prime/integration.mp4',
  poster: '/media/youtube-prime/poster.webp',
  evidence: [
    {
      time: 757,
      title: 'Продукт в кадре',
      detail: 'Крупные планы бутылок, название и упаковка PRIME.',
      image: '/media/youtube-prime/product.webp',
    },
    {
      time: 772,
      title: 'Упоминание бренда',
      detail: 'Ведущий называет основателей PRIME: Логана Пола и KSI.',
      image: '/media/youtube-prime/founders.webp',
    },
    {
      time: 783,
      title: 'Часть испытания',
      detail: 'Участники проходят полосу с бутылкой PRIME в руках.',
      image: '/media/youtube-prime/challenge.webp',
    },
  ],
};

export function videoTimestamp(seconds) {
  const value = Math.max(0, Math.floor(Number(seconds) || 0));
  return `${Math.floor(value / 60).toString().padStart(2, '0')}:${(value % 60).toString().padStart(2, '0')}`;
}
