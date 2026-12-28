(function () {
    const resultsEl = document.getElementById('testResults');
    const summaryEl = document.getElementById('testSummary');
    let passed = 0;
    let failed = 0;

    function assert(condition, message) {
        const item = document.createElement('li');
        item.className = `test-item ${condition ? 'pass' : 'fail'}`;

        const badge = document.createElement('span');
        badge.className = 'test-badge';
        badge.textContent = condition ? 'PASS' : 'FAIL';

        const text = document.createElement('span');
        text.textContent = message;

        item.appendChild(badge);
        item.appendChild(text);
        resultsEl?.appendChild(item);

        if (condition) passed += 1;
        else failed += 1;
    }

    function assertEqual(actual, expected, message) {
        assert(
            actual === expected,
            `${message} (expected: ${JSON.stringify(expected)}, got: ${JSON.stringify(actual)})`
        );
    }

    // getMoonPhaseName boundary & mid-range tests
    assertEqual(getMoonPhaseName(0), 'New Moon', 'getMoonPhaseName(0)');
    assertEqual(getMoonPhaseName(10), 'New Moon', 'getMoonPhaseName(10)');
    assertEqual(getMoonPhaseName(350), 'New Moon', 'getMoonPhaseName(350)');
    assertEqual(getMoonPhaseName(360), 'New Moon', 'getMoonPhaseName(360)');
    assertEqual(getMoonPhaseName(45), 'Waxing Crescent', 'getMoonPhaseName(45)');
    assertEqual(getMoonPhaseName(80), 'First Quarter', 'getMoonPhaseName(80)');
    assertEqual(getMoonPhaseName(100), 'First Quarter', 'getMoonPhaseName(100)');
    assertEqual(getMoonPhaseName(120), 'Waxing Gibbous', 'getMoonPhaseName(120)');
    assertEqual(getMoonPhaseName(170), 'Full Moon', 'getMoonPhaseName(170)');
    assertEqual(getMoonPhaseName(190), 'Full Moon', 'getMoonPhaseName(190)');
    assertEqual(getMoonPhaseName(225), 'Waning Gibbous', 'getMoonPhaseName(225)');
    assertEqual(getMoonPhaseName(260), 'Third Quarter', 'getMoonPhaseName(260)');
    assertEqual(getMoonPhaseName(280), 'Third Quarter', 'getMoonPhaseName(280)');
    assertEqual(getMoonPhaseName(315), 'Waning Crescent', 'getMoonPhaseName(315)');
    assertEqual(getMoonPhaseName(-5), 'New Moon', 'getMoonPhaseName(-5) wraps correctly');

    // calculateTimeDifference tests
    const morning = new Date('2025-06-15T06:00:00');
    const evening = new Date('2025-06-15T20:30:00');
    assertEqual(
        calculateTimeDifference(morning, evening),
        '14h 30m',
        'calculateTimeDifference same-day duration'
    );

    const riseNight = new Date('2025-06-15T22:00:00');
    const setMorning = new Date('2025-06-15T06:00:00');
    assertEqual(
        calculateTimeDifference(riseNight, setMorning),
        '8h 0m',
        'calculateTimeDifference crosses midnight'
    );

    assertEqual(calculateTimeDifference(null, evening), null, 'calculateTimeDifference(null, end)');
    assertEqual(calculateTimeDifference(morning, undefined), null, 'calculateTimeDifference(start, undefined)');

    // formatDate tests
    const sampleDate = new Date('2025-06-15T12:00:00');
    assert(
        formatDate(sampleDate) === sampleDate.toLocaleString(),
        'formatDate formats valid Date using locale string'
    );
    assertEqual(formatDate(null), 'Not available', 'formatDate(null)');
    assertEqual(formatDate(undefined), 'Not available', 'formatDate(undefined)');

    // Config sanity check
    assert(
        typeof ASTRONOMY_CONFIG !== 'undefined' && Array.isArray(ASTRONOMY_CONFIG.popularCities) && ASTRONOMY_CONFIG.popularCities.length > 0,
        'ASTRONOMY_CONFIG.popularCities is populated'
    );

    // Verify cities are sorted alphabetically
    const names = ASTRONOMY_CONFIG.popularCities.map((c) => c.name);
    const sorted = [...names].sort((a, b) => a.localeCompare(b));
    assert(
        names.every((name, idx) => name === sorted[idx]),
        'ASTRONOMY_CONFIG.popularCities is sorted alphabetically'
    );

    if (summaryEl) {
        summaryEl.textContent = `${passed} passed, ${failed} failed (${passed + failed} total)`;
    }
})();
