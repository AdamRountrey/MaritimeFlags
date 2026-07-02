import './styles.css';

type LetterId =
  | 'A'
  | 'B'
  | 'C'
  | 'D'
  | 'E'
  | 'F'
  | 'G'
  | 'H'
  | 'I'
  | 'J'
  | 'K'
  | 'L'
  | 'M'
  | 'N'
  | 'O'
  | 'P'
  | 'Q'
  | 'R'
  | 'S'
  | 'T'
  | 'U'
  | 'V'
  | 'W'
  | 'X'
  | 'Y'
  | 'Z';

type DrillMode = 'letters' | 'words' | 'nav' | 'weather' | 'ics';
type SignalMode = 'nav' | 'weather' | 'ics';

interface FlagLetter {
  letter: LetterId;
  phonetic: string;
  commonRank: number;
  imageUrl: string;
  pageUrl: string;
}

interface Attempt {
  mode?: 'letters';
  letter: LetterId;
  answer: string;
  correct: boolean;
  fast: boolean;
  ms: number;
  at: number;
  inPlayCount: number;
}

interface WordAttempt {
  mode: 'words';
  word: string;
  answer: string;
  correct: boolean;
  fast: boolean;
  ms: number;
  at: number;
  inPlayCount: number;
}

interface SignalPrompt {
  id: string;
  mode: SignalMode;
  answer: string;
  detail: string;
  visualClass: string;
  context: string;
  imageUrl?: string;
  imageAlt?: string;
}

interface SignalAttempt {
  mode: SignalMode;
  signalId: string;
  answer: string;
  correct: boolean;
  fast: boolean;
  ms: number;
  at: number;
  inPlayCount: number;
}

interface SaveData {
  mode: DrillMode;
  selectedCount: number;
  attempts: Attempt[];
  wordAttempts: WordAttempt[];
  signalAttempts: SignalAttempt[];
  bestStreak: number;
  bestWordStreak: number;
  bestSignalStreak: number;
}

const STORAGE_KEY = 'signal-flags-koch-v1';
const MIN_IN_PLAY = 5;
const MAX_ATTEMPTS = 260;
const MAX_WORD_ATTEMPTS = 180;
const MAX_SIGNAL_ATTEMPTS = 220;
const FAST_MS = 2200;
const WORD_FAST_MS = 7000;
const SIGNAL_FAST_MS = 5200;
const COMMONNESS_ORDER = 'ETAOINSHRDLCUMWFGYPBVKJXQZ'.split('') as LetterId[];
const WORD_BANK = [
  'ATE',
  'EAT',
  'TEA',
  'TOE',
  'TIE',
  'OAT',
  'TOOT',
  'TOTE',
  'IOTA',
  'INN',
  'SENT',
  'STONE',
  'SHOE',
  'SHORE',
  'ROSE',
  'TRAIN',
  'DRAIN',
  'RADIO',
  'SIREN',
  'DISH',
  'SAIL',
  'CLOUD',
  'COURSE',
  'CURRENT',
  'MILE',
  'MIST',
  'ANCHOR',
  'CARGO',
  'DECK',
  'DOCK',
  'HULL',
  'MAST',
  'MOOR',
  'OCEAN',
  'RADAR',
  'ROPE',
  'ROUTE',
  'SAND',
  'SEAL',
  'SIGNAL',
  'SOUND',
  'STORM',
  'TIDE',
  'TRAIL',
  'WAVE',
  'WIND',
  'FLOAT',
  'FLEET',
  'FERRY',
  'FOAM',
  'FOG',
  'GULF',
  'GUIDE',
  'BUOY',
  'BAY',
  'BEACON',
  'BRIDGE',
  'PILOT',
  'PORT',
  'PROW',
  'YARD',
  'YAWL',
  'VOYAGE',
  'VESSEL',
  'KEEL',
  'KNOT',
  'KAYAK',
  'JIB',
  'JETTY',
  'QUAY',
  'SQUALL',
  'XEBEC',
  'ZONE',
  'AZURE'
];

const FLAG_DATA: Record<LetterId, Omit<FlagLetter, 'commonRank'>> = {
  A: flag('A', 'Alfa', 'https://upload.wikimedia.org/wikipedia/commons/8/85/ICS_Alfa.svg'),
  B: flag('B', 'Bravo', 'https://upload.wikimedia.org/wikipedia/commons/f/f7/ICS_Bravo.svg'),
  C: flag('C', 'Charlie', 'https://upload.wikimedia.org/wikipedia/commons/e/e7/ICS_Charlie.svg'),
  D: flag('D', 'Delta', 'https://upload.wikimedia.org/wikipedia/commons/e/eb/ICS_Delta.svg'),
  E: flag('E', 'Echo', 'https://upload.wikimedia.org/wikipedia/commons/0/0b/ICS_Echo.svg'),
  F: flag('F', 'Foxtrot', 'https://upload.wikimedia.org/wikipedia/commons/a/a8/ICS_Foxtrot.svg'),
  G: flag('G', 'Golf', 'https://upload.wikimedia.org/wikipedia/commons/f/fb/ICS_Golf.svg'),
  H: flag('H', 'Hotel', 'https://upload.wikimedia.org/wikipedia/commons/0/0f/ICS_Hotel.svg'),
  I: flag('I', 'India', 'https://upload.wikimedia.org/wikipedia/commons/8/8e/ICS_India.svg'),
  J: flag('J', 'Juliett', 'https://upload.wikimedia.org/wikipedia/commons/2/2e/ICS_Juliett.svg'),
  K: flag('K', 'Kilo', 'https://upload.wikimedia.org/wikipedia/commons/a/a8/ICS_Kilo.svg'),
  L: flag('L', 'Lima', 'https://upload.wikimedia.org/wikipedia/commons/7/76/ICS_Lima.svg'),
  M: flag('M', 'Mike', 'https://upload.wikimedia.org/wikipedia/commons/7/73/ICS_Mike.svg'),
  N: flag('N', 'November', 'https://upload.wikimedia.org/wikipedia/commons/2/21/ICS_November.svg'),
  O: flag('O', 'Oscar', 'https://upload.wikimedia.org/wikipedia/commons/c/c9/ICS_Oscar.svg'),
  P: flag('P', 'Papa', 'https://upload.wikimedia.org/wikipedia/commons/d/d0/ICS_Papa.svg'),
  Q: flag('Q', 'Quebec', 'https://upload.wikimedia.org/wikipedia/commons/d/d4/ICS_Quebec.svg'),
  R: flag('R', 'Romeo', 'https://upload.wikimedia.org/wikipedia/commons/b/bf/ICS_Romeo.svg'),
  S: flag('S', 'Sierra', 'https://upload.wikimedia.org/wikipedia/commons/3/36/ICS_Sierra.svg'),
  T: flag('T', 'Tango', 'https://upload.wikimedia.org/wikipedia/commons/1/1e/ICS_Tango.svg'),
  U: flag('U', 'Uniform', 'https://upload.wikimedia.org/wikipedia/commons/e/e2/ICS_Uniform.svg'),
  V: flag('V', 'Victor', 'https://upload.wikimedia.org/wikipedia/commons/e/ef/ICS_Victor.svg'),
  W: flag('W', 'Whiskey', 'https://upload.wikimedia.org/wikipedia/commons/8/88/ICS_Whiskey.svg'),
  X: flag('X', 'X-ray', 'https://upload.wikimedia.org/wikipedia/commons/b/ba/ICS_X-ray.svg'),
  Y: flag('Y', 'Yankee', 'https://upload.wikimedia.org/wikipedia/commons/2/23/ICS_Yankee.svg'),
  Z: flag('Z', 'Zulu', 'https://upload.wikimedia.org/wikipedia/commons/c/c6/ICS_Zulu.svg')
};

