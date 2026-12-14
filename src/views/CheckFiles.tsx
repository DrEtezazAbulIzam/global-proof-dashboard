import { useEffect, useState } from 'react';
import { Alert, Box, CircularProgress } from '@mui/material';
import { api } from '../api';
import { useI18n } from '../i18n';

const APP_URL = (import.meta.env.VITE_APP_URL as string | undefined) ?? 'https://global-proof.elcdt.com/app/';

/**
 * Checking files from the dashboard: the same app as on phones, opened inside the dashboard with the
 * administrator's own session (its own top and bottom bars are hidden; the dashboard's are used).
 */
export default function CheckFiles({ wide }: { wide: boolean }) {
  const { s } = useI18n();
  const [src, setSrc] = useState<string | null>(null);
  const [err, setErr] = useState(false);
  useEffect(() => {
    api.appSession().then((t) => {
      const payload = btoa(unescape(encodeURIComponent(JSON.stringify(t))));
      setSrc(`${APP_URL}#/impersonate?s=${encodeURIComponent(payload)}&self=1&embed=1`);
    }).catch(() => setErr(true));
  }, []);
  if (err) return <Alert severity="error" sx={{ m: 2 }}>{s.checkUnavailable}</Alert>;
  if (!src) return <Box sx={{ display: 'grid', placeItems: 'center', py: 10 }}><CircularProgress /></Box>;
  return (
    <Box component="iframe" src={src} title={s.nav.check} data-testid="check-frame" allow="clipboard-write"
      sx={{ display: 'block', width: '100%', border: 0, bgcolor: 'background.default',
        // fills the space between the dashboard's header and its bottom bar
        height: wide ? 'calc(100vh - 72px)' : 'calc(100vh - 72px - 80px - env(safe-area-inset-bottom))' }} />
  );
}
