const { test } = require('node:test');
const assert = require('node:assert/strict');
const Events = require('../static/system-map-events.js');
const cpu = (status) => ({ cpu: { title: 'CPU', status, value: '90%' } });

test('records initial overload, severity changes and recovery without duplicate samples', () => {
    const events = new Events();
    events.observe(cpu('warn'), 1);
    events.observe(cpu('warn'), 2);
    events.observe(cpu('crit'), 3);
    events.observe(cpu('ok'), 4);
    assert.deepEqual(events.entries.map(e => [e.status, e.timestamp, e.recovered]),
        [['ok', 4, true], ['crit', 3, false], ['warn', 1, false]]);
});
test('missing telemetry is not reported as recovery', () => {
    const events = new Events();
    events.observe(cpu('ok'), 1);
    events.observe(cpu('crit'), 2);
    events.observe(cpu('off'), 3);
    assert.equal(events.entries.length, 1);
    assert.equal(events.entries[0].status, 'crit');
});
test('bounds history and clearing does not repeat an existing alarm', () => {
    const events = new Events(50);
    for (let i = 0; i < 120; i++) events.observe(cpu(i % 2 ? 'crit' : 'warn'), i);
    assert.equal(events.entries.length, 50);
    assert.equal(events.entries[0].timestamp, 119);
    events.clear();
    events.observe(cpu('crit'), 120);
    assert.equal(events.entries.length, 0);
});
