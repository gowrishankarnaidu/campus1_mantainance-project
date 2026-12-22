'use strict';
/* ====== Config & helpers ====== */
let BASE = (localStorage.getItem('apiBase') || 'http://localhost:2007').replace(/\/+$/, '');
const S = { users: [], assets: [], depts: [], reqs: [], maint: [], tech: '' };
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const lc = s => String(s || '').toLowerCase();
const nowIso = () => new Date(Date.now() - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 19);
const fd = d => d ? new Date(d).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' }) : '—';
const by = (l, k, id) => l.find(x => x[k] == id);
const uname = id => by(S.users, 'userId', id)?.name || (id ? '#' + id : '—');
const aname = id => by(S.assets, 'assetId', id)?.assetName || (id ? '#' + id : '—');
const techName = id => +id ? uname(id) : 'Unassigned';
const techs = () => { const t = S.users.filter(u => /tech/i.test(u.role)); return t.length ? t : S.users; };
const badge = s => `<span class="bd s-${lc(s).replace(/\s+/g, '-')}">${esc(s || '—')}</span>`;
const prio = p => `<span class="bd p-${lc(p)}">${esc(p || '—')}</span>`;
const STATUSES = ['Pending', 'Assigned', 'In Progress', 'Resolved', 'Closed'];
const PRIOS = ['Low', 'Medium', 'High', 'Critical'];

async function api(method, path, body) {
  let r;
  try {
    r = await fetch(BASE + path, { method, headers: body ? { 'Content-Type': 'application/json' } : {}, body: body ? JSON.stringify(body) : undefined });
  } catch (e) { throw new Error(`Cannot reach ${BASE}. Check the backend is running and the URL in Settings.`); }
  const t = await r.text(); let d = t;
  try { d = t ? JSON.parse(t) : null; } catch { /* plain-text reply (delete endpoints) */ }
  if (!r.ok) throw new Error((d && d.message) || `HTTP ${r.status} ${r.statusText} on ${method} ${path}`);
  if (typeof d === 'string' && /^error$/i.test(d.trim())) throw new Error('Server could not complete the action (it may be linked to other records).');
  return d;
}
function toast(msg, type = 'success') {
  const t = document.createElement('div'); t.className = 'toast-i ' + type;
  t.innerHTML = `<i class="bi bi-${type === 'success' ? 'check-circle-fill' : 'exclamation-triangle-fill'}"></i><span>${esc(msg)}</span>`;
  $('#toasts').append(t); setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 300); }, 4000);
}
async function run(fn, ok) { try { const r = await fn(); if (ok) toast(ok); return r ?? true; } catch (e) { toast(e.message, 'error'); return false; } }

/* ====== Modal / confirm ====== */
let MS = null; const MD = new bootstrap.Modal('#mdl');
function modal(title, body, onSave, btn = 'Save', lg = false, danger = false) {
  $('#mt').textContent = title; $('#mb').innerHTML = body; $('#mdlg').classList.toggle('modal-lg', lg);
  $('#mf').style.display = onSave ? '' : 'none'; const b = $('#msave'); b.textContent = btn; b.className = 'btn ' + (danger ? 'btn-danger-s' : 'btn-p'); MS = onSave; MD.show();
}
$('#mform').addEventListener('submit', async e => {
  e.preventDefault(); if (!MS) return; const b = $('#msave'); b.disabled = true;
  const ok = await MS(Object.fromEntries(new FormData(e.target))); b.disabled = false; if (ok !== false) MD.hide();
});
const confirmBox = (msg, fn) => modal('Please confirm', `<p class="mb-0">${msg}</p>`, async () => { const ok = await fn(); return ok; }, 'Delete', false, true);

/* ====== Form builder ====== */
function fld(n, l, v = '', t = 'text', o = null, ro = false) {
  const col = t === 'textarea' ? 'col-12' : 'col-md-6'; let inner;
  if (o) inner = `<select name="${n}" class="form-select" required>${o.map(x => { const [a, b] = Array.isArray(x) ? x : [x, x]; return `<option value="${esc(a)}" ${a == v ? 'selected' : ''}>${esc(b)}</option>`; }).join('')}</select>`;
  else if (t === 'textarea') inner = `<textarea name="${n}" class="form-control" rows="3" required>${esc(v)}</textarea>`;
  else inner = `<input name="${n}" type="${t}" class="form-control" value="${esc(v)}" ${ro ? 'readonly' : ''} required>`;
  return `<div class="${col}"><label class="form-label fw-semibold">${l}</label>${inner}</div>`;
}
const form = html => `<div class="row g-3">${html}</div>`;
const deptOpts = () => S.depts.map(d => [d.departmentId, `${d.departmentName}(#${d.departmentId})`]);

