import test from 'node:test';
import assert from 'node:assert/strict';
import { birthdayCountdownConfig, countdownSnapshot, resolveCountdownDeadline } from '../src/birthdayCountdown.js';

test('the default opening counts down for 25 seconds and unlocks at the deadline', () => {
  const now = 1_000_000;
  const deadline = resolveCountdownDeadline(birthdayCountdownConfig, now);
  assert.equal(countdownSnapshot(deadline, now).seconds, 25);
  assert.equal(countdownSnapshot(deadline, now + 24_999).complete, false);
  assert.equal(countdownSnapshot(deadline, now + 25_000).complete, true);
});

test('starting the experience again creates a full new countdown', () => {
  const first = resolveCountdownDeadline(birthdayCountdownConfig, 1_000_000);
  const restartAt = first + 120_000;
  const restarted = resolveCountdownDeadline(birthdayCountdownConfig, restartAt);
  assert.equal(countdownSnapshot(restarted, restartAt).seconds, 25);
});
