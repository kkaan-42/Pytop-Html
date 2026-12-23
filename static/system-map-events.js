// Bounded, session-only status history; shared by the map and its regression tests.
(function (root) {
    'use strict';
    class SystemMapEvents {
        constructor(limit = 50) {
            this.limit = limit;
            this.previous = new Map();
            this.entries = [];
        }
        observe(info, timestamp = Date.now()) {
            const abnormal = (status) => status === 'warn' || status === 'crit';
            for (const [key, item] of Object.entries(info)) {
                const previous = this.previous.get(key);
                this.previous.set(key, item.status);
                if (previous === item.status) continue;
                const recovered = abnormal(previous) && ['ok', 'flow'].includes(item.status);
                if (!abnormal(item.status) && !recovered) continue;
                this.entries.unshift({ key, title: item.title, status: item.status,
                    value: item.big || item.value, timestamp, recovered });
            }
            this.entries.length = Math.min(this.entries.length, this.limit);
        }
        clear() { this.entries = []; }
    }
    if (typeof module !== 'undefined' && module.exports) module.exports = SystemMapEvents;
    else root.SystemMapEvents = SystemMapEvents;
})(typeof window !== 'undefined' ? window : globalThis);