/* ====== Generic CRUD config: users / assets / departments ====== */
const E = {
  users: { title: 'Users', sing: 'user', id: 'userId', manualId: true, list: 'users', add: '/users/add', upd: '/users/update/', del: '/users/delete/',
    cols: [['userId', 'ID'], ['name', 'Name'], ['email', 'Email'], ['phone', 'Phone'], ['role', 'Role'], ['departmentId', 'Department', v => esc(by(S.depts, 'departmentId', v)?.departmentName || v)]],
    fields: () => [['userId', 'User ID', 'number'], ['name', 'Full name'], ['email', 'Email', 'email'], ['password', 'Password', 'text'], ['phone', 'Phone', 'tel'], ['role', 'Role', 'select', ['Admin', 'Technician', 'Staff', 'Student']], ['departmentId', 'Department', 'select', deptOpts()]] },
  assets: { title: 'Assets', sing: 'asset', id: 'assetId', list: 'assets', add: '/asset/add', upd: '/asset/update/', del: '/asset/delete/',
    cols: [['assetId', 'ID'], ['assetName', 'Name'], ['assetCode', 'Code'], ['assetType', 'Type'], ['departmentId', 'Department', v => esc(by(S.depts, 'departmentId', v)?.departmentName || v)], ['location', 'Location'], ['purchaseDate', 'Purchased'], ['assetStatus', 'Status']],
    fields: () => [['assetName', 'Asset name'], ['assetCode', 'Asset code'], ['assetType', 'Type'], ['departmentId', 'Department', 'select', deptOpts()], ['location', 'Location'], ['purchaseDate', 'Purchase date', 'date'], ['assetStatus', 'Status', 'select', ['Active', 'Under Maintenance', 'Retired']]] },
  departments: { title: 'Departments', sing: 'department', id: 'departmentId', list: 'depts', add: '/department/add', upd: '/department/update/', del: '/department/delete/',
    cols: [['departmentId', 'ID'], ['departmentName', 'Name'], ['building', 'Building'], ['floor', 'Floor']],
    fields: () => [['departmentName', 'Department name'], ['building', 'Building'], ['floor', 'Floor', 'number']] }
};
const NUM = new Set(['userId', 'departmentId', 'floor', 'assetId', 'technicianId', 'requestId']);
const coerce = o => { for (const k in o) if (NUM.has(k) && o[k] !== '') o[k] = Number(o[k]); return o; };
const CF = { users: { role: '', dept: '' } }; const q = {};

function crud(k) {
  const c = E[k];
  $('#app').innerHTML = `<div class="view"><div class="page-h"><div><h4>${c.title}</h4><p>Manage ${c.title.toLowerCase()} stored in your database</p></div><button class="btn btn-p" data-a="cAdd" data-t="${k}"><i class="bi bi-plus-lg me-1"></i>Add ${c.sing}</button></div>
  <div class="toolbar"><input id="cs" class="form-control grow" placeholder="Search ${c.title.toLowerCase()}…" value="${esc(q[k] || '')}">
  ${k === 'users' ? `<select id="fr" class="form-select w-auto"><option value="">All roles</option>${['Admin', 'Technician', 'Staff', 'Student'].map(r => `<option ${CF.users.role === r ? 'selected' : ''}>${r}</option>`).join('')}</select><select id="fdp" class="form-select w-auto"><option value="">All departments</option>${deptOpts().map(([a, b]) => `<option value="${a}" ${CF.users.dept == a ? 'selected' : ''}>${esc(b)}</option>`).join('')}</select>` : ''}</div>
  <div class="cardx table-wrap"><div id="ct"></div></div></div>`;
  const draw = async () => {
    let rows = S[c.list];
    if (k === 'users' && (CF.users.role || CF.users.dept)) {
      try {
        if (CF.users.role) rows = await api('GET', '/users/role/' + encodeURIComponent(CF.users.role));
        if (CF.users.dept) { const d = await api('GET', '/users/department/' + CF.users.dept); rows = CF.users.role ? rows.filter(u => d.some(x => x.userId == u.userId)) : d; }
      } catch (e) { toast(e.message, 'error'); rows = []; }
    }
    const s = lc(q[k]); rows = rows.filter(r => !s || Object.values(r).some(v => lc(v).includes(s)));
    $('#ct').innerHTML = rows.length ? `<table class="tbl"><thead><tr>${c.cols.map(x => `<th>${x[1]}</th>`).join('')}<th></th></tr></thead><tbody>${rows.map(r => `<tr>${c.cols.map(([f, , fn]) => `<td>${fn ? fn(r[f]) : esc(r[f])}</td>`).join('')}<td class="text-nowrap"><button class="act" title="Edit" data-a="cEdit" data-t="${k}" data-id="${r[c.id]}"><i class="bi bi-pencil"></i></button><button class="act del" title="Delete" data-a="cDel" data-t="${k}" data-id="${r[c.id]}"><i class="bi bi-trash"></i></button></td></tr>`).join('')}</tbody></table>` : empty(`No ${c.title.toLowerCase()} found`);
  };
  $('#cs').oninput = e => { q[k] = e.target.value; draw(); };
  if (k === 'users') { $('#fr').onchange = e => { CF.users.role = e.target.value; draw(); }; $('#fdp').onchange = e => { CF.users.dept = e.target.value; draw(); }; }
  draw();
}
const empty = t => `<div class="empty"><i class="bi bi-inbox"></i>${t}</div>`;
function cForm(k, row) {
  const c = E[k], edit = !!row;
  const fs = c.fields().filter(f => !(f[0] === 'userId' && false)).map(([n, l, t = 'text', o]) => fld(n, l, row?.[n] ?? '', t === 'select' ? 'text' : t, t === 'select' ? o : null, edit && n === 'userId')).join('');
  modal(`${edit ? 'Edit' : 'Add'} ${c.sing}`, form(fs), async v => {
    const body = coerce({ ...(row || {}), ...v });
    if (!edit && !c.manualId) delete body[c.id];
    const ok = await run(() => api(edit ? 'PUT' : 'POST', edit ? c.upd + row[c.id] : c.add, body), `${c.sing[0].toUpperCase() + c.sing.slice(1)} ${edit ? 'updated' : 'created'}`);
    if (ok) await loadAll(); return ok;
  });
}

