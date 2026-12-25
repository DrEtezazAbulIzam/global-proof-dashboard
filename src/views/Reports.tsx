import { FS } from '../theme';
import Serial from './Serial';
import { DataTable, ViewToggle, useView, type Column } from './DataTable';
import { dur } from './common';
import { useCallback, useState } from 'react';
import { Box, Button, Card, CardContent, Chip, Dialog, DialogActions, DialogContent, IconButton, Stack, Tooltip, Typography } from '@mui/material';
import OpenIcon from '@mui/icons-material/OpenInNewRounded';
import WithdrawIcon from '@mui/icons-material/BlockRounded';
import RestoreIcon from '@mui/icons-material/RestoreRounded';

const STRIPE = { done: '#703E98', passed: '#9AB000', revoked: '#E5484D' };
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

  const [view, setView] = useView('admin-lists');
  const stripe = (r: AdminReport) => (r.revoked ? STRIPE.revoked : r.passed ? STRIPE.passed : STRIPE.done);
  const cols: Column<AdminReport>[] = [
    { key: 'file', label: s.colFile, sort: (r) => r.file_name.toLowerCase(), render: (r) => <Box dir="ltr" sx={{ fontWeight: 700, textAlign: 'start', wordBreak: 'break-word', minWidth: 140 }}>{r.file_name}</Box> },
    { key: 'ref', label: s.reference, sort: (r) => r.reference, nowrap: true, render: (r) => <Box dir="ltr" sx={{ fontFamily: 'ui-monospace, Menlo, monospace', fontSize: FS.tiny }}>{r.reference}</Box> },
    { key: 'date', label: s.colDate, sort: (r) => r.report_date, nowrap: true, render: (r) => <bdi>{r.report_date}</bdi> },
    { key: 'reviewer', label: s.reviewer, sort: (r) => r.reviewer_name ?? '', render: (r) => r.reviewer_name },
    { key: 'owner', label: s.owner, sort: (r) => r.user_email ?? '', render: (r) => <bdi>{r.user_email}</bdi> },
    { key: 'score', label: s.score, sort: (r) => r.score, render: (r) => <Box component="span" sx={{ fontWeight: 800, color: '#703E98' }}>{r.score}</Box> },
    { key: 'status', label: s.colStatus, sort: (r) => (r.revoked ? 0 : r.passed ? 2 : 1), nowrap: true,
      render: (r) => <Chip size="small" sx={{ fontWeight: 700, color: '#fff', bgcolor: stripe(r) }} label={r.revoked ? s.withdrawn : r.passed ? s.passed : s.failed} /> },
    { key: 'actions', label: s.colActions, nowrap: true, render: (r) => (
      <Box sx={{ display: 'flex', gap: 0.25 }}>
        <Tooltip title={s.verify}><IconButton size="small" href={r.verify_url} target="_blank" rel="noopener"><OpenIcon /></IconButton></Tooltip>
        {r.revoked
          ? <Tooltip title={s.restore}><IconButton size="small" color="primary" onClick={() => set(r, false)}><RestoreIcon /></IconButton></Tooltip>
          : <Tooltip title={s.withdraw}><IconButton size="small" color="error" onClick={() => setConfirm(r)}><WithdrawIcon /></IconButton></Tooltip>}
      </Box>) },
  ];

  return (
    <>
      <Typography variant="h5" sx={{ mb: 2 }}>{s.reports}{rows ? ` (${num(rows.length)})` : ''}</Typography>
      <Search placeholder={s.searchReports} onSearch={search} />
      <Box sx={{ mb: 2 }}><ViewToggle value={view} onChange={setView} labels={{ cards: s.viewCards, table: s.viewTable }} /></Box>
      {rows?.length === 0 && <Empty />}
      {view === 'table' && !!rows?.length && <DataTable testid="reports-table" rows={rows} columns={cols} rowKey={(r) => r.reference} stripe={stripe} />}
      {view === 'cards' && <Stack spacing={1.2} data-testid="reports">
        {rows?.map((r, i) => (
          <Card key={r.reference} sx={{ opacity: r.revoked ? 0.7 : 1, borderInlineStart: `5px solid ${stripe(r)}` }} data-testid={`report-${r.reference}`}>
            <CardContent sx={{ py: '14px !important' }}>
              <Stack direction="row" spacing={1} sx={{ alignItems: 'center', flexWrap: 'wrap', mb: 0.5 }} useFlexGap>
                <Serial n={i + 1} />
                <Typography sx={{ fontWeight: 800, flex: 1, minWidth: 180, wordBreak: 'normal', overflowWrap: 'break-word' }} dir="ltr" style={{ textAlign: 'start' }}>{r.file_name}</Typography>
                {r.revoked
                  ? <Chip size="small" color="error" label={s.withdrawn} />
                  : <Chip size="small" color={r.passed ? 'success' : 'warning'} label={`${s.score} ${r.score} · ${r.passed ? s.passed : s.failed}`} />}
              </Stack>
              <Typography variant="body2" dir="ltr" sx={{ textAlign: 'start', fontFamily: 'ui-monospace, Menlo, Consolas, monospace', fontSize: FS.small }}>{r.reference}</Typography>
              <Typography variant="body2" color="text.secondary"><bdi>{r.report_date}</bdi></Typography>
              <Typography variant="body2">{s.pages}: <Box component="span" sx={{ color: '#0E8A7E', fontWeight: 800 }}>{num(r.pages)}</Box></Typography>
              <Typography variant="body2">{s.words}: <Box component="span" sx={{ color: '#D9730D', fontWeight: 800 }}>{num(r.words)}</Box></Typography>
              {r.check_seconds != null && <Typography variant="body2">{s.checkTime}: <Box component="span" sx={{ color: '#0091FF', fontWeight: 800 }}>{dur(s, r.check_seconds)}</Box>
                {r.check_platform && <Box component="span" sx={{ color: 'text.secondary' }}> · {r.check_platform === 'android' ? s.devAndroid : r.check_platform === 'ios' ? s.devIos : s.devWeb}</Box>}</Typography>}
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
      </Stack>}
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
