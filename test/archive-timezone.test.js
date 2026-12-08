'use strict';

process.env.TZ = 'America/Chicago';

const assert = require('node:assert/strict');
const test = require('node:test');
const { generateReport } = require('../src/archive');

test('counts late December 1 Central cheers on December 1, not December 2', async () => {
  const days = [];
  const records = {
    '2026/12/01': [
      { timestamp: '2026-12-01T05:59:59Z', text: 'Cheer90000' }
    ],
    '2026/12/02': [
      ...['1000', '500', '100 Cheer100 Cheer100 Cheer100 Cheer100',
        '10000 Cheer10000 Cheer1000 Cheer1000 Cheer1000', '1500', '8500']
        .map(bits => ({ timestamp: '2026-12-02T03:00:00Z', text: 'Cheer' + bits })),
      { timestamp: '2026-12-02T03:00:00Z', text: 'subscribed with Prime' },
      { timestamp: '2026-12-02T06:00:00Z', text: 'Cheer7' }
    ]
  };
  const report = day => generateReport({
    channel: 'example', mode: 'day', singleDay: day, sections: ['cheers', 'subscriptions']
  }, {
    now: new Date('2026-12-03T18:00:00Z'),
    sleep: async () => {},
    request: async url => {
      const utcDay = url.match(/\d{4}\/\d{2}\/\d{2}/)[0];
      days.push(utcDay);
      return Response.json({ messages: (records[utcDay] ?? []).map(record => ({
        ...record, displayName: 'ExampleViewer'
      })) });
    }
  });
  const december1 = await report('2026-12-01');
  assert.deepEqual(days, ['2026/12/01', '2026/12/02']);
  assert.equal(december1.data.totalBits, 35000);
  assert.equal(december1.data.subscriptions[0].date, '2026-12-01');
  assert.equal(december1.data.subscriptions[0].time, '21:00:00');
  assert.equal((await report('2026-12-02')).data.totalBits, 7);
});