/* ====== Dashboard ====== */
function dash() {
  const c = s => S.reqs.filter(r => lc(r.status) === s).length;
  const stats = [['Total Users', S.users.length, 'people', 'c1', 'Registered accounts'], ['Total Assets', S.assets.length, 'box-seam', 'c2', 'Tracked campus assets'], ['Pending Requests', c('pending'), 'hourglass-split', 'c3', 'Waiting for action'], ['Resolved Requests', c('resolved'), 'check2-circle', 'c4', 'Completed jobs']];
  const n = S.reqs.length || 1, seg = [['Pending', c('pending') + c('assigned'), '#f59e0b'], ['In Progress', c('in progress'), '#7c3aed'], ['Resolved', c('resolved') + c('closed'), '#10b981']];
  let acc = 0; const grad = seg.map(([, v, col]) => { const s = acc; acc += v / n * 100; return `${col} ${s}% ${acc}%`; }).join(',');
  const recent = [...S.reqs].sort((a, b) => b.requestId - a.requestId).slice(0, 6);
  const acts = [...S.maint].sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt)).slice(0, 6);
  $('#app').innerHTML = `<div class="view"><div class="page-h"><div><h4>Dashboard</h4><p>Live overview of campus maintenance</p></div><button class="btn btn-p" data-a="rAdd"><i class="bi bi-plus-lg me-1"></i>New request</button></div>
  <div class="row g-3 mb-3">${stats.map(([l, v, i, cl, d], x) => `<div class="col-6 col-xl-3"><div class="cardx hov stat" style="animation-delay:${x * 80}ms"><span class="ic ${cl}"><i class="bi bi-${i}"></i></span><div><b data-count="${v}">0</b><small>${l}</small><small class="d-block">${d}</small></div></div></div>`).join('')}</div>
  <div class="row g-3"><div class="col-xl-8"><div class="cardx"><div class="d-flex justify-content-between mb-2"><h6 class="fw-bold">Recent maintenance requests</h6><a href="#requests">View all</a></div><div class="table-wrap">${S.reqs.length ? `<table class="tbl"><thead><tr><th>ID</th><th>Title</th><th>Asset</th><th>Priority</th><th>Status</th></tr></thead><tbody>${recent.map(r => `<tr><td>#${r.requestId}</td><td class="fw-semibold">${esc(r.title)}</td><td>${esc(aname(r.assetId))}</td><td>${prio(r.priority)}</td><td>${badge(r.status)}</td></tr>`).join('')}</tbody></table>` : empty('No requests yet')}</div></div></div>
  <div class="col-xl-4"><div class="cardx h-100"><h6 class="fw-bold mb-3">Request status overview</h6><div class="d-flex align-items-center gap-3 flex-wrap justify-content-center"><div class="donut" style="background:${S.reqs.length ? `conic-gradient(${grad})` : '#ece9f6'}"><div><span><b>${S.reqs.length}</b><small class="text-muted">requests</small></span></div></div><div>${seg.map(([l, v, col]) => `<div class="lg"><i style="background:${col}"></i>${l}<b class="ms-2">${v}</b></div>`).join('')}</div></div></div></div>
  <div class="col-12"><div class="cardx"><h6 class="fw-bold">Recent campus maintenance activity</h6>${acts.length ? acts.map(m => `<div class="act-item"><span class="ic"><i class="bi bi-wrench-adjustable"></i></span><div class="flex-grow-1"><div class="fw-semibold">Request #${m.requestId} · ${esc(m.updateDescription)}</div><small class="text-muted">${esc(techName(m.technicianId))} · ${fd(m.updatedAt)}</small></div>${badge(m.updateStatus)}</div>`).join('') : empty('No maintenance activity yet')}</div></div></div></div>`;
  document.querySelectorAll('[data-count]').forEach(el => {
    const t = +el.dataset.count, st = performance.now(), red = matchMedia('(prefers-reduced-motion:reduce)').matches;
    const f = now => { const p = red ? 1 : Math.min(1, (now - st) / 900); el.textContent = Math.round(t * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(f); }; requestAnimationFrame(f);
  });
}

