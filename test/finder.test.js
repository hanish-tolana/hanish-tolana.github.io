import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { findJobs, fold, wordsOf } from '../site/finder.js';

// The real list, read from the page.
const html = fs.readFileSync(new URL('../site/index.html', import.meta.url), 'utf8');
const jobs = [...html.matchAll(/<li data-app="([a-z]+)" data-words="([^"]*)"[^>]*><a href="([^"]+)">.*?<b>(.*?)<\/b><small>(.*?)<\/small>/g)]
  .map(([, id, words, href, label, app]) => ({ id, words, href, label, app }));
const first = (q) => findJobs(jobs, q)[0]?.label;

test('the page lists every job with its own words', () => {
  assert.ok(jobs.length >= 200);
  assert.equal(new Set(jobs.map((j) => j.label)).size, jobs.length);
  assert.equal(new Set(jobs.map((j) => j.id)).size, 9);
});

test('what people type leads to the right job', () => {
  const want = {
    'mumbai game': 'Play a driving game',
    'photo location': 'Remove the location from a photo',
    exif: 'Remove the location from a photo',
    'how do I remove GPS from my photos?': 'Remove the location from a photo',
    'compress image to 100kb': 'Make a photo smaller than 100 KB',
    'under 100 KB': 'Make a photo smaller than 100 KB',
    'resize pictures': 'Resize many photos at once',
    'renaming photos': 'Rename a folder of photos',
    'wifi qr': 'Make a Wi-Fi QR code',
    'Wi-Fi code': 'Make a Wi-Fi QR code',
    'qr code for my website': 'Make a QR code for a link or contact',
    'scan qr from screenshot': 'Read a QR code from a picture',
    'send file to phone': 'Send a file without internet',
    passport: 'Track when a passport expires',
    'cancel subscriptions': 'Keep cancel links for subscriptions',
    'bank statement': 'Find subscriptions I forgot',
    warranty: 'Remember warranties and insurance',
    'usb stick': 'Block USB drives on a computer',
    'disable airdrop': 'Lock Wi-Fi, Bluetooth and AirDrop',
    SOC2: 'Track SOC 2 or ISO 27001',
    'iso 27001': 'Track SOC 2 or ISO 27001',
    'risk register': 'Keep a risk register',
    'leaked api key': 'Find API keys before you commit',
    dotenv: 'Compare .env with .env.example',
    json: 'Format JSON or decode Base64',
    'password generator': 'Make a strong password',
    'word count': 'Count words and characters',
    'remove duplicates': 'Remove duplicate lines from a list',
    'text diff': 'Compare two texts',
    'video editor': 'Edit a video',
    'tiktok video': 'Make a video for Instagram or TikTok',
    'remove silence': 'Remove silence from a video',
    'video transitions': 'Add transitions between clips',
    'blur a face': 'Hide a face or a number plate in a video',
    'convert videos': 'Convert many videos at once',
    srt: 'Make a subtitle file',
    'slog to rec709': 'Turn log footage into normal colour',
    'wedding album': 'Make a wedding album',
    'blurry photos': 'Set aside blurry and duplicate photos',
    uuid: 'Make a UUID',
    gdpr: 'Track GDPR compliance',
    'free trial': 'Remember to cancel a free trial',
    'sms qr code': 'Make a QR code for an SMS',
  };
  const wrong = Object.entries(want).filter(([q, label]) => first(q) !== label).map(([q, label]) => `"${q}": ${first(q)} instead of ${label}`);
  assert.deepEqual(wrong, []);
});

test('the button shows no number, and the first jobs are in the chosen order', () => {
  assert.match(html, />Show all<\/button>/);
  assert.deepEqual(jobs.slice(0, 3).map((j) => j.id), ['montelume', 'vowfolio', 'mumbai']);
  assert.equal([...html.matchAll(/<li data-app="[a-z]+" data-words="[^"]*">/g)].length, 6);
});

test('an app name finds that app', () => {
  for (const name of ['Photonym', 'cadentia', 'Heliogram', 'Drawgate', 'Covenara', 'hushpoint', 'Montelume', 'Vowfolio']) {
    const found = findJobs(jobs, name);
    assert.ok(found.length > 0 && found.every((j) => j.app.toLowerCase() === name.toLowerCase()), name);
  }
});

test('nothing typed, or only filler, keeps the whole list in order', () => {
  assert.deepEqual(findJobs(jobs, ''), jobs);
  assert.deepEqual(findJobs(jobs, '  how do I '), jobs);
  assert.deepEqual(findJobs(jobs, '?!'), jobs);
});

test('something no app does gives nothing', () => {
  assert.deepEqual(findJobs(jobs, 'xylophone'), []);
});

test('spelling variants are the same word', () => {
  assert.equal(fold('Wi-Fi WiFi wi fi'), 'wifi wifi wifi');
  assert.equal(fold('100 KB'), '100kb');
  assert.equal(fold('SOC 2 / ISO 27001'), 'soc2 / iso27001');
  assert.deepEqual(wordsOf('.env, résumé.'), ['.env', 'resume']);
});
