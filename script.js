const config = typeof ASTRONOMY_CONFIG !== 'undefined' ? ASTRONOMY_CONFIG : {
    moonPhaseThresholds: [
        { max: 10, name: 'New Moon' },
        { max: 80, name: 'Waxing Crescent' },
        { max: 100, name: 'First Quarter' },
        { max: 170, name: 'Waxing Gibbous' },
        { max: 190, name: 'Full Moon' },
        { max: 260, name: 'Waning Gibbous' },
        { max: 280, name: 'Third Quarter' },
        { max: 350, name: 'Waning Crescent' },
        { max: 360, name: 'New Moon' },
    ],
    phaseEmojis: {
        'New Moon': '🌑',
        'Waxing Crescent': '🌒',
        'First Quarter': '🌓',
        'Waxing Gibbous': '🌔',
        'Full Moon': '🌕',
        'Waning Gibbous': '🌖',
        'Third Quarter': '🌗',
        'Waning Crescent': '🌘',
    },
    storageKeys: {
        location: 'astronomy_location',
        theme: 'theme',
    },
    popularCities: [],
};

let currentLatitude = null;
let currentLongitude = null;
let datePicker = null;

// Cache DOM elements for better performance and readability
const elements = {
    dateInput: document.getElementById('dateInput'),
    citySelect: document.getElementById('citySelect'),
    latitudeInput: document.getElementById('latitude'),
    longitudeInput: document.getElementById('longitude'),
    locationDisplay: document.getElementById('locationDisplay'),
    resetBtn: document.getElementById('resetBtn'),
    updateBtn: document.getElementById('updateBtn'),
    getLocationBtn: document.getElementById('getLocationBtn'),
    setLocationBtn: document.getElementById('setLocationBtn'),
    moonVisual: document.getElementById('moonVisual'),
    moonIllumination: document.getElementById('moonIllumination'),
    todaysMoonPhase: document.getElementById('todaysMoonPhase'),
    exactMoonPhase: document.getElementById('exactMoonPhase'),
    nextMoonrise: document.getElementById('nextMoonrise'),
    nextMoonset: document.getElementById('nextMoonset'),
    nextMoonTransit: document.getElementById('nextMoonTransit'),
    moonUpTime: document.getElementById('moonUpTime'),
    nextSunrise: document.getElementById('nextSunrise'),
    nextSunset: document.getElementById('nextSunset'),
    nextSolarNoon: document.getElementById('nextSolarNoon'),
    dayLength: document.getElementById('dayLength'),
    nextFullMoon: document.getElementById('nextFullMoon'),
    nextNewMoon: document.getElementById('nextNewMoon'),
    nextEclipse: document.getElementById('nextEclipse'),
};

const riseSetIds = [
    'nextMoonrise',
    'nextMoonset',
    'nextMoonTransit',
    'moonUpTime',
    'nextSunrise',
    'nextSunset',
    'nextSolarNoon',
    'dayLength',
];

function getMoonPhaseName(phase) {
    const normalized = ((phase % 360) + 360) % 360;
    if (normalized >= 350 || normalized <= 10) return 'New Moon';
    for (const threshold of config.moonPhaseThresholds) {
        if (normalized < threshold.max || (threshold.max === 100 && normalized <= 100) ||
            (threshold.max === 190 && normalized <= 190) || (threshold.max === 280 && normalized <= 280)) {
            return threshold.name;
        }
    }
    return 'Waning Crescent';
}