/* ====== Service requests ====== */
function requests() {
  $('#app').innerHTML = `<div class="view"><div class="page-h"><div><h4>Service Requests</h4><p>Create, assign and track maintenance requests</p></div><button class="btn btn-p" data-a="rAdd"><i class="bi bi-plus-lg me-1"></i>Create new request</button></div>
  <div class="toolbar"><input id="rs" class="form-control grow" placeholder="Search title, description, asset, requester…"><select id="fs" class="form-select w-auto"><option value="">All statuses</option>${STATUSES.map(s => `<option>${s}</option>`).join('')}</select><select id="fp" class="form-select w-auto"><option value="">All priorities</option>${PRIOS.map(s => `<option>${s}</option>`).join('')}</select><button class="btn-i" id="rr" title="Refresh"><i class="bi bi-arrow-clockwise"></i></button></div>
  <div class="cardx table-wrap"><div id="rt"><div class="skel"></div></div></div></div>`;
  let rows = [];
  const draw = () => {
    const s = lc($('#rs').value);
    const l = rows.filter(r => !s || [r.title, r.description, aname(r.assetId), uname(r.userId), r.requestId].some(v => lc(v).includes(s)));
    $('#rt').innerHTML = l.length ? `<table class="tbl"><thead><tr><th>ID</th><th>Title</th><th>Description</th><th>Requested by</th><th>Asset</th><th>Priority</th><th>Status</th><th>Technician</th><th>Created</th><th>Actions</th></tr></thead><tbody>${l.map(r => `<tr><td>#${r.requestId}</td><td class="fw-semibold">${esc(r.title)}</td><td class="desc">${esc(r.description)}</td><td>${esc(uname(r.userId))}</td><td>${esc(aname(r.assetId))}</td><td>${prio(r.priority)}</td><td>${badge(r.status)}</td><td>${esc(techName(r.technicianId))}</td><td class="text-nowrap">${fd(r.createdAt)}</td><td class="text-nowrap">${[['view', 'eye', 'View details'], ['rEdit', 'pencil', 'Edit'], ['assign', 'person-plus', 'Assign technician'], ['stat', 'arrow-repeat', 'Update status'], ['hist', 'clock-history', 'Maintenance history'], ['rDel', 'trash', 'Delete']].map(([a, i, t]) => `<button class="act ${a === 'rDel' ? 'del' : ''}" title="${t}" data-a="${a}" data-id="${r.requestId}"><i class="bi bi-${i}"></i></button>`).join('')}</td></tr>`).join('')}</tbody></table>` : empty('No matching requests');
  };
  const load = async () => {
    $('#rt').innerHTML = '<div class="skel"></div>';
    try {
      const st = $('#fs').value, pr = $('#fp').value; let l = null;
      if (st) l = await api('GET', '/service/status/' + encodeURIComponent(st));
      if (pr) { const p = await api('GET', '/service/priority/' + encodeURIComponent(pr)); l = l ? l.filter(x => p.some(y => y.requestId == x.requestId)) : p; }
      if (!l) { l = await api('GET', '/service/getAll'); S.reqs = l; }
      rows = [...l].sort((a, b) => b.requestId - a.requestId); draw();
    } catch (e) { toast(e.message, 'error'); $('#rt').innerHTML = empty('Could not load requests'); }
  };
  $('#rs').oninput = draw; $('#fs').onchange = load; $('#fp').onchange = load; $('#rr').onclick = async () => { await loadAll(true); };
  load();
}
function rForm(r) {
  const e = !!r;
  modal(e ? 'Edit request #' + r.requestId : 'Create new request', form(
    fld('title', 'Title', r?.title) + fld('priority', 'Priority', r?.priority || 'Medium', 'text', PRIOS) +
    fld('userId', 'Requested by', r?.userId, 'text', S.users.map(u => [u.userId, `${u.name} (#${u.userId})`])) +
    fld('assetId', 'Asset', r?.assetId, 'text', S.assets.map(a => [a.assetId, `${a.assetName} (#${a.assetId})`])) +
    fld('description', 'Description', r?.description, 'textarea')), async v => {
    const body = coerce({ ...(r || { status: 'Pending', technicianId: 0, createdAt: nowIso() }), ...v });
    if (!e) delete body.requestId;
    const ok = await run(() => api(e ? 'PUT' : 'POST', e ? '/service/update/' + r.requestId : '/service/add', body), e ? 'Request updated' : 'Request created');
    if (ok) await loadAll(); return ok;
  }, e ? 'Save changes' : 'Create request', true);
}
function assign(r) {
  const t = techs();
  modal('Assign technician · #' + r.requestId, t.length ? form(fld('technicianId', 'Technician', r.technicianId, 'text', t.map(u => [u.userId, `${u.name} (#${u.userId})`])).replace('col-md-6', 'col-12')) : '<p class="mb-0">No users with the role "Technician" exist yet. Add one in Users first.</p>', t.length ? async v => {
    const ok = await run(async () => { await api('PUT', `/service/upd/${r.requestId}/${v.technicianId}`); if (lc(r.status) === 'pending') await api('PUT', `/service/${r.requestId}/status/Assigned`); }, 'Technician assigned');
    if (ok) await loadAll(); return ok;
  } : null, 'Assign');
}
function setStatus(r) {
  modal('Update status · #' + r.requestId, form(fld('status', 'New status', r.status, 'text', STATUSES).replace('col-md-6', 'col-12')), async v => {
    const ok = await run(() => api('PUT', `/service/${r.requestId}/status/${encodeURIComponent(v.status)}`), 'Status updated'); if (ok) await loadAll(); return ok;
  }, 'Update status');
}
function view(r) {
  modal('Request #' + r.requestId, `<div class="info-grid">${[['Title', esc(r.title)], ['Status', badge(r.status)], ['Priority', prio(r.priority)], ['Requested by', esc(uname(r.userId))], ['Asset', esc(aname(r.assetId))], ['Technician', esc(techName(r.technicianId))], ['Created', fd(r.createdAt)], ['Resolved', fd(r.resolvedAt)]].map(([a, b]) => `<div><small>${a}</small><b>${b}</b></div>`).join('')}</div><hr><small class="text-muted">Description</small><p class="mb-0">${esc(r.description)}</p>`, null, '', true);
}

