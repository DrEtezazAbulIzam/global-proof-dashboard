import Serial from './Serial';
import { DataTable, ViewToggle, useView, type Column } from './DataTable';
import { useCallback, useState } from 'react';
import { Alert, Avatar, Box, Button, Card, CardContent, Chip, Dialog, DialogActions, DialogContent, DialogTitle, Stack, TextField, Typography } from '@mui/material';

const STRIPE = { active: '#703E98', pending: '#D9730D', stopped: '#E5484D' };
import { api, type AdminUser, type User } from '../api';
import { useI18n } from '../i18n';
import { Empty, Search } from './common';
import { dur } from './common';
import AddIcon from '@mui/icons-material/PersonAddAlt1Rounded';
import LoginAsIcon from '@mui/icons-material/LoginRounded';

/** Accounts: search, disable / enable (signs the account out of every device), grant or remove admin. */
// the app the administrator opens as another user
const APP_URL = (import.meta.env.VITE_APP_URL as string | undefined) ?? 'https://global-proof.elcdt.com/app/';

export default function Users({ me, onAdd }: { me: User; onAdd: () => void }) {
  const { s, num, date } = useI18n();
  const [rows, setRows] = useState<AdminUser[] | null>(null);
  const [busy, setBusy] = useState<number | null>(null);
  const search = useCallback((q: string) => { api.users(q).then(setRows).catch(() => setRows([])); }, []);

  // the reviewer's code in report numbers (GP-EA-01-26)
  const [codeFor, setCodeFor] = useState<AdminUser | null>(null);
  const [code, setCode] = useState('');
  const [codeErr, setCodeErr] = useState('');
  const openCode = (u: AdminUser) => { setCodeFor(u); setCode(u.reviewer_code ?? ''); setCodeErr(''); };
  const saveCode = async () => {
    const u = codeFor!; const v = code.trim().toUpperCase();
    // empty: back to the platform's single sequence (GP-01-26)
    if (v && !/^[A-Z][A-Z0-9]{0,5}$/.test(v)) { setCodeErr(s.badCode); return; }
    try {
      await api.updateUser(u.id, { reviewer_code: v });
      setRows((xs) => xs?.map((x) => (x.id === u.id ? { ...x, reviewer_code: v || undefined } : x)) ?? null);
      setCodeFor(null);
    } catch (e) { setCodeErr((e as { status?: number }).status === 409 ? s.codeTaken : s.badCode); }
  };
  const codeChip = (u: AdminUser) => (
    <Chip size="small" variant="outlined" clickable onClick={() => openCode(u)} data-testid="reviewer-code"
      label={<bdi dir="ltr">{u.reviewer_code ?? '—'}</bdi>} sx={{ fontWeight: 800, borderColor: '#703E98', color: '#703E98' }} />
  );

  const update = async (u: AdminUser, body: { disabled?: boolean; role?: 'user' | 'admin'; restore?: boolean; approved?: boolean; reject?: boolean }) => {
    setBusy(u.id);
    try {
      await api.updateUser(u.id, body);
      const { restore, reject, ...rest } = body;
      const extra = { ...(restore ? { deleted_at: null } : {}), ...(reject ? { approved: false, disabled: true } : {}), ...(body.approved ? { disabled: false } : {}) };
      setRows((xs) => xs?.map((x) => (x.id === u.id ? { ...x, ...rest, ...extra } : x)) ?? null);
    }
    finally { setBusy(null); }
  };

  const [view, setView] = useView('admin-lists');
  const status = (u: AdminUser) => (u.deleted_at ? 'stopped' : !u.approved && !u.disabled ? 'pending' : u.disabled ? 'stopped' : 'active') as keyof typeof STRIPE;
  const statusLabel = (u: AdminUser) => (u.deleted_at ? s.deletedBy : !u.approved && !u.disabled ? s.pending : !u.approved ? s.rejected : u.disabled ? s.disabled : s.active);
  const actions = (u: AdminUser, compact: boolean) => u.id === me.id ? null : (
    <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: compact ? 'nowrap' : 'wrap' }}>
      {!u.approved && !u.deleted_at && (
        <Button size="small" variant="contained" color="secondary" disabled={busy === u.id} onClick={() => update(u, { approved: true })} data-testid="approve">{s.approve}</Button>
      )}
      {!u.approved && !u.disabled && !u.deleted_at && (
        <Button size="small" variant="outlined" color="error" disabled={busy === u.id} onClick={() => update(u, { reject: true })} data-testid="reject">{s.reject}</Button>
      )}
      {u.deleted_at && (
        <Button size="small" variant="contained" disabled={busy === u.id} onClick={() => update(u, { restore: true })} data-testid="restore-account">{s.restoreAccount}</Button>
      )}
      {u.approved && <Button size="small" variant="outlined" color={u.disabled ? 'primary' : 'error'} disabled={busy === u.id}
        onClick={() => update(u, { disabled: !u.disabled })} data-testid="toggle-disabled">
        {u.disabled ? s.enable : s.disable}
      </Button>}
      {!u.deleted_at && (
        <Button size="small" variant="outlined" startIcon={<LoginAsIcon />} title={s.impersonateText} data-testid="impersonate"
          onClick={async () => {
            const w = window.open('about:blank', '_blank');   // opened now, so the browser does not block it
            try {
              const t = await api.impersonate(u.id);
              const payload = btoa(unescape(encodeURIComponent(JSON.stringify(t))));
              if (w) w.location.href = `${APP_URL}#/impersonate?s=${encodeURIComponent(payload)}`;
            } catch { w?.close(); }
          }}>{s.impersonate}</Button>
      )}
      <Button size="small" disabled={busy === u.id} onClick={() => update(u, { role: u.role === 'admin' ? 'user' : 'admin' })} data-testid="toggle-admin">
        {u.role === 'admin' ? s.removeAdmin : s.makeAdmin}
      </Button>
    </Stack>
  );
  const cols: Column<AdminUser>[] = [
    { key: 'name', label: s.colName, sort: (u) => (u.name || '').toLowerCase(), render: (u) => <Box sx={{ fontWeight: 800 }}>{u.name || '—'}{u.role === 'admin' && <Chip size="small" color="secondary" label={s.admin} sx={{ marginInlineStart: 1 }} />}</Box> },
    { key: 'email', label: s.colEmail, sort: (u) => u.email, render: (u) => <bdi>{u.email}</bdi> },
    { key: 'code', label: s.reviewerCode, sort: (u) => u.reviewer_code ?? '', nowrap: true, render: (u) => codeChip(u) },
    { key: 'reports', label: s.reportsCount, sort: (u) => u.reports, render: (u) => <Box component="span" sx={{ color: '#703E98', fontWeight: 800 }}>{num(u.reports)}</Box> },
    { key: 'devices', label: s.devices, sort: (u) => u.devices, render: (u) => <Box component="span" sx={{ color: '#0E8A7E', fontWeight: 800 }}>{num(u.devices)}</Box> },
    { key: 'joined', label: s.joined, sort: (u) => u.created_at, nowrap: true, render: (u) => date(u.created_at) },
    { key: 'status', label: s.colStatus, sort: (u) => status(u), nowrap: true,
      render: (u) => <Chip size="small" sx={{ fontWeight: 700, color: '#fff', bgcolor: STRIPE[status(u)] }} label={statusLabel(u)} /> },
    { key: 'actions', label: s.colActions, nowrap: true, render: (u) => actions(u, true) },
  ];

  return (
    <>
      <Stack direction="row" sx={{ mb: 2, alignItems: 'center', justifyContent: 'space-between', gap: 1, flexWrap: 'wrap' }}>
        <Typography variant="h5">{s.users}{rows ? ` (${num(rows.length)})` : ''}</Typography>
        <Button variant="contained" startIcon={<AddIcon />} onClick={onAdd} data-testid="add-user">{s.newUser}</Button>
      </Stack>
      <Search placeholder={s.search} onSearch={search} />
      <Box sx={{ mb: 2 }}><ViewToggle value={view} onChange={setView} labels={{ cards: s.viewCards, table: s.viewTable }} /></Box>
      {rows?.length === 0 && <Empty />}
      {view === 'table' && !!rows?.length && <DataTable testid="users-table" rows={rows} columns={cols} rowKey={(u) => String(u.id)} stripe={(u) => STRIPE[status(u)]} />}
      {view === 'cards' && <Stack spacing={1.2} data-testid="users">
        {rows?.map((u, i) => (
          <Card key={u.id} sx={{ opacity: u.disabled ? 0.75 : 1, borderInlineStart: `5px solid ${STRIPE[status(u)]}` }} data-testid={`user-${u.email}`}>
            <CardContent sx={{ display: 'flex', gap: 1.5, alignItems: 'center', flexWrap: 'wrap', py: '14px !important' }}>
              <Serial n={i + 1} />
              <Avatar sx={{ bgcolor: 'primary.main', fontWeight: 800 }}>{(u.name || u.email)[0].toUpperCase()}</Avatar>
              <Box sx={{ flex: 1, minWidth: { xs: '100%', sm: 200 } }}>
                <Stack direction="row" spacing={1} sx={{ alignItems: 'center', flexWrap: 'wrap' }}>
                  <Typography sx={{ fontWeight: 800 }}>{u.name || '—'}</Typography>
                  {u.role === 'admin' && <Chip size="small" color="secondary" label={s.admin} />}
                  {u.disabled && u.approved && <Chip size="small" color="error" label={s.disabled} />}
                  {u.deleted_at && <Chip size="small" color="warning" label={`${s.deletedBy} · ${date(u.deleted_at)}`} data-testid="deleted-chip" />}
                  {!u.email_verified && <Chip size="small" variant="outlined" label={s.notVerified} />}
                  {!u.approved && !u.disabled && !u.deleted_at && <Chip size="small" color="info" label={s.pending} data-testid="pending-chip" />}
                  {!u.approved && u.disabled && <Chip size="small" color="error" label={s.rejected} data-testid="rejected-chip" />}
                </Stack>
                <Typography variant="body2" color="text.secondary" dir="ltr" sx={{ textAlign: 'start' }}>{u.email}</Typography>
                <Stack direction="row" spacing={1} sx={{ alignItems: 'center', mt: 0.5 }}>
                  <Typography variant="body2" color="text.secondary">{s.reviewerCode}:</Typography>{codeChip(u)}
                </Stack>
                <Stack sx={{ rowGap: 0.25, mt: 0.5 }}>
                  {/* each fact on its own line, each value in its own colour */}
                  {[[s.reportsCount, num(u.reports), '#703E98'], [s.devices, num(u.devices), '#0E8A7E'], [s.joined, date(u.created_at), '#D9730D'],
                    ...(u.avg_check_seconds != null ? [[s.avgCheck, dur(s, u.avg_check_seconds), '#0091FF']] : [])].map(([k, v, col]) => (
                    <Typography key={k} variant="body2" color="text.secondary">{k}: <Box component="b" sx={{ color: col }}>{v}</Box></Typography>
                  ))}
                </Stack>
              </Box>
              {actions(u, false)}
            </CardContent>
          </Card>
        ))}
      </Stack>}
      <Dialog open={!!codeFor} onClose={() => setCodeFor(null)} maxWidth="xs" fullWidth data-testid="code-dialog">
        <DialogTitle>{s.reviewerCode}</DialogTitle>
        <DialogContent>
          <TextField autoFocus fullWidth value={code} onChange={(e) => { setCode(e.target.value.toUpperCase()); setCodeErr(''); }} sx={{ mt: 1 }}
            slotProps={{ htmlInput: { maxLength: 6, dir: 'ltr', 'data-testid': 'code-input' } }} label={codeFor?.name || codeFor?.email} />
          <Typography variant="caption" color="text.secondary" dir="ltr" sx={{ display: 'block', mt: 1 }}>{code.trim() ? `GP-${code.trim().toUpperCase()}-01-26` : 'GP-01-26'}</Typography>
          {codeErr && <Alert severity="error" sx={{ mt: 1.5 }}>{codeErr}</Alert>}
        </DialogContent>
        <DialogActions sx={{ px: { xs: 2, sm: 3 }, pb: 2 }}>
          <Button color="inherit" onClick={() => setCodeFor(null)}>{s.close}</Button>
          <Button variant="contained" onClick={saveCode} data-testid="save-code">{s.saveCode}</Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
