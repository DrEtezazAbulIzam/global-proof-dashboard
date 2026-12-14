import { useState, type FormEvent } from 'react';
import { Alert, Box, Button, Card, CardContent, Container, IconButton, InputAdornment, Stack, TextField, Typography } from '@mui/material';
import ShowIcon from '@mui/icons-material/VisibilityRounded';
import HideIcon from '@mui/icons-material/VisibilityOffRounded';
import LockIcon from '@mui/icons-material/AdminPanelSettingsRounded';
import { api, ApiError } from '../api';
import { useI18n } from '../i18n';
import { LangSwitch } from './common';

export default function Login() {
  const [show, setShow] = useState(false);
  const { s } = useI18n();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true); setErr('');
    try { await api.login(email.trim(), password); }
    catch (x) {
      const code = x instanceof ApiError ? x.code : 'other';
      setErr(code === 'admin_only' ? s.adminOnly : s.err[code] ?? s.err.other);
    } finally { setBusy(false); }
  };

  return (
    <Container maxWidth="xs" sx={{ minHeight: '100dvh', display: 'flex', flexDirection: 'column', justifyContent: 'center', py: 4 }} className="tq-page">
      <Stack spacing={1} sx={{ alignItems: 'center', mb: 3 }}>
        <Box component="img" src="/icon-192.png" alt="" sx={{ width: 64, height: 64, borderRadius: '16px' }} />
        <Typography variant="h5">Global-Proof</Typography>
        <Typography color="text.secondary" sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}><LockIcon fontSize="small" />{s.title}</Typography>
      </Stack>
      <Card className="tq-accent">
        <CardContent component="form" onSubmit={submit}>
          <Stack spacing={2}>
            <TextField label={s.email} type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)}
              slotProps={{ htmlInput: { dir: 'ltr', 'data-testid': 'email' } }} />
            <TextField label={s.password} type={show ? 'text' : 'password'} autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)}
              slotProps={{ htmlInput: { dir: 'ltr', 'data-testid': 'password' }, input: { endAdornment: (
                <InputAdornment position="end"><IconButton edge="end" onClick={() => setShow((x) => !x)} aria-label={show ? s.hide : s.show}>{show ? <HideIcon /> : <ShowIcon />}</IconButton></InputAdornment>) } }} />
            {err && <Alert severity="error" data-testid="login-error">{err}</Alert>}
            <Button type="submit" variant="contained" size="large" disabled={busy} data-testid="sign-in">{s.signIn}</Button>
          </Stack>
        </CardContent>
      </Card>
      <Box sx={{ display: 'flex', justifyContent: 'center', mt: 3 }}><LangSwitch /></Box>
    </Container>
  );
}
