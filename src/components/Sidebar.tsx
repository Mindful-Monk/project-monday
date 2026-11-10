'use client';

import { Suspense, useCallback, useEffect, useId, useRef, useState, type MouseEvent } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { signOut, useSession } from 'next-auth/react';
import {
  ArrowUpRight, ChevronUp, CreditCard, FolderOpen, Info, LifeBuoy,
  Lightbulb, LogOut, Menu, MessageSquare, PanelLeftClose, PanelLeftOpen,
  Plus, Settings, X, Clock, Images, type LucideIcon,
} from 'lucide-react';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel,
  DropdownMenuSeparator, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useProjectNavigation } from '@/context/ProjectNavigationContext';
import { useToast } from '@/context/ToastContext';
import HeaderDashboard from './HeaderDashboard';
import ProjectHistory from './ProjectHistory';
import styles from './Sidebar.module.css';
import LoadingSkeleton from './LoadingSkeleton';
import ImageGenerationAnnouncement from './ImageGenerationAnnouncement';

interface NavigationItem { name: string; href: string; icon: LucideIcon; }
const workspaceLinks: NavigationItem[] = [
  { name: 'My Generations', href: '/library', icon: FolderOpen },
  { name: 'My Uploads', href: '/uploads', icon: Images },
];
const helpLinks: NavigationItem[] = [
  { name: 'Feature requests', href: '/feature-requests', icon: Lightbulb },
  { name: 'Send feedback', href: '/settings/feedback', icon: MessageSquare },
  { name: 'What’s new', href: '/changelog', icon: Clock },
  { name: 'Contact support', href: '/contact', icon: LifeBuoy },
  { name: 'About NeamX', href: '/about', icon: Info },
];
const isModifiedClick = (event: MouseEvent<HTMLAnchorElement>) => event.metaKey || event.ctrlKey || event.shiftKey || event.altKey;

function NavigationLink({ item, collapsed, active, onNavigate }: { item: NavigationItem; collapsed: boolean; active: boolean; onNavigate: (url: string) => Promise<void> }) {
  const Icon = item.icon;
  return <Link href={item.href} className={styles.navLink} data-active={active || undefined} aria-current={active ? 'page' : undefined}
    aria-label={collapsed ? item.name : undefined} title={collapsed ? item.name : undefined}
    onClick={event => { if (isModifiedClick(event)) return; event.preventDefault(); void onNavigate(item.href); }}>
    <Icon aria-hidden="true" />{!collapsed && <span>{item.name}</span>}
  </Link>;
}

function MenuLink({ item, onNavigate }: { item: NavigationItem; onNavigate: (url: string) => Promise<void> }) {
  const Icon = item.icon;
  return <DropdownMenuItem asChild className={styles.dropdownItem}>
    <Link href={item.href} onClick={event => { if (isModifiedClick(event)) return; event.preventDefault(); void onNavigate(item.href); }}><Icon aria-hidden="true" /><span>{item.name}</span></Link>
  </DropdownMenuItem>;
}

interface SidebarProps {
  children: React.ReactNode;
  newAction?: { label: string; onClick: () => void; disabled?: boolean };
}

