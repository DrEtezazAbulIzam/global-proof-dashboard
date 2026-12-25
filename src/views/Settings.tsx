import { useEffect, useState } from 'react';
import { Alert, Box, Button, Card, CardContent, FormControlLabel, MenuItem, Stack, Switch, TextField, Typography } from '@mui/material';
import HistoryIcon from '@mui/icons-material/HistoryRounded';
import { api, type ReportSettings, type Scoring } from '../api';
import { useI18n } from '../i18n';
import LetterheadCard from './LetterheadCard';
import ContactCard from './ContactCard';
import Serial from './Serial';

const SEV_COL = ['#C62828', '#D9730D', '#703E98', '#0091FF'];

const SEVS = ['critical', 'major', 'minor', 'neutral'] as const;
const fill = (t: string, p: Record<string, string | number>) => t.replace(/\{(\w+)\}/g, (_, k) => String(p[k] ?? ''));

/** Platform default for the quality score (used by the web app and the phone apps). */
export default function Settings() {
  const { s } = useI18n();
  const [saved, setSaved] = useState<Scoring | null>(null);
  const [d, setD] = useState<Scoring | null>(null);
  const [msg, setMsg] = useState<'saved' | 'error' | ''>('');
  const [hist, setHist] = useState<Awaited<ReturnType<typeof api.scoringHistory>>>([]);
  const loadHist = () => api.scoringHistory().then(setHist).catch(() => {});
  const [acc, setAcc] = useState<{ approval: boolean } | null>(null);
  const [rep, setRep] = useState<ReportSettings | null>(null);
  const [repMsg, setRepMsg] = useState<'saved' | 'error' | ''>('');
  useEffect(() => { api.scoring().then((x) => { setSaved(x); setD(x); }).catch(() => setMsg('error')); loadHist(); api.report().then(setRep).catch(() => {}); api.accounts().then(setAcc).catch(() => {}); }, []);
  const saveRep = (r: ReportSettings) => {
    setRep(r);
    api.setReport(r).then((x) => { setRep(x); setRepMsg('saved'); setTimeout(() => setRepMsg(''), 2000); }).catch(() => setRepMsg('error'));
  };
  if (!d) return msg === 'error' ? <Alert severity="error">{s.err.other}</Alert> : null;

  const dirty = JSON.stringify(d) !== JSON.stringify(saved);
  const done = (x: Scoring) => { setSaved(x); setD(x); setMsg('saved'); setTimeout(() => setMsg(''), 2000); loadHist(); };
  const num = (v: string, hi: number) => Math.min(hi, Math.max(0, Number(v) || 0));
  // worked example from the specification's numbers: 2000 words, 10 minor + 2 major + 1 critical
  const points = 10 * d.weights.minor + 2 * d.weights.major + d.weights.critical;
  const example = Math.max(0, Math.round((100 - (points * d.per) / 2000) * 10) / 10);

  return (
    <Stack spacing={2.5}>
      <Typography variant="h5">{s.settings}</Typography>
      <Card className="tq-accent"><CardContent>
        <Typography variant="h6" sx={{ mb: 0.5 }}>{s.scoringTitle}</Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2.5 }}>{s.scoringHint}</Typography>

        <Typography sx={{ fontWeight: 700, mb: 1.2 }}>{s.weights}</Typography>
        <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))', gap: 1.5, mb: 2.5 }}>
          {SEVS.map((k) => (
            <TextField key={k} type="number" size="small" label={s.severity[k]} value={d.weights[k]}
              slotProps={{ htmlInput: { min: 0, step: 1, 'data-testid': `w-${k}` } }}
              onChange={(e) => setD({ ...d, weights: { ...d.weights, [k]: num(e.target.value, 1000) } })} />
          ))}
        </Box>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ mb: 1.5 }}>
          <TextField select size="small" fullWidth label={s.perLabel} value={d.per} onChange={(e) => setD({ ...d, per: Number(e.target.value) as 100 | 1000 })}>
            <MenuItem value={100}>{s.per100}</MenuItem>
            <MenuItem value={1000}>{s.per1000}</MenuItem>
          </TextField>
          <TextField type="number" size="small" fullWidth label={s.passScore} value={d.passScore}
            slotProps={{ htmlInput: { min: 0, max: 100, step: 0.5, 'data-testid': 'pass' } }}
            onChange={(e) => setD({ ...d, passScore: num(e.target.value, 100) })} />
        </Stack>
        <Typography variant="body2" sx={{ mb: 0.5 }}>{fill(s.formula, { per: d.per })}</Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }} data-testid="example">{fill(s.example, { score: example })}</Typography>

        <FormControlLabel control={<Switch checked={d.allow_user} onChange={(e) => setD({ ...d, allow_user: e.target.checked })} data-testid="allow-user" />}
          label={s.allowUser} />
        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 2 }}>{s.allowUserHint}</Typography>

        {msg === 'saved' && <Alert severity="success" sx={{ mb: 1.5 }}>{s.saved}</Alert>}
        {msg === 'error' && <Alert severity="error" sx={{ mb: 1.5 }}>{s.err.other}</Alert>}
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1}>
          <Button variant="contained" disabled={!dirty} data-testid="save"
            onClick={() => api.setScoring(d).then(done).catch(() => setMsg('error'))}>{s.save}</Button>
          <Button data-testid="reset" onClick={() => api.resetScoring().then(done).catch(() => setMsg('error'))}>{s.resetSpec}</Button>
        </Stack>
      </CardContent></Card>

      {acc && (
        <Card data-testid="account-options"><CardContent>
          <Typography variant="h6" sx={{ mb: 0.5 }}>{s.accountsTitle}</Typography>
          <FormControlLabel label={s.approvalSwitch} control={<Switch checked={acc.approval} data-testid="approval"
            onChange={(e) => { const a = { approval: e.target.checked }; setAcc(a); api.setAccounts(a).then(setAcc).catch(() => setRepMsg('error')); }} />} />
          <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>{acc.approval ? s.approvalOn : s.approvalOff}</Typography>
        </CardContent></Card>
      )}

      <ContactCard />

      <LetterheadCard />

      {rep && (
        <Card data-testid="report-options"><CardContent>
          <Typography variant="h6" sx={{ mb: 0.5 }}>{s.reportTitle}</Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>{s.qrHint}</Typography>
          <FormControlLabel control={<Switch checked={rep.qr} onChange={(e) => saveRep({ ...rep, qr: e.target.checked })} data-testid="qr-default" />} label={s.qrDefault} />
          <FormControlLabel control={<Switch checked={rep.allow_user} onChange={(e) => saveRep({ ...rep, allow_user: e.target.checked })} data-testid="qr-allow-user" />} label={s.qrAllowUser} />
          <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>{s.qrAllowUserHint}</Typography>
          {repMsg === 'saved' && <Alert severity="success" sx={{ mt: 1.5 }}>{s.saved}</Alert>}
          {repMsg === 'error' && <Alert severity="error" sx={{ mt: 1.5 }}>{s.err.other}</Alert>}
        </CardContent></Card>
      )}

      <Card><CardContent>
        <Typography variant="h6" sx={{ mb: 1.5, display: 'flex', alignItems: 'center', gap: 1 }}><HistoryIcon color="primary" />{s.history}</Typography>
        {hist.length === 0 && <Typography color="text.secondary">{s.empty}</Typography>}
        <Stack spacing={1} data-testid="history">
          {hist.map((h, i) => (
            <Box key={h.id} sx={{ p: 1.5, borderRadius: '12px', bgcolor: 'action.hover', border: '1px solid #DCCFE8' }}>
              {/* each fact on its own line */}
              <Stack direction="row" spacing={1} sx={{ alignItems: 'center', mb: 0.75 }}>
                <Serial n={i + 1} />
                <Box>
                  <Typography variant="body2" sx={{ fontWeight: 800 }}>{h.action === 'reset' ? s.histReset : s.histSet}</Typography>
                  <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                    <bdi>{new Date(h.created_at).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' })}</bdi>
                  </Typography>
                  {h.by && <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>{s.by} <bdi>{h.by}</bdi></Typography>}
                </Box>
              </Stack>
              {h.value && (
                <Box>
                  {SEVS.map((k, j) => (
                    <Typography key={k} variant="body2">{s.severity[k]}: <Box component="b" sx={{ color: SEV_COL[j % SEV_COL.length] }}>{h.value!.weights[k]}</Box></Typography>
                  ))}
                  <Typography variant="body2">{fill(s.formula, { per: h.value.per })}</Typography>
                  <Typography variant="body2">{s.passScore}: <Box component="b" sx={{ color: '#0E8A7E' }}>{h.value.passScore}</Box></Typography>
                  {h.value.allow_user !== undefined && <Typography variant="body2" sx={{ fontWeight: 700 }}>{h.value.allow_user ? s.open_ : s.locked}</Typography>}
                </Box>
              )}
              {h.value && (
                <Button size="small" sx={{ mt: 0.5, minHeight: 30 }} onClick={() => setD({ ...h.value!, allow_user: h.value!.allow_user ?? true } as Scoring)}>{s.useValues}</Button>
              )}
            </Box>
          ))}
        </Stack>
      </CardContent></Card>
    </Stack>
  );
}
