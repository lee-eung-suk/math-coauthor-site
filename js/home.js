import { DRIVE_URL } from './data.js';
import { loadMeetings } from './store.js';
import { $, esc, theme, fmtDate, dday, footMode } from './ui.js';
import * as CM from './comments.js';

theme();
$('#driveLink').href = DRIVE_URL;
footMode(CM.isShared);

loadMeetings().then(async list => {
  const m = list.find(x => x.status === 'next') || list[list.length - 1];
  $('#next').innerHTML = `
    <span class="next__tag">${m.status === 'next' ? '다음 협의' : '가장 최근 협의'}</span>
    <b class="next__date">${esc(fmtDate(m.date))} ${esc(m.no)} 협의</b>
    <span class="next__title">${esc(m.title || '')}</span>
    <span class="next__dday">${esc(dday(m.date))}</span>
    <a class="next__go" href="meetings#${m.id}">협의록 열기 →</a>`;
  try {
    const map = await CM.allCounts();
    const n = list.reduce((s, x) => s + (map[x.id] || 0), 0);
    $('#mCount').textContent =
      `${list.map(x => x.no).join(' · ')} 협의 — 지금까지 적힌 글 ${n}건`;
  } catch {}
});
