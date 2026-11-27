import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { formatText, resolveConfiguration } from '../src/configuration.js';

const read = async name => JSON.parse(await readFile(new URL(`../config/${name}.json`, import.meta.url), 'utf8'));
const defaults = await Promise.all(['site', 'letters', 'photos'].map(read));
const fixtures = () => structuredClone(defaults);

test('current configuration resolves the recipient, date and countdown consistently', () => {
  const [site, letters, photos] = fixtures();
  const resolved = resolveConfiguration(site, letters, photos);
  const [, month, day] = site.birthday.date.split('-').map(Number);
  assert.equal(resolved.site.recipient.name, site.recipient.name);
  assert.equal(resolved.dateLabel, `${month}月${day}日`);
  assert.equal(resolved.countdown.targetAt, site.birthday.countdownEnabled ? `${site.birthday.date}T${site.birthday.time ?? '00:00:00'}${site.birthday.utcOffset}` : null);
  assert.equal(resolved.countdown.demoSeconds, site.birthday.demoSeconds);
  assert.equal(resolved.letters.main.body, formatText(letters.main.body, { name: site.recipient.name, sender: site.sender.name, date: resolved.dateLabel }));
  assert.equal(resolved.site.features.wishWall, site.features.wishWall);
});

test('changing recipient, sender, birthday, letters and photos updates resolved content', () => {
  const [site, letters, photos] = fixtures();
  site.recipient.name = '测试寿星';
  site.sender.name = '测试朋友';
  site.birthday.date = '2028-02-29';
  site.birthday.time = '00:00:00';
  site.birthday.utcOffset = '+08:00';
  site.birthday.timeZone = 'Asia/Shanghai';
  site.birthday.countdownEnabled = true;
  site.page.title = '{name} · {date}生日快乐';
  letters.main.body = '给{name}：{date}快乐。来自{sender}。';
  letters.radio.subheading = '为{name}开播。';
  letters.radio.question = '{name}，还记得我们的暗号吗？';
  photos.puzzle = '/photos/replaced.webp';
  const resolved = resolveConfiguration(site, letters, photos);
  assert.equal(resolved.dateLabel, '2月29日');
  assert.equal(resolved.countdown.targetAt, '2028-02-29T00:00:00+08:00');
  assert.equal(resolved.site.page.title, '测试寿星 · 2月29日生日快乐');
  assert.equal(resolved.letters.main.body, '给测试寿星：2月29日快乐。来自测试朋友。');
  assert.ok(resolved.letters.radio.subheading.includes('测试寿星'));
  assert.ok(resolved.letters.radio.question.includes('测试寿星'));
  assert.equal(resolved.photos.puzzle, '/photos/replaced.webp');
});

test('invalid calendar dates, time zones and mismatched offsets fail before publication', () => {
  for (const birthday of [
    { date: '2027-02-29' }, { date: '2027-04-31' }, { date: '2027-13-01' },
    { time: '24:00:00' }, { time: '17:60:00' }, { time: '17:00:60' }, { time: '17:00' },
    { timeZone: 'Invalid/Zone' }, { timeZone: '' }, { utcOffset: '+09:00' }, { utcOffset: '+14:30' }, { demoSeconds: -1 },
  ]) {
    const [site, letters, photos] = fixtures();
    site.birthday.timeZone = 'Asia/Shanghai';
    site.birthday.utcOffset = '+08:00';
    Object.assign(site.birthday, birthday);
    assert.throws(() => resolveConfiguration(site, letters, photos));
  }
});

test('empty collections, media path mistakes and incomplete letters are rejected', () => {
  for (const mutate of [
    ([site]) => { site.audio.background = 'https://example.com/song.mp3'; },
    ([, , photos]) => { photos.memories = []; },
    ([, , photos]) => { photos.album = []; },
    ([, , photos]) => { photos.puzzle = '/photos/../../outside.jpg'; },
    ([, , photos]) => { photos.memories[0].src = '/memories/1.webp'; },
    ([, , photos]) => { photos.ticket = 'C:\\Users\\photo.jpg'; },
    ([, , photos]) => { photos.puzzle = '/photos/a\'b.jpg'; },
    ([, letters]) => { letters.stars.pop(); },
    ([, letters]) => { letters.radio.stations = []; },
    ([, letters]) => { letters.room.promises = []; },
    ([, letters]) => { letters.main.body = ''; },
  ]) {
    const config = fixtures();
    mutate(config);
    assert.throws(() => resolveConfiguration(...config));
  }
});

test('literal names and text survive interpolation without replacement-string expansion', () => {
  assert.equal(formatText('给{name}，来自{sender}', { name: '$&<寿星>', sender: '朋友', date: '1月1日' }), '给$&<寿星>，来自朋友');
});


test('configured start time resolves to the exact Beijing deadline', () => {
  const [site, letters, photos] = fixtures();
  Object.assign(site.birthday, {
    date: '2026-11-26', time: '17:00:00', utcOffset: '+08:00', timeZone: 'Asia/Shanghai', countdownEnabled: true,
  });
  const resolved = resolveConfiguration(site, letters, photos);
  assert.equal(resolved.countdown.targetAt, '2026-11-26T17:00:00+08:00');
  assert.equal(new Date(resolved.countdown.targetAt).toISOString(), '2026-11-26T09:00:00.000Z');
  assert.equal(resolved.dateLabel, '11月26日');
  site.birthday.time = '17:00:42';
  assert.equal(resolveConfiguration(site, letters, photos).countdown.targetAt, '2026-11-26T17:00:42+08:00');
  delete site.birthday.time;
  assert.equal(resolveConfiguration(site, letters, photos).countdown.targetAt, '2026-11-26T00:00:00+08:00');
});
