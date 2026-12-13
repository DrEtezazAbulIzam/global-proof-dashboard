import { useEffect, useState, type ReactNode } from 'react';
import { Box, InputAdornment, TextField, ToggleButton, ToggleButtonGroup, Typography, alpha } from '@mui/material';
import SearchIcon from '@mui/icons-material/SearchRounded';
import { LANGS, useI18n, type Lang } from '../i18n';

/** A number tile: label above, large value below. */
export function Tile({ label, value, onClick, testid }: { label: string; value: ReactNode; onClick?: () => void; testid?: string }) {
  return (
    <Box onClick={onClick} data-testid={testid} sx={{
      flex: '1 1 150px', p: 2, borderRadius: '16px', cursor: onClick ? 'pointer' : 'default',
      bgcolor: (t) => alpha(t.palette.primary.main, 0.07), '&:hover': onClick ? { bgcolor: (t) => alpha(t.palette.primary.main, 0.12) } : {},
    }}>
      <Typography sx={{ fontSize: 13, opacity: 0.8 }}>{label}</Typography>
      <Typography sx={{ fontSize: 28, fontWeight: 800, lineHeight: 1.4 }} dir="ltr" component="div" style={{ textAlign: 'start' }}>{value}</Typography>
    </Box>
  );
}

/** A horizontal bar with label and value. */
export function Bar({ label, value, max, color }: { label: string; value: number; max: number; color?: string }) {
  const { num } = useI18n();
  return (
    <Box sx={{ mb: 1.2 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', fontSize: 14, mb: 0.4 }}><span>{label}</span><b>{num(value)}</b></Box>
      <Box sx={{ height: 10, borderRadius: 5, bgcolor: (t) => alpha(t.palette.primary.main, 0.08), overflow: 'hidden' }}>
        <Box sx={{ height: 1, width: `${max ? (value / max) * 100 : 0}%`, borderRadius: 5, bgcolor: color ?? 'primary.main', transition: 'width .6s' }} />
      </Box>
    </Box>
  );
}

/** Search field that reports its value after the user stops typing. */
export function Search({ placeholder, onSearch }: { placeholder: string; onSearch: (q: string) => void }) {
  const [q, setQ] = useState('');
  useEffect(() => { const t = setTimeout(() => onSearch(q.trim()), 300); return () => clearTimeout(t); }, [q]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <TextField fullWidth size="small" placeholder={placeholder} value={q} onChange={(e) => setQ(e.target.value)} sx={{ mb: 2 }}
      slotProps={{ input: { startAdornment: <InputAdornment position="start"><SearchIcon /></InputAdornment> }, htmlInput: { 'data-testid': 'search' } }} />
  );
}

export function Empty() {
  const { s } = useI18n();
  return <Typography color="text.secondary" sx={{ textAlign: 'center', py: 6 }}>{s.empty}</Typography>;
}

/** Language switch: three buttons, the current one selected. */
export function LangSwitch() {
  const { lang, setLang } = useI18n();
  return (
    <ToggleButtonGroup exclusive size="small" value={lang} onChange={(_, v) => v && setLang(v)} sx={{ '& .MuiToggleButton-root': { px: 1.6, borderRadius: 999, textTransform: 'none' } }}>
      {(Object.keys(LANGS) as Lang[]).map((l) => <ToggleButton key={l} value={l} data-testid={`lang-${l}`}>{LANGS[l].name}</ToggleButton>)}
    </ToggleButtonGroup>
  );
}
