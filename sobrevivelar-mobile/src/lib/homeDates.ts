export function localDate(date = new Date()) {
  return [date.getFullYear(), date.getMonth() + 1, date.getDate()]
    .map((value) => String(value).padStart(2, '0')).join('-');
}

export function displayDate(date: string | null) {
  return date ? date.slice(0, 10).split('-').reverse().join('/') : '';
}

export function readDate(value: string) {
  const matched = value.trim().match(/^(\d{1,2})\/(\d{1,2})\/((?:20|21)\d{2})$/);
  if (!matched) return null;
  const [, day, month, year] = matched;
  const date = new Date(Number(year), Number(month) - 1, Number(day));
  const expected = [year, month.padStart(2, '0'), day.padStart(2, '0')].join('-');
  return localDate(date) === expected ? expected : null;
}

export function readMoney(value: string) {
  const clean = value.trim();
  const brazil = /^(?:\d+|\d{1,3}(?:\.\d{3})+)(?:,\d{1,2})?$/.test(clean);
  const decimal = /^\d+\.\d{1,2}$/.test(clean);
  if (!brazil && !decimal) return null;
  const cents = Math.round(Number(brazil ? clean.replace(/\./g, '').replace(',', '.') : clean) * 100);
  return cents > 0 && cents <= 100000000 ? cents : null;
}

export function money(cents: number) {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(cents / 100);
}