const FLAGS: FlagLetter[] = COMMONNESS_ORDER.map((letter, index) => ({
  ...FLAG_DATA[letter],
  commonRank: index + 1
}));

const NAV_SIGNALS: SignalPrompt[] = [
  signal(
    'nav-port-buoy',
    'nav',
    'Keep this aid on your port side when returning from sea.',
    'Green lateral buoys are usually odd-numbered aids in the U.S. IALA-B system.',
    'official-nav-image',
    'NOAA official ATON image',
    '/assets/nav/green-buoy-image.jpg',
    'NOAA image of a green lateral buoy'
  ),
  signal(
    'nav-starboard-buoy',
    'nav',
    'Keep this aid on your starboard side when returning from sea.',
    'Red lateral buoys are usually even-numbered aids in the U.S. IALA-B system.',
    'official-nav-image',
    'NOAA official ATON image',
    '/assets/nav/red-buoy-image.jpg',
    'NOAA image of a red lateral buoy'
  ),
  signal(
    'nav-port-daybeacon',
    'nav',
    'Keep this aid on your port side when returning from sea.',
    'Green square daybeacons mark the port side of a channel.',
    'nav-square',
    'Constructed U.S. daybeacon visual'
  ),
  signal(
    'nav-starboard-daybeacon',
    'nav',
    'Keep this aid on your starboard side when returning from sea.',
    'Red triangle daybeacons mark the starboard side of a channel.',
    'nav-triangle',
    'Constructed U.S. daybeacon visual'
  ),
  signal(
    'nav-safe-water',
    'nav',
    'Safe water is available all around this aid.',
    'Red and white vertical stripes mark navigable water all around.',
    'official-nav-image',
    'NOAA official ATON image',
    '/assets/nav/safe-water-mark-image.jpg',
    'NOAA image of a safe water mark'
  ),
  signal(
    'nav-isolated-danger',
    'nav',
    'A hazard is near this aid, with navigable water around it.',
    'This official NOAA chart symbol marks an isolated danger.',
    'official-nav-symbol',
    'NOAA official chart symbol',
    '/assets/nav/v-isolated-danger.png',
    'NOAA chart symbol for isolated danger'
  ),
  signal(
    'nav-special',
    'nav',
    'This marks a special area or feature shown on charts.',
    'This official NOAA chart symbol marks a special-purpose aid.',
    'official-nav-symbol',
    'NOAA official chart symbol',
    '/assets/nav/v-spec-purp.png',
    'NOAA chart symbol for a special-purpose mark'
  ),
  signal(
    'nav-regulatory',
    'nav',
    'Follow the posted instruction, restriction, or warning.',
    'White aids with orange markings give information or regulate vessel operation.',
    'nav-regulatory',
    'Constructed U.S. regulatory marker visual'
  ),
  signal(
    'nav-mooring',
    'nav',
    'You may moor to this buoy.',
    'White buoys with a blue horizontal band are used for mooring.',
    'nav-mooring',
    'Constructed U.S. mooring buoy visual'
  )
];

const WEATHER_SIGNALS: SignalPrompt[] = [
  signal('weather-small-flag', 'weather', 'Hazardous winds or seas are expected for small craft.', 'One red pennant is the daytime display for this advisory.', 'weather-small-flag', 'Daytime coastal display'),
  signal('weather-gale-flag', 'weather', 'Gale-force winds are expected.', 'Two red pennants are the daytime display for this warning.', 'weather-gale-flag', 'Daytime coastal display'),
  signal('weather-storm-flag', 'weather', 'Storm-force winds are expected.', 'One red square flag with a black center is the daytime display for this warning.', 'weather-storm-flag', 'Daytime coastal display'),
  signal('weather-hurricane-flag', 'weather', 'Hurricane conditions are expected.', 'Two red square flags with black centers are the daytime display for this warning.', 'weather-hurricane-flag', 'Daytime coastal display'),
  signal('weather-small-light', 'weather', 'Hazardous winds or seas are expected for small craft.', 'Red over white lights are the night display for this advisory.', 'weather-small-light', 'Night coastal display'),
  signal('weather-gale-light', 'weather', 'Gale-force winds are expected.', 'White over red lights are the night display for this warning.', 'weather-gale-light', 'Night coastal display'),
  signal('weather-storm-light', 'weather', 'Storm-force winds are expected.', 'Red over red lights are the night display for this warning.', 'weather-storm-light', 'Night coastal display'),
  signal('weather-hurricane-light', 'weather', 'Hurricane conditions are expected.', 'Red-white-red lights are the night display for this warning.', 'weather-hurricane-light', 'Night coastal display')
];

const ICS_EXTRA_SIGNALS: SignalPrompt[] = [
  signal('ics-zero', 'ics', '0', 'Numeral pennant zero; pronounced Nadazero in ICS voice procedure.', 'official-ics-flag', 'ICS numeral pennant', commonsFile('ICS_Pennant_Zero.svg'), 'ICS numeral pennant zero'),
  signal('ics-one', 'ics', '1', 'Numeral pennant one; pronounced Unaone in ICS voice procedure.', 'official-ics-flag', 'ICS numeral pennant', commonsFile('ICS_Pennant_One.svg'), 'ICS numeral pennant one'),
  signal('ics-two', 'ics', '2', 'Numeral pennant two; pronounced Bissotwo in ICS voice procedure.', 'official-ics-flag', 'ICS numeral pennant', commonsFile('ICS_Pennant_Two.svg'), 'ICS numeral pennant two'),
  signal('ics-three', 'ics', '3', 'Numeral pennant three; pronounced Terrathree in ICS voice procedure.', 'official-ics-flag', 'ICS numeral pennant', commonsFile('ICS_Pennant_Three.svg'), 'ICS numeral pennant three'),
  signal('ics-four', 'ics', '4', 'Numeral pennant four; pronounced Kartefour in ICS voice procedure.', 'official-ics-flag', 'ICS numeral pennant', commonsFile('ICS_Pennant_Four.svg'), 'ICS numeral pennant four'),
  signal('ics-five', 'ics', '5', 'Numeral pennant five; pronounced Pantafive in ICS voice procedure.', 'official-ics-flag', 'ICS numeral pennant', commonsFile('ICS_Pennant_Five.svg'), 'ICS numeral pennant five'),
  signal('ics-six', 'ics', '6', 'Numeral pennant six; pronounced Soxisix in ICS voice procedure.', 'official-ics-flag', 'ICS numeral pennant', commonsFile('ICS_Pennant_Six.svg'), 'ICS numeral pennant six'),
  signal('ics-seven', 'ics', '7', 'Numeral pennant seven; pronounced Setteseven in ICS voice procedure.', 'official-ics-flag', 'ICS numeral pennant', commonsFile('ICS_Pennant_Seven.svg'), 'ICS numeral pennant seven'),
  signal('ics-eight', 'ics', '8', 'Numeral pennant eight; pronounced Oktoeight in ICS voice procedure.', 'official-ics-flag', 'ICS numeral pennant', commonsFile('ICS_Pennant_Eight.svg'), 'ICS numeral pennant eight'),
  signal('ics-nine', 'ics', '9', 'Numeral pennant nine; pronounced Novenine in ICS voice procedure.', 'official-ics-flag', 'ICS numeral pennant', commonsFile('ICS_Pennant_Niner.svg'), 'ICS numeral pennant nine'),
  signal('ics-code-answer', 'ics', 'Code/answer pennant', 'Used as the answering pennant, and as decimal point or one-half in numeric groups.', 'official-ics-flag', 'ICS code flag', commonsFile('ICS_Answer.svg'), 'ICS code and answer pennant'),
  signal('ics-first-substitute', 'ics', 'First substitute', 'Repeats the first flag in the same hoist.', 'official-ics-flag', 'ICS substitute flag', commonsFile('ICS_1st_Substitute.svg'), 'ICS first substitute flag'),
  signal('ics-second-substitute', 'ics', 'Second substitute', 'Repeats the second flag in the same hoist.', 'official-ics-flag', 'ICS substitute flag', commonsFile('ICS_2nd_Substitute.svg'), 'ICS second substitute flag'),
  signal('ics-third-substitute', 'ics', 'Third substitute', 'Repeats the third flag in the same hoist.', 'official-ics-flag', 'ICS substitute flag', commonsFile('ICS_3rd_Substitute.svg'), 'ICS third substitute flag')
];

let save = loadSave();
let current: FlagLetter | null = null;
let currentWord: string | null = null;
let currentSignal: SignalPrompt | null = null;
let promptStartedAt = 0;
let streak = 0;
let locked = false;

const root = document.querySelector<HTMLDivElement>('#game-root');
if (!root) throw new Error('Missing #game-root');

root.innerHTML = `
  <main class="app-shell">
    <section class="trainer">
      <header class="topbar">
        <div>
          <p class="eyebrow">International Code of Signals</p>
          <h1>Maritime Flag Trainer</h1>
        </div>
        <div class="toolbar">
          <label for="mode-select">Mode</label>
          <select id="mode-select"></select>
          <label for="letter-count">Letters</label>
          <select id="letter-count"></select>
          <button id="reset" type="button">Reset</button>
        </div>
      </header>

      <section class="drill" aria-live="polite">
        <div class="flag-stage">
          <div id="flag-prompt" class="flag-prompt">
            <img id="flag-image" class="flag-image" alt="" />
            <div id="word-flags" class="word-flags" aria-label="Flag word prompt"></div>
            <div id="signal-visual" class="signal-visual" aria-label="Signal prompt"></div>
          </div>
          <div id="feedback" class="feedback"></div>
        </div>
        <div class="answer-panel">
          <div class="answer-entry">
            <input id="answer-input" maxlength="1" autocomplete="off" aria-label="Type the answer" />
            <button id="check" type="button">Check</button>
            <button id="skip" type="button">Skip</button>
          </div>
          <div id="answer-grid" class="answer-grid"></div>
        </div>
      </section>

      <section class="status-band">
        <div><span>Set</span><strong id="set-label"></strong></div>
        <div><span>Accuracy</span><strong id="accuracy-label">--</strong></div>
        <div><span>Average</span><strong id="speed-label">--</strong></div>
        <div><span>Streak</span><strong id="streak-label">0</strong></div>
      </section>

      <section class="mastery">
        <div><span id="mastery-text">0% ready</span><span id="next-label"></span></div>
        <div class="meter"><span id="mastery-meter"></span></div>
      </section>
    </section>

    <aside class="roster">
      <div class="roster-head">
        <h2>Letters In Play</h2>
        <span id="count-label"></span>
      </div>
      <div id="letter-roster" class="letter-roster"></div>
      <div class="source-links">
        <a href="https://commons.wikimedia.org/wiki/Category:International_maritime_signal_flags" target="_blank" rel="noreferrer">
          ICS flag images
        </a>
        <a href="https://nauticalcharts.noaa.gov/publications/us-chart-1.html" target="_blank" rel="noreferrer">
          NOAA U.S. Chart No. 1
        </a>
        <a href="https://www.weather.gov/marine/cwd" target="_blank" rel="noreferrer">
          NWS coastal warning displays
        </a>
      </div>
    </aside>
  </main>
`;

const ui = {
  modeSelect: get<HTMLSelectElement>('mode-select'),
  select: get<HTMLSelectElement>('letter-count'),
  reset: get<HTMLButtonElement>('reset'),
  flagImage: get<HTMLImageElement>('flag-image'),
  wordFlags: get<HTMLDivElement>('word-flags'),
  signalVisual: get<HTMLDivElement>('signal-visual'),
  feedback: get<HTMLDivElement>('feedback'),
  answerInput: get<HTMLInputElement>('answer-input'),
  check: get<HTMLButtonElement>('check'),
  skip: get<HTMLButtonElement>('skip'),
  answerGrid: get<HTMLDivElement>('answer-grid'),
  setLabel: get<HTMLElement>('set-label'),
  accuracyLabel: get<HTMLElement>('accuracy-label'),
  speedLabel: get<HTMLElement>('speed-label'),
  streakLabel: get<HTMLElement>('streak-label'),
  masteryText: get<HTMLElement>('mastery-text'),
  nextLabel: get<HTMLElement>('next-label'),
  masteryMeter: get<HTMLElement>('mastery-meter'),
  countLabel: get<HTMLElement>('count-label'),
  roster: get<HTMLDivElement>('letter-roster')
};

init();

function init(): void {
  renderModeSelect();
  renderSelect();
  bindControls();
  renderAll();
  nextPrompt();
}

function bindControls(): void {
  ui.modeSelect.addEventListener('change', () => {
    save.mode = parseMode(ui.modeSelect.value);
    streak = 0;
    persist();
    renderAll();
    nextPrompt();
  });

  ui.select.addEventListener('change', () => {
    save.selectedCount = clamp(Number(ui.select.value), MIN_IN_PLAY, FLAGS.length);
    save.attempts = save.attempts.filter((attempt) => attempt.inPlayCount <= save.selectedCount);
    save.wordAttempts = save.wordAttempts.filter((attempt) => attempt.inPlayCount <= save.selectedCount);
    save.signalAttempts = save.signalAttempts.filter((attempt) => attempt.inPlayCount <= save.selectedCount);
    persist();
    renderAll();
    nextPrompt();
  });

  ui.reset.addEventListener('click', () => {
    save = defaultSave();
    streak = 0;
    persist();
    renderModeSelect();
    renderSelect();
    renderAll();
    nextPrompt();
  });

  ui.check.addEventListener('click', () => submitCurrentInput());
  ui.skip.addEventListener('click', () => {
    if (isSignalMode(save.mode)) submitSignal('', true);
    else if (save.mode === 'words') submitWord('', true);
    else submitAnswer('', true);
  });

  ui.answerInput.addEventListener('input', () => {
    const answer = ui.answerInput.value.replace(/[^a-z]/gi, '').toUpperCase();
    if (answer !== ui.answerInput.value) ui.answerInput.value = answer;
    if (isSignalMode(save.mode)) return;
    if (save.mode === 'words') {
      if (currentWord && answer.length >= currentWord.length) submitWord(answer, false);
      return;
    }
    if (/^[A-Z]$/.test(answer)) submitAnswer(answer, false);
  });

  window.addEventListener('keydown', (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey || locked) return;
    if (isSignalMode(save.mode)) return;
    if (save.mode === 'words') {
      if (event.key === 'Enter') submitCurrentInput();
      return;
    }
    const answer = event.key.toUpperCase();
    if (/^[A-Z]$/.test(answer)) {
      event.preventDefault();
      submitAnswer(answer, false);
    }
  });
}

function renderModeSelect(): void {
  ui.modeSelect.innerHTML = '';
  const modes: { value: DrillMode; label: string }[] = [
    { value: 'letters', label: 'Single flags' },
    { value: 'words', label: 'Flag words' },
    { value: 'ics', label: 'Numerals/code' },
    { value: 'nav', label: 'Nav signals' },
    { value: 'weather', label: 'U.S. weather' }
  ];

  for (const mode of modes) {
    const option = document.createElement('option');
    option.value = mode.value;
    option.textContent = mode.label;
    option.selected = mode.value === save.mode;
    ui.modeSelect.append(option);
  }
}

function renderSelect(): void {
  ui.select.innerHTML = '';
  for (let count = MIN_IN_PLAY; count <= FLAGS.length; count += 1) {
    const option = document.createElement('option');
    option.value = String(count);
    option.textContent = `${count} letters`;
    option.selected = count === save.selectedCount;
    ui.select.append(option);
  }
}

function renderAll(): void {
  renderAnswers();
  renderRoster();
  renderMetrics();
}

function renderAnswers(): void {
  ui.answerGrid.innerHTML = '';
  ui.answerGrid.className = isSignalMode(save.mode) ? 'answer-grid signal-options' : 'answer-grid';

  if (isSignalMode(save.mode)) {
    for (const answer of signalAnswerOptions()) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'signal-button';
      button.textContent = answer;
      button.addEventListener('click', () => submitSignal(answer, false));
      ui.answerGrid.append(button);
    }
    return;
  }

  for (const item of activeFlags()) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'letter-button';
    button.textContent = item.letter;
    button.title = item.phonetic;
    button.addEventListener('click', () => handleLetterButton(item.letter));
    ui.answerGrid.append(button);
  }
}

function renderRoster(): void {
  ui.roster.innerHTML = '';
  ui.countLabel.textContent = `${save.selectedCount}/26`;
  for (const item of activeFlags()) {
    const stats = letterStats(item.letter);
    const accuracy = stats.total ? `${Math.round((stats.correct / stats.total) * 100)}%` : '--';
    const avg = stats.times.length ? formatMs(avgValue(stats.times)) : '--';
    const tile = document.createElement('article');
    tile.className = 'letter-tile';
    tile.innerHTML = `
      <img src="${item.imageUrl}" alt="${item.phonetic} flag" />
      <div><strong>${item.letter}</strong><span>${item.phonetic}</span></div>
      <small>${accuracy} / ${avg}</small>
    `;
    ui.roster.append(tile);
  }
}

function renderMetrics(): void {
  const recent = isSignalMode(save.mode)
    ? recentSignalsForCurrentMode()
    : save.mode === 'words'
      ? recentWordsForCurrentSet()
      : recentForCurrentSet();
  const correct = recent.filter((attempt) => attempt.correct);
  const accuracy = recent.length ? Math.round((correct.length / recent.length) * 100) : 0;
  const avgMs = correct.length ? avgValue(correct.map((attempt) => attempt.ms)) : 0;
  const readiness = isSignalMode(save.mode) ? signalReadiness() : save.mode === 'words' ? wordReadiness() : masteryReadiness();
  const next = FLAGS[save.selectedCount];

  ui.setLabel.textContent = isSignalMode(save.mode)
    ? signalModeLabel(save.mode)
    : activeFlags()
        .map((item) => item.letter)
        .join(' ');
  ui.accuracyLabel.textContent = recent.length ? `${accuracy}%` : '--';
  ui.speedLabel.textContent = avgMs ? formatMs(avgMs) : '--';
  ui.streakLabel.textContent = `${streak} / ${bestStreakForMode()}`;
  ui.masteryText.textContent = isSignalMode(save.mode)
    ? `${activeSignals().length} ${save.mode === 'ics' ? 'flags' : 'signals'} available`
    : save.mode === 'words'
      ? `${availableWords().length} words available`
      : `${Math.round(readiness * 100)}% ready`;
  ui.nextLabel.textContent = isSignalMode(save.mode)
    ? save.mode === 'ics'
      ? 'Identify this flag'
      : 'What does this mean?'
    : save.mode === 'words'
      ? 'Read the flag word'
      : next
        ? `Next: ${next.letter} ${next.phonetic}`
        : 'Full alphabet';
  ui.masteryMeter.style.width = `${Math.round(readiness * 100)}%`;
}

function nextPrompt(): void {
  if (isSignalMode(save.mode)) {
    nextSignalPrompt();
    return;
  }

  if (save.mode === 'words') {
    nextWordPrompt();
    return;
  }

  current = pickWeighted(activeFlags());
  currentWord = null;
  currentSignal = null;
  clearPromptSurfaces();
  promptStartedAt = performance.now();
  locked = false;
  ui.flagImage.hidden = false;
  ui.flagImage.src = current.imageUrl;
  ui.flagImage.alt = `${current.phonetic} signal flag`;
  ui.feedback.textContent = '';
  ui.feedback.className = 'feedback';
  ui.answerInput.value = '';
  ui.answerInput.maxLength = 1;
  ui.answerInput.placeholder = '';
  ui.answerInput.hidden = false;
  ui.check.hidden = true;
  preloadImages();
  window.setTimeout(() => ui.answerInput.focus(), 0);
}

function nextWordPrompt(): void {
  current = null;
  currentSignal = null;
  currentWord = pickWord();
  clearPromptSurfaces();
  promptStartedAt = performance.now();
  locked = false;
  ui.flagImage.hidden = true;
  ui.wordFlags.hidden = false;
  ui.feedback.textContent = '';
  ui.feedback.className = 'feedback';
  ui.answerInput.value = '';
  ui.answerInput.maxLength = currentWord.length;
  ui.answerInput.placeholder = `${currentWord.length} letters`;
  ui.answerInput.hidden = false;
  ui.check.hidden = false;

  for (const letter of wordLetters(currentWord)) {
    const item = FLAG_DATA[letter];
    const img = document.createElement('img');
    img.src = item.imageUrl;
    img.alt = `${item.phonetic} signal flag`;
    img.title = item.phonetic;
    ui.wordFlags.append(img);
  }

  preloadImages();
  window.setTimeout(() => ui.answerInput.focus(), 0);
}

function nextSignalPrompt(): void {
  current = null;
  currentWord = null;
  currentSignal = pickSignal();
  clearPromptSurfaces();
  promptStartedAt = performance.now();
  locked = false;
  ui.flagImage.hidden = true;
  ui.wordFlags.hidden = true;
  ui.signalVisual.hidden = false;
  ui.feedback.textContent = '';
  ui.feedback.className = 'feedback';
  ui.answerInput.value = '';
  ui.answerInput.hidden = true;
  ui.check.hidden = true;
  renderSignalVisual(currentSignal);
}

function clearPromptSurfaces(): void {
  ui.flagImage.hidden = true;
  ui.flagImage.removeAttribute('src');
  ui.flagImage.alt = '';
  ui.wordFlags.hidden = true;
  ui.wordFlags.innerHTML = '';
  ui.signalVisual.hidden = true;
  ui.signalVisual.className = 'signal-visual';
  ui.signalVisual.innerHTML = '';
}

function submitAnswer(answer: string, skipped: boolean): void {
  if (!current || locked) return;
  locked = true;

  const ms = Math.round(performance.now() - promptStartedAt);
  const normalized = answer.toUpperCase();
  const correct = !skipped && normalized === current.letter;

  save.attempts.push({
    letter: current.letter,
    answer: skipped ? '' : normalized,
    correct,
    fast: correct && ms <= FAST_MS,
    ms,
    at: Date.now(),
    inPlayCount: save.selectedCount
  });
  save.attempts = save.attempts.slice(-MAX_ATTEMPTS);

  streak = correct ? streak + 1 : 0;
  save.bestStreak = Math.max(save.bestStreak, streak);

  ui.feedback.textContent = correct ? `${current.letter} ${current.phonetic} - ${formatMs(ms)}` : `${current.letter} ${current.phonetic}`;
  ui.feedback.className = `feedback ${correct ? 'is-correct' : 'is-wrong'}`;

  if (isMastered() && save.selectedCount < FLAGS.length) {
    save.selectedCount += 1;
    const added = FLAGS[save.selectedCount - 1];
    ui.feedback.textContent = `Added ${added.letter} ${added.phonetic}`;
    ui.feedback.className = 'feedback is-unlocked';
    renderSelect();
  }

  persist();
  renderAll();
  window.setTimeout(nextPrompt, correct ? 420 : 900);
}

function submitWord(answer: string, skipped: boolean): void {
  if (!currentWord || locked) return;
  locked = true;

  const ms = Math.round(performance.now() - promptStartedAt);
  const normalized = answer.toUpperCase();
  const correct = !skipped && normalized === currentWord;

  save.wordAttempts.push({
    mode: 'words',
    word: currentWord,
    answer: skipped ? '' : normalized,
    correct,
    fast: correct && ms <= WORD_FAST_MS,
    ms,
    at: Date.now(),
    inPlayCount: save.selectedCount
  });
  save.wordAttempts = save.wordAttempts.slice(-MAX_WORD_ATTEMPTS);

  streak = correct ? streak + 1 : 0;
  save.bestWordStreak = Math.max(save.bestWordStreak, streak);

  ui.feedback.textContent = correct ? `${currentWord} - ${formatMs(ms)}` : currentWord;
  ui.feedback.className = `feedback ${correct ? 'is-correct' : 'is-wrong'}`;

  persist();
  renderAll();
  window.setTimeout(nextPrompt, correct ? 620 : 1300);
}

function submitSignal(answer: string, skipped: boolean): void {
  if (!currentSignal || locked || !isSignalMode(save.mode)) return;
  locked = true;

  const ms = Math.round(performance.now() - promptStartedAt);
  const correct = !skipped && answer === currentSignal.answer;

  save.signalAttempts.push({
    mode: save.mode,
    signalId: currentSignal.id,
    answer: skipped ? '' : answer,
    correct,
    fast: correct && ms <= SIGNAL_FAST_MS,
    ms,
    at: Date.now(),
    inPlayCount: save.selectedCount
  });
  save.signalAttempts = save.signalAttempts.slice(-MAX_SIGNAL_ATTEMPTS);

  streak = correct ? streak + 1 : 0;
  save.bestSignalStreak = Math.max(save.bestSignalStreak, streak);

  ui.feedback.textContent = correct
    ? `${currentSignal.answer} - ${formatMs(ms)}`
    : `${currentSignal.answer}: ${currentSignal.detail}`;
  ui.feedback.className = `feedback ${correct ? 'is-correct' : 'is-wrong'}`;

  persist();
  renderAll();
  window.setTimeout(nextPrompt, correct ? 720 : 1800);
}

function submitCurrentInput(): void {
  if (isSignalMode(save.mode)) submitSignal('', false);
  else if (save.mode === 'words') submitWord(ui.answerInput.value.trim(), false);
  else submitAnswer(ui.answerInput.value.trim(), false);
}

function handleLetterButton(letter: LetterId): void {
  if (isSignalMode(save.mode)) return;
  if (save.mode === 'letters') {
    submitAnswer(letter, false);
    return;
  }
  if (!currentWord || locked || ui.answerInput.value.length >= currentWord.length) return;
  ui.answerInput.value = `${ui.answerInput.value}${letter}`;
  ui.answerInput.focus();
  if (ui.answerInput.value.length >= currentWord.length) submitWord(ui.answerInput.value, false);
}

function activeFlags(): FlagLetter[] {
  return FLAGS.slice(0, save.selectedCount);
}

function activeSignals(): SignalPrompt[] {
  if (save.mode === 'weather') return WEATHER_SIGNALS;
  if (save.mode === 'ics') return ICS_EXTRA_SIGNALS;
  return NAV_SIGNALS;
}

function signalAnswerOptions(): string[] {
  return Array.from(new Set(activeSignals().map((signalItem) => signalItem.answer)));
}

function pickSignal(): SignalPrompt {
  const signals = activeSignals();
  const recent = save.signalAttempts.filter((attempt) => attempt.mode === save.mode).slice(-18);
  const weighted = signals.map((signalItem) => {
    const misses = recent.filter((attempt) => attempt.signalId === signalItem.id && !attempt.correct).length;
    const seen = recent.some((attempt) => attempt.signalId === signalItem.id);
    let weight = 1 + misses * 1.3;
    if (!seen) weight += 1.2;
    if (currentSignal?.id === signalItem.id && signals.length > 1) weight *= 0.2;
    return { signalItem, weight };
  });

  let roll = Math.random() * weighted.reduce((sum, item) => sum + item.weight, 0);
  for (const item of weighted) {
    roll -= item.weight;
    if (roll <= 0) return item.signalItem;
  }
  return weighted[0].signalItem;
}

function renderSignalVisual(signalItem: SignalPrompt): void {
  ui.signalVisual.className = `signal-visual ${signalItem.visualClass}`;
  ui.signalVisual.innerHTML = `
    <div class="signal-context">${signalItem.context}</div>
    <div class="signal-art">${signalItem.imageUrl ? officialImageMarkup(signalItem) : signalMarkup(signalItem.visualClass)}</div>
  `;
}

function officialImageMarkup(signalItem: SignalPrompt): string {
  return `<img class="official-signal-image" src="${signalItem.imageUrl}" alt="${signalItem.imageAlt ?? signalItem.answer}" />`;
}

function signalMarkup(visualClass: string): string {
  switch (visualClass) {
    case 'nav-can':
      return '<div class="waterline"></div><div class="buoy buoy-can"><span>3</span></div>';
    case 'nav-nun':
      return '<div class="waterline"></div><div class="buoy buoy-nun"><span>4</span></div>';
    case 'nav-square':
      return '<div class="daypost"></div><div class="dayboard day-square"></div>';
    case 'nav-triangle':
      return '<div class="daypost"></div><div class="dayboard day-triangle"></div>';
    case 'nav-safe-water':
      return '<div class="waterline"></div><div class="topmark sphere"></div><div class="buoy buoy-safe"></div>';
    case 'nav-danger':
      return '<div class="waterline"></div><div class="topmark double-sphere"><i></i><i></i></div><div class="buoy buoy-danger"></div>';
    case 'nav-special':
      return '<div class="waterline"></div><div class="topmark x-mark"></div><div class="buoy buoy-special"></div>';
    case 'nav-regulatory':
      return '<div class="waterline"></div><div class="buoy buoy-regulatory"><i></i></div>';
    case 'nav-mooring':
      return '<div class="waterline"></div><div class="buoy buoy-mooring"></div>';
    case 'weather-small-flag':
      return '<div class="flagpole"></div><div class="pennant pennant-one"></div>';
    case 'weather-gale-flag':
      return '<div class="flagpole"></div><div class="pennant pennant-top"></div><div class="pennant pennant-bottom"></div>';
    case 'weather-storm-flag':
      return '<div class="flagpole"></div><div class="storm-flag"></div>';
    case 'weather-hurricane-flag':
      return '<div class="flagpole"></div><div class="storm-flag storm-top"></div><div class="storm-flag storm-bottom"></div>';
    case 'weather-small-light':
      return '<div class="light-stack"><i class="red-light"></i><i class="white-light"></i></div>';
    case 'weather-gale-light':
      return '<div class="light-stack"><i class="white-light"></i><i class="red-light"></i></div>';
    case 'weather-storm-light':
      return '<div class="light-stack"><i class="red-light"></i><i class="red-light"></i></div>';
    case 'weather-hurricane-light':
      return '<div class="light-stack"><i class="red-light"></i><i class="white-light"></i><i class="red-light"></i></div>';
    default:
      return '';
  }
}

