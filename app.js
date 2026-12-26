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
