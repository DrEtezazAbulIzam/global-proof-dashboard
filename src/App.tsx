import { useEffect, useState, type ReactElement } from 'react';
import {
  AppBar, Badge, Box, Container, Divider, IconButton, ListItemIcon, Menu, MenuItem, Switch, Tab, Tabs, Toolbar, Typography,
  useMediaQuery, useTheme,
} from '@mui/material';
import DashboardIcon from '@mui/icons-material/SpaceDashboardRounded';
import PeopleIcon from '@mui/icons-material/PeopleAltRounded';
import ReportIcon from '@mui/icons-material/DescriptionRounded';
import MailIcon from '@mui/icons-material/MailRounded';
import MenuIcon from '@mui/icons-material/MoreVertRounded';
import LogoutIcon from '@mui/icons-material/LogoutRounded';
import DarkIcon from '@mui/icons-material/DarkModeRounded';
import { api, currentUser, onUser, type User } from './api';
import { useI18n } from './i18n';
import { LangSwitch } from './views/common';
import { useColorMode } from './theme';
import Login from './views/Login';
import Overview from './views/Overview';
import Users from './views/Users';
import Reports from './views/Reports';
import Messages from './views/Messages';
import Settings from './views/Settings';
import SettingsIcon from '@mui/icons-material/TuneRounded';

type View = 'overview' | 'users' | 'reports' | 'messages' | 'settings';
const VIEWS: View[] = ['overview', 'users', 'reports', 'messages', 'settings'];
const fromHash = (): View => { const h = location.hash.replace('#/', '') as View; return VIEWS.includes(h) ? h : 'overview'; };

export default function App() {
  const { s } = useI18n();
  const { mode, toggle } = useColorMode();
  const [user, setUser] = useState<User | null>(currentUser);
  const [view, setView] = useState<View>(fromHash);
  const [open, setOpen] = useState(0);
  const [menu, setMenu] = useState<HTMLElement | null>(null);
  const wide = useMediaQuery(useTheme().breakpoints.up('sm'));

  useEffect(() => onUser(setUser), []);
  useEffect(() => { const f = () => setView(fromHash()); addEventListener('hashchange', f); return () => removeEventListener('hashchange', f); }, []);
  useEffect(() => { if (user) api.stats().then((x) => setOpen(x.open_tickets)).catch(() => {}); }, [user, view]);
  const go = (v: View) => { location.hash = `#/${v}`; setView(v); scrollTo({ top: 0 }); };

  if (!user) return <Login />;

  const icons: Record<View, ReactElement> = {
    overview: <DashboardIcon />, users: <PeopleIcon />, reports: <ReportIcon />,
    messages: <Badge color="secondary" badgeContent={open} max={99}><MailIcon /></Badge>,
    settings: <SettingsIcon />,
  };
  const labels: Record<View, string> = { overview: s.overview, users: s.users, reports: s.reports, messages: s.messages, settings: s.settings };

  return (
    <Box sx={{ minHeight: '100dvh', pb: wide ? 4 : 10 }}>
      <AppBar position="sticky" color="inherit" elevation={0} sx={{ borderBottom: 1, borderColor: 'divider', backdropFilter: 'blur(8px)', bgcolor: 'background.paper' }}>
        <Toolbar sx={{ gap: 1.5 }}>
          <Box component="img" src="/icon-192.png" alt="" sx={{ width: 34, height: 34, borderRadius: '9px' }} />
          <Box sx={{ flex: wide ? 'none' : 1 }}>
            <Typography sx={{ fontWeight: 800, lineHeight: 1.2 }}>Global-Proof</Typography>
            <Typography variant="caption" color="text.secondary">{s.title}</Typography>
          </Box>
          {wide && (
            <Tabs value={view} onChange={(_, v) => go(v)} sx={{ flex: 1, mx: 2 }}>
              {VIEWS.map((v) => <Tab key={v} value={v} label={labels[v]} icon={icons[v]} iconPosition="start" sx={{ minHeight: 64 }} data-testid={`tab-${v}`} />)}
            </Tabs>
          )}
          <IconButton onClick={(e) => setMenu(e.currentTarget)} aria-label="menu" data-testid="menu"><MenuIcon /></IconButton>
          <Menu anchorEl={menu} open={!!menu} onClose={() => setMenu(null)}>
            <Box sx={{ px: 2, py: 1 }}>
              <Typography sx={{ fontWeight: 700 }}>{user.name || '—'}</Typography>
              <Typography variant="body2" color="text.secondary" dir="ltr" sx={{ textAlign: 'start' }}>{user.email}</Typography>
            </Box>
            <Divider />
            <Box sx={{ px: 1.5, py: 1 }}><LangSwitch /></Box>
            <MenuItem onClick={toggle}>
              <ListItemIcon><DarkIcon fontSize="small" /></ListItemIcon>{s.dark}<Switch size="small" checked={mode === 'dark'} sx={{ ml: 'auto' }} />
            </MenuItem>
            <Divider />
            <MenuItem onClick={() => { setMenu(null); api.logout(); }} data-testid="sign-out">
              <ListItemIcon><LogoutIcon fontSize="small" /></ListItemIcon>{s.signOut}
            </MenuItem>
          </Menu>
        </Toolbar>
      </AppBar>

      <Container maxWidth="lg" sx={{ py: 3 }} key={view} className="tq-page">
        {view === 'overview' && <Overview go={go} />}
        {view === 'users' && <Users me={user} />}
        {view === 'reports' && <Reports />}
        {view === 'messages' && <Messages onChange={setOpen} />}
        {view === 'settings' && <Settings />}
      </Container>

      {!wide && (
        <Box sx={{ position: 'fixed', insetInline: 0, bottom: 0, zIndex: 10, bgcolor: 'background.paper', borderTop: 1, borderColor: 'divider', pb: 'env(safe-area-inset-bottom)' }}>
          <Tabs value={view} onChange={(_, v) => go(v)} variant="fullWidth">
            {VIEWS.map((v) => <Tab key={v} value={v} icon={icons[v]} label={labels[v]} sx={{ minHeight: 62, minWidth: 0, fontSize: 11.5, px: 0.25 }} data-testid={`tab-${v}`} />)}
          </Tabs>
        </Box>
      )}
    </Box>
  );
}
