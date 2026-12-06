const nf = new Intl.NumberFormat('ru-RU');
export const num = (n) => nf.format(Math.round(Number(n) || 0));
export const money = (n) => (Number(n) || 0).toFixed(2).replace('.', ',') + ' BYN';
export const tm = (t) => new Date(t).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
export const dd = (t) => new Date(t).toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' });
export const dlong = (t) => new Date(t).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' });
export const clock = () => new Date().toLocaleTimeString('ru-RU');
export const hrs = (min) => `${Math.floor(min / 60)} ч ${String(Math.round(min % 60)).padStart(2, '0')} м`;
export const greeting = () => {
  const h = new Date().getHours();
  if (h < 6) return 'Доброй ночи';
  if (h < 12) return 'Доброе утро';
  if (h < 18) return 'Добрый день';
  return 'Добрый вечер';
};