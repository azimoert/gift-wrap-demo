const form = document.querySelector('#quote');
const result = document.querySelector('#result');
const price = new Intl.NumberFormat('ru-RU');

function showEstimate(event) {
  event.preventDefault();
  const options = new FormData(form);
  const wrapping = Number(options.get('gift'));
  const card = Number(options.get('card'));
  const total = wrapping + card;
  const breakdown = card ? 'Упаковка ' + price.format(wrapping) + ' ₽ + открытка ' + price.format(card) + ' ₽' : 'Упаковка с лентой';
  result.textContent = breakdown + '. Итого ' + price.format(total) + ' ₽.';
}

form.addEventListener('submit', showEstimate);
form.addEventListener('change', () => { result.textContent = ''; });

const customForm = document.querySelector('#custom-quote');
const customResult = document.querySelector('#custom-result');
const dimensionWarning = document.querySelector('#dimension-warning');
const dimensionFields = ['length', 'width', 'height'].map((name) => customForm.elements.namedItem(name));
const meters = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 2 });
const tariffs = [
  { size: 'XS', below: 25, base: 550, double: 650, handmade: 750 },
  { size: 'S', below: 50, base: 900, double: 1050, handmade: 1200 },
  { size: 'M', below: 100, base: 1400, double: 1600, handmade: 1800 },
  { size: 'L', below: 150, base: 2000, double: 2500, handmade: 2600 },
  { size: 'XL', below: 200, base: 3400, double: 3800, handmade: 4200 },
  { size: '2XL', below: 300, base: 5700, double: 6200, handmade: 6700 },
  { size: '3XL', below: 400, base: 7000, double: 7500, handmade: 8200 },
  { size: '4XL', below: 500, base: 8600, double: 9300, handmade: 10000 },
  { size: '5XL', below: 600, base: 10600, double: 11400, handmade: 12200 },
  { size: '6XL', below: Infinity, base: 13200, double: 14100, handmade: 15000 },
];

function paperRange(tier, index) {
  const lower = meters.format((tariffs[index - 1]?.below ?? 0) / 100);
  return Number.isFinite(tier.below)
    ? lower + '–' + meters.format(tier.below / 100)
    : 'от ' + lower;
}

const tariffRows = document.querySelector('#tariff-rows');
tariffRows.replaceChildren(...tariffs.map((tier, index) => {
  const row = document.createElement('tr');
  const label = document.createElement('th');
  label.scope = 'row';
  label.textContent = tier.size;
  row.append(label);
  [paperRange(tier, index), price.format(tier.base), price.format(tier.double), price.format(tier.handmade)]
    .forEach((value) => { row.insertCell().textContent = value; });
  return row;
}));

function estimatePaper(length, width, height) {
  // Inputs are converted to millimeters so rounding at tariff boundaries is exact.
  const rollWidth = 700;
  const overlap = 30;
  const candidates = [
    { across: length + height, along: 2 * (width + height) + overlap },
    { across: width + height, along: 2 * (length + height) + overlap },
  ];
  const fitting = candidates.filter((sheet) => sheet.across <= rollWidth);
  return Math.ceil(Math.min(...fitting.map((sheet) => sheet.along)) / 10);
}

function showCustomEstimate(event) {
  event.preventDefault();
  const options = new FormData(customForm);
  const dimensions = ['length', 'width', 'height'].map((key) => Math.round(Number(options.get(key)) * 10));
  const paper = estimatePaper(...dimensions);
  if (!Number.isFinite(paper)) {
    customResult.textContent = 'Для этих размеров нужна более широкая бумага или стык. Стоимость уточнит мастер.';
    return;
  }
  const tariff = tariffs.find((tier) => paper < tier.below);
  const wrapping = tariff[options.get('type')];
  const card = Number(options.get('card'));
  const extra = card ? ' + мини-открытка ' + price.format(card) + ' ₽' : '';
  customResult.textContent = 'Примерно ' + meters.format(paper / 100) + ' м бумаги, размер ' + tariff.size + ' (' + paperRange(tariff, tariffs.indexOf(tariff)) + ' м). Упаковка ' + price.format(wrapping) + ' ₽' + extra + '. Итого около ' + price.format(wrapping + card) + ' ₽.';
}

customForm.addEventListener('submit', showCustomEstimate);
customForm.addEventListener('input', () => {
  customResult.textContent = '';
  const [length, width, height] = dimensionFields.map((field) => Math.round(field.valueAsNumber * 10));
  const tooLarge = dimensionFields.some((field) => field.validity.rangeOverflow);
  const needsSeam = Math.min(length, width) + height > 700;
  dimensionWarning.textContent = tooLarge || needsSeam
    ? 'Эта коробка выходит за пределы расчёта. Для неё попросите мастера оценить упаковку по размерам.'
    : '';
});

const movingGifts = window.matchMedia('((min-width: 1280px) and (hover: hover)) or (min-width: 1350px)');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const gifts = document.querySelectorAll('.side-gift');
let giftFrame = 0;

function updateGiftOffsets() {
  giftFrame = 0;
  const animate = movingGifts.matches && !reduceMotion.matches;
  // Wrap outside the viewport so the gifts never jump across visible content.
  const buffer = 100;
  const travel = window.innerHeight + 2 * buffer;
  gifts.forEach((gift, index) => {
    const speed = [1.32, 1.48, 1.62, 1.42, 1.58, 1.26][index];
    const start = gift.offsetTop;
    const position = start + buffer - window.scrollY * speed;
    const wrapped = ((position % travel) + travel) % travel - buffer;
    gift.style.setProperty('--gift-offset', (animate ? wrapped - start : 0) + 'px');
  });
}

function scheduleGiftUpdate() {
  if (!giftFrame) giftFrame = window.requestAnimationFrame(updateGiftOffsets);
}

window.addEventListener('scroll', scheduleGiftUpdate, { passive: true });
window.addEventListener('resize', scheduleGiftUpdate);
movingGifts.addEventListener('change', scheduleGiftUpdate);
reduceMotion.addEventListener('change', scheduleGiftUpdate);
updateGiftOffsets();
