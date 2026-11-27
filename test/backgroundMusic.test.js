import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createBackgroundMusic } from '../src/backgroundMusic.js';

function setup(t, play) {
  const instances = [];
  class AudioMock {
    paused = true;
    currentTime = 0;
    constructor(src) { this.src = src; instances.push(this); }
    async play() { if (play) await play(); this.paused = false; }
    pause() { this.paused = true; }
    removeAttribute(name) { if (name === 'src') this.src = ''; }
    load() {}
  }
  for (const [key, value] of Object.entries({ Audio: AudioMock, document: { hidden: false } })) {
    const descriptor = Object.getOwnPropertyDescriptor(globalThis, key);
    Object.defineProperty(globalThis, key, { configurable: true, writable: true, value });
    t.after(() => descriptor ? Object.defineProperty(globalThis, key, descriptor) : delete globalThis[key]);
  }
  return instances;
}

test('background music resumes at the paused position, resets and disposes', async t => {
  const instances = setup(t);
  const music = createBackgroundMusic('/beautiful.mp3');
  const audio = instances[0];
  assert.equal(audio.loop, true);
  assert.equal(await music.start(), true);
  audio.currentTime = 12;
  music.pause();
  assert.equal(audio.paused, true);
  assert.equal(audio.currentTime, 12);
  await music.start();
  assert.equal(audio.currentTime, 12);
  music.reset();
  assert.equal(audio.currentTime, 0);
  assert.equal(audio.paused, true);
  assert.equal(instances.length, 1);
  music.dispose();
  assert.equal(audio.src, '');
  assert.equal(await music.start(), false);
});

test('a pending play cannot restart music after stopping it for a blessing', async t => {
  let resolve;
  const instances = setup(t, () => new Promise(done => { resolve = done; }));
  const music = createBackgroundMusic('/beautiful.mp3');
  const starting = music.start();
  music.pause();
  resolve();
  assert.equal(await starting, false);
  assert.equal(instances[0].paused, true);
  document.hidden = true;
  assert.equal(await music.start(), false);
  music.dispose();
});

test('blocked autoplay can be retried with the same media element', async t => {
  let blocked = true;
  const instances = setup(t, async () => { if (blocked) throw new Error('NotAllowedError'); });
  const music = createBackgroundMusic('/beautiful.mp3');
  await assert.rejects(music.start(), /NotAllowedError/);
  blocked = false;
  assert.equal(await music.start(), true);
  assert.equal(instances.length, 1);
  music.dispose();
});