function signal(
  id: string,
  mode: SignalMode,
  answer: string,
  detail: string,
  visualClass: string,
  context: string,
  imageUrl?: string,
  imageAlt?: string
): SignalPrompt {
  return { id, mode, answer, detail, visualClass, context, imageUrl, imageAlt };
}

function isSignalMode(mode: DrillMode): mode is SignalMode {
  return mode === 'nav' || mode === 'weather' || mode === 'ics';
}

function parseMode(value: string): DrillMode {
  if (value === 'words' || value === 'nav' || value === 'weather' || value === 'ics') return value;
  return 'letters';
}

function signalModeLabel(mode: SignalMode): string {
  if (mode === 'ics') return 'ICS numerals and code flags';
  return mode === 'weather' ? 'U.S. weather displays' : 'U.S. navigation aids';
}

function bestStreakForMode(): number {
  if (isSignalMode(save.mode)) return save.bestSignalStreak;
  return save.mode === 'words' ? save.bestWordStreak : save.bestStreak;
}

function availableWords(): string[] {
  const allowed = new Set(activeFlags().map((item) => item.letter));
  return WORD_BANK.filter((word) => wordLetters(word).every((letter) => allowed.has(letter)));
}

function pickWord(): string {
  const words = availableWords();
  if (!words.length) return randomLetters(4);

  const recent = save.wordAttempts.slice(-18);
  const weighted = words.map((word) => {
    const misses = recent.filter((attempt) => attempt.word === word && !attempt.correct).length;
    const seen = recent.some((attempt) => attempt.word === word);
    let weight = 1 + misses * 1.2;
    if (!seen) weight += 1.4;
    if (currentWord === word && words.length > 1) weight *= 0.2;
    return { word, weight };
  });

  let roll = Math.random() * weighted.reduce((sum, item) => sum + item.weight, 0);
  for (const item of weighted) {
    roll -= item.weight;
    if (roll <= 0) return item.word;
  }
  return weighted[0].word;
}

function randomLetters(length: number): string {
  const letters = activeFlags().map((item) => item.letter);
  return Array.from({ length }, () => letters[Math.floor(Math.random() * letters.length)]).join('');
}

function wordLetters(word: string): LetterId[] {
  return word.split('').filter((letter): letter is LetterId => COMMONNESS_ORDER.includes(letter as LetterId));
}

function pickWeighted(active: FlagLetter[]): FlagLetter {
  const recent = save.attempts.slice(-50);
  const newest = active[active.length - 1].letter;
  const weighted = active.map((item) => {
    const stats = letterStats(item.letter);
    const misses = recent.filter((attempt) => attempt.letter === item.letter && !attempt.correct).length;
    const seen = recent.some((attempt) => attempt.letter === item.letter);
    let weight = 1 + misses * 0.8;
    if (!seen || stats.total === 0) weight += 1.8;
    if (item.letter === newest && active.length > MIN_IN_PLAY) weight += 1.3;
    if (current?.letter === item.letter && active.length > 1) weight *= 0.35;
    return { item, weight };
  });

  let roll = Math.random() * weighted.reduce((sum, item) => sum + item.weight, 0);
  for (const item of weighted) {
    roll -= item.weight;
    if (roll <= 0) return item.item;
  }
  return active[0];
}

function isMastered(): boolean {
  const recent = recentForCurrentSet();
  const needed = Math.min(72, Math.max(24, save.selectedCount * 3));
  if (recent.length < needed) return false;

  const correct = recent.filter((attempt) => attempt.correct);
  const fastCorrect = recent.filter((attempt) => attempt.fast);
  const accuracy = correct.length / recent.length;
  const fastRate = fastCorrect.length / recent.length;
  const avgMs = correct.length ? avgValue(correct.map((attempt) => attempt.ms)) : Number.POSITIVE_INFINITY;
  const coverageTarget = Math.min(save.selectedCount, Math.max(MIN_IN_PLAY, Math.ceil(save.selectedCount * 0.72)));
  const coverage = new Set(fastCorrect.map((attempt) => attempt.letter)).size;

  return accuracy >= 0.9 && fastRate >= 0.75 && avgMs <= FAST_MS && coverage >= coverageTarget;
}

function masteryReadiness(): number {
  const recent = recentForCurrentSet();
  if (!recent.length) return 0;

  const needed = Math.min(72, Math.max(24, save.selectedCount * 3));
  const correct = recent.filter((attempt) => attempt.correct);
  const fastCorrect = recent.filter((attempt) => attempt.fast);
  const accuracy = correct.length / recent.length;
  const fastRate = fastCorrect.length / recent.length;
  const avgMs = correct.length ? avgValue(correct.map((attempt) => attempt.ms)) : FAST_MS * 2;
  const speedScore = clamp((FAST_MS * 1.45 - avgMs) / (FAST_MS * 0.65), 0, 1);
  const coverageTarget = Math.min(save.selectedCount, Math.max(MIN_IN_PLAY, Math.ceil(save.selectedCount * 0.72)));
  const coverage = new Set(fastCorrect.map((attempt) => attempt.letter)).size / coverageTarget;

  return clamp(recent.length / needed * 0.18 + accuracy / 0.9 * 0.28 + fastRate / 0.75 * 0.24 + speedScore * 0.15 + coverage * 0.15, 0, 1);
}

