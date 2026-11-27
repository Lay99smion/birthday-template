// Shared by the browser, build configuration and configuration checker.
export function formatText(text, values) {
  return text.replace(/\{(name|date|sender)\}/g, (_, key) => values[key]);
}

export function formatContent(value, values) {
  if (typeof value === 'string') return formatText(value, values);
  if (Array.isArray(value)) return value.map(item => formatContent(item, values));
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, formatContent(item, values)]));
  }
  return value;
}

export function validateConfiguration(site, letters, photos) {
  const require = (condition, message) => { if (!condition) throw new Error(message); };
  const text = value => typeof value === 'string' && value.trim().length > 0;
  const path = value => typeof value === 'string' && /^\/(?!\/)/.test(value)
    && !value.includes('..') && !value.startsWith('/memories/') && !/[\\?#'"\x00-\x1f]/.test(value);
  require(text(site?.recipient?.name), 'site.json: recipient.name 不能为空。');
  require(text(site?.sender?.name), 'site.json: sender.name 不能为空。');
  const birthday = site.birthday;
  require(/^\d{4}-\d{2}-\d{2}$/.test(birthday?.date ?? ''), 'site.json: birthday.date 请使用 YYYY-MM-DD 格式。');
  const [year, month, day] = birthday.date.split('-').map(Number);
  const calendarDate = new Date(`${birthday.date}T00:00:00Z`);
  require(calendarDate.getUTCFullYear() === year && calendarDate.getUTCMonth() + 1 === month && calendarDate.getUTCDate() === day,
    'site.json: birthday.date 不是有效日期。');
  require(/^[+-](?:0\d|1[0-4]):[0-5]\d$/.test(birthday.utcOffset ?? ''), 'site.json: birthday.utcOffset 请使用 +08:00 这样的时区偏移。');
  const [offsetHours, offsetMinutes] = birthday.utcOffset.slice(1).split(':').map(Number);
  require(offsetHours < 14 || offsetMinutes === 0, 'site.json: 时区偏移最多为 14 小时。');
  const time = birthday.time ?? '00:00:00';
  require(typeof time === 'string' && /^(?:[01]\d|2[0-3]):[0-5]\d:[0-5]\d$/.test(time), 'site.json: birthday.time 请使用 HH:mm:ss 格式。');
  const target = new Date(`${birthday.date}T${time}${birthday.utcOffset}`);
  require(text(birthday.timeZone), 'site.json: birthday.timeZone 不能为空。');
  let zoned;
  try {
    zoned = new Intl.DateTimeFormat('en-CA', {
      timeZone: birthday.timeZone, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23',
    }).formatToParts(target);
  } catch { throw new Error('site.json: birthday.timeZone 不是有效时区。'); }
  const parts = Object.fromEntries(zoned.map(part => [part.type, part.value]));
  require(`${parts.year}-${parts.month}-${parts.day}` === birthday.date && `${parts.hour}:${parts.minute}:${parts.second}` === time,
    'site.json: birthday.utcOffset 与 timeZone 在生日当天的偏移不一致。');
  require(typeof birthday.countdownEnabled === 'boolean', 'site.json: birthday.countdownEnabled 必须是 true 或 false。');
  require(Number.isFinite(birthday.demoSeconds) && birthday.demoSeconds >= 0, 'site.json: birthday.demoSeconds 必须为非负数字。');
  require(text(site.page?.title) && text(site.page?.description), 'site.json: page.title 和 page.description 不能为空。');
  require(text(site.ending?.headline) && text(site.ending?.message) && text(site.footer), 'site.json: ending 和 footer 不能为空。');
  require(typeof site.features?.wishWall === 'boolean', 'site.json: features.wishWall 必须是 true 或 false。');
  require(site.audio && ['background', 'memoryFilm', 'letter'].every(key => site.audio[key] === null || path(site.audio[key])) && text(site.audio.letterTitle),
    'site.json: audio 路径必须是 public 下以 / 开头的本地文件，或使用 null。');
  require(text(letters?.main?.body) && text(letters?.main?.signature), 'letters.json: 主信件正文与落款不能为空。');
  require(text(letters.secret?.keyword) && letters.secret.keyword.length <= 30 && text(letters.secret.title) && text(letters.secret.content),
    'letters.json: 彩蛋信件需要暗号（不超过 30 字）、标题和正文。');
  require(Array.isArray(letters.stars) && letters.stars.length === 3 && letters.stars.every(text), 'letters.json: stars 需要恰好三句心里话。');
  require(['title', 'heading', 'subheading', 'footer', 'question', 'placeholder', 'passphrase'].every(key => text(letters.radio?.[key])),
    'letters.json: radio 的标题、提示和暗号不能为空。');
  require(letters.radio.passphrase.length <= 60, 'letters.json: radio.passphrase 请不要超过 60 字。');
  require(Array.isArray(letters.radio.stations) && letters.radio.stations.length > 0
    && letters.radio.stations.every(station => text(station.frequency) && text(station.content)), 'letters.json: radio.stations 至少需要一个完整频道。');
  require(new Set(letters.radio.stations.map(station => station.frequency)).size === letters.radio.stations.length, 'letters.json: 电台频率不能重复。');
  require(Array.isArray(letters.room?.whispers) && letters.room.whispers.length > 0 && letters.room.whispers.every(text), 'letters.json: room.whispers 至少需要一句话。');
  require(Array.isArray(letters.room.promises) && letters.room.promises.length > 0
    && letters.room.promises.every(item => ['mark', 'title', 'note', 'ending'].every(key => text(item[key]))), 'letters.json: room.promises 至少需要一个完整约定。');
  for (const key of ['memories', 'album']) {
    require(Array.isArray(photos?.[key]) && photos[key].length > 0, `photos.json: ${key} 至少需要一张照片。`);
    require(photos[key].every(photo => path(photo.src) && text(photo.alt) && text(photo.caption)
      && (key !== 'memories' || text(photo.backNote))), `photos.json: ${key} 中每张照片需要本地路径和完整文案。`);
  }
  require(['puzzle', 'ticket', 'character'].every(key => path(photos[key])), 'photos.json: 拼图、纪念票和角色图需要有效的本地路径。');
}

export function resolveConfiguration(site, letters, photos) {
  validateConfiguration(site, letters, photos);
  const [, month, day] = site.birthday.date.split('-').map(Number);
  const dateLabel = `${month}月${day}日`;
  const values = { name: site.recipient.name, sender: site.sender.name, date: dateLabel };
  const resolvedSite = formatContent(site, values);
  return {
    site: resolvedSite,
    letters: formatContent(letters, values),
    photos,
    dateLabel,
    countdown: {
      targetAt: site.birthday.countdownEnabled ? `${site.birthday.date}T${site.birthday.time ?? '00:00:00'}${site.birthday.utcOffset}` : null,
      demoSeconds: site.birthday.demoSeconds,
      timeZone: site.birthday.timeZone,
    },
  };
}
