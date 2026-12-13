import { useEffect, useState } from 'react';
import { Box, Card, CardContent, Stack, Typography, alpha } from '@mui/material';
import { api, type AdminStats, type Usage } from '../api';
import { useI18n } from '../i18n';
import { Bar, Tile } from './common';

const SEV_COLORS: Record<string, string> = { critical: '#E5484D', major: '#F76B15', minor: '#0091FF', neutral: '#8E8C99' };
const LEVEL_COLORS = ['#311B42', '#703E98', '#BB97D8', '#9AA800'];

/** Platform numbers at a glance: accounts, reports, errors found and their spread over months. */
export default function Overview({ go }: { go: (v: 'users' | 'reports' | 'messages') => void }) {
  const { s, num } = useI18n();
  const [st, setSt] = useState<AdminStats | null>(null);
  const [u, setU] = useState<Usage | null>(null);
  useEffect(() => { api.stats().then(setSt).catch(() => {}); api.usage().then(setU).catch(() => {}); }, []);

  const v = (n: number | undefined) => (n === undefined ? '—' : num(n));
  const levels = Object.entries(u?.by_level ?? {}).sort(([a], [b]) => +a - +b);
  const sevs = ['critical', 'major', 'minor', 'neutral'].map((k) => [k, u?.by_severity[k] ?? 0] as const);
  const maxLevel = Math.max(1, ...levels.map(([, n]) => n));
  const maxSev = Math.max(1, ...sevs.map(([, n]) => n));
  const months = [...(u?.months ?? [])].sort((a, b) => a.month.localeCompare(b.month)).slice(-12);
  const maxMonth = Math.max(1, ...months.map((m) => m.reports));

  return (
    <Stack spacing={2.5}>
      <Typography variant="h5">{s.overview}</Typography>
      <Stack direction="row" useFlexGap sx={{ flexWrap: 'wrap', gap: 1.5 }} data-testid="stats">
        <Tile label={s.usersCount} value={v(st?.users)} onClick={() => go('users')} testid="tile-users" />
        <Tile label={s.verified} value={v(st?.verified_users)} />
        <Tile label={s.deletedUsers} value={v(st?.deleted_users)} />
        <Tile label={s.pendingUsers} value={v(st?.pending_users)} />
        <Tile label={s.reportsCount} value={v(st?.reports)} onClick={() => go('reports')} testid="tile-reports" />
        <Tile label={s.reports30} value={v(st?.reports_30d)} />
        <Tile label={s.devices} value={v(st?.active_devices)} />
        <Tile label={s.openMessages} value={v(st?.open_tickets)} onClick={() => go('messages')} testid="tile-messages" />
      </Stack>
      <Stack direction="row" useFlexGap sx={{ flexWrap: 'wrap', gap: 1.5 }}>
        <Tile label={s.pages} value={v(u?.pages)} />
        <Tile label={s.words} value={v(u?.words)} />
        <Tile label={s.errors} value={v(u?.errors)} />
        <Tile label={s.avgScore} value={u ? u.avg_score : '—'} />
        <Tile label={s.passRate} value={u?.reports ? `${Math.round((u.passed / u.reports) * 100)}%` : '—'} />
      </Stack>

      <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
        <Card sx={{ flex: 1 }}><CardContent>
          <Typography variant="h6" sx={{ mb: 2 }}>{s.byLevel}</Typography>
          {levels.length ? levels.map(([lv, n]) => <Bar key={lv} label={`${s.level} ${lv}`} value={n} max={maxLevel} color={LEVEL_COLORS[+lv - 1]} />) : <Typography color="text.secondary">{s.empty}</Typography>}
        </CardContent></Card>
        <Card sx={{ flex: 1 }}><CardContent>
          <Typography variant="h6" sx={{ mb: 2 }}>{s.bySeverity}</Typography>
          {sevs.map(([k, n]) => <Bar key={k} label={s.severity[k]} value={n} max={maxSev} color={SEV_COLORS[k]} />)}
        </CardContent></Card>
      </Stack>

      <Card><CardContent>
        <Typography variant="h6" sx={{ mb: 2 }}>{s.byMonth}</Typography>
        {months.length === 0 ? <Typography color="text.secondary">{s.empty}</Typography> : (
          <Box dir="ltr" sx={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'center', gap: 1, height: 180, overflowX: 'auto', pb: 0.5 }} data-testid="months">
            {months.map((m) => (
              <Box key={m.month} sx={{ flex: '0 0 64px', display: 'flex', flexDirection: 'column', alignItems: 'center', height: 1, justifyContent: 'flex-end' }}
                title={`${m.month}: ${m.reports} · ${s.pages} ${m.pages} · ${s.errors} ${m.errors}`}>
                <Typography sx={{ fontSize: 12, fontWeight: 700 }}>{m.reports}</Typography>
                <Box sx={{ width: '70%', height: `${(m.reports / maxMonth) * 120}px`, minHeight: 4, borderRadius: '8px 8px 2px 2px',
                  backgroundImage: (t) => `linear-gradient(180deg, ${t.palette.primary.main}, ${alpha(t.palette.primary.main, 0.55)})` }} />
                <Typography sx={{ fontSize: 11, opacity: 0.75, mt: 0.5 }}>{`${m.month.slice(5)}/${m.month.slice(0, 4)}`}</Typography>
              </Box>
            ))}
          </Box>
        )}
      </CardContent></Card>
    </Stack>
  );
}