function renderMoonVisual(phaseAngle, phaseName) {
    if (!elements.moonVisual) return;
    const normalized = ((phaseAngle % 360) + 360) % 360;
    const rad = (normalized * Math.PI) / 180;
    const r = 44;
    const cx = 50;
    const cy = 50;
    const rx = Math.abs(Math.cos(rad)) * r;

    let litShape = '';
    if (normalized <= 1 || normalized >= 359) {
        litShape = '';
    } else if (Math.abs(normalized - 180) <= 1) {
        litShape = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="var(--moon-lit)" />`;
    } else if (normalized < 180) {
        // Waxing: right side illuminated
        const innerSweep = normalized < 90 ? 0 : 1;
        litShape = `<path d="M ${cx} ${cy - r} A ${r} ${r} 0 0 1 ${cx} ${cy + r} A ${rx.toFixed(2)} ${r} 0 0 ${innerSweep} ${cx} ${cy - r} Z" fill="var(--moon-lit)" />`;
    } else {
        // Waning: left side illuminated
        const innerSweep = normalized < 270 ? 0 : 1;
        litShape = `<path d="M ${cx} ${cy - r} A ${r} ${r} 0 0 0 ${cx} ${cy + r} A ${rx.toFixed(2)} ${r} 0 0 ${innerSweep} ${cx} ${cy - r} Z" fill="var(--moon-lit)" />`;
    }

    elements.moonVisual.setAttribute('aria-label', `${phaseName} (${normalized.toFixed(1)}°)`);
    elements.moonVisual.innerHTML = `
        <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
            <circle cx="${cx}" cy="${cy}" r="${r}" fill="var(--moon-dark)" stroke="var(--moon-rim)" stroke-width="1.5" />
            ${litShape}
        </svg>
    `;
}

function setLocationStatus(message, isError = false) {
    if (!elements.locationDisplay) return;
    elements.locationDisplay.textContent = message;
    elements.locationDisplay.classList.toggle('is-error', isError);
}

function saveLocation(lat, lon, label) {
    try {
        localStorage.setItem(config.storageKeys.location, JSON.stringify({ lat, lon, label }));
    } catch (e) {
        // Ignore storage errors (e.g., private browsing quota)
    }
}

function clearSavedLocation() {
    try {
        localStorage.removeItem(config.storageKeys.location);
    } catch (e) {
        // Ignore storage errors
    }
}

function restoreLocation() {
    try {
        const raw = localStorage.getItem(config.storageKeys.location);
        if (!raw) return;
        const parsed = JSON.parse(raw);
        if (
            typeof parsed.lat === 'number' && !isNaN(parsed.lat) && parsed.lat >= -90 && parsed.lat <= 90 &&
            typeof parsed.lon === 'number' && !isNaN(parsed.lon) && parsed.lon >= -180 && parsed.lon <= 180
        ) {
            currentLatitude = parsed.lat;
            currentLongitude = parsed.lon;
            if (elements.latitudeInput) elements.latitudeInput.value = parsed.lat;
            if (elements.longitudeInput) elements.longitudeInput.value = parsed.lon;
            if (elements.citySelect) {
                const matchValue = `${parsed.lat},${parsed.lon}`;
                const hasMatch = Array.from(elements.citySelect.options).some((opt) => opt.value === matchValue);
                elements.citySelect.value = hasMatch ? matchValue : '';
            }
            const label = parsed.label || `Latitude ${parsed.lat.toFixed(2)}°, Longitude ${parsed.lon.toFixed(2)}°`;
            setLocationStatus(`Current Location: ${label}`);
        }
    } catch (e) {
        // Ignore malformed saved location
    }
}

function resetToNow() {
    if (datePicker) {
        datePicker.setDate(new Date());
    }
    updateInfo();
}

function updateMoonDetails(selectedDate) {
    const midnight = new Date(selectedDate.getFullYear(), selectedDate.getMonth(), selectedDate.getDate(), 0, 0, 0);
    const midnightPhase = Astronomy.MoonPhase(midnight);
    const todaysPhaseName = getMoonPhaseName(midnightPhase);
    const todaysEmoji = config.phaseEmojis[todaysPhaseName] || '';
    elements.todaysMoonPhase.textContent = `${todaysEmoji} ${todaysPhaseName}`;

    const exactPhase = Astronomy.MoonPhase(selectedDate);
    const exactPhaseName = getMoonPhaseName(exactPhase);
    const illumination = ((1 - Math.cos((exactPhase * Math.PI) / 180)) / 2) * 100;

    elements.exactMoonPhase.textContent = `At selected time: ${exactPhaseName} (${exactPhase.toFixed(2)}°)`;
    if (elements.moonIllumination) {
        elements.moonIllumination.textContent = `${illumination.toFixed(1)}% illuminated`;
    }

    renderMoonVisual(exactPhase, exactPhaseName);
}

function formatDate(date) {
    return date ? new Date(date).toLocaleString() : 'Not available';
}

function calculateTimeDifference(startTime, endTime) {
    if (!startTime || !endTime) return null;
    let diffMs = endTime - startTime;
    if (diffMs < 0) diffMs += 24 * 60 * 60 * 1000; // Handle events crossing midnight
    const hours = Math.floor(diffMs / (1000 * 60 * 60));
    const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
    return `${hours}h ${minutes}m`;
}

function calculateDurationUp(body, observer, nextRise) {
    if (!nextRise?.date) return null;
    const matchingSet = Astronomy.SearchRiseSet(body, observer, -1, nextRise.date, 2);
    if (!matchingSet?.date) return null;
    const diffMs = matchingSet.date - nextRise.date;
    if (diffMs < 0) return null;
    const hours = Math.floor(diffMs / (1000 * 60 * 60));
    const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
    return `${hours}h ${minutes}m`;
}

function updateRiseSetTimes(selectedDate) {
    if (currentLatitude !== null && currentLongitude !== null) {
        const observer = new Astronomy.Observer(currentLatitude, currentLongitude, 0);

        const moonrise = Astronomy.SearchRiseSet(Astronomy.Body.Moon, observer, 1, selectedDate, 2);
        const moonset = Astronomy.SearchRiseSet(Astronomy.Body.Moon, observer, -1, selectedDate, 2);
        const moonTransit = Astronomy.SearchHourAngle(Astronomy.Body.Moon, observer, 0, selectedDate);

        elements.nextMoonrise.textContent = formatDate(moonrise?.date);
        elements.nextMoonset.textContent = formatDate(moonset?.date);
        elements.nextMoonTransit.textContent = formatDate(moonTransit?.time.date);

        const moonUpDuration = calculateDurationUp(Astronomy.Body.Moon, observer, moonrise);
        elements.moonUpTime.textContent = moonUpDuration || 'Not available';

        const sunrise = Astronomy.SearchRiseSet(Astronomy.Body.Sun, observer, 1, selectedDate, 2);
        const sunset = Astronomy.SearchRiseSet(Astronomy.Body.Sun, observer, -1, selectedDate, 2);
        const solarNoon = Astronomy.SearchHourAngle(Astronomy.Body.Sun, observer, 0, selectedDate);

        elements.nextSunrise.textContent = formatDate(sunrise?.date);
        elements.nextSunset.textContent = formatDate(sunset?.date);
        elements.nextSolarNoon.textContent = formatDate(solarNoon?.time.date);

        const dayDuration = calculateDurationUp(Astronomy.Body.Sun, observer, sunrise);
        elements.dayLength.textContent = dayDuration || 'Not available';
    } else {
        riseSetIds.forEach((id) => {
            elements[id].textContent = 'Location not set';
        });
    }
}

function updateFutureEvents(selectedDate) {
    const nextFullMoon = Astronomy.SearchMoonPhase(180, selectedDate, 365);
    elements.nextFullMoon.textContent = nextFullMoon
        ? formatDate(nextFullMoon.date)
        : 'Not found within 365 days';

    const nextNewMoon = Astronomy.SearchMoonPhase(0, selectedDate, 365);
    elements.nextNewMoon.textContent = nextNewMoon
        ? formatDate(nextNewMoon.date)
        : 'Not found within 365 days';

    const nextLunarEclipse = Astronomy.SearchLunarEclipse(selectedDate);
    const nextSolarEclipse = Astronomy.SearchGlobalSolarEclipse(selectedDate);

    if (nextLunarEclipse && nextSolarEclipse) {
        if (nextLunarEclipse.peak.date < nextSolarEclipse.peak.date) {
            elements.nextEclipse.textContent = `${nextLunarEclipse.kind} Lunar · ${formatDate(nextLunarEclipse.peak.date)}`;
        } else {
            elements.nextEclipse.textContent = `${nextSolarEclipse.kind} Solar · ${formatDate(nextSolarEclipse.peak.date)}`;
        }
    } else if (nextLunarEclipse) {
        elements.nextEclipse.textContent = `${nextLunarEclipse.kind} Lunar · ${formatDate(nextLunarEclipse.peak.date)}`;
    } else if (nextSolarEclipse) {
        elements.nextEclipse.textContent = `${nextSolarEclipse.kind} Solar · ${formatDate(nextSolarEclipse.peak.date)}`;
    } else {
        elements.nextEclipse.textContent = 'No eclipse found';
    }
}

function updateInfo() {
    if (!elements.todaysMoonPhase) return;
    const selectedDate = new Date((datePicker && datePicker.selectedDates[0]) || new Date());
    updateMoonDetails(selectedDate);
    updateRiseSetTimes(selectedDate);
    updateFutureEvents(selectedDate);
}

function getLocation() {
    if (!navigator.geolocation) {
        setLocationStatus('Geolocation is not supported by this browser.', true);
        return;
    }

    const btn = elements.getLocationBtn;
    const originalText = btn ? btn.textContent : '';
    if (btn) {
        btn.disabled = true;
        btn.textContent = 'Locating…';
    }
    setLocationStatus('Requesting your current location…');

    navigator.geolocation.getCurrentPosition(
        (position) => {
            if (btn) {
                btn.disabled = false;
                btn.textContent = originalText;
            }
            currentLatitude = position.coords.latitude;
            currentLongitude = position.coords.longitude;
            const label = `Latitude ${currentLatitude.toFixed(2)}°, Longitude ${currentLongitude.toFixed(2)}°`;
            setLocationStatus(`Current Location: ${label}`);
            elements.latitudeInput.value = currentLatitude;
            elements.longitudeInput.value = currentLongitude;
            if (elements.citySelect) elements.citySelect.value = '';
            saveLocation(currentLatitude, currentLongitude, label);
            updateInfo();
        },
        (error) => {
            if (btn) {
                btn.disabled = false;
                btn.textContent = originalText;
            }
            let message = 'Unable to retrieve location. Please check your browser settings.';
            if (error.code === error.PERMISSION_DENIED) message = 'Location access was denied.';
            else if (error.code === error.TIMEOUT) message = 'Location request timed out. Please try again.';
            setLocationStatus(message, true);
        }
    );
}

function setManualLocation() {
    const lat = parseFloat(elements.latitudeInput.value);
    const lon = parseFloat(elements.longitudeInput.value);
    if (isNaN(lat) || lat < -90 || lat > 90) {
        setLocationStatus('Latitude must be between -90 and 90 degrees.', true);
        elements.latitudeInput.focus();
        return;
    }
    if (isNaN(lon) || lon < -180 || lon > 180) {
        setLocationStatus('Longitude must be between -180 and 180 degrees.', true);
        elements.longitudeInput.focus();
        return;
    }
    currentLatitude = lat;
    currentLongitude = lon;
    const label = `Latitude ${lat.toFixed(2)}°, Longitude ${lon.toFixed(2)}°`;
    setLocationStatus(`Current Location: ${label}`);
    if (elements.citySelect) elements.citySelect.value = '';
    saveLocation(lat, lon, label);
    updateInfo();
}

// Initialize UI only when running on the main page (allows tests.html to import pure functions)
if (elements.dateInput && typeof flatpickr === 'function') {
    datePicker = flatpickr('#dateInput', {
        enableTime: true,
        dateFormat: 'Y-m-d H:i:S',
        time_24hr: true,
        defaultDate: new Date(),
        onChange: () => {
            updateInfo();
        },
    });

    if (elements.citySelect) {
        config.popularCities.forEach((city) => {
            const option = document.createElement('option');
            option.value = `${city.lat},${city.lon}`;
            option.textContent = city.name;
            elements.citySelect.appendChild(option);
        });

        elements.citySelect.addEventListener('change', function () {
            if (!this.value) {
                currentLatitude = null;
                currentLongitude = null;
                elements.latitudeInput.value = '';
                elements.longitudeInput.value = '';
                clearSavedLocation();
                setLocationStatus('Location not set');
                updateInfo();
                return;
            }
            const [lat, lon] = this.value.split(',');
            if (lat && lon) {
                elements.latitudeInput.value = lat;
                elements.longitudeInput.value = lon;
                currentLatitude = parseFloat(lat);
                currentLongitude = parseFloat(lon);
                const selectedCity = elements.citySelect.options[elements.citySelect.selectedIndex].text;
                setLocationStatus(`Current Location: ${selectedCity}`);
                saveLocation(currentLatitude, currentLongitude, selectedCity);
                updateInfo();
            }
        });
    }

    elements.resetBtn?.addEventListener('click', resetToNow);
    elements.updateBtn?.addEventListener('click', updateInfo);
    elements.getLocationBtn?.addEventListener('click', getLocation);
    elements.setLocationBtn?.addEventListener('click', setManualLocation);

    restoreLocation();
    updateInfo();
}
