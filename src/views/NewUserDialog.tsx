import { useState } from 'react';
import {
  Alert, Button, Dialog, DialogActions, DialogContent, DialogTitle, FormControlLabel, IconButton, InputAdornment, MenuItem, Stack, Switch, TextField,
} from '@mui/material';
import KeyIcon from '@mui/icons-material/KeyRounded';
import CopyIcon from '@mui/icons-material/ContentCopyRounded';
import { api, type AdminUser } from '../api';
import { useI18n } from '../i18n';

/** A strong random password, easy to read aloud (no look-alike characters). */
function newPassword() {
  const chars = 'abcdefghjkmnpqrstuvwxyzABCDEFGHJKMNPQRSTUVWXYZ23456789';
  const r = crypto.getRandomValues(new Uint32Array(12));
  return Array.from(r, (n) => chars[n % chars.length]).join('');
}

/** Create an account for someone: ready at once (no confirmation, no approval). */
export default function NewUserDialog({ open, onClose, onCreated }: { open: boolean; onClose: () => void; onCreated: (u: AdminUser) => void }) {
  const { s, lang } = useI18n();
  const [f, setF] = useState({ name: '', email: '', password: newPassword(), role: 'user' as 'user' | 'admin', language: lang as string, notify: true });
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const set = (k: keyof typeof f, v: string | boolean) => setF((x) => ({ ...x, [k]: v }));
  const submit = async () => {
    setBusy(true); setErr('');
    try {
      const u = await api.createUser(f);
      onCreated(u);
      setF({ name: '', email: '', password: newPassword(), role: 'user', language: lang, notify: true });
      onClose();
    } catch (e) {
      const code = (e as { code?: string }).code ?? '';
      setErr(code === 'email_taken' ? s.newUserTaken : code === 'bad_email' ? s.newUserBadEmail : s.err.other);
    } finally { setBusy(false); }
  };
  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="xs">
      <DialogTitle sx={{ fontWeight: 800 }}>{s.newUser}</DialogTitle>
      <DialogContent>
        <Stack spacing={1.6} sx={{ pt: 1 }}>
          {err && <Alert severity="error">{err}</Alert>}
          <TextField label={s.newUserName} value={f.name} onChange={(e) => set('name', e.target.value)} required slotProps={{ htmlInput: { dir: 'auto', 'data-testid': 'nu-name' } }} />
          <TextField label={s.newUserEmail} type="email" value={f.email} onChange={(e) => set('email', e.target.value.trim())} required slotProps={{ htmlInput: { dir: 'ltr', 'data-testid': 'nu-email' } }} />
          <TextField label={s.newUserPassword} value={f.password} onChange={(e) => set('password', e.target.value)} required helperText={s.newUserPasswordHint}
            slotProps={{ htmlInput: { dir: 'ltr', 'data-testid': 'nu-password' }, input: { endAdornment: (
              <InputAdornment position="end">
                <IconButton aria-label={s.newUserGenerate} title={s.newUserGenerate} onClick={() => set('password', newPassword())}><KeyIcon /></IconButton>
                <IconButton aria-label={s.copy} title={copied ? s.copied : s.copy} onClick={() => { navigator.clipboard?.writeText(f.password); setCopied(true); setTimeout(() => setCopied(false), 1500); }}><CopyIcon /></IconButton>
              </InputAdornment>) } }} />
          <Stack direction="row" spacing={1.5}>
            <TextField select fullWidth label={s.newUserRole} value={f.role} onChange={(e) => set('role', e.target.value)}>
              <MenuItem value="user">{s.roleUser}</MenuItem>
              <MenuItem value="admin">{s.admin}</MenuItem>
            </TextField>
            <TextField select fullWidth label={s.newUserLanguage} value={f.language} onChange={(e) => set('language', e.target.value)}>
              <MenuItem value="ar">العربية</MenuItem><MenuItem value="en">English</MenuItem><MenuItem value="tr">Türkçe</MenuItem>
            </TextField>
          </Stack>
          <FormControlLabel control={<Switch checked={f.notify} onChange={(e) => set('notify', e.target.checked)} />} label={s.newUserNotify} />
        </Stack>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2.5 }}>
        <Button color="inherit" onClick={onClose}>{s.cancel}</Button>
        <Button variant="contained" disabled={busy || !f.name.trim() || !f.email || f.password.length < 10} onClick={submit} data-testid="nu-create">{s.newUserCreate}</Button>
      </DialogActions>
    </Dialog>
  );
}