function wordReadiness(): number {
  const recent = recentWordsForCurrentSet();
  if (!recent.length) return 0;

  const correct = recent.filter((attempt) => attempt.correct);
  const fastCorrect = recent.filter((attempt) => attempt.fast);
  const accuracy = correct.length / recent.length;
  const fastRate = fastCorrect.length / recent.length;
  const avgMs = correct.length ? avgValue(correct.map((attempt) => attempt.ms)) : WORD_FAST_MS * 2;
  const speedScore = clamp((WORD_FAST_MS * 1.45 - avgMs) / (WORD_FAST_MS * 0.8), 0, 1);

  return clamp(accuracy * 0.48 + fastRate * 0.28 + speedScore * 0.24, 0, 1);
}

function signalReadiness(): number {
  const recent = recentSignalsForCurrentMode();
  if (!recent.length) return 0;

  const correct = recent.filter((attempt) => attempt.correct);
  const fastCorrect = recent.filter((attempt) => attempt.fast);
  const accuracy = correct.length / recent.length;
  const fastRate = fastCorrect.length / recent.length;
  const coverage = new Set(correct.map((attempt) => attempt.signalId)).size / activeSignals().length;

  return clamp(accuracy * 0.45 + fastRate * 0.25 + coverage * 0.3, 0, 1);
}

function recentForCurrentSet(): Attempt[] {
  const needed = Math.min(72, Math.max(24, save.selectedCount * 3));
  return save.attempts.filter((attempt) => attempt.inPlayCount === save.selectedCount).slice(-needed);
}

function recentWordsForCurrentSet(): WordAttempt[] {
  return save.wordAttempts.filter((attempt) => attempt.inPlayCount === save.selectedCount).slice(-36);
}

function recentSignalsForCurrentMode(): SignalAttempt[] {
  if (!isSignalMode(save.mode)) return [];
  return save.signalAttempts.filter((attempt) => attempt.mode === save.mode).slice(-40);
}

function letterStats(letter: LetterId): { total: number; correct: number; times: number[] } {
  const attempts = save.attempts.filter((attempt) => attempt.letter === letter && attempt.inPlayCount <= save.selectedCount);
  const correct = attempts.filter((attempt) => attempt.correct);
  return { total: attempts.length, correct: correct.length, times: correct.map((attempt) => attempt.ms) };
}

function preloadImages(): void {
  for (const item of activeFlags()) {
    const img = new Image();
    img.src = item.imageUrl;
  }
}

function flag(letter: LetterId, phonetic: string, imageUrl: string): Omit<FlagLetter, 'commonRank'> {
  return {
    letter,
    phonetic,
    imageUrl,
    pageUrl: `https://commons.wikimedia.org/wiki/File:ICS_${phonetic}.svg`
  };
}

function commonsFile(fileName: string): string {
  return `https://commons.wikimedia.org/wiki/Special:Redirect/file/${encodeURIComponent(fileName)}`;
}

function loadSave(): SaveData {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '') as Partial<SaveData>;
    return {
      mode: parseMode(parsed.mode ?? 'letters'),
      selectedCount: clamp(Math.floor(parsed.selectedCount ?? MIN_IN_PLAY), MIN_IN_PLAY, FLAGS.length),
      attempts: Array.isArray(parsed.attempts) ? parsed.attempts.filter(isAttempt).slice(-MAX_ATTEMPTS) : [],
      wordAttempts: Array.isArray(parsed.wordAttempts)
        ? parsed.wordAttempts.filter(isWordAttempt).slice(-MAX_WORD_ATTEMPTS)
        : [],
      signalAttempts: Array.isArray(parsed.signalAttempts)
        ? parsed.signalAttempts.filter(isSignalAttempt).slice(-MAX_SIGNAL_ATTEMPTS)
        : [],
      bestStreak: Math.max(0, Math.floor(parsed.bestStreak ?? 0)),
      bestWordStreak: Math.max(0, Math.floor(parsed.bestWordStreak ?? 0)),
      bestSignalStreak: Math.max(0, Math.floor(parsed.bestSignalStreak ?? 0))
    };
  } catch {
    return defaultSave();
  }
}

function defaultSave(): SaveData {
  return {
    mode: 'letters',
    selectedCount: MIN_IN_PLAY,
    attempts: [],
    wordAttempts: [],
    signalAttempts: [],
    bestStreak: 0,
    bestWordStreak: 0,
    bestSignalStreak: 0
  };
}

function persist(): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(save));
}

function isAttempt(value: unknown): value is Attempt {
  if (!value || typeof value !== 'object') return false;
  const attempt = value as Attempt;
  return COMMONNESS_ORDER.includes(attempt.letter) && typeof attempt.correct === 'boolean' && typeof attempt.ms === 'number';
}

function isWordAttempt(value: unknown): value is WordAttempt {
  if (!value || typeof value !== 'object') return false;
  const attempt = value as WordAttempt;
  return (
    typeof attempt.word === 'string' &&
    wordLetters(attempt.word).join('') === attempt.word &&
    typeof attempt.correct === 'boolean' &&
    typeof attempt.ms === 'number'
  );
}

function isSignalAttempt(value: unknown): value is SignalAttempt {
  if (!value || typeof value !== 'object') return false;
  const attempt = value as SignalAttempt;
  return (
    isSignalMode(attempt.mode) &&
    activeSignalsForMode(attempt.mode).some((signalItem) => signalItem.id === attempt.signalId) &&
    typeof attempt.correct === 'boolean' &&
    typeof attempt.ms === 'number'
  );
}

function activeSignalsForMode(mode: SignalMode): SignalPrompt[] {
  if (mode === 'weather') return WEATHER_SIGNALS;
  if (mode === 'ics') return ICS_EXTRA_SIGNALS;
  return NAV_SIGNALS;
}

function get<T extends HTMLElement>(id: string): T {
  const element = document.getElementById(id);
  if (!element) throw new Error(`Missing #${id}`);
  return element as T;
}

function avgValue(values: number[]): number {
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function formatMs(ms: number): string {
  return `${(ms / 1000).toFixed(2)}s`;
}
