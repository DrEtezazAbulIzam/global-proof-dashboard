import { FS } from '../theme';
import { useEffect, useState, type ReactNode } from 'react';
import { Box, Button, InputAdornment, Menu, MenuItem, TextField, Typography, alpha } from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMoreRounded';
import CheckIcon from '@mui/icons-material/CheckRounded';
import SearchIcon from '@mui/icons-material/SearchRounded';
import { LANGS, useI18n, type Lang } from '../i18n';

/** A number tile: label above, large value below. */
/** A number tile; `color` gives each tile its own colour so numbers are told apart at a glance. */
export function Tile({ label, value, onClick, testid, color }: { label: string; value: ReactNode; onClick?: () => void; testid?: string; color?: string }) {
  return (
    <Box onClick={onClick} data-testid={testid} sx={{
      flex: '1 1 150px', p: 2, borderRadius: '16px', border: '1.5px solid', cursor: onClick ? 'pointer' : 'default',
      borderColor: (t: import('@mui/material').Theme) => (color ? alpha(color, 0.55) : t.palette.mode === 'dark' ? 'rgba(255,255,255,.16)' : '#B8A3CF'),
      bgcolor: (t) => (color ? alpha(color, 0.08) : alpha(t.palette.primary.main, 0.07)),
      '&:hover': onClick ? { bgcolor: (t) => (color ? alpha(color, 0.14) : alpha(t.palette.primary.main, 0.12)) } : {},
    }}>
      <Typography sx={{ fontSize: FS.small, fontWeight: 700 }}>{label}</Typography>
      <Typography sx={{ fontSize: 28, fontWeight: 800, lineHeight: 1.4, color: color ?? 'inherit' }} dir="ltr" component="div" style={{ textAlign: 'start' }}>{value}</Typography>
    </Box>
  );
}

/** A horizontal bar with label and value. */
export function Bar({ label, value, max, color }: { label: string; value: number; max: number; color?: string }) {
  const { num } = useI18n();
  return (
    <Box sx={{ mb: 1.2 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', fontSize: FS.text, mb: 0.4 }}><span>{label}</span><b>{num(value)}</b></Box>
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
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const rtl = lang === 'ar';
  return (
    <>
      <Button variant="outlined" color="inherit" onClick={(e) => setAnchor(e.currentTarget)} data-testid="lang-menu"
        startIcon={<Flag lang={lang} />} endIcon={<ExpandMoreIcon />} sx={{ borderRadius: 999, textTransform: 'none', borderColor: 'divider', fontWeight: 700 }}>
        {LANGS[lang].name}
      </Button>
      <Menu anchorEl={anchor} open={!!anchor} onClose={() => setAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: rtl ? 'right' : 'left' }} transformOrigin={{ vertical: 'top', horizontal: rtl ? 'right' : 'left' }}
        slotProps={{ paper: { sx: { minWidth: 160, borderRadius: '14px' } } }}>
        {(Object.keys(LANGS) as Lang[]).map((l) => (
          <MenuItem key={l} selected={l === lang} lang={l} data-testid={`lang-${l}`} sx={{ gap: 1, fontWeight: l === lang ? 700 : 500 }}
            onClick={() => { setLang(l); setAnchor(null); }}>
            <Box sx={{ width: 18, display: 'grid', placeItems: 'center' }}>{l === lang && <CheckIcon fontSize="small" color="primary" />}</Box>
            <Flag lang={l} />{LANGS[l].name}
          </MenuItem>
        ))}
      </Menu>
    </>
  );
}

/** Small flag next to a language name. */
function Flag({ lang }: { lang: Lang }) {
  return <Box component="img" src={`${import.meta.env.BASE_URL}flags/${lang}.svg`} alt="" sx={{ width: 22, height: 15, borderRadius: '3px', objectFit: 'cover', boxShadow: '0 0 0 1px rgba(0,0,0,.12)', flexShrink: 0 }} />;
}

/** 26 → "26 s", 80 → "1 min 20 s". */
export function dur(s: { secs: string; minSecs: string }, seconds: number | null | undefined): string {
  if (seconds === null || seconds === undefined) return '—';
  const n = Math.round(seconds);
  return n < 60 ? s.secs.replace('{n}', String(n)) : s.minSecs.replace('{m}', String(Math.floor(n / 60))).replace('{s}', String(n % 60));
}