export default function Sidebar({ children, newAction }: SidebarProps) {
  const pathname = usePathname();
  const { data: session, status } = useSession();
  const { navigate, navigating } = useProjectNavigation();
  const toast = useToast();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isDesktop, setIsDesktop] = useState(true);
  const [collapsed, setCollapsed] = useState(false);
  const compact = collapsed && isDesktop;
  const sidebar = useRef<HTMLElement>(null);
  const mobileTrigger = useRef<HTMLButtonElement>(null);
  const mobileClose = useRef<HTMLButtonElement>(null);
  const id = useId();
  const user = session?.user;
  const plan = user?.subscriptionPlan || 'Free';
  const showUpgrade = Boolean(user) && !compact && !['Plus', 'Pro'].includes(plan);
  const active = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  const go = useCallback(async (url: string) => {
    try { await navigate(url, url.startsWith('/pricing') ? { scroll: true } : undefined); setMobileOpen(false); }
    catch (error) { toast.showError(error instanceof Error ? error.message : 'Your project could not be saved. Please try again.'); }
  }, [navigate, toast.showError]);
  const closeOnNavigate = useCallback(() => setMobileOpen(false), []);
  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 768px)');
    const resize = () => { setIsDesktop(desktop.matches); if (desktop.matches) setMobileOpen(false); };
    resize();
    desktop.addEventListener('change', resize);
    return () => desktop.removeEventListener('change', resize);
  }, []);
  useEffect(() => {
    if (!mobileOpen) return;
    const frame = requestAnimationFrame(() => mobileClose.current?.focus());
    const keyboard = (event: KeyboardEvent) => {
      if (event.defaultPrevented) return;
      if (event.key === 'Escape') { event.preventDefault(); setMobileOpen(false); return; }
      if (event.key !== 'Tab') return;
      const elements = Array.from(sidebar.current?.querySelectorAll<HTMLElement>('a[href],button:not([disabled]),[tabindex="0"]') || []).filter(element => element.getClientRects().length > 0);
      const first = elements[0], last = elements.at(-1);
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
    };
    document.addEventListener('keydown', keyboard);
    return () => { cancelAnimationFrame(frame); document.removeEventListener('keydown', keyboard); mobileTrigger.current?.focus(); };
  }, [mobileOpen]);

  return <div className={styles.shell}>
    <ImageGenerationAnnouncement navigationOpen={mobileOpen} />
    <div className={styles.topbar} inert={mobileOpen}>
      <HeaderDashboard sidebarToggle={<>
        <button type="button" className={`${styles.iconButton} ${styles.desktopToggle}`} aria-label={compact ? 'Expand sidebar' : 'Collapse sidebar'} aria-expanded={!compact} aria-controls={id} title={compact ? 'Expand sidebar' : 'Collapse sidebar'} onClick={() => setCollapsed(value => !value)}>{compact ? <PanelLeftOpen aria-hidden="true" /> : <PanelLeftClose aria-hidden="true" />}</button>
        <button ref={mobileTrigger} type="button" className={`${styles.iconButton} ${styles.mobileTrigger}`} aria-label="Open workspace" aria-expanded={mobileOpen} aria-controls={id} onClick={() => setMobileOpen(true)}><Menu aria-hidden="true" /></button>
      </>} />
    </div>
    <div className={styles.body}>
      {mobileOpen && <button type="button" className={styles.backdrop} tabIndex={-1} aria-label="Close navigation" onClick={() => setMobileOpen(false)} />}
      <aside ref={sidebar} id={id} className={styles.sidebar} inert={!isDesktop && !mobileOpen} data-collapsed={compact || undefined} data-open={mobileOpen || undefined}
        role={mobileOpen ? 'dialog' : undefined} aria-modal={mobileOpen || undefined} aria-label="Workspace navigation">
        <div className={styles.header}>
          {/* <span className={styles.sectionTitle}>Your workspace</span> */}
          <button ref={mobileClose} type="button" className={`${styles.iconButton} ${styles.mobileClose}`} aria-label="Close workspace" onClick={() => setMobileOpen(false)}><X aria-hidden="true" /></button>
        </div>

        <nav className={styles.navigation} aria-label="Workspace navigation">
          {newAction ? <button type="button" className={styles.newProject} title={compact ? newAction.label : undefined} aria-label={compact ? newAction.label : undefined}
            disabled={newAction.disabled || navigating} onClick={() => { newAction.onClick(); setMobileOpen(false); }}>
            <Plus aria-hidden="true" />{!compact && <span>{newAction.label}</span>}
          </button> : <Link href="/thumbnail" className={styles.newProject} title={compact ? 'New Thumbnail' : undefined} aria-label={compact ? 'New Thumbnail' : undefined}
            aria-disabled={navigating || undefined} aria-busy={navigating || undefined} tabIndex={navigating ? -1 : undefined} onClick={event => {
            if (isModifiedClick(event)) return;
            event.preventDefault(); if (!navigating) void go(`/thumbnail?new=${crypto.randomUUID()}`);
          }}><Plus aria-hidden="true" />{!compact && <span>New Thumbnail</span>}</Link>}
          <div className={styles.workspaceLinks}>
            {workspaceLinks.map(item => <NavigationLink key={item.href} item={item} active={active(item.href)} collapsed={compact} onNavigate={go} />)}
          </div>
        </nav>

        <div className={styles.historyArea}><Suspense fallback={<LoadingSkeleton variant="projects" collapsed={compact} label="Loading projects…" />}><ProjectHistory collapsed={compact} onNavigate={closeOnNavigate} /></Suspense></div>

        {showUpgrade && <Link href="/pricing#pricing-plans" className={styles.upgrade} aria-label="See plans for higher limits and more features" onClick={event => { if (isModifiedClick(event)) return; event.preventDefault(); void go('/pricing#pricing-plans'); }}>
            <span className={styles.upgradeVisual} aria-hidden="true">
              <Image src="/media/upgrade-plan-sidebar1.webp" alt="" width={1280} height={720} sizes="180px" className={styles.upgradeResult} />
              <Image src="/media/upgrade-plan-sidebar2.webp" alt="" width={1280} height={720} sizes="96px" className={styles.upgradeReference} />
            </span>
            <span className={styles.upgradeCopy}><strong>Upgrade your plan</strong><span>Higher limits, more features.</span></span>
            <span className={styles.upgradeAction}>See plans<ArrowUpRight aria-hidden="true" /></span>
          </Link>}
        <div className={styles.footer}>
          <DropdownMenu>
            <DropdownMenuTrigger asChild><button type="button" className={styles.navLink} title={compact ? 'Help & updates' : undefined} aria-label={compact ? 'Help & updates' : undefined}><LifeBuoy aria-hidden="true" />{!compact && <><span>Help & updates</span><ChevronUp className={styles.chevron} aria-hidden="true" /></>}</button></DropdownMenuTrigger>
            <DropdownMenuContent side={compact ? 'right' : 'top'} align="start" sideOffset={8} className={styles.dropdown}>
              <DropdownMenuLabel className={styles.dropdownLabel}>Help & updates</DropdownMenuLabel>
              {helpLinks.map(item => <MenuLink key={item.href} item={item} onNavigate={go} />)}
            </DropdownMenuContent>
          </DropdownMenu>
          {status === 'loading' && !user ? <div role="status" className="flex min-h-14 items-center gap-2.5 px-2 py-2">
            <span className="sr-only">Loading your account…</span><span aria-hidden="true" className="h-[34px] w-[34px] shrink-0 rounded-full bg-white/[0.06] motion-safe:animate-pulse" />
            {!compact && <span aria-hidden="true" className="grid flex-1 gap-2"><span className="h-3 w-24 rounded bg-white/[0.06] motion-safe:animate-pulse" /><span className="h-2.5 w-14 rounded bg-white/[0.04] motion-safe:animate-pulse" /></span>}
          </div> : <DropdownMenu>
            <DropdownMenuTrigger asChild><button type="button" className={styles.account} aria-label={`Account menu${user?.name ? ` for ${user.name}` : ''}`} title={compact ? 'Account menu' : undefined}>
              <Image src={user?.image || '/logo.png'} alt="" width={34} height={34} className={styles.avatar} />
              {!compact && <><span className={styles.accountText}><strong>{user?.name || 'Your account'}</strong><span>{plan} plan</span></span><ChevronUp className={styles.chevron} aria-hidden="true" /></>}
            </button></DropdownMenuTrigger>
            <DropdownMenuContent side={compact ? 'right' : 'top'} align="start" sideOffset={8} className={styles.dropdown}>
              <DropdownMenuLabel className={styles.dropdownLabel}>{user?.email || 'Your account'}</DropdownMenuLabel>
              <MenuLink item={{ name: 'Settings', href: '/settings', icon: Settings }} onNavigate={go} />
              <MenuLink item={{ name: 'Billing & credits', href: '/pricing', icon: CreditCard }} onNavigate={go} />
              <DropdownMenuSeparator className={styles.dropdownSeparator} />
              <DropdownMenuItem className={`${styles.dropdownItem} ${styles.logout}`} onSelect={() => void signOut()}><LogOut aria-hidden="true" /><span>Log out</span></DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>}
        </div>
      </aside>
      <main className={styles.main} inert={mobileOpen}>{children}</main>
    </div>
  </div>;
}