/* ====== Technician workspace ====== */
function tech() {
  const T = techs(); if (!S.tech && T.length) S.tech = T[0].userId;
  const mine = S.reqs.filter(r => +r.technicianId === +S.tech);
  const c = f => mine.filter(f).length;
  const st = [['Assigned tasks', mine.length, 'list-task', 'c1'], ['Pending', c(r => ['pending', 'assigned'].includes(lc(r.status))), 'hourglass-split', 'c3'], ['In progress', c(r => lc(r.status) === 'in progress'), 'gear-wide-connected', 'c2'], ['Completed', c(r => ['resolved', 'closed'].includes(lc(r.status))), 'check2-circle', 'c4']];
  $('#app').innerHTML = `<div class="view"><div class="page-h"><div><h4>Technician Workspace</h4><p>Tasks assigned to the selected technician</p></div><select id="ts" class="form-select w-auto">${T.length ? T.map(u => `<option value="${u.userId}" ${u.userId == S.tech ? 'selected' : ''}>${esc(u.name)} (#${u.userId})</option>`).join('') : '<option value="">No technicians found</option>'}</select></div>
  <div class="row g-3 mb-3">${st.map(([l, v, i, cl], x) => `<div class="col-6 col-xl-3"><div class="cardx hov stat" style="animation-delay:${x * 70}ms"><span class="ic ${cl}"><i class="bi bi-${i}"></i></span><div><b data-count="${v}">0</b><small>${l}</small></div></div></div>`).join('')}</div>
  <div class="row g-3"><div class="col-xl-8"><div class="row g-3">${mine.length ? mine.map(r => `<div class="col-md-6"><div class="cardx hov task"><div class="d-flex justify-content-between gap-2"><b>#${r.requestId} ${esc(r.title)}</b>${badge(r.status)}</div><div class="meta"><span><i class="bi bi-box-seam me-1"></i>${esc(aname(r.assetId))}</span><span><i class="bi bi-geo-alt me-1"></i>${esc(by(S.assets, 'assetId', r.assetId)?.location || '—')}</span><span><i class="bi bi-person me-1"></i>${esc(techName(r.technicianId))}</span></div>${prio(r.priority)}<div class="btns">${['pending', 'assigned'].includes(lc(r.status)) ? `<button class="btn-sm-p" data-a="start" data-id="${r.requestId}">Start work</button>` : ''}<button class="btn-sm-p" data-a="note" data-id="${r.requestId}">Add note</button><button class="btn-sm-p" data-a="stat" data-id="${r.requestId}">Update status</button>${['resolved', 'closed'].includes(lc(r.status)) ? '' : `<button class="btn-sm-p" data-a="resolve" data-id="${r.requestId}">Mark resolved</button>`}<button class="btn-sm-p" data-a="hist" data-id="${r.requestId}">Updates</button></div></div></div>`).join('') : `<div class="col-12"><div class="cardx">${empty('No tasks assigned to this technician')}</div></div>`}</div></div>
  <div class="col-xl-4"><form class="cardx" id="wf"><h6 class="fw-bold mb-3">Work update</h6><div class="row g-3">
  <div class="col-12"><label class="form-label fw-semibold">Request ID</label><input name="requestId" type="number" min="1" list="rl" class="form-control" placeholder="Type or pick a request ID" required><datalist id="rl">${[...mine, ...S.reqs.filter(r => !mine.includes(r))].map(r => `<option value="${r.requestId}">${esc(r.title)}</option>`).join('')}</datalist></div>
  ${fld('technicianId', 'Technician ID', S.tech, 'number').replace('col-md-6', 'col-12')}
  ${fld('updateDescription', 'Work description', '', 'textarea')}
  ${fld('updateStatus', 'Updated status', 'In Progress', 'text', STATUSES.slice(1)).replace('col-md-6', 'col-12')}
  ${fld('updatedAt', 'Updated date & time', nowIso().slice(0, 16), 'datetime-local').replace('col-md-6', 'col-12')}
  </div><button type="submit" class="btn btn-p w-100 mt-3"><i class="bi bi-send me-1"></i>Submit update</button></form></div></div></div>`;
  $('#ts').onchange = e => { S.tech = e.target.value; tech(); };
  $('#wf [name=requestId]').oninput = e => { const r = rq(e.target.value); if (r && +r.technicianId) $('#wf [name=technicianId]').value = r.technicianId; };
  $('#wf').onsubmit = async e => { e.preventDefault(); const v = coerce(Object.fromEntries(new FormData(e.target))); if (!rq(v.requestId)) return toast(`Request #${v.requestId} does not exist`, 'error'); if (await postUpdate(v)) tech(); };
  count();
}
async function postUpdate(v) {
  const ok = await run(async () => {
    await api('POST', '/maintenance/add', { requestId: +v.requestId, technicianId: +v.technicianId, updateDescription: v.updateDescription, updateStatus: v.updateStatus, updatedAt: v.updatedAt });
    const r = by(S.reqs, 'requestId', v.requestId); if (r && lc(r.status) !== lc(v.updateStatus)) await api('PUT', `/service/${v.requestId}/status/${encodeURIComponent(v.updateStatus)}`);
  }, 'Work update saved');
  if (ok) await loadAll(true); return ok;
}
function count() {
  document.querySelectorAll('[data-count]').forEach(el => {
    const t = +el.dataset.count, st = performance.now(), red = matchMedia('(prefers-reduced-motion:reduce)').matches;
    const f = now => { const p = red ? 1 : Math.min(1, (now - st) / 900); el.textContent = Math.round(t * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(f); }; requestAnimationFrame(f);
  });
}
const quick = (r, status, desc) => postUpdate({ requestId: r.requestId, technicianId: +r.technicianId || +S.tech, updateDescription: desc, updateStatus: status, updatedAt: nowIso() });

/* ====== Maintenance history & tracking ====== */
async function history(id) {
  const reqOpts = S.reqs.map(r => `<option value="${r.requestId}" ${r.requestId == id ? 'selected' : ''}>#${r.requestId} · ${esc(r.title)}</option>`).join('');
  $('#app').innerHTML = `<div class="view"><div class="page-h"><div><h4>Maintenance History</h4><p>Track a request from creation to resolution</p></div></div>
  <div class="toolbar"><select id="hu" class="form-select w-auto"><option value="">All users</option>${S.users.map(u => `<option value="${u.userId}">${esc(u.name)} (#${u.userId})</option>`).join('')}</select><select id="hr" class="form-select grow"><option value="">Select a request…</option>${reqOpts}</select></div>
  <div id="trk"></div>
  <div class="cardx mt-3"><h6 class="fw-bold">All maintenance updates</h6><div class="table-wrap">${S.maint.length ? `<table class="tbl"><thead><tr><th>ID</th><th>Request</th><th>Technician</th><th>Description</th><th>Status</th><th>Updated</th><th></th></tr></thead><tbody>${[...S.maint].sort((a, b) => b.updateId - a.updateId).map(m => `<tr><td>#${m.updateId}</td><td><a href="#history/${m.requestId}">#${m.requestId}</a></td><td>${esc(techName(m.technicianId))}</td><td class="desc">${esc(m.updateDescription)}</td><td>${badge(m.updateStatus)}</td><td class="text-nowrap">${fd(m.updatedAt)}</td><td class="text-nowrap"><button class="act" data-a="mEdit" data-id="${m.updateId}" title="Edit"><i class="bi bi-pencil"></i></button><button class="act del" data-a="mDel" data-id="${m.updateId}" title="Delete"><i class="bi bi-trash"></i></button></td></tr>`).join('')}</tbody></table>` : empty('No maintenance updates yet')}</div></div></div>`;
  $('#hu').onchange = async e => {
    if (!e.target.value) { $('#hr').innerHTML = '<option value="">Select a request…</option>' + reqOpts; return; }
    try { const l = await api('GET', '/service/user/' + e.target.value); $('#hr').innerHTML = '<option value="">Select a request…</option>' + l.map(r => `<option value="${r.requestId}">#${r.requestId} · ${esc(r.title)}</option>`).join(''); if (!l.length) toast('This user has no requests', 'error'); } catch (x) { toast(x.message, 'error'); }
  };
  $('#hr').onchange = e => e.target.value && track(e.target.value);
  if (id) track(id);
}
async function track(id) {
  const box = $('#trk'); box.innerHTML = '<div class="skel"></div>';
  try {
    const [r, ms] = await Promise.all([api('GET', '/service/getById/' + id), api('GET', '/maintenance/request/' + id)]);
    if (!r) { box.innerHTML = empty('Request not found'); return; }
    const ev = [{ t: 'Request created', d: r.createdAt, s: 'Pending', x: r.title }];
    if (+r.technicianId) ev.push({ t: 'Technician assigned', d: null, s: 'Assigned', x: techName(r.technicianId) + ' is responsible for this request' });
    [...ms].sort((a, b) => new Date(a.updatedAt) - new Date(b.updatedAt)).forEach(m => ev.push({ t: lc(m.updateStatus) === 'in progress' && !ev.some(e => e.t === 'Work started') ? 'Work started' : lc(m.updateStatus) === 'resolved' ? 'Request resolved' : 'Maintenance update added', d: m.updatedAt, s: m.updateStatus, x: m.updateDescription }));
    if (r.resolvedAt && !ev.some(e => e.t === 'Request resolved')) ev.push({ t: 'Request resolved', d: r.resolvedAt, s: 'Resolved', x: 'Marked as resolved' });
    const a = by(S.assets, 'assetId', r.assetId) || {}, u = by(S.users, 'userId', r.userId) || {};
    box.innerHTML = `<div class="row g-3"><div class="col-lg-5"><div class="cardx"><div class="d-flex justify-content-between mb-3"><h6 class="fw-bold mb-0">#${r.requestId} · ${esc(r.title)}</h6>${badge(r.status)}</div><p class="text-muted">${esc(r.description)}</p><div class="info-grid">${[['Priority', prio(r.priority)], ['Created', fd(r.createdAt)], ['Requester', esc(u.name || '#' + r.userId)], ['Requester email', esc(u.email || '—')], ['Asset', esc(a.assetName || '#' + r.assetId)], ['Location', esc(a.location || '—')], ['Technician', esc(techName(r.technicianId))]].map(([k, v]) => `<div><small>${k}</small><b>${v}</b></div>`).join('')}</div></div></div>
    <div class="col-lg-7"><div class="cardx"><h6 class="fw-bold mb-3">Progress timeline</h6><ul class="tl">${ev.map((e, i) => `<li class="done" style="animation-delay:${i * 90}ms"><h6>${e.t} ${badge(e.s)}</h6><small>${e.d ? fd(e.d) : 'Time not recorded'}</small><div>${esc(e.x)}</div></li>`).join('')}</ul></div></div></div>`;
  } catch (e) { toast(e.message, 'error'); box.innerHTML = empty('Could not load request'); }
}

/* ====== Settings & endpoint tester ====== */
function settings() {
  $('#app').innerHTML = `<div class="view"><div class="page-h"><div><h4>Settings</h4><p>Backend connection</p></div></div><div class="cardx" style="max-width:720px"><label class="form-label fw-semibold">Backend URL</label><div class="d-flex gap-2"><input id="bu" class="form-control" value="${esc(BASE)}"><button class="btn btn-p" id="bs">Save</button></div>
  <hr><div class="d-flex justify-content-between align-items-center mb-2"><h6 class="fw-bold mb-0">Endpoint check</h6><button class="btn-sm-p" id="bt">Run read-only test</button></div><div id="tr" class="small text-muted">Runs every GET endpoint against your server. No data is changed.</div></div></div>`;
  $('#bs').onclick = () => { BASE = $('#bu').value.trim().replace(/\/+$/, ''); localStorage.setItem('apiBase', BASE); toast('Backend URL saved'); loadAll(); };
  $('#bt').onclick = async () => {
    const u = S.users[0]?.userId, a = S.assets[0]?.assetId, d = S.depts[0]?.departmentId, r = S.reqs[0]?.requestId, m = S.maint[0]?.updateId;
    const L = ['/users/users', '/users/role/Technician', u != null && '/users/user/' + u, d != null && '/users/department/' + d, '/asset/getAll', a != null && '/asset/getById/' + a, '/department/getAll', d != null && '/department/getById/' + d, '/service/getAll', r != null && '/service/getById/' + r, u != null && '/service/user/' + u, '/service/status/Pending', '/service/priority/High', '/maintenance/getAll', m != null && '/maintenance/getById/' + m, r != null && '/maintenance/request/' + r].filter(Boolean);
    $('#tr').innerHTML = '';
    for (const p of L) {
      const t0 = performance.now(); let ok = true, msg = '';
      try { await api('GET', p); } catch (e) { ok = false; msg = e.message; }
      $('#tr').insertAdjacentHTML('beforeend', `<div class="py-1"><i class="bi bi-${ok ? 'check-circle-fill text-success' : 'x-circle-fill text-danger'} me-2"></i><code>GET ${p}</code> ${ok ? Math.round(performance.now() - t0) + ' ms' : esc(msg)}</div>`);
    }
    $('#tr').insertAdjacentHTML('beforeend', '<div class="pt-2">Write endpoints (POST/PUT/DELETE) are exercised by the forms.</div>');
  };
}

/* ====== Actions (event delegation) ====== */
const rq = id => by(S.reqs, 'requestId', id);
const ACT = {
  cAdd: (_, t) => cForm(t), cEdit: (id, t) => cForm(t, by(S[E[t].list], E[t].id, id)),
  cDel: (id, t) => confirmBox(`Delete this ${E[t].sing} permanently?`, async () => { const ok = await run(() => api('DELETE', E[t].del + id), 'Deleted'); if (ok) await loadAll(); return ok; }),
  rAdd: () => rForm(), rEdit: id => rForm(rq(id)), view: id => view(rq(id)), assign: id => assign(rq(id)), stat: id => setStatus(rq(id)),
  rDel: id => confirmBox(`Delete request #${id}? This cannot be undone.`, async () => { const ok = await run(() => api('DELETE', '/service/delete/' + id), 'Request deleted'); if (ok) await loadAll(); return ok; }),
  hist: id => { location.hash = '#history/' + id; },
  start: id => quick(rq(id), 'In Progress', 'Work started'), resolve: id => quick(rq(id), 'Resolved', 'Work completed, request resolved'),
  note: id => { const r = rq(id); const sel = $('#wf [name=requestId]'); if (sel) { sel.value = id; sel.dispatchEvent(new Event('input')); $('#wf [name=updateDescription]').focus(); $('#wf').scrollIntoView({ behavior: 'smooth' }); } },
  mEdit: id => { const m = by(S.maint, 'updateId', id); modal('Edit update #' + id, form(fld('updateDescription', 'Description', m.updateDescription, 'textarea') + fld('updateStatus', 'Status', m.updateStatus, 'text', STATUSES)), async v => { const ok = await run(() => api('PUT', '/maintenance/updt/' + id, { ...m, ...v }), 'Update saved'); if (ok) await loadAll(); return ok; }); },
  mDel: id => confirmBox('Delete this maintenance update?', async () => { const ok = await run(() => api('DELETE', '/maintenance/delete/' + id), 'Update deleted'); if (ok) await loadAll(); return ok; })
};
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b && ACT[b.dataset.a]) ACT[b.dataset.a](b.dataset.id, b.dataset.t); });

/* ====== Router, shell, boot ====== */
const NAV = [['dash', 'Dashboard', 'grid-1x2'], ['requests', 'Service Requests', 'clipboard2-check'], ['tech', 'Technician Workspace', 'tools'], ['assets', 'Assets', 'box-seam'], ['departments', 'Departments', 'building'], ['users', 'Users', 'people'], ['history', 'Maintenance History', 'clock-history'], ['settings', 'Settings', 'gear']];
$('#nav').innerHTML = NAV.map(([k, l, i]) => `<a href="#${k}" data-k="${k}"><i class="bi bi-${i}"></i>${l}</a>`).join('');
const VIEWS = { dash, requests, tech, assets: () => crud('assets'), departments: () => crud('departments'), users: () => crud('users'), history: a => history(a), settings };
function route() {
  const [k0, arg] = location.hash.slice(1).split('/'); const k = VIEWS[k0] ? k0 : 'dash';
  document.querySelectorAll('#nav a').forEach(a => a.classList.toggle('active', a.dataset.k === k));
  const label = NAV.find(n => n[0] === k)[1];
  $('#crumb').innerHTML = `<li class="breadcrumb-item">CampusFix</li><li class="breadcrumb-item ${arg ? '' : 'active fw-semibold'}">${label}</li>${arg ? `<li class="breadcrumb-item active fw-semibold">Request #${esc(arg)}</li>` : ''}`;
  VIEWS[k](arg); $('#sidebar').classList.remove('open'); $('#scrim').classList.remove('show'); scrollTo(0, 0);
}
function bell() {
  const p = S.reqs.filter(r => lc(r.status) === 'pending'); const b = $('#nbadge');
  b.textContent = p.length; b.classList.toggle('d-none', !p.length);
  $('#nlist').innerHTML = `<div class="px-2 pb-1 fw-bold">Pending requests</div>` + (p.length ? p.slice(0, 5).map(r => `<a class="dropdown-item rounded small text-wrap" href="#history/${r.requestId}">#${r.requestId} · ${esc(r.title)}</a>`).join('') : '<div class="px-2 text-muted small">Nothing waiting</div>');
}
async function loadAll(manual) {
  const btn = $('#refresh'); btn.classList.add('spin');
  const P = { users: '/users/users', assets: '/asset/getAll', depts: '/department/getAll', reqs: '/service/getAll', maint: '/maintenance/getAll' }, ks = Object.keys(P);
  const rs = await Promise.allSettled(ks.map(k => api('GET', P[k])));
  let bad = 0; const msgs = new Set();
  rs.forEach((r, i) => { if (r.status === 'fulfilled') S[ks[i]] = Array.isArray(r.value) ? r.value : []; else { bad++; msgs.add(r.reason.message); } });
  msgs.forEach(m => toast(m, 'error'));
  $('#conn').className = 'dot ' + (bad ? 'bad' : 'ok'); $('#connTxt').textContent = bad ? 'Backend unreachable' : 'Connected to ' + BASE.replace(/^https?:\/\//, '');
  btn.classList.remove('spin'); bell(); if (manual && !bad) toast('Data refreshed'); route();
}
$('#refresh').onclick = () => loadAll(true);
$('#burger').onclick = () => { $('#sidebar').classList.toggle('open'); $('#scrim').classList.toggle('show'); };
$('#scrim').onclick = () => { $('#sidebar').classList.remove('open'); $('#scrim').classList.remove('show'); };
addEventListener('hashchange', route);
$('#app').innerHTML = '<div class="row g-3"><div class="col-3"><div class="skel"></div></div><div class="col-3"><div class="skel"></div></div><div class="col-3"><div class="skel"></div></div><div class="col-3"><div class="skel"></div></div></div>';
loadAll();