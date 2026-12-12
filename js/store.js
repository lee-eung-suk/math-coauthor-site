// ══════════════════════════════════════════════════════
//  회차 목록 — 기본 회차 + 직접 추가한 회차
//  추가한 회차는 구글 시트의 '__meetings__' 줄에 JSON 으로 저장된다.
//  (Apps Script 를 다시 배포하지 않아도 되도록 기존 표를 그대로 쓴다)
// ══════════════════════════════════════════════════════
import { BUILTIN_MEETINGS, withStatus } from './data.js';
import * as CM from './comments.js';

const KEY = '__meetings__';

function parse(row){
  try {
    const m = JSON.parse(row.body);
    if(!m || !m.id || !m.date) return null;
    return { ...m, notes: [], _rowId: row.id };
  } catch { return null; }
}

/** 기본 회차 + 추가한 회차를 날짜순으로, 상태까지 매겨서 돌려준다. */
export async function loadMeetings(opts){
  let added = [];
  try {
    added = (await CM.listComments(KEY, opts)).map(parse).filter(Boolean);
  } catch { /* 못 불러와도 기본 회차는 보여 준다 */ }

  const byId = new Map();
  for(const m of BUILTIN_MEETINGS) byId.set(m.id, { ...m, _builtin: true });
  for(const m of added) byId.set(m.id, { ...byId.get(m.id), ...m });

  return withStatus([...byId.values()]);
}

/** 다음 회차 번호를 짐작한다. 1차·2차·3차 → '4차' */
export function guessNo(list){
  const ns = list.map(m => parseInt(String(m.no), 10)).filter(n => !isNaN(n));
  return (ns.length ? Math.max(...ns) + 1 : list.length + 1) + '차';
}

export function guessId(list){
  let n = list.length + 1;
  const has = id => list.some(m => m.id === id);
  while(has('m' + n)) n++;
  return 'm' + n;
}

/** 회차 하나 추가 */
export async function addMeeting({ id, no, date, title, summary }){
  const body = JSON.stringify({ id, no, date, title: title || '', summary: summary || '' });
  return CM.addComment(KEY, no, body);
}

/** 추가한 회차 지우기 (기본 회차는 지울 수 없다) */
export async function removeMeeting(m){
  if(!m._rowId) throw new Error('기본 회차는 지울 수 없습니다.');
  return CM.removeComment(KEY, m._rowId);
}
