import { useEffect, useState } from 'react';
import { Box, Button, Card, CardContent, Chip, Collapse, Stack, TextField, ToggleButton, ToggleButtonGroup, Typography } from '@mui/material';
import ReplyIcon from '@mui/icons-material/ReplyRounded';
import { api, type Ticket } from '../api';
import { useI18n } from '../i18n';
import { Empty } from './common';

type Filter = 'open' | 'answered' | 'closed' | 'all';

/** Support messages from the app: reply by email, add an internal note, mark answered or close. */
export default function Messages({ onChange }: { onChange: (open: number) => void }) {
  const { s, date } = useI18n();
  const [rows, setRows] = useState<Ticket[] | null>(null);
  const [filter, setFilter] = useState<Filter>('open');
  const [notes, setNotes] = useState<Record<number, string>>({});
  const [saved, setSaved] = useState<number | null>(null);

  const reload = () => api.tickets().then((ts) => { setRows(ts); onChange(ts.filter((t) => t.status === 'open').length); }).catch(() => setRows([]));
  useEffect(() => { reload(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const setStatus = async (t: Ticket, status: Ticket['status']) => { await api.updateTicket(t.id, { status }); reload(); };
  const saveNote = async (t: Ticket) => {
    await api.updateTicket(t.id, { admin_note: notes[t.id] ?? t.admin_note });
    setSaved(t.id); setTimeout(() => setSaved(null), 1800); reload();
  };
  const count = (f: Filter) => (rows ?? []).filter((t) => f === 'all' || t.status === f).length;
  const shown = (rows ?? []).filter((t) => filter === 'all' || t.status === filter);
  const color = { open: 'secondary', answered: 'info', closed: 'default' } as const;

  return (
    <>
      <Typography variant="h5" sx={{ mb: 2 }}>{s.messages}</Typography>
      <ToggleButtonGroup exclusive size="small" value={filter} onChange={(_, v) => v && setFilter(v)} sx={{ mb: 2, flexWrap: 'wrap' }}>
        {(['open', 'answered', 'closed', 'all'] as Filter[]).map((f) => (
          <ToggleButton key={f} value={f} sx={{ px: 2, borderRadius: 999 }} data-testid={`filter-${f}`}>{s[f]} ({count(f)})</ToggleButton>
        ))}
      </ToggleButtonGroup>
      {rows && shown.length === 0 && <Empty />}
      <Stack spacing={1.2} data-testid="messages">
        {shown.map((t) => (
          <Card key={t.id} data-testid={`ticket-${t.id}`}>
            <CardContent>
              <Stack direction="row" spacing={1} sx={{ alignItems: 'center', mb: 0.5 }}>
                <Typography sx={{ fontWeight: 800, flex: 1 }}>{t.subject}</Typography>
                <Chip size="small" color={color[t.status]} label={s[t.status]} />
              </Stack>
              <Typography variant="body2" sx={{ fontWeight: 600 }}>{t.name}</Typography>
              <Typography variant="body2" color="text.secondary" dir="ltr" sx={{ textAlign: 'start' }}>{t.email}</Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}><bdi>{date(t.created_at)}</bdi></Typography>
              <Typography sx={{ whiteSpace: 'pre-wrap', mb: 1.5 }} dir="auto">{t.message}</Typography>
              <TextField fullWidth size="small" multiline minRows={1} label={s.note} value={notes[t.id] ?? t.admin_note ?? ''}
                onChange={(e) => setNotes((n) => ({ ...n, [t.id]: e.target.value }))} sx={{ mb: 1 }} />
              <Collapse in={notes[t.id] !== undefined && notes[t.id] !== (t.admin_note ?? '')}>
                <Button size="small" onClick={() => saveNote(t)} sx={{ mb: 1 }}>{s.saveNote}</Button>
              </Collapse>
              {saved === t.id && <Typography variant="caption" color="success.main" sx={{ display: 'block', mb: 1 }}>{s.saved}</Typography>}
              <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                <Button size="small" variant="contained" startIcon={<ReplyIcon />}
                  href={`mailto:${t.email}?subject=${encodeURIComponent('Re: ' + t.subject)}`}
                  onClick={() => { if (t.status === 'open') setTimeout(() => setStatus(t, 'answered'), 400); }}>{s.reply}</Button>
                {t.status !== 'answered' && <Button size="small" onClick={() => setStatus(t, 'answered')} data-testid="answered">{s.markAnswered}</Button>}
                {t.status !== 'closed'
                  ? <Button size="small" onClick={() => setStatus(t, 'closed')} data-testid="close">{s.close}</Button>
                  : <Button size="small" onClick={() => setStatus(t, 'open')} data-testid="reopen">{s.reopen}</Button>}
              </Box>
            </CardContent>
          </Card>
        ))}
      </Stack>
    </>
  );
}
