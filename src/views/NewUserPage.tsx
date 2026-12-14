import { useState, type ReactElement } from 'react';
import {
  Alert, Box, Button, Card, CardContent, Checkbox, FormControlLabel, IconButton, InputAdornment, MenuItem, Stack, TextField,
  ToggleButton, ToggleButtonGroup, Typography,
} from '@mui/material';
import BackIcon from '@mui/icons-material/ArrowBackRounded';
import MailIcon from '@mui/icons-material/ForwardToInboxRounded';
import KeyIcon from '@mui/icons-material/PasswordRounded';
import ShowIcon from '@mui/icons-material/VisibilityRounded';
import HideIcon from '@mui/icons-material/VisibilityOffRounded';
import CheckIcon from '@mui/icons-material/CheckCircleRounded';
import { api } from '../api';
import { useI18n } from '../i18n';

type Mode = 'invite' | 'password';

/** Create an account for someone. By default they get an e-mail and choose their own password. */
export default function NewUserPage({ onBack }: { onBack: () => void }) {
  const { s, lang, dir } = useI18n();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [language, setLanguage] = useState<string>(lang);
  const [role, setRole] = useState<'user' | 'admin'>('user');
  const [mode, setMode] = useState<Mode>('invite');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [notify, setNotify] = useState(true);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<string | null>(null);

  const ready = name.trim() && /\S+@\S+\.\S+/.test(email) && (mode === 'invite' || password.length >= 10);
  const submit = async () => {
    setBusy(true); setErr('');
    try {
      await api.createUser({ name: name.trim(), email, mode, password: mode === 'password' ? password : undefined, role, language, notify });
      setDone(email);
    } catch (e) {
      const code = (e as { code?: string }).code ?? '';
      setErr(code === 'email_taken' ? s.newUserTaken : code === 'bad_email' ? s.newUserBadEmail : s.err.other);
    } finally { setBusy(false); }
  };

  const option = (m: Mode, icon: ReactElement, title: string, text: string) => (
    <Box component="button" type="button" onClick={() => setMode(m)} data-testid={`mode-${m}`} aria-pressed={mode === m}
      sx={{ textAlign: 'start', font: 'inherit', color: 'inherit', cursor: 'pointer', width: 1, display: 'flex', gap: 1.5, alignItems: 'flex-start',
        p: 2, borderRadius: '16px', bgcolor: mode === m ? (t) => (t.palette.mode === 'dark' ? 'rgba(228,242,58,.10)' : '#FBFDE6') : 'background.paper',
        border: '2px solid', borderColor: mode === m ? 'secondary.dark' : 'divider', transition: 'border-color .2s, background-color .2s' }}>
      <Box sx={{ width: 40, height: 40, borderRadius: '12px', display: 'grid', placeItems: 'center', flexShrink: 0,
        bgcolor: mode === m ? 'secondary.main' : 'action.hover', color: mode === m ? '#311B42' : 'text.secondary' }}>{icon}</Box>
      <Box sx={{ flex: 1 }}>
        <Typography sx={{ fontWeight: 800 }}>{title}</Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25, lineHeight: 1.6 }}>{text}</Typography>
      </Box>
      {mode === m && <CheckIcon color="primary" />}
    </Box>
  );

  if (done) {
    return (
      <Stack spacing={2.5} sx={{ maxWidth: 640, mx: 'auto' }}>
        <Card><CardContent sx={{ textAlign: 'center', py: 4 }}>
          <CheckIcon sx={{ fontSize: 56, color: 'success.main' }} />
          <Typography variant="h6" sx={{ mt: 1 }}>{s.newUserDone}</Typography>
          <Typography color="text.secondary" sx={{ mt: 1, lineHeight: 1.7 }} data-testid="nu-done">
            {mode === 'invite' ? s.newUserDoneInvite : s.newUserDonePassword} <bdi dir="ltr">{done}</bdi>
          </Typography>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} sx={{ mt: 3, justifyContent: 'center' }}>
            <Button variant="contained" onClick={onBack}>{s.newUserBackToList}</Button>
            <Button onClick={() => { setDone(null); setName(''); setEmail(''); setPassword(''); }}>{s.newUserAnother}</Button>
          </Stack>
        </CardContent></Card>
      </Stack>
    );
  }

  return (
    <Stack spacing={2.5} sx={{ maxWidth: 640, mx: 'auto' }}>
      <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
        <IconButton onClick={onBack} aria-label={s.back} data-testid="nu-back"><BackIcon sx={{ transform: dir === 'rtl' ? 'scaleX(-1)' : 'none' }} /></IconButton>
        <Typography variant="h5">{s.newUser}</Typography>
      </Stack>

      {err && <Alert severity="error">{err}</Alert>}

      <Card><CardContent>
        <Typography variant="h6" sx={{ mb: 2 }}>{s.newUserAccount}</Typography>
        <Stack spacing={2}>
          <TextField label={s.newUserName} value={name} onChange={(e) => setName(e.target.value)} required slotProps={{ htmlInput: { dir: 'auto', 'data-testid': 'nu-name' } }} />
          <TextField label={s.newUserEmail} type="email" value={email} onChange={(e) => setEmail(e.target.value.trim())} required slotProps={{ htmlInput: { dir: 'ltr', 'data-testid': 'nu-email' } }} />
          <TextField select label={s.newUserLanguage} value={language} onChange={(e) => setLanguage(e.target.value)} helperText={s.newUserLanguageHint}>
            <MenuItem value="ar">العربية</MenuItem><MenuItem value="en">English</MenuItem><MenuItem value="tr">Türkçe</MenuItem>
          </TextField>
          <Box>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>{s.newUserRole}</Typography>
            <ToggleButtonGroup exclusive fullWidth value={role} onChange={(_, v) => v && setRole(v)} color="primary">
              <ToggleButton value="user" data-testid="role-user">{s.roleUser}</ToggleButton>
              <ToggleButton value="admin" data-testid="role-admin">{s.admin}</ToggleButton>
            </ToggleButtonGroup>
          </Box>
        </Stack>
      </CardContent></Card>

      <Card><CardContent>
        <Typography variant="h6" sx={{ mb: 2 }}>{s.newUserPassword}</Typography>
        <Stack spacing={1.5}>
          {option('invite', <MailIcon />, s.newUserInvite, s.newUserInviteText)}
          {option('password', <KeyIcon />, s.newUserSet, s.newUserSetText)}
        </Stack>
        {mode === 'password' && (
          <Stack spacing={1} sx={{ mt: 2 }}>
            <TextField label={s.newUserPassword} type={show ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)}
              helperText={s.newUserPasswordHint} error={!!password && password.length < 10} autoComplete="new-password"
              slotProps={{ htmlInput: { dir: 'ltr', 'data-testid': 'nu-password' }, input: { endAdornment: (
                <InputAdornment position="end"><IconButton onClick={() => setShow((x) => !x)} aria-label={show ? s.hide : s.show}>{show ? <HideIcon /> : <ShowIcon />}</IconButton></InputAdornment>) } }} />
            <FormControlLabel control={<Checkbox checked={notify} onChange={(e) => setNotify(e.target.checked)} />} label={s.newUserNotify} />
          </Stack>
        )}
      </CardContent></Card>

      <Button size="large" variant="contained" disabled={busy || !ready} onClick={submit} data-testid="nu-create" sx={{ py: 1.5 }}>
        {mode === 'invite' ? s.newUserCreateInvite : s.newUserCreate}
      </Button>
    </Stack>
  );
}
