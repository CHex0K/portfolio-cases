// Authored local examples; no external posts, identities or company metrics are used.
export const brandMentions = [
  {
    id: 'm1', platform: 'Telegram', source: 'Город в телефоне', author: 'Редакция',
    time: '12:04', kind: 'post', brand: 'Яндекс', match: 'Яндекс Путешествиях',
    before: 'Собрал поездку на выходные в ',
    after: ': билеты и отель сохранил в одном списке. Осталось выбрать, куда сходить.',
    reactions: '👍 24   ❤ 12', views: '1,2 тыс.', initials: 'ГТ',
  },
  {
    id: 'm2', platform: 'VK', source: 'Покупки и находки', author: 'Ольга Н.',
    time: '11:52', kind: 'post', brand: 'Ozon', match: 'Ozon',
    before: 'Наконец забрала заказ с ',
    after: '. Органайзер уже на столе, а коробку, кажется, присвоила кошка. У вас тоже так?',
    reactions: '♡ 38   ◯ 16', views: '824', initials: 'ПН',
  },
  {
    id: 'm3', platform: 'Telegram', source: 'Про деньги', author: 'Редакция',
    time: '11:38', kind: 'post', brand: 'Газпромбанк', match: 'Газпромбанка',
    before: 'На этой неделе разбираемся, где найти выписку в приложении ',
    after: '. Собираем вопросы, которые стоит включить в следующую инструкцию.',
    reactions: '👍 18   🔥 6', views: '967', initials: 'ПД',
  },
  {
    id: 'm4', platform: 'VK', source: 'Городские обсуждения', author: 'Екатерина К.',
    time: '11:26', kind: 'comment', brand: 'Т-Банк', match: 'Т-Банк',
    before: 'В поездки беру ',
    after: '. Расходы на путешествия держу на отдельной карте — так мне проще их отслеживать.',
    parent: 'Какой банковской картой вы обычно пользуетесь в поездках? Поделитесь своим опытом.',
    reactions: '♡ 9   Ответить', views: '412', initials: 'ГО',
  },
  {
    id: 'm5', platform: 'Telegram', source: 'Заметки покупателя', author: 'Андрей М.',
    time: '11:14', kind: 'comment', brand: 'Ozon', match: 'Озоне',
    before: 'Чаще заказываю на ',
    after: ': сохраняю список нужных вещей и возвращаюсь к нему, когда что-то заканчивается.',
    parent: 'Где вы обычно заказываете расходники для дома? Интересно, у кого как устроен список покупок.',
    reactions: '👍 7   Ответить', views: '638', initials: 'ЗП',
  },
  {
    id: 'm6', platform: 'VK', source: 'Технокруг', author: 'Михаил Р.',
    time: '10:57', kind: 'comment', brand: 'Яндекс', match: 'Яндекс Календаре',
    before: 'У меня напоминания в ',
    after: '. Личные планы и рабочие встречи отмечаю разными цветами.',
    parent: 'Что помогает вам не забывать про встречи? Пробуем собрать удобную систему планирования.',
    reactions: '♡ 12   Ответить', views: '753', initials: 'ТК',
  },
];

export function mentionText(record) {
  return record.before + record.match + record.after;
}

export function mentionsForView(view) {
  return view === 'comments' ? brandMentions.filter(record => record.kind === 'comment') : brandMentions;
}
