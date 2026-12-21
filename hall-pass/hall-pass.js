const issue = Date.parse('2026-12-22T21:30:00Z');
const form = document.querySelector('form');
const expiry = document.querySelector('#expiry');
const duration = document.querySelector('#duration');
const ticket = document.querySelector('.ticket');
const undo = document.querySelector('#undo');
const announce = document.querySelector('output');
const formatter = new Intl.DateTimeFormat('en-GB', { year:'numeric', month:'short', day:'numeric', hour:'2-digit', minute:'2-digit', hourCycle:'h23', timeZone:'UTC' });
const permitted = new Set([2, 24, 168]);
let selected = 24;
const history = [];
function draw(n, direction) {
  const end = new Date(issue + n * 3600000);
  expiry.dateTime = end.toISOString();
  expiry.textContent = formatter.format(end) + ' UTC';
  duration.textContent = n === 168 ? 'Valid for 7 days' : 'Valid for ' + n + ' hours';
  announce.value = 'Draft expires ' + expiry.textContent;
  ticket.classList.remove('feed','rewind');
  if (direction) {
    void ticket.offsetHeight;
    ticket.classList.add(direction);
  }
  undo.disabled = !history.length;
}
form.addEventListener('change', (e) => {
  if (!e.target.matches('[name=duration]')) return;
  const next = Number(new FormData(form).get('duration'));
  if (!permitted.has(next) || selected === next) return;
  history.push(selected);
  const move = next > selected ? 'feed' : 'rewind';
  selected = next;
  draw(selected, move);
});
undo.addEventListener('click', () => {
  if (!history.length) return;
  const prior = history.pop();
  const move = prior > selected ? 'feed' : 'rewind';
  selected = prior;
  form.querySelector('[value="' + prior + '"]').checked = true;
  draw(selected, move);
  if (undo.disabled) form.querySelector(':checked').focus();
});
form.addEventListener('reset', () => queueMicrotask(() => {
  history.length = 0;
  selected = 24;
  draw(selected, null);
}));
draw(selected, null);
