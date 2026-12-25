import { useEffect, useState, type ReactElement } from 'react';
import {
  AppBar, Badge, Box, Container, Divider, IconButton, ListItemIcon, Menu, MenuItem, Switch, Tab, Tabs, Toolbar, Typography,
  alpha, useMediaQuery, useTheme,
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
import { useColorMode, FS } from './theme';
import Login from './views/Login';
import Overview from './views/Overview';
import Users from './views/Users';
import NewUserPage from './views/NewUserPage';
import Reports from './views/Reports';
import Messages from './views/Messages';
import Settings from './views/Settings';
import SettingsIcon from '@mui/icons-material/TuneRounded';
import DashboardOutline from '@mui/icons-material/SpaceDashboardOutlined';
import PeopleOutline from '@mui/icons-material/PeopleAltOutlined';
import ReportOutline from '@mui/icons-material/DescriptionOutlined';
import MailOutline from '@mui/icons-material/MailOutlined';
import SettingsOutline from '@mui/icons-material/TuneOutlined';
import ButtonBase from '@mui/material/ButtonBase';
import CheckFiles from './views/CheckFiles';
import CheckIcon from '@mui/icons-material/FactCheck';
import CheckOutline from '@mui/icons-material/FactCheckOutlined';

type Tab = 'overview' | 'check' | 'users' | 'reports' | 'messages' | 'settings';
type View = Tab | 'users/new';
const VIEWS: Tab[] = ['overview', 'check', 'users', 'reports', 'messages', 'settings'];
const fromHash = (): View => { const h = location.hash.replace('#/', ''); return h === 'users/new' ? h : VIEWS.includes(h as Tab) ? (h as Tab) : 'overview'; };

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

  const tab: Tab = view === 'users/new' ? 'users' : view;
  const icons: Record<Tab, ReactElement> = {
    overview: <DashboardIcon />, check: <CheckIcon />, users: <PeopleIcon />, reports: <ReportIcon />,
    messages: <Badge color="secondary" badgeContent={open} max={99}><MailIcon /></Badge>,
    settings: <SettingsIcon />,
  };
  const outlined: Record<Tab, ReactElement> = {
    overview: <DashboardOutline />, check: <CheckOutline />, users: <PeopleOutline />, reports: <ReportOutline />,
    messages: <Badge color="secondary" badgeContent={open} max={99}><MailOutline /></Badge>,
    settings: <SettingsOutline />,
  };
  const labels: Record<Tab, string> = { overview: s.overview, check: s.checkFiles, users: s.users, reports: s.reports, messages: s.messages, settings: s.settings };

  return (
    <Box sx={{ minHeight: '100dvh', pb: view === 'check' ? 0 : wide ? 4 : 'calc(96px + env(safe-area-inset-bottom))' }}>
      <AppBar position="sticky" color="inherit" elevation={0} sx={{ borderBottom: 1, borderColor: 'divider', backdropFilter: 'blur(8px)', bgcolor: 'background.paper' }}>
        <Toolbar sx={{ gap: 1.5, minHeight: { xs: 64, sm: 68 }, py: 1 }}>
          <Box component="img" src="/icon-192.png" alt="" sx={{ width: 38, height: 38, borderRadius: '10px', flexShrink: 0 }} />
          <Box sx={{ flex: wide ? 'none' : 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: '2px', minWidth: 0 }}>
            <Typography sx={{ fontWeight: 800, lineHeight: 1.25, fontSize: 17 }}>Global-Proof</Typography>
            <Typography color="text.secondary" sx={{ lineHeight: 1.25, fontSize: FS.tiny }}>{s.title}</Typography>
          </Box>
          {wide && (
            <Tabs value={tab} onChange={(_, v) => go(v)} sx={{ flex: 1, mx: 2 }}>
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

      {/* checking files: the app itself, full width */}
      {view === 'check' && <CheckFiles wide={wide} />}
      {view !== 'check' && <Container maxWidth="lg" sx={{ py: { xs: 2, md: 3 } }} key={view} className="tq-page">
        {view === 'overview' && <Overview go={go} />}
        {view === 'users' && <Users me={user} onAdd={() => go('users/new')} />}
        {view === 'users/new' && <NewUserPage onBack={() => go('users')} />}
        {view === 'reports' && <Reports />}
        {view === 'messages' && <Messages onChange={setOpen} />}
        {view === 'settings' && <Settings />}
      </Container>}

      {/* phone: Material 3 navigation bar — 80 px, a 64×32 pill behind the active icon, filled icon when active */}
      {!wide && (
        <Box component="nav" sx={{ position: 'fixed', insetInline: 0, bottom: 0, zIndex: 10, display: 'flex',
          height: 'calc(80px + env(safe-area-inset-bottom))', pb: 'env(safe-area-inset-bottom)',
          bgcolor: (t) => (t.palette.mode === 'dark' ? '#26152F' : '#FFFFFF'),
          // rounded like before, but sitting on the screen edge: no gap under it
          borderTopLeftRadius: 26, borderTopRightRadius: 26,
          border: '1.5px solid', borderBottom: 0, borderColor: (t) => (t.palette.mode === 'dark' ? 'rgba(255,255,255,.18)' : '#B8A3CF'),
          boxShadow: '0 -10px 28px -14px rgba(49,27,66,.45)' }}>
          {VIEWS.map((v) => {
            const on = v === tab;
            const icon = on ? icons[v] : outlined[v];
            return (
              <ButtonBase key={v} onClick={() => go(v)} data-testid={`tab-${v}`} aria-current={on ? 'page' : undefined}
                sx={{ flex: 1, minWidth: 0, flexDirection: 'column', gap: '4px', pt: '12px', pb: '16px', color: on ? 'text.primary' : 'text.secondary',
                  '&:active .pill': { bgcolor: on ? 'secondary.main' : (t) => alpha(t.palette.text.primary, 0.08) } }}>
                <Box className="pill" sx={{ width: 56, height: 32, borderRadius: '16px', display: 'grid', placeItems: 'center',
                  transition: 'background-color .25s, transform .25s', bgcolor: on ? 'secondary.main' : 'transparent', color: on ? '#311B42' : 'inherit',
                  '& svg': { fontSize: 24 } }}>
                  {icon}
                </Box>
                <Typography component="span" sx={{ fontSize: 12.5, lineHeight: '17px', letterSpacing: 0, fontWeight: on ? 800 : 700,
                  whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '100%', px: 0 }}>
                  {s.nav[v]}
                </Typography>
              </ButtonBase>
            );
          })}
        </Box>
      )}
    </Box>
  );
}
