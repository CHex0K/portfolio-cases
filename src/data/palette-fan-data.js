export const paletteCreatives = [
  {
    id: 'property', category: 'Недвижимость', title: 'Квартиры у реки', row: 0,
    colors: ['#3F6FA8', '#83A8BF', '#D9E4EE', '#EEEADF'],
    primary: '#3F6FA8', supporting: '#D9E4EE',
  },
  {
    id: 'coffee', category: 'Продукты', title: 'Кофе на каждый день', row: 1,
    colors: ['#2F5B46', '#84906E', '#E8E1CB', '#B9A67A'],
    primary: '#2F5B46', supporting: '#E8E1CB',
  },
  {
    id: 'fashion', category: 'Ритейл', title: 'Новая коллекция', row: 2,
    colors: ['#D86A61', '#E99681', '#F3D2C6', '#E9E1D6'],
    primary: '#D86A61', supporting: '#F3D2C6',
  },
];

// Prepared feature records: repeated placements change the category weighting.
const colorRecords = [
  { creative: 'property', placements: 12, proportions: [.50, .18, .22, .10] },
  { creative: 'property', placements: 3, proportions: [.22, .18, .50, .10] },
  { creative: 'coffee', placements: 9, proportions: [.52, .16, .24, .08] },
  { creative: 'coffee', placements: 2, proportions: [.18, .18, .42, .22] },
  { creative: 'fashion', placements: 7, proportions: [.55, .12, .25, .08] },
  { creative: 'fashion', placements: 5, proportions: [.17, .21, .42, .20] },
];

export function aggregateCategoryPalettes(weighted = true) {
  return paletteCreatives.map((creative) => {
    const records = colorRecords.filter((record) => record.creative === creative.id);
    const total = records.reduce((sum, record) => sum + (weighted ? record.placements : 1), 0);
    if (total <= 0) throw new Error(`No color observations for ${creative.id}`);
    const colors = creative.colors.map((hex, index) => ({
      hex,
      share: records.reduce((sum, record) => sum + record.proportions[index] * (weighted ? record.placements : 1), 0) / total,
    }));
    return { id: creative.id, category: creative.category, colors };
  });
}
