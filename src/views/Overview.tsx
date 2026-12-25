import { FS } from '../theme';
import { useEffect, useState } from 'react';
import { Box, Card, CardContent, Stack, Typography, alpha } from '@mui/material';
import { api, type AdminStats, type Usage } from '../api';
import { useI18n } from '../i18n';
import { Bar, Tile, dur } from './common';
import Donut from './Donut';
import PrecisionCard from './PrecisionCard';

const SEV_COLORS: Record<string, string> = { critical: '#E5484D', major: '#F76B15', minor: '#0091FF', neutral: '#8E8C99' };
const LEVEL_COLORS = ['#311B42', '#703E98', '#BB97D8', '#9AA800'];

/** Platform numbers at a glance: accounts, reports, errors found and their spread over months. */
export default function Overview({ go }: { go: (v: 'users' | 'reports' | 'messages') => void }) {
  const { s, num } = useI18n();
  const [st, setSt] = useState<AdminStats | null>(null);
  const [u, setU] = useState<Usage | null>(null);
  useEffect(() => { api.stats().then(setSt).catch(() => {}); api.usage().then(setU).catch(() => {}); }, []);

  const v = (n: number | undefined) => (n === undefined ? '—' : num(n));
  // always the three kinds of checking and the last six months, so the charts are readable even before any report
  // every file checked on the platform (with or without a report); before checks were recorded, the reports
  const t = u?.checks?.count ? u.checks : u ? { count: u.reports, pages: u.pages, words: u.words, errors: u.errors, by_level: u.by_level, by_severity: u.by_severity } : undefined;
  // three kinds of checking: structure notes (4) are counted with style (3)
  const levels = ['1', '2', '3'].map((lv) => [lv, ((t?.by_level ?? {})[lv] ?? 0) + (lv === '3' ? (t?.by_level ?? {})['4'] ?? 0 : 0)] as const);
  const sevs = ['critical', 'major', 'minor', 'neutral'].map((k) => [k, t?.by_severity[k] ?? 0] as const);
  const maxLevel = Math.max(1, ...levels.map(([, n]) => n));
  const maxSev = Math.max(1, ...sevs.map(([, n]) => n));
  const known = new Map((u?.months ?? []).map((m) => [m.month, m]));
  const now = new Date();
  const last6 = Array.from({ length: 6 }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - 5 + i, 1);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
  });
  const extra = [...known.keys()].filter((k) => !last6.includes(k)).sort().slice(-6);
  const months = [...new Set([...extra, ...last6])].sort().slice(-12)
    .map((k) => known.get(k) ?? { month: k, reports: 0, pages: 0, errors: 0 });
  const maxMonth = Math.max(1, ...months.map((m) => m.reports));

  return (
    <Stack spacing={2.5}>
      <Typography variant="h5">{s.overview}</Typography>
      <Stack direction="row" useFlexGap sx={{ flexWrap: 'wrap', gap: 1.5 }} data-testid="stats">
        <Tile label={s.usersCount} value={v(st?.users)} onClick={() => go('users')} testid="tile-users"  color="#703E98" />
        <Tile label={s.verified} value={v(st?.verified_users)}  color="#0E8A7E" />
        <Tile label={s.deletedUsers} value={v(st?.deleted_users)}  color="#8E8C99" />
        <Tile label={s.pendingUsers} value={v(st?.pending_users)}  color="#D9730D" />
        <Tile label={s.reportsCount} value={v(st?.reports)} onClick={() => go('reports')} testid="tile-reports"  color="#311B42" />
        <Tile label={s.reports30} value={v(st?.reports_30d)}  color="#0091FF" />
        <Tile label={s.devices} value={v(st?.active_devices)}  color="#B57BD8" />
        <Tile label={s.openMessages} value={v(st?.open_tickets)} onClick={() => go('messages')} testid="tile-messages"  color="#E5484D" />
      </Stack>
      <Stack direction="row" useFlexGap sx={{ flexWrap: 'wrap', gap: 1.5 }}>
        <Tile label={s.filesChecked} value={v(t?.count)}  color="#0091FF" />
        <Tile label={s.pages} value={v(t?.pages)}  color="#703E98" />
        <Tile label={s.words} value={v(t?.words)}  color="#0E8A7E" />
        <Tile label={s.errors} value={v(t?.errors)}  color="#8E8C99" />
        <Tile label={s.avgScore} value={u ? u.avg_score : '—'}  color="#D9730D" />
        <Tile label={s.passRate} value={u?.reports ? `${Math.round((u.passed / u.reports) * 100)}%` : '—'}  color="#311B42" />
      </Stack>

      <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
        <Card sx={{ flex: 1 }}><CardContent>
          <Typography variant="h6" sx={{ mb: 2 }}>{s.usersCount}</Typography>
          <Donut center={{ value: v(st?.users) }} rows={[
            { label: s.verified, n: st?.verified_users ?? 0, color: '#0E8A7E' },
            { label: s.pendingUsers, n: st?.pending_users ?? 0, color: '#D9730D' },
            { label: s.deletedUsers, n: st?.deleted_users ?? 0, color: '#8E8C99' },
          ]} />
        </CardContent></Card>
        <Card sx={{ flex: 1 }}><CardContent>
          <Typography variant="h6" sx={{ mb: 2 }}>{s.reportsCount}</Typography>
          <Donut center={{ value: v(u?.reports) }} rows={[
            { label: s.passed, n: u?.passed ?? 0, color: '#0E8A7E' },
            { label: s.failed, n: (u?.reports ?? 0) - (u?.passed ?? 0), color: '#D9730D' },
          ]} />
        </CardContent></Card>
      </Stack>

      {u?.feedback && <PrecisionCard feedback={u.feedback} />}

      {u?.check && u.check.count > 0 && (
        <Card data-testid="check-times"><CardContent>
          <Typography variant="h6" sx={{ mb: 2 }}>{s.checkTime}</Typography>
          <Stack direction={{ xs: 'column', md: 'row' }} spacing={2.5}>
            <Stack spacing={1} sx={{ flex: 1 }}>
              {([
                [s.avgCheck, dur(s, u.check.avg_seconds), '#0091FF'],
                [s.perPageTime, dur(s, u.check.per_page_seconds), '#0E8A7E'],
                [s.fastest, dur(s, u.check.fastest), '#703E98'],
                [s.slowest, dur(s, u.check.slowest), '#D9730D'],
                ...(u.check.server_avg_seconds !== null ? [[s.serverTime, dur(s, u.check.server_avg_seconds), '#B57BD8']] : []),
              ] as [string, string, string][]).map(([label, value, col]) => (
                <Box key={label} sx={{ display: 'flex', alignItems: 'center', px: 1.5, py: 1, borderRadius: '14px', border: `1.5px solid ${alpha(col, 0.5)}`, bgcolor: alpha(col, 0.08) }}>
                  <Typography sx={{ flex: 1, fontWeight: 600 }}>{label}</Typography>
                  <Typography sx={{ fontWeight: 800, color: col }}>{value}</Typography>
                </Box>
              ))}
            </Stack>
            <Box sx={{ flex: 1 }}>
              <Typography sx={{ fontWeight: 700, mb: 1.5 }}>{s.byDevice}</Typography>
              <Donut center={{ value: u.check.count }} rows={Object.entries(u.check.by_platform).map(([k, p]) => ({
                label: `${k === 'android' ? s.devAndroid : k === 'ios' ? s.devIos : s.devWeb} · ${dur(s, p.avg_seconds)}`,
                n: p.count, color: k === 'android' ? '#0E8A7E' : k === 'ios' ? '#0091FF' : '#703E98' }))} />
            </Box>
          </Stack>
        </CardContent></Card>
      )}

      <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
        <Card sx={{ flex: 1 }}><CardContent>
          <Typography variant="h6" sx={{ mb: 2 }}>{s.byLevel}</Typography>
          <Box sx={{ mb: 2 }}><Donut legend={false} center={{ value: v(t?.errors) }} rows={levels.map(([lv, n]) => ({ label: s.kinds[+lv - 1], n, color: LEVEL_COLORS[+lv - 1] }))} /></Box>
          {levels.map(([lv, n]) => <Bar key={lv} label={s.kinds[+lv - 1]} value={n} max={maxLevel} color={LEVEL_COLORS[+lv - 1]} />)}
        </CardContent></Card>
        <Card sx={{ flex: 1 }}><CardContent>
          <Typography variant="h6" sx={{ mb: 2 }}>{s.bySeverity}</Typography>
          <Box sx={{ mb: 2 }}><Donut legend={false} center={{ value: v(t?.errors) }} rows={sevs.map(([k, n]) => ({ label: s.severity[k], n, color: SEV_COLORS[k] }))} /></Box>
          {sevs.map(([k, n]) => <Bar key={k} label={s.severity[k]} value={n} max={maxSev} color={SEV_COLORS[k]} />)}
        </CardContent></Card>
      </Stack>

      <Card><CardContent>
        <Typography variant="h6" sx={{ mb: 2 }}>{s.byMonth}</Typography>
        {(
          <Box dir="ltr" sx={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-around', gap: 1, height: 180, overflowX: 'auto', pb: 0.5, borderBottom: '1.5px solid', borderColor: 'divider' }} data-testid="months">
            {months.map((m) => (
              <Box key={m.month} sx={{ flex: '1 0 44px', maxWidth: 80, display: 'flex', flexDirection: 'column', alignItems: 'center', height: 1, justifyContent: 'flex-end' }}
                title={`${m.month}: ${m.reports} · ${s.pages} ${m.pages} · ${s.errors} ${m.errors}`}>
                <Typography sx={{ fontSize: FS.tiny, fontWeight: 700 }}>{m.reports}</Typography>
                <Box sx={{ width: '70%', height: `${(m.reports / maxMonth) * 120}px`, minHeight: 4, borderRadius: '8px 8px 2px 2px', opacity: m.reports ? 1 : 0.25,
                  backgroundImage: (t) => `linear-gradient(180deg, ${t.palette.primary.main}, ${alpha(t.palette.primary.main, 0.55)})` }} />
                <Typography sx={{ fontSize: FS.tiny, color: 'text.secondary', fontWeight: 600, mt: 0.5 }}>{`${m.month.slice(5)}/${m.month.slice(0, 4)}`}</Typography>
              </Box>
            ))}
          </Box>
        )}
      </CardContent></Card>
    </Stack>
  );
}
