import Serial from './Serial';
import { dur } from './common';
import { useCallback, useState } from 'react';
import { Box, Button, Card, CardContent, Chip, Dialog, DialogActions, DialogContent, Stack, Typography } from '@mui/material';
import OpenIcon from '@mui/icons-material/OpenInNewRounded';
import { api, type AdminReport } from '../api';
import { useI18n } from '../i18n';
import { Empty, Search } from './common';

/** Every registered report (details only; documents are never stored). A report can be withdrawn or restored. */
export default function Reports() {
  const { s, num, date } = useI18n();
  const [rows, setRows] = useState<AdminReport[] | null>(null);
  const [confirm, setConfirm] = useState<AdminReport | null>(null);
  const search = useCallback((q: string) => { api.reports(q).then(setRows).catch(() => setRows([])); }, []);

  const set = async (r: AdminReport, revoked: boolean) => {
    const u = await api.setRevoked(r.reference, revoked);
    setRows((xs) => xs?.map((x) => (x.reference === r.reference ? { ...x, revoked: u.revoked } : x)) ?? null);
  };

  return (
    <>
      <Typography variant="h5" sx={{ mb: 2 }}>{s.reports}{rows ? ` (${num(rows.length)})` : ''}</Typography>
      <Search placeholder={s.searchReports} onSearch={search} />
      {rows?.length === 0 && <Empty />}
      <Stack spacing={1.2} data-testid="reports">
        {rows?.map((r, i) => (
          <Card key={r.reference} sx={{ opacity: r.revoked ? 0.7 : 1 }} data-testid={`report-${r.reference}`}>
            <CardContent sx={{ py: '14px !important' }}>
              <Stack direction="row" spacing={1} sx={{ alignItems: 'center', flexWrap: 'wrap', mb: 0.5 }} useFlexGap>
                <Serial n={i + 1} />
                <Typography sx={{ fontWeight: 800, flex: 1, minWidth: 180, wordBreak: 'normal', overflowWrap: 'break-word' }} dir="ltr" style={{ textAlign: 'start' }}>{r.file_name}</Typography>
                {r.revoked
                  ? <Chip size="small" color="error" label={s.withdrawn} />
                  : <Chip size="small" color={r.passed ? 'success' : 'warning'} label={`${s.score} ${r.score} · ${r.passed ? s.passed : s.failed}`} />}
              </Stack>
              <Typography variant="body2" dir="ltr" sx={{ textAlign: 'start', fontFamily: 'ui-monospace, Menlo, Consolas, monospace', fontSize: 13, opacity: 0.85 }}>{r.reference}</Typography>
              <Typography variant="body2" color="text.secondary"><bdi>{r.report_date}</bdi></Typography>
              <Typography variant="body2">{s.pages}: <Box component="span" sx={{ color: '#0E8A7E', fontWeight: 800 }}>{num(r.pages)}</Box></Typography>
              <Typography variant="body2">{s.words}: <Box component="span" sx={{ color: '#D9730D', fontWeight: 800 }}>{num(r.words)}</Box></Typography>
              {r.check_seconds != null && <Typography variant="body2">{s.checkTime}: <Box component="span" sx={{ color: '#0091FF', fontWeight: 800 }}>{dur(s, r.check_seconds)}</Box>
                {r.check_platform && <Box component="span" sx={{ opacity: 0.7 }}> · {r.check_platform === 'android' ? s.devAndroid : r.check_platform === 'ios' ? s.devIos : s.devWeb}</Box>}</Typography>}
              {r.server_seconds != null && <Typography variant="body2">{s.serverTime}: <Box component="span" sx={{ color: '#B57BD8', fontWeight: 800 }}>{dur(s, r.server_seconds)}</Box></Typography>}
              <Typography variant="body2" color="text.secondary">{s.reviewer}: {r.reviewer_name}</Typography>
              <Typography variant="body2" color="text.secondary">{s.owner}: <bdi>{r.user_email}</bdi></Typography>
              <Box sx={{ display: 'flex', gap: 1, mt: 1.2, flexWrap: 'wrap' }}>
                <Button size="small" variant="outlined" href={r.verify_url} target="_blank" rel="noopener" endIcon={<OpenIcon fontSize="small" />}>{s.verify}</Button>
                {r.revoked
                  ? <Button size="small" onClick={() => set(r, false)} data-testid="restore">{s.restore}</Button>
                  : <Button size="small" color="error" onClick={() => setConfirm(r)} data-testid="withdraw">{s.withdraw}</Button>}
              </Box>
            </CardContent>
          </Card>
        ))}
      </Stack>
      <Dialog open={!!confirm} onClose={() => setConfirm(null)} maxWidth="xs">
        <DialogContent><Typography>{s.withdrawConfirm}</Typography></DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirm(null)}>{s.cancel}</Button>
          <Button color="error" variant="contained" data-testid="confirm-withdraw"
            onClick={() => { if (confirm) set(confirm, true); setConfirm(null); }}>{s.withdraw}</Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
