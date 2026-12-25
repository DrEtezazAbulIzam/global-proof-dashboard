import { useEffect, useRef, useState } from 'react';
import { Alert, Box, Button, Card, CardContent, Chip, Stack, TextField, Typography } from '@mui/material';
import UploadIcon from '@mui/icons-material/UploadRounded';
import { api, type Letterhead } from '../api';
import { useI18n } from '../i18n';

/** The built-in letterhead (University of Aleppo), used when the administration has not chosen one. */
const BUILT_IN: Letterhead = { logo: null, name: 'University of Aleppo', name2: 'جامعة حلب', unit: '' };
const BUILT_IN_LOGO = `${import.meta.env.BASE_URL}letterhead-default.png`;

function shrink(file: File, max = 400): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const k = Math.min(1, max / img.width, max / img.height);
      const c = document.createElement('canvas');
      c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(img.src);
      resolve(c.toDataURL('image/png'));
    };
    img.onerror = reject;
    img.src = URL.createObjectURL(file);
  });
}

/** Default letterhead of new reports for every user (each user can still change their own). */
export default function LetterheadCard() {
  const { s } = useI18n();
  const [lh, setLh] = useState<Letterhead | null>(null);
  const [custom, setCustom] = useState(false);
  const [msg, setMsg] = useState<'saved' | 'error' | ''>('');
  const file = useRef<HTMLInputElement>(null);
  useEffect(() => { api.letterhead().then((r) => { setLh(r.letterhead ?? BUILT_IN); setCustom(!!r.letterhead); }).catch(() => setLh(BUILT_IN)); }, []);
  if (!lh) return null;
  const done = (r: { letterhead: Letterhead | null }) => { setLh(r.letterhead ?? BUILT_IN); setCustom(!!r.letterhead); setMsg('saved'); setTimeout(() => setMsg(''), 2000); };
  const src = lh.logo === '' ? '' : lh.logo || BUILT_IN_LOGO;
  return (
    <Card data-testid="letterhead-card"><CardContent>
      <Stack direction="row" spacing={1} sx={{ alignItems: 'center', mb: 0.5 }}>
        <Typography variant="h6">{s.lhTitle}</Typography>
        <Chip size="small" label={custom ? s.lhCustom : s.lhBuiltIn} color={custom ? 'secondary' : 'default'} />
      </Stack>
      {/* the letterhead as it appears at the top of the academic report, changing with every field */}
      <Box data-testid="lh-preview" dir="ltr" sx={{ border: 1, borderColor: 'divider', borderRadius: 2, bgcolor: '#fff', color: '#000', p: 2, mb: 2,
        display: 'grid', gridTemplateColumns: '64px 1fr 110px', alignItems: 'center', gap: 1.5, fontFamily: 'Tajawal, Arial, sans-serif' }}>
        {src ? <Box component="img" src={src} alt="" sx={{ width: 60, height: 60, objectFit: 'contain' }} /> : <Box />}
        <Box sx={{ textAlign: 'center', borderBottom: '1.5px solid #311B42', pb: 1 }}>
          {lh.name && <Box sx={{ fontSize: 17, fontWeight: 700, color: '#311B42' }}>{lh.name}</Box>}
          {lh.name2 && <Box dir="auto" sx={{ fontSize: 15, fontWeight: 700, color: '#311B42' }}>{lh.name2}</Box>}
          {lh.unit && <Box sx={{ fontSize: 11, color: '#555' }}>Faculty / Department: {lh.unit}</Box>}
        </Box>
        <Box sx={{ fontSize: 10, color: '#555', lineHeight: 1.5, whiteSpace: 'nowrap' }}>
          <div>Report No.: <b style={{ color: '#000' }}>GP-01-26</b></div>
          <div>Date: <b style={{ color: '#000' }}>{new Date().toLocaleDateString('en-GB')}</b></div>
        </Box>
      </Box>
      <Stack direction="row" spacing={1.5} useFlexGap sx={{ alignItems: 'center', mb: 2, flexWrap: 'wrap' }}>
        <Box sx={{ width: 72, height: 72, borderRadius: 2, border: 1, borderColor: 'divider', bgcolor: '#fff', display: 'grid', placeItems: 'center', p: 0.5 }}>
          {src ? <Box component="img" src={src} alt="" sx={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} />
            : <Typography variant="caption" color="text.secondary">{s.lhNoLogo}</Typography>}
        </Box>
        <Button variant="outlined" size="small" startIcon={<UploadIcon />} onClick={() => file.current?.click()}>{s.lhChangeLogo}</Button>
        {lh.logo !== '' && <Button size="small" color="inherit" onClick={() => setLh({ ...lh, logo: '' })} data-testid="lh-no-logo">{s.lhNoLogo}</Button>}
        <input ref={file} type="file" accept="image/png,image/jpeg" hidden data-testid="lh-logo-input"
          onChange={async (e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) setLh({ ...lh, logo: await shrink(f) }); }} />
      </Stack>
      <Stack spacing={1.5}>
        <TextField size="small" label={s.lhName} value={lh.name} onChange={(e) => setLh({ ...lh, name: e.target.value })} slotProps={{ htmlInput: { dir: 'auto', 'data-testid': 'lh-name' } }} />
        <TextField size="small" label={s.lhName2} value={lh.name2} onChange={(e) => setLh({ ...lh, name2: e.target.value })} slotProps={{ htmlInput: { dir: 'auto' } }} />
        <TextField size="small" label={s.lhUnit} value={lh.unit} onChange={(e) => setLh({ ...lh, unit: e.target.value })} slotProps={{ htmlInput: { dir: 'auto' } }} />
      </Stack>
      {msg === 'saved' && <Alert severity="success" sx={{ mt: 1.5 }}>{s.saved}</Alert>}
      {msg === 'error' && <Alert severity="error" sx={{ mt: 1.5 }}>{s.err.other}</Alert>}
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} sx={{ mt: 2 }}>
        <Button variant="contained" data-testid="lh-save" onClick={() => api.setLetterhead(lh).then(done).catch(() => setMsg('error'))}>{s.save}</Button>
        <Button data-testid="lh-reset" onClick={() => api.resetLetterhead().then(done).catch(() => setMsg('error'))}>{s.lhReset}</Button>
      </Stack>
    </CardContent></Card>
  );
}
