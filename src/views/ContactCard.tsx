import { useEffect, useState } from 'react';
import { Alert, Button, Card, CardContent, Stack, TextField, Typography } from '@mui/material';
import { api } from '../api';
import { useI18n } from '../i18n';

/** Contact details shown to users in the app's support screen. */
export default function ContactCard() {
  const { s } = useI18n();
  const [ct, setCt] = useState<{ email: string; whatsapp: string } | null>(null);
  const [msg, setMsg] = useState<'saved' | 'error' | ''>('');
  useEffect(() => { api.contact().then(setCt).catch(() => setCt({ email: '', whatsapp: '' })); }, []);
  if (!ct) return null;
  return (
    <Card data-testid="contact-card"><CardContent>
      <Typography variant="h6" sx={{ mb: 0.5 }}>{s.contactTitle}</Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>{s.contactHint}</Typography>
      <Stack spacing={1.5}>
        <TextField size="small" type="email" label={s.contactEmail} value={ct.email} onChange={(e) => setCt({ ...ct, email: e.target.value.trim() })}
          slotProps={{ htmlInput: { dir: 'ltr', 'data-testid': 'contact-email' } }} />
        <TextField size="small" label={s.contactWhatsapp} helperText={s.contactWhatsappHint} value={ct.whatsapp}
          onChange={(e) => setCt({ ...ct, whatsapp: e.target.value.replace(/[^0-9]/g, '') })}
          slotProps={{ htmlInput: { dir: 'ltr', inputMode: 'numeric', 'data-testid': 'contact-whatsapp' } }} />
      </Stack>
      {msg === 'saved' && <Alert severity="success" sx={{ mt: 1.5 }}>{s.saved}</Alert>}
      {msg === 'error' && <Alert severity="error" sx={{ mt: 1.5 }}>{s.err.other}</Alert>}
      <Button variant="contained" sx={{ mt: 2 }} data-testid="contact-save"
        onClick={() => api.setContact(ct).then((x) => { setCt(x); setMsg('saved'); setTimeout(() => setMsg(''), 2000); }).catch(() => setMsg('error'))}>{s.save}</Button>
    </CardContent></Card>
  );
}
