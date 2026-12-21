import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  IoSearchOutline,
  IoPersonOutline,
  IoLogOutOutline,
  IoBookmarkOutline,
  IoTimeOutline,
  IoChevronDownOutline,
  IoVideocamOutline,
  IoLogInOutline,
  IoShieldCheckmarkOutline,
} from 'react-icons/io5';
import { Logo } from './Logo';
import { storage } from '../lib/storage';
import { User } from '../types';
import { checkIsAdminEmail } from '../config';

const ProfileModal = React.lazy(() =>
  import('./ProfileModal').then((m) => ({ default: m.ProfileModal }))
);

interface NavbarProps {
  onOpenFeatures: () => void;
  onOpenAuth: () => void;
}

const NAV_ITEMS = [
  { label: 'Beranda', id: '/' },
  { label: 'Film', id: '/explore/movie' },
  { label: 'Serial TV', id: '/explore/tv' },
  { label: 'Anime', id: '/explore/anime' },
  { label: 'Ranking', id: '/ranking' },
  { label: 'Daftar Saya', id: '/my-list' },
  { label: 'Riwayat', id: '/history' },
];

export const Navbar: React.FC<NavbarProps> = ({ onOpenFeatures, onOpenAuth }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const currentPath = location.pathname;
  const [hasScrolled, setHasScrolled] = useState(() =>
    typeof window !== 'undefined' ? window.scrollY > 24 : false
  );
  const [user, setUser] = useState<User | null>(() => storage.getUser());
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const profileMenuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleOpenProfile = () => setIsProfileModalOpen(true);
    window.addEventListener('open-zhafx-profile', handleOpenProfile);
    return () => window.removeEventListener('open-zhafx-profile', handleOpenProfile);
  }, []);

  const currentActiveId =
    NAV_ITEMS.find((item) => item.id === currentPath)?.id ||
    (currentPath.startsWith('/ranking') ||
    currentPath.startsWith('/community') ||
    currentPath.startsWith('/leaderboard')
      ? '/ranking'
      : currentPath.startsWith('/explore/movie')
      ? '/explore/movie'
      : currentPath.startsWith('/explore/tv')
      ? '/explore/tv'
      : currentPath.startsWith('/explore/anime')
      ? '/explore/anime'
      : currentPath.startsWith('/detail') || currentPath.startsWith('/watch')
      ? currentPath.includes('/tv/')
        ? '/explore/tv'
        : currentPath.includes('/anime/')
        ? '/explore/anime'
        : '/explore/movie'
      : currentPath === '/search'
      ? ''
      : '/');

  useEffect(() => {
    const handleAuthChange = () => setUser(storage.getUser());
    window.addEventListener('zhafx_auth_change', handleAuthChange);
    return () => window.removeEventListener('zhafx_auth_change', handleAuthChange);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(e.target as Node)) {
        setIsProfileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      const next = window.scrollY > 24;
      setHasScrolled((prev) => (prev === next ? prev : next));
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        e.key === '/' &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA'
      ) {
        e.preventDefault();
        navigate('/search');
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [navigate]);

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${storage.getToken() || ''}`,
        },
      });
    } catch {
      // silent
    }
    try {
      const { supabase } = await import('../lib/supabase');
      await supabase.auth.signOut();
    } catch {
      // silent
    }
    storage.clearAuth();
    setUser(null);
    setIsProfileMenuOpen(false);
  };

  return (
    <header className="fixed top-3 sm:top-4 left-3 right-3 sm:left-6 sm:right-6 max-w-6xl mx-auto z-40 pointer-events-none">
      <div
        className={`pointer-events-auto w-full h-13 sm:h-14 px-3 sm:px-4 rounded-full flex items-center justify-between gap-2 sm:gap-3 border transition-colors duration-200 ${
          hasScrolled
            ? 'bg-[#0B0D14]/82 border-white/15 backdrop-blur-md shadow-[0_10px_28px_rgba(0,0,0,0.45)]'
            : 'bg-[#0B0D14]/35 border-white/10 backdrop-blur-md shadow-[0_4px_16px_rgba(0,0,0,0.2)]'
        }`}
      >
        {/* Left: Official Logo */}
        <div className="flex items-center shrink-0">
          <Logo size="md" />
        </div>

        {/* Center: Lightweight Pill Navigation Bar */}
        <nav
          aria-label="Navigasi Utama"
          className="hidden md:flex items-center gap-0.5 p-1 rounded-full bg-white/[0.04] border border-white/[0.06] overflow-x-auto no-scrollbar min-w-0"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = currentActiveId === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigate(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`px-2.5 lg:px-3.5 py-1.5 rounded-full text-[12px] lg:text-[13px] whitespace-nowrap transition-colors duration-150 cursor-pointer shrink-0 ${
                  isActive
                    ? 'bg-white/[0.16] text-white font-semibold shadow-sm'
                    : 'text-white/70 hover:text-white hover:bg-white/[0.08] font-medium'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Right: Actions */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={() => navigate('/search')}
            aria-label="Pencarian tayangan"
            className="flex items-center justify-center gap-1.5 h-9 px-2.5 sm:px-3 rounded-full bg-white/[0.06] hover:bg-white/[0.14] border border-white/10 text-white/85 hover:text-white text-xs transition-colors duration-150 cursor-pointer shrink-0"
          >
            <IoSearchOutline className="w-4 h-4 shrink-0" />
            <span className="hidden lg:inline">Cari</span>
            <kbd className="hidden xl:inline-block px-1.5 py-0.5 rounded-full bg-white/10 text-[9px] leading-none text-white/70">
              /
            </kbd>
          </button>

          <button
            type="button"
            onClick={onOpenFeatures}
            aria-label="Fitur Utama X"
            title="Menu Fitur Zhafx X"
            className="hidden md:flex items-center justify-center w-9 h-9 rounded-full bg-white/[0.06] hover:bg-white/[0.16] border border-white/12 text-white font-black text-xs transition-colors duration-150 cursor-pointer shrink-0"
          >
            X
          </button>

          {user ? (
            <div className="relative" ref={profileMenuRef}>
              <button
                type="button"
                onClick={() => setIsProfileMenuOpen(!isProfileMenuOpen)}
                className="flex items-center justify-center gap-1.5 h-9 pl-1.5 pr-2.5 rounded-full bg-white/[0.08] hover:bg-white/[0.16] border border-white/15 text-white text-xs transition-colors duration-150 cursor-pointer shrink-0"
              >
                {user.avatar ? (
                  <img
                    src={user.avatar}
                    alt={user.name || 'User'}
                    className="w-6 h-6 rounded-full object-cover border border-white/25"
                    onError={(e) => {
                      (e.currentTarget as HTMLElement).style.display = 'none';
                    }}
                  />
                ) : (
                  <div className="w-6 h-6 rounded-full bg-white text-black font-bold text-[11px] flex items-center justify-center uppercase">
                    {user.name?.charAt(0) || user.email?.charAt(0) || 'U'}
                  </div>
                )}
                <span className="hidden lg:inline font-semibold text-[12px] max-w-[84px] truncate">
                  {user.name?.split(' ')[0] || 'Akun'}
                </span>
                <IoChevronDownOutline className="w-3.5 h-3.5 text-white/65" />
              </button>

              {isProfileMenuOpen && (
                <div className="absolute right-0 top-full mt-3 w-64 rounded-3xl bg-[#0E1017]/95 backdrop-blur-xl border border-white/20 shadow-[0_18px_40px_rgba(0,0,0,0.8)] p-2 z-50 text-white">
                  <div className="px-3 py-2.5 border-b border-white/12 mb-1.5 flex items-center gap-2.5">
                    {user.avatar ? (
                      <img
                        src={user.avatar}
                        alt={user.name || 'User'}
                        className="w-9 h-9 rounded-full object-cover border border-white/25 shrink-0"
                      />
                    ) : (
                      <div className="w-9 h-9 rounded-full bg-white text-black font-bold text-sm flex items-center justify-center uppercase shrink-0">
                        {user.name?.charAt(0) || user.email?.charAt(0) || 'U'}
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-white truncate">{user.name}</p>
                      <p className="text-[11px] text-white/75 truncate">{user.email}</p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setIsProfileMenuOpen(false);
                      navigate('/dashboard');
                    }}
                    className={`w-full px-3 py-2 rounded-xl text-left text-xs flex items-center gap-2.5 cursor-pointer transition-colors font-semibold ${
                      checkIsAdminEmail(user.email)
                        ? 'bg-amber-500/15 text-amber-300 hover:bg-amber-500/25 border border-amber-500/30'
                        : 'text-white hover:bg-white/12'
                    }`}
                  >
                    <IoShieldCheckmarkOutline
                      className={`w-4 h-4 shrink-0 ${
                        checkIsAdminEmail(user.email) ? 'text-amber-300' : 'text-white'
                      }`}
                    />
                    <span>
                      {checkIsAdminEmail(user.email)
                        ? 'Dashboard & Panel Admin'
                        : 'Dashboard Akun'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setIsProfileMenuOpen(false);
                      setIsProfileModalOpen(true);
                    }}
                    className="w-full px-3 py-2 rounded-xl text-left text-xs text-white hover:bg-white/12 flex items-center gap-2.5 cursor-pointer transition-colors font-medium"
                  >
                    <IoPersonOutline className="w-4 h-4 text-white shrink-0" />
                    <span>Atur Profil</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setIsProfileMenuOpen(false);
                      navigate('/my-list');
                    }}
                    className="w-full px-3 py-2 rounded-xl text-left text-xs text-white hover:bg-white/12 flex items-center gap-2.5 cursor-pointer transition-colors font-medium"
                  >
                    <IoBookmarkOutline className="w-4 h-4 text-white shrink-0" />
                    <span>Daftar Saya</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setIsProfileMenuOpen(false);
                      navigate('/history');
                    }}
                    className="w-full px-3 py-2 rounded-xl text-left text-xs text-white hover:bg-white/12 flex items-center gap-2.5 cursor-pointer transition-colors font-medium"
                  >
                    <IoTimeOutline className="w-4 h-4 text-white shrink-0" />
                    <span>Riwayat Nonton</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setIsProfileMenuOpen(false);
                      window.dispatchEvent(new Event('play-zhafx-intro'));
                    }}
                    className="w-full px-3 py-2 rounded-xl text-left text-xs text-white hover:bg-white/12 flex items-center gap-2.5 cursor-pointer transition-colors font-medium"
                  >
                    <IoVideocamOutline className="w-4 h-4 text-white shrink-0" />
                    <span>Putar Intro Sinematik</span>
                  </button>

                  <div className="pt-1.5 mt-1.5 border-t border-white/12">
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="w-full px-3 py-2 rounded-xl text-left text-xs text-white hover:bg-white/12 flex items-center gap-2.5 cursor-pointer transition-colors font-medium"
                    >
                      <IoLogOutOutline className="w-4 h-4 text-white shrink-0" />
                      <span>Keluar</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <button
              type="button"
              onClick={onOpenAuth}
              className="flex items-center justify-center gap-1.5 h-9 px-3.5 rounded-full bg-white hover:bg-zinc-200 text-[#06070B] font-bold text-xs transition-colors duration-150 cursor-pointer shrink-0"
              title="Login ke Akun"
            >
              <IoLogInOutline className="w-4 h-4 text-black shrink-0" />
              <span>Login</span>
            </button>
          )}
        </div>
      </div>

      {isProfileModalOpen && (
        <React.Suspense fallback={null}>
          <ProfileModal
            isOpen={isProfileModalOpen}
            onClose={() => setIsProfileModalOpen(false)}
            onLogout={handleLogout}
          />
        </React.Suspense>
      )}
    </header>
  );
};
