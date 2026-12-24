import Serial from './Serial';
import { useCallback, useState } from 'react';
import { Avatar, Box, Button, Card, CardContent, Chip, Stack, Typography } from '@mui/material';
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

  return (
    <>
      <Stack direction="row" sx={{ mb: 2, alignItems: 'center', justifyContent: 'space-between', gap: 1, flexWrap: 'wrap' }}>
        <Typography variant="h5">{s.users}{rows ? ` (${num(rows.length)})` : ''}</Typography>
        <Button variant="contained" startIcon={<AddIcon />} onClick={onAdd} data-testid="add-user">{s.newUser}</Button>
      </Stack>
      <Search placeholder={s.search} onSearch={search} />
      {rows?.length === 0 && <Empty />}
      <Stack spacing={1.2} data-testid="users">
        {rows?.map((u, i) => (
          <Card key={u.id} sx={{ opacity: u.disabled ? 0.75 : 1 }} data-testid={`user-${u.email}`}>
            <CardContent sx={{ display: 'flex', gap: 1.5, alignItems: 'center', flexWrap: 'wrap', py: '14px !important' }}>
              <Serial n={i + 1} />
              <Avatar sx={{ bgcolor: 'primary.main', fontWeight: 800 }}>{(u.name || u.email)[0].toUpperCase()}</Avatar>
              <Box sx={{ flex: 1, minWidth: 200 }}>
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
                <Stack sx={{ rowGap: 0.25, mt: 0.5 }}>
                  {[[s.reportsCount, num(u.reports)], [s.devices, num(u.devices)], [s.joined, date(u.created_at)],
                    ...(u.avg_check_seconds != null ? [[s.avgCheck, dur(s, u.avg_check_seconds)]] : [])].map(([k, v]) => (
                    <Typography key={k} variant="caption" color="text.secondary" sx={{ whiteSpace: 'nowrap' }}>{k}: <b>{v}</b></Typography>
                  ))}
                </Stack>
              </Box>
              {u.id !== me.id && (
                <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: 'wrap' }}>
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
              )}
            </CardContent>
          </Card>
        ))}
      </Stack>
    </>
  );
}
