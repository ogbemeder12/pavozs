import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { 
  Plus, 
  Home, 
  User, 
  Settings, 
  LogOut, 
  Sparkles, 
  Palette, 
  Heart, 
  Download, 
  Share2,
  Calendar,
  TrendingUp,
  Award,
  Edit3,
  Camera,
  Menu,
  X,
  Eye,
  Clock,
  Tag,
  Mail,
  Phone,
  MapPin,
  Save,
  Bell,
  Shield,
  RefreshCw,
  Palette as PaletteIcon
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import Navbar from '@/components/Navbar';
import { useAuth } from '@/contexts/AuthContext';
import { designApi } from '@/services/designApi';
import { Achievement } from '@/services/designApi';

interface DashboardLayoutProps {
  children: React.ReactNode;
}

// Extended user interface for profile data
interface ExtendedUser {
  name: string;
  email: string;
  avatar?: string | null;
  memberSince: string;
  subscription: string;
  phone: string;
  location: string;
  bio: string;
  website: string;
  socialLinks: {
    instagram: string;
    pinterest: string;
    behance: string;
  };
}

const DashboardLayout = ({ children }: DashboardLayoutProps) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user: authUser, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  
  // Create extended user profile from auth user
  const createUserProfile = (authUser: any): ExtendedUser => {
    return {
      name: authUser?.name || 'User',
      email: authUser?.email || '',
      avatar: null,
      memberSince: new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
      subscription: 'Free', // Default subscription
      phone: '',
      location: '',
      bio: 'Interior design enthusiast and AI-powered room transformation specialist.',
      website: '',
      socialLinks: {
        instagram: '',
        pinterest: '',
        behance: ''
      }
    };
  };
  
  const [user, setUser] = useState<ExtendedUser>(() => 
    authUser ? createUserProfile(authUser) : createUserProfile({})
  );
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [achievementsLoading, setAchievementsLoading] = useState(true);

  // Update user profile when auth user changes
  useEffect(() => {
    if (authUser) {
      setUser(createUserProfile(authUser));
    }
  }, [authUser]);

  // Load achievements from backend API
  useEffect(() => {
    const loadAchievements = async () => {
      if (!authUser) return;

      try {
        setAchievementsLoading(true);
        const achievementsData = await designApi.getAchievements();
        setAchievements(achievementsData);
      } catch (error) {
        console.error('Error loading achievements:', error);
        // Don't show error for achievements as they're not critical
      } finally {
        setAchievementsLoading(false);
      }
    };

    loadAchievements();
  }, [authUser]);

  const refreshAchievements = async () => {
    if (!authUser) return;

    try {
      const achievementsData = await designApi.getAchievements();
      setAchievements(achievementsData);
    } catch (error) {
      console.error('Error refreshing achievements:', error);
    }
  };

  const handleCreateNew = () => {
    navigate('/upload');
  };

  const handleViewPortfolio = () => {
    navigate('/portfolio');
  };

  const handleSignOut = async () => {
    try {
      await logout();
      // After logout, redirect to home page
      navigate('/', { replace: true });
    } catch (error) {
      console.error('Sign out error:', error);
      // Even if logout fails, redirect to home
      navigate('/', { replace: true });
    }
  };

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  const handleEditProfile = () => {
    navigate('/profile');
  };

  const handleSettings = () => {
    // Navigate to dashboard and open settings
    navigate('/dashboard?openSettings=true');
  };

  const isActive = (path: string) => location.pathname === path;

  // Get the most relevant achievements for sidebar display
  const getSidebarAchievements = () => {
    if (achievements.length === 0) return [];

    // Group achievements by type and get the highest unlocked one for each type
    const groupedAchievements = achievements.reduce((acc, achievement) => {
      if (!acc[achievement.type] || achievement.target > acc[achievement.type].target) {
        acc[achievement.type] = achievement;
      }
      return acc;
    }, {} as Record<string, Achievement>);

    // Return up to 3 most relevant achievements
    return Object.values(groupedAchievements)
      .filter(achievement => achievement.is_unlocked)
      .sort((a, b) => b.target - a.target)
      .slice(0, 3);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-design-cream via-white to-design-purple/10">
      <Navbar />
      
      {/* Mobile Sidebar Toggle */}
      <div className="lg:hidden fixed top-24 sm:top-28 left-4 z-50">
        <Button
          onClick={toggleSidebar}
          size="sm"
          variant="outline"
          className="bg-white/80 backdrop-blur-sm border-white/20 text-design-navy hover:bg-white shadow-lg"
        >
          {sidebarOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
        </Button>
      </div>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div 
          className="lg:hidden fixed inset-0 bg-black/50 z-40"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Layout Container */}
      <div className="flex">
        {/* Sidebar */}
        <div className={`
          fixed lg:static top-0 left-0 z-50 w-80 h-full bg-white shadow-xl lg:shadow-none
          transform transition-transform duration-300 ease-in-out
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        `}>
          <div className="h-full overflow-y-auto p-6 space-y-6 pt-24 lg:pt-6">
            {/* User Profile */}
            <Card>
              <CardHeader className="text-center">
                <Avatar className="w-16 h-16 sm:w-20 sm:h-20 mx-auto mb-3 sm:mb-4">
                  <AvatarImage src={user.avatar || undefined} />
                  <AvatarFallback className="text-lg sm:text-2xl bg-gradient-to-r from-design-purple to-design-gold text-white">
                    {user.name.split(' ').map(n => n[0]).join('')}
                  </AvatarFallback>
                </Avatar>
                <CardTitle className="text-lg sm:text-xl">{user.name}</CardTitle>
                <CardDescription className="text-sm">{user.email}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3 sm:space-y-4">
                <div className="flex items-center justify-between text-xs sm:text-sm">
                  <span className="text-design-navy/60">Member since</span>
                  <span className="font-medium">{user.memberSince}</span>
                </div>
                <div className="flex items-center justify-between text-xs sm:text-sm">
                  <span className="text-design-navy/60">Subscription</span>
                  <Badge variant="secondary" className="text-xs">{user.subscription}</Badge>
                </div>
                <Separator />
                <Button 
                  variant="ghost" 
                  className="w-full justify-start text-sm"
                  onClick={() => navigate('/profile')}
                >
                  <User className="w-3 h-3 sm:w-4 sm:h-4 mr-2" />
                  View Profile
                </Button>
                <Button 
                  variant="ghost" 
                  className="w-full justify-start text-sm"
                  onClick={handleEditProfile}
                >
                  <Edit3 className="w-3 h-3 sm:w-4 sm:h-4 mr-2" />
                  Edit Profile
                </Button>
                <Button 
                  variant="ghost" 
                  className="w-full justify-start text-sm"
                  onClick={handleSettings}
                >
                  <Settings className="w-3 h-3 sm:w-4 sm:h-4 mr-2" />
                  Settings
                </Button>
                <Button 
                  variant="ghost" 
                  className="w-full justify-start text-red-600 hover:text-red-700 hover:bg-red-50 text-sm"
                  onClick={handleSignOut}
                >
                  <LogOut className="w-3 h-3 sm:w-4 sm:h-4 mr-2" />
                  Sign Out
                </Button>
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base sm:text-lg">Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 sm:space-y-3">
                <Button 
                  variant={isActive('/upload') ? "default" : "outline"}
                  className={`w-full justify-start text-sm ${isActive('/upload') ? 'bg-gradient-to-r from-design-purple to-design-gold text-white' : ''}`}
                  onClick={handleCreateNew}
                >
                  <Plus className="w-3 h-3 sm:w-4 sm:h-4 mr-2" />
                  New Design
                </Button>
                <Button 
                  variant={isActive('/dashboard') ? "default" : "outline"}
                  className={`w-full justify-start text-sm ${isActive('/dashboard') ? 'bg-gradient-to-r from-design-purple to-design-gold text-white' : ''}`}
                  onClick={() => navigate('/dashboard')}
                >
                  <Home className="w-3 h-3 sm:w-4 sm:h-4 mr-2" />
                  Dashboard
                </Button>
                <Button 
                  variant={isActive('/portfolio') ? "default" : "outline"}
                  className={`w-full justify-start text-sm ${isActive('/portfolio') ? 'bg-gradient-to-r from-design-purple to-design-gold text-white' : ''}`}
                  onClick={handleViewPortfolio}
                >
                  <Eye className="w-3 h-3 sm:w-4 sm:h-4 mr-2" />
                  View Portfolio
                </Button>
              </CardContent>
            </Card>

            {/* Achievements */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="text-base sm:text-lg flex items-center gap-2">
                  <Award className="w-4 h-4 sm:w-5 sm:h-5 text-design-gold" />
                  Achievements
                </CardTitle>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={refreshAchievements}
                  className="h-6 w-6 p-0 hover:bg-gray-100"
                  title="Refresh achievements"
                >
                  <RefreshCw className="w-3 h-3" />
                </Button>
              </CardHeader>
              <CardContent className="space-y-2 sm:space-y-3">
                {achievementsLoading ? (
                  // Loading state
                  <div className="space-y-2 sm:space-y-3">
                    {[1, 2].map((i) => (
                      <div key={i} className="flex items-center gap-2 sm:gap-3 p-2 sm:p-3 bg-gray-100 rounded-lg animate-pulse">
                        <div className="w-6 h-6 sm:w-8 sm:h-8 bg-gray-300 rounded-full flex-shrink-0"></div>
                        <div className="min-w-0 flex-1">
                          <div className="h-3 bg-gray-300 rounded w-3/4 mb-1"></div>
                          <div className="h-2 bg-gray-300 rounded w-1/2"></div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : achievements.length === 0 ? (
                  // No achievements state
                  <div className="text-center py-4">
                    <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-2">
                      <Award className="w-4 h-4 text-gray-400" />
                    </div>
                    <p className="text-xs text-design-navy/60">No achievements yet</p>
                    <p className="text-xs text-design-navy/40">Start creating designs to unlock achievements!</p>
                    </div>
                  ) : (
                    // Display unlocked achievements
                    getSidebarAchievements().map((achievement) => {
                      const getAchievementIcon = (type: string) => {
                        const iconMap: Record<string, React.ReactNode> = {
                          'design_pioneer': <Sparkles className="w-3 h-3 sm:w-4 sm:h-4 text-white" />,
                          'style_explorer': <Palette className="w-3 h-3 sm:w-4 sm:h-4 text-white" />,
                          'favorite_collector': <Heart className="w-3 h-3 sm:w-4 sm:h-4 text-white" />,
                          'consistent_creator': <Calendar className="w-3 h-3 sm:w-4 sm:h-4 text-white" />,
                          'portfolio_curator': <Eye className="w-3 h-3 sm:w-4 sm:h-4 text-white" />
                        };
                        return iconMap[type] || <Award className="w-3 h-3 sm:w-4 sm:h-4 text-white" />;
                      };

                      const getAchievementColor = (type: string) => {
                        const colorMap: Record<string, string> = {
                          'design_pioneer': 'bg-design-gold',
                          'style_explorer': 'bg-design-purple',
                          'favorite_collector': 'bg-red-500',
                          'consistent_creator': 'bg-green-500',
                          'portfolio_curator': 'bg-blue-500'
                        };
                        return colorMap[type] || 'bg-design-gold';
                      };

                      const getAchievementGradient = (type: string) => {
                        const gradientMap: Record<string, string> = {
                          'design_pioneer': 'from-design-gold/10 to-design-purple/10',
                          'style_explorer': 'from-design-purple/10 to-design-gold/10',
                          'favorite_collector': 'from-red-500/10 to-pink-500/10',
                          'consistent_creator': 'from-green-500/10 to-emerald-500/10',
                          'portfolio_curator': 'from-blue-500/10 to-indigo-500/10'
                        };
                        return gradientMap[type] || 'from-design-gold/10 to-design-purple/10';
                      };

                      return (
                        <div
                          key={achievement.id}
                          className={`flex items-center gap-2 sm:gap-3 p-2 sm:p-3 bg-gradient-to-r ${getAchievementGradient(achievement.type)} rounded-lg`}
                        >
                          <div className={`w-6 h-6 sm:w-8 sm:h-8 ${getAchievementColor(achievement.type)} rounded-full flex items-center justify-center flex-shrink-0`}>
                            {getAchievementIcon(achievement.type)}
                          </div>
                          <div className="min-w-0">
                          <div className="font-medium text-xs sm:text-sm">{achievement.title}</div>
                          <div className="text-xs text-design-navy/60">{achievement.description}</div>
                        </div>
                      </div>
                    );
                  })
                )}

                {/* Show "View All" button if there are achievements */}
                {achievements.length > 0 && (
                  <Button
                    variant="ghost"
                    className="w-full justify-start text-xs text-design-navy/60 hover:text-design-navy"
                    onClick={() => navigate('/portfolio')}
                  >
                    <Eye className="w-3 h-3 mr-2" />
                    View All Achievements
                  </Button>
                )}
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 lg:ml-0">
          <div className="p-6 lg:p-8">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardLayout;
