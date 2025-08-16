
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { LogIn, UserPlus, User, LogOut, Menu, X } from 'lucide-react';
import Logo from './Logo';
import { useAuth } from '@/contexts/AuthContext';
import { useState } from 'react';

const Navbar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated, user, logout } = useAuth();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  
  const navItems = [
    { name: 'Home', path: '/' },
    { name: 'About', path: '/about' },
    { name: 'Features', path: '/features' },
    { name: 'Pricing', path: '/pricing' },
    { name: 'Contact', path: '/contact' },
  ];

  // Add dashboard to nav items if authenticated
  if (isAuthenticated) {
    navItems.push({ name: 'Dashboard', path: '/dashboard' });
  }

  const isActive = (path: string) => location.pathname === path;

  // Check if we're on the dashboard page
  const isDashboard = location.pathname.startsWith('/dashboard') ||
    location.pathname.startsWith('/portfolio') ||
    location.pathname.startsWith('/upload') ||
    location.pathname.startsWith('/profile');

  // Filter nav items - only show Home when on dashboard
  const displayNavItems = isDashboard ? navItems.filter(item => item.path === '/') : navItems;

  // Use different colors for dashboard vs other pages
  const textColor = isDashboard ? 'text-design-navy' : 'text-white';
  const textColorMuted = isDashboard ? 'text-design-navy/70' : 'text-white/80';
  const textColorHover = isDashboard ? 'text-design-navy hover:text-design-purple' : 'text-white/80 hover:text-white';
  const activeTextColor = isDashboard ? 'text-design-purple' : 'text-design-gold';
  const bgColor = isDashboard ? 'bg-white/90 backdrop-blur-md border-design-navy/10' : 'bg-white/5 backdrop-blur-md border-white/10';
  const borderColor = isDashboard ? 'border-design-navy/10' : 'border-white/10';
  const buttonBg = isDashboard ? 'bg-design-navy/10 hover:bg-design-navy/20' : 'bg-white/10 hover:bg-white/20';
  const buttonBorder = isDashboard ? 'border-design-navy/20' : 'border-white/20';

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  const closeMobileMenu = () => {
    setIsMobileMenuOpen(false);
  };

  const handleLogout = async () => {
    try {
      await logout();
      // After logout, redirect to home page
      navigate('/', { replace: true });
    } catch (error) {
      console.error('Logout failed:', error);
      // Even if logout fails, redirect to home
      navigate('/', { replace: true });
    }
  };

  return (
    <nav className={`fixed top-0 left-0 right-0 z-20 ${bgColor} border-b ${borderColor}`}>
      <div className="flex justify-between items-center p-6">
        <Link to="/" onClick={closeMobileMenu}>
          <Logo size="lg" />
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden md:flex items-center gap-8">
          {displayNavItems.map((item) => (
            <Link
              key={item.name}
              to={item.path}
              className={`text-sm font-medium transition-colors ${isActive(item.path)
                ? activeTextColor
                : textColorHover
                }`}
            >
              {item.name}
            </Link>
          ))}
        </div>

                        {/* Desktop Auth Buttons */}
                <div className="hidden md:flex items-center gap-3">
                  {isAuthenticated ? (
            <>
              <Link to="/dashboard">
                <Button variant="ghost" className={`${textColor} ${buttonBg} flex items-center gap-2`}>
                  <User className="w-4 h-4" />
                  {user?.name || 'Dashboard'}
                </Button>
              </Link>
              <Button
                variant="ghost"
                className={`${textColor} ${buttonBg} flex items-center gap-2`}
                onClick={handleLogout}
              >
                <LogOut className="w-4 h-4" />
                Sign Out
              </Button>
            </>
          ) : (
            <>
              <Link to="/signin">
                  <Button variant="ghost" className={`${textColor} ${buttonBg} flex items-center gap-2`}>
                  <LogIn className="w-4 h-4" />
                  Sign In
                </Button>
              </Link>
              <Link to="/signup">
                <Button className={`${isDashboard ? 'bg-design-purple text-white hover:bg-design-purple/90' : 'bg-white/20 text-white hover:bg-white/30'} border ${buttonBorder} flex items-center gap-2`}>
                  <UserPlus className="w-4 h-4" />
                  Sign Up
                </Button>
              </Link>
            </>
          )}
        </div>

        {/* Mobile Menu Button */}
        <Button
          variant="ghost"
          className={`md:hidden ${textColorMuted} hover:${textColor} ${buttonBg} p-2 border ${buttonBorder} transition-all duration-300 ease-in-out`}
          onClick={toggleMobileMenu}
        >
          <div className={`transition-transform duration-300 ease-in-out ${isMobileMenuOpen ? 'rotate-90' : 'rotate-0'}`}>
            {isMobileMenuOpen ? (
              <X className="w-6 h-6" />
            ) : (
              <Menu className="w-6 h-6" />
            )}
          </div>
        </Button>
      </div>

      {/* Mobile Navigation Menu */}
      <div
        className={`md:hidden overflow-hidden transition-all duration-500 ease-in-out ${isMobileMenuOpen
          ? 'max-h-96 opacity-100 translate-y-0'
          : 'max-h-0 opacity-0 -translate-y-4'
          }`}
      >
        <div className={`${isDashboard ? 'bg-white/90 backdrop-blur-md border-design-navy/10' : 'bg-white/10 backdrop-blur-md border-white/10'} border-t ${borderColor}`}>
          <div className="px-6 py-4 space-y-4">
            {/* Mobile Navigation Items */}
            {navItems.map((item, index) => (
              <Link
                key={item.name}
                to={item.path}
                className={`block text-sm font-medium transition-all duration-300 ease-out transform ${isActive(item.path)
                  ? activeTextColor + ' scale-105'
                  : textColorHover + ' hover:scale-105'
                  } ${isMobileMenuOpen
                    ? 'translate-x-0 opacity-100'
                    : 'translate-x-4 opacity-0'
                  }`}
                style={{
                  transitionDelay: `${index * 50}ms`
                }}
                onClick={closeMobileMenu}
              >
                {item.name}
              </Link>
            ))}

            {/* Mobile Auth Buttons */}
            <div className={`pt-4 border-t ${borderColor} space-y-3`}>
              {isAuthenticated ? (
                <>
                  <Link to="/dashboard" className="block" onClick={closeMobileMenu}>
                    <Button
                      variant="ghost"
                      className={`w-full ${textColor} ${buttonBg} flex items-center justify-center gap-2 transition-all duration-300 ease-out transform ${isMobileMenuOpen
                        ? 'translate-y-0 opacity-100 scale-100'
                        : 'translate-y-4 opacity-0 scale-95'
                        }`}
                      style={{ transitionDelay: '200ms' }}
                    >
                      <User className="w-4 h-4" />
                      {user?.name || 'Dashboard'}
                    </Button>
                  </Link>
                  <Button
                    variant="ghost"
                    className={`w-full ${textColor} ${buttonBg} flex items-center justify-center gap-2 transition-all duration-300 ease-out transform ${isMobileMenuOpen
                      ? 'translate-y-0 opacity-100 scale-100'
                      : 'translate-y-4 opacity-0 scale-95'
                      }`}
                    style={{ transitionDelay: '250ms' }}
                    onClick={() => {
                      handleLogout();
                      closeMobileMenu();
                    }}
                  >
                    <LogOut className="w-4 h-4" />
                    Sign Out
                  </Button>
                </>
              ) : (
                <>
                  <Link to="/signin" className="block" onClick={closeMobileMenu}>
                    <Button
                      variant="ghost"
                      className={`w-full ${textColor} ${buttonBg} flex items-center justify-center gap-2 transition-all duration-300 ease-out transform ${isMobileMenuOpen
                        ? 'translate-y-0 opacity-100 scale-100'
                        : 'translate-y-4 opacity-0 scale-95'
                        }`}
                      style={{ transitionDelay: '200ms' }}
                    >
                      <LogIn className="w-4 h-4" />
                      Sign In
                    </Button>
                  </Link>
                  <Link to="/signup" className="block" onClick={closeMobileMenu}>
                    <Button
                      className={`w-full ${isDashboard ? 'bg-design-purple text-white hover:bg-design-purple/90' : 'bg-white/20 text-white hover:bg-white/30'} border ${buttonBorder} flex items-center justify-center gap-2 transition-all duration-300 ease-out transform ${isMobileMenuOpen
                        ? 'translate-y-0 opacity-100 scale-100'
                        : 'translate-y-4 opacity-0 scale-95'
                        }`}
                      style={{ transitionDelay: '250ms' }}
                      onClick={closeMobileMenu}
                    >
                      <UserPlus className="w-4 h-4" />
                      Sign Up
                    </Button>
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
