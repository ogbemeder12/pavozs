import { useState, useEffect, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { 
  Plus, 
  Home, 
  TrendingUp,
  Eye,
  Clock,
  Tag,
  Mail,
  Phone,
  MapPin,
  Save,
  Bell,
  Shield,
  Palette as PaletteIcon,
  Download,
  RefreshCw,
  CheckCircle,
  X
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import DashboardLayout from '@/components/DashboardLayout';
import { PortfolioDesign } from '@/lib/portfolioStorage';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';
import { designApi, DesignStats } from '@/services/designApi';
import { creditService, CreditStatus } from '@/services/creditService';
import Settings from './Settings';

// This will be replaced by API data

const Dashboard = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { errorToast, successToast, warningToast, infoToast } = useToast();
  const { user: authUser } = useAuth();
  const [designs, setDesigns] = useState<PortfolioDesign[]>([]);
  const [selectedDesign, setSelectedDesign] = useState<PortfolioDesign | null>(null);
  const [designDetailOpen, setDesignDetailOpen] = useState(false);
  const [editProfileOpen, setEditProfileOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [stats, setStats] = useState<DesignStats | null>(null);
  const [creditStatus, setCreditStatus] = useState<CreditStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshingCredits, setRefreshingCredits] = useState(false);
  const [showPaymentSuccess, setShowPaymentSuccess] = useState(false);

  // Check if settings should be shown
  const showSettings = searchParams.get('openSettings') === 'true';

  // Check if payment was successful
  const paymentSuccess = searchParams.get('payment') === 'success';
  const paymentPlan = searchParams.get('plan');

  // If settings are requested, show the Settings page
  if (showSettings) {
    return <Settings />;
  }

  // Refs for GSAP animations
  const headerRef = useRef<HTMLDivElement>(null);
  const statsCardsRef = useRef<HTMLDivElement>(null);
  const recentDesignsRef = useRef<HTMLDivElement>(null);
  const styleStatsRef = useRef<HTMLDivElement>(null);
  const createButtonRef = useRef<HTMLButtonElement>(null);
  const portfolioButtonRef = useRef<HTMLButtonElement>(null);

  // Profile and Settings state
  const [profileForm, setProfileForm] = useState({
    name: authUser?.name || '',
    email: authUser?.email || '',
    phone: '',
    location: '',
    bio: 'Interior design enthusiast and AI-powered room transformation specialist.',
    website: '',
    instagram: '',
    pinterest: '',
    behance: ''
  });
  const [settings, setSettings] = useState({
    emailNotifications: true,
    pushNotifications: false,
    designReminders: true,
    marketingEmails: false,
    autoSave: true,
    highQualityExports: true,
    publicProfile: true
  });

  // GSAP Animations
  useEffect(() => {
    // Register ScrollTrigger plugin
    gsap.registerPlugin(ScrollTrigger);

    // Header entrance animation
    gsap.fromTo(headerRef.current,
      {
        y: -50,
        opacity: 0,
        scale: 0.95
      },
      {
        y: 0,
        opacity: 1,
        scale: 1,
        duration: 1,
        ease: "power3.out"
      }
    );

    // Stats cards stagger animation
    gsap.fromTo(".stat-card",
      {
        y: 60,
        opacity: 0,
        scale: 0.8,
        rotationY: -15
      },
      {
        y: 0,
        opacity: 1,
        scale: 1,
        rotationY: 0,
        duration: 0.8,
        stagger: 0.1,
        ease: "back.out(1.7)",
        scrollTrigger: {
          trigger: statsCardsRef.current,
          start: "top 80%",
          end: "bottom 20%",
          toggleActions: "play none none reverse"
        }
      }
    );

    // Recent designs animation
    gsap.fromTo(".design-card",
      {
        y: 80,
        opacity: 0,
        scale: 0.9,
        rotationX: 10
      },
      {
        y: 0,
        opacity: 1,
        scale: 1,
        rotationX: 0,
        duration: 0.9,
        stagger: 0.15,
        ease: "power2.out",
        scrollTrigger: {
          trigger: recentDesignsRef.current,
          start: "top 80%",
          end: "bottom 20%",
          toggleActions: "play none none reverse"
        }
      }
    );

    // Style stats animation
    gsap.fromTo(".style-stat",
      {
        x: -50,
        opacity: 0,
        scale: 0.8
      },
      {
        x: 0,
        opacity: 1,
        scale: 1,
        duration: 0.7,
        stagger: 0.1,
        ease: "elastic.out(1, 0.5)",
        scrollTrigger: {
          trigger: styleStatsRef.current,
          start: "top 80%",
          end: "bottom 20%",
          toggleActions: "play none none reverse"
        }
      }
    );

    // Button hover animations
    if (createButtonRef.current) {
      gsap.set(createButtonRef.current, { transformOrigin: "center" });
    }
    if (portfolioButtonRef.current) {
      gsap.set(portfolioButtonRef.current, { transformOrigin: "center" });
    }

    // Empty state floating animation
    gsap.to(".empty-state-card", {
      y: -10,
      duration: 2,
      ease: "power2.inOut",
      yoyo: true,
      repeat: -1
    });

    // Icon rotation animation for empty state
    gsap.to(".empty-state-card .w-16", {
      rotation: 360,
      duration: 20,
      ease: "none",
      repeat: -1
    });

    // Profile form animations
    gsap.fromTo(".profile-form-field",
      {
        x: -100,
        opacity: 0,
        scale: 0.8,
        rotationY: -20
      },
      {
        x: 0,
        opacity: 1,
        scale: 1,
        rotationY: 0,
        duration: 0.8,
        stagger: 0.1,
        ease: "back.out(1.7)",
        scrollTrigger: {
          trigger: ".profile-form-field",
          start: "top 80%",
          toggleActions: "play none none reverse"
        }
      }
    );

    // Profile input focus animations
    gsap.set(".profile-input", { transformOrigin: "center" });

    // Profile section floating elements
    gsap.to(".profile-floating-icon", {
      y: -15,
      rotation: 5,
      duration: 3,
      ease: "power2.inOut",
      yoyo: true,
      repeat: -1,
      stagger: 0.5
    });

    // Profile gradient background animation
    gsap.to(".profile-gradient-bg", {
      backgroundPosition: "200% 200%",
      duration: 8,
      ease: "none",
      repeat: -1
    });

    // Profile card entrance
    gsap.fromTo(".profile-card",
      {
        y: 100,
        opacity: 0,
        scale: 0.9,
        rotationX: 15
      },
      {
        y: 0,
        opacity: 1,
        scale: 1,
        rotationX: 0,
        duration: 1.2,
        ease: "power3.out",
        scrollTrigger: {
          trigger: ".profile-card",
          start: "top 80%",
          toggleActions: "play none none reverse"
        }
      }
    );

    // Profile progress bar animation
    gsap.fromTo(".profile-progress-bar",
      { width: 0 },
      {
        width: "85%",
        duration: 2,
        ease: "power2.out",
        delay: 0.5,
        scrollTrigger: {
          trigger: ".profile-progress-bar",
          start: "top 80%",
          toggleActions: "play none none reverse"
        }
      }
    );

    // Cleanup
    return () => {
      ScrollTrigger.getAll().forEach(trigger => trigger.kill());
    };
  }, []);

  // Hover animations for buttons
  const handleButtonHover = (buttonRef: React.RefObject<HTMLButtonElement>, isHovering: boolean) => {
    if (buttonRef.current) {
      gsap.to(buttonRef.current, {
        scale: isHovering ? 1.05 : 1,
        rotation: isHovering ? 2 : 0,
        duration: 0.3,
        ease: "power2.out"
      });
    }
  };

  // Card hover animations
  const handleCardHover = (card: HTMLElement, isHovering: boolean) => {
    gsap.to(card, {
      y: isHovering ? -8 : 0,
      scale: isHovering ? 1.02 : 1,
      rotationY: isHovering ? 2 : 0,
      duration: 0.4,
      ease: "power2.out"
    });
  };

  // Progress bar animation
  const animateProgressBars = () => {
    gsap.fromTo(".progress-bar",
      { width: 0 },
      {
        width: "100%",
        duration: 1.5,
        ease: "power2.out",
        stagger: 0.2,
        scrollTrigger: {
          trigger: styleStatsRef.current,
          start: "top 80%",
          toggleActions: "play none none reverse"
        }
      }
    );
  };

  // Profile input focus animations
  const handleProfileInputFocus = (input: HTMLElement) => {
    gsap.to(input, {
      scale: 1.02,
      y: -2,
      duration: 0.3,
      ease: "power2.out"
    });

    // Add floating particles effect
    gsap.to(input, {
      boxShadow: "0 10px 25px rgba(139, 92, 246, 0.3)",
      duration: 0.3,
      ease: "power2.out"
    });
  };

  const handleProfileInputBlur = (input: HTMLElement) => {
    gsap.to(input, {
      scale: 1,
      y: 0,
      duration: 0.3,
      ease: "power2.out"
    });

    gsap.to(input, {
      boxShadow: "0 1px 3px rgba(0, 0, 0, 0.1)",
      duration: 0.3,
      ease: "power2.out"
    });
  };

  // Profile form field animations
  const animateProfileField = (field: HTMLElement) => {
    gsap.to(field, {
      scale: 1.05,
      rotationY: 2,
      duration: 0.4,
      ease: "power2.out"
    });

    setTimeout(() => {
      gsap.to(field, {
        scale: 1,
        rotationY: 0,
        duration: 0.4,
        ease: "power2.out"
      });
    }, 200);
  };

  // Load designs from API
  useEffect(() => {
    const loadDesigns = async () => {
      try {
        setLoading(true);
        console.log('Loading dashboard data...');

        // Load credit status first (most important)
        try {
          const creditData = await creditService.getCreditStatus();
          console.log('Credit data loaded:', creditData);
          setCreditStatus(creditData);
        } catch (creditError) {
          console.error('Error loading credits:', creditError);
          // Don't fail the entire load for credit errors
        }

        // Load designs and stats separately to handle individual failures
        try {
          const designsData = await designApi.getAllDesigns();
          console.log('Designs data loaded:', designsData);
          setDesigns(designsData);
        } catch (designError) {
          console.error('Error loading designs:', designError);
          // Don't fail the entire load for design errors
        }

        try {
          const statsData = await designApi.getStats();
          console.log('Stats data loaded:', statsData);
          console.log('Style stats:', statsData.style_stats);
          console.log('Style stats length:', statsData.style_stats?.length);
          setStats(statsData);
        } catch (statsError) {
          console.error('Error loading stats:', statsError);
          // Don't fail the entire load for stats errors
        }

      } catch (error) {
        console.error('Error in loadDesigns:', error);
        errorToast({
          title: "Loading Failed",
          description: "Some data failed to load. Please try again."
        });
      } finally {
        setLoading(false);
      }
    };

    if (authUser) {
      loadDesigns();
    }
  }, [authUser, errorToast]);

  // Refresh credits when component becomes visible (e.g., when user navigates back)
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (!document.hidden && authUser && creditStatus) {
        // Refresh credits when page becomes visible
        handleRefreshCredits();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [authUser, creditStatus]);

  // Animate progress bars when designs change
  useEffect(() => {
    if (designs.length > 0) {
      setTimeout(animateProgressBars, 500);
    }
  }, [designs]);

  // Handle payment success and refresh credits
  useEffect(() => {
    if (paymentSuccess && paymentPlan) {
      // Set payment success state
      setShowPaymentSuccess(true);

      // Show success message with plan details
      const planDisplayName = paymentPlan.charAt(0).toUpperCase() + paymentPlan.slice(1);
      successToast({
        title: "Payment Successful! 🎉",
        description: `Your ${planDisplayName} plan has been activated. Credits have been added to your account.`
      });

      // Refresh credits immediately
      handleRefreshCredits();

      // Clean up URL parameters without causing a page refresh
      const newUrl = new URL(window.location.href);
      newUrl.searchParams.delete('payment');
      newUrl.searchParams.delete('plan');
      window.history.replaceState({}, '', newUrl.toString());

      // Force a re-render to update the credit display and refresh all data
      setTimeout(async () => {
        try {
          // Refresh credits and stats
          const [newCredits, newStats] = await Promise.all([
            creditService.getCreditStatus(),
            designApi.getStats()
          ]);
          setCreditStatus(newCredits);
          setStats(newStats);
        } catch (error) {
          console.error('Failed to refresh dashboard data after payment:', error);
        }
      }, 1000);

      // Hide payment success banner after 10 seconds
      setTimeout(() => {
        setShowPaymentSuccess(false);
      }, 10000);
    }
  }, [paymentSuccess, paymentPlan, successToast]);

  const handleCreateNew = async () => {
    // Check if user has enough credits to create a design
    if (creditStatus && creditStatus.subscription_plan !== 'admin') {
      if (creditStatus.credits_remaining < 6) {
        if (creditStatus.credits_remaining === 0) {
          errorToast({
            title: "No Design Credits",
            description: "You have no design credits. Please purchase a subscription plan to create designs."
          });
        } else {
          errorToast({
            title: "Insufficient Credits",
            description: "Minimum 6 credits required to create designs. Please purchase more design credits."
          });
        }
        return;
      }
    }

    navigate('/upload');
  };

  const handleViewPortfolio = () => {
    navigate('/portfolio');
  };

  const handleDesignClick = (design: PortfolioDesign) => {
    setSelectedDesign(design);
    setDesignDetailOpen(true);
  };

  const handleCloseDesignDetail = () => {
    setDesignDetailOpen(false);
    setSelectedDesign(null);
  };

  const handleToggleFavorite = async (design: PortfolioDesign) => {
    try {
      const updatedDesign = await designApi.toggleFavorite(design.id);
      setDesigns(prev => prev.map(d => d.id === design.id ? updatedDesign : d));

      // Update stats
      const newStats = await designApi.getStats();
      setStats(newStats);

      successToast({
        title: "Favorite Updated",
        description: `Design ${updatedDesign.isFavorite ? 'added to' : 'removed from'} favorites.`
      });
    } catch (error) {
      errorToast({
        title: "Update Failed",
        description: "Failed to update favorite status. Please try again."
      });
    }
  };

  const handleDeleteDesign = async (design: PortfolioDesign) => {
    try {
      await designApi.deleteDesign(design.id);
      setDesigns(prev => prev.filter(d => d.id !== design.id));

      // Update stats and credits
      const [newStats, newCredits] = await Promise.all([
        designApi.getStats(),
        creditService.getCreditStatus()
      ]);
      setStats(newStats);
      setCreditStatus(newCredits);

      successToast({
        title: "Design Deleted",
        description: "Design has been successfully deleted."
      });

      if (selectedDesign?.id === design.id) {
        setDesignDetailOpen(false);
        setSelectedDesign(null);
      }
    } catch (error) {
      errorToast({
        title: "Delete Failed",
        description: "Failed to delete design. Please try again."
      });
    }
  };

  const handleEditProfile = () => {
    setEditProfileOpen(true);
  };

  const handleCloseEditProfile = () => {
    setEditProfileOpen(false);
  };

  const handleSaveProfile = async () => {
    try {
      // TODO: Implement profile update logic
      successToast({
        title: "Profile Updated",
        description: "Your profile has been successfully updated."
      });
      setEditProfileOpen(false);
    } catch (error) {
      errorToast({
        title: "Update Failed",
        description: "Failed to update profile. Please try again."
      });
    }
  };

  const handleSettings = () => {
    setSettingsOpen(true);
  };

  const handleCloseSettings = () => {
    setSettingsOpen(false);
  };

  const handleSaveSettings = () => {
    successToast({
      title: "Settings Saved",
      description: "Your settings have been successfully saved."
    });
    setSettingsOpen(false);
  };

  const handleRefreshCredits = async () => {
    try {
      setRefreshingCredits(true);
      const creditData = await creditService.getCreditStatus();
      setCreditStatus(creditData);
      successToast({
        title: "Credits Updated",
        description: "Your Design Coins balance has been refreshed."
      });
    } catch (error) {
      errorToast({
        title: "Refresh Failed",
        description: "Failed to refresh credit balance. Please try again."
      });
    } finally {
      setRefreshingCredits(false);
    }
  };

  const handleSettingChange = (key: string, value: boolean) => {
    setSettings(prev => ({
      ...prev,
      [key]: value
    }));
  };

  // Get recent designs (first 4)
  const recentDesigns = designs.slice(0, 4);

  // Show loading state
  if (loading && (designs.length === 0 || !creditStatus)) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-design-purple mx-auto mb-4"></div>
            <p className="text-design-navy/70">Loading your dashboard...</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      {/* Header */}
      <div ref={headerRef} className="flex flex-col lg:flex-row lg:items-center pt-32 lg:justify-between gap-4 sm:gap-6 mb-6 sm:mb-8">
        <div>
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-design-navy mb-2">
            Welcome back, {authUser?.name || 'User'}! 👋
          </h1>
          <p className="text-design-navy/70 text-base sm:text-lg">
            Here's what's happening with your design portfolio
          </p>

          {/* Payment Success Banner */}
          {showPaymentSuccess && paymentPlan && (
            <div className="mt-4 p-4 bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 rounded-xl max-w-sm animate-in slide-in-from-top-2 duration-500">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center">
                    <CheckCircle className="w-5 h-5 text-white" />
                  </div>
                  <div className="flex-1">
                    <div className="text-sm font-semibold text-green-800">
                      Plan Activated Successfully! 🎉
                    </div>
                    <div className="text-xs text-green-600">
                      Your {paymentPlan.charAt(0).toUpperCase() + paymentPlan.slice(1)} plan is now active
                    </div>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowPaymentSuccess(false)}
                  className="text-green-600 hover:text-green-800 hover:bg-green-100 p-1 h-auto"
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
            </div>
          )}

          {/* Design Coins Balance Display */}
          {creditStatus ? (
            <div className="mt-4 p-4 bg-gradient-to-r from-design-purple/10 to-design-gold/10 rounded-xl border border-design-purple/20 max-w-sm">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gradient-to-r from-design-purple to-design-gold rounded-full flex items-center justify-center">
                    <span className="text-white text-sm font-bold">DC</span>
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-sm text-design-navy/70 font-medium">Design Credits Balance</span>
                      {creditStatus.subscription_plan && creditStatus.subscription_plan !== 'admin' && (
                        <Badge variant="secondary" className="text-xs bg-gradient-to-r from-design-purple/20 to-design-gold/20 text-design-navy border-design-purple/30">
                          {creditStatus.subscription_plan.charAt(0).toUpperCase() + creditStatus.subscription_plan.slice(1)} Plan
                        </Badge>
                      )}
                    </div>
                    <div className="text-2xl font-bold text-design-navy">
                      {creditStatus.subscription_plan === 'admin' ? '∞ Unlimited' : (creditStatus.credits_remaining || 0)}
                    </div>
                    <div className="text-xs text-design-navy/60">
                      {creditStatus.subscription_plan === 'admin'
                        ? 'Admin access - unlimited designs'
                        : creditStatus.credits_remaining === 0
                          ? 'No credits available - purchase a plan to start creating'
                          : creditStatus.credits_remaining < 6
                            ? 'Minimum 6 credits required to create designs'
                            : `${Math.floor(creditStatus.credits_remaining / 12)} designs possible (${creditStatus.designs_used_this_month} used this month)`
                      }
                    </div>

                    {/* Monthly Usage Progress Bar */}
                    {creditStatus.subscription_plan !== 'admin' && creditStatus.credits_remaining >= 6 && (
                      <div className="mt-2">
                        <div className="flex justify-between text-xs text-design-navy/60 mb-1">
                          <span>Credit Usage</span>
                          <span>{Math.round(((creditStatus.monthly_limit * 12 - creditStatus.credits_remaining) / (creditStatus.monthly_limit * 12)) * 100)}%</span>
                        </div>
                        <div className="w-full bg-design-navy/10 rounded-full h-2 overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-design-purple to-design-gold rounded-full transition-all duration-500"
                            style={{
                              width: `${Math.min(((creditStatus.monthly_limit * 12 - creditStatus.credits_remaining) / (creditStatus.monthly_limit * 12)) * 100, 100)}%`
                            }}
                          ></div>
                        </div>
                      </div>
                    )}

                    {/* Insufficient Credits Message */}
                    {creditStatus.subscription_plan !== 'admin' && creditStatus.credits_remaining < 6 && creditStatus.credits_remaining > 0 && (
                      <div className="mt-2 p-2 bg-yellow-50 border border-yellow-200 rounded-lg">
                        <div className="text-xs text-yellow-600 text-center">
                          <strong>Insufficient Credits</strong><br />
                          Minimum 6 credits required to create designs
                        </div>
                      </div>
                    )}

                    {/* No Credits Message */}
                    {creditStatus.subscription_plan !== 'admin' && creditStatus.credits_remaining === 0 && (
                      <div className="mt-2 p-2 bg-red-50 border border-red-200 rounded-lg">
                        <div className="text-xs text-red-600 text-center">
                          <strong>No Credits Available</strong><br />
                          Purchase a subscription plan to get started
                        </div>
                        <div className="mt-2 text-center">
                          <Button
                            size="sm"
                            className="bg-gradient-to-r from-design-purple to-design-gold text-white text-xs"
                            onClick={() => navigate('/pricing')}
                          >
                            Buy Credits
                          </Button>
                        </div>
                      </div>
                    )}

                    {/* Insufficient Credits Message */}
                    {creditStatus.subscription_plan !== 'admin' && creditStatus.credits_remaining < 6 && creditStatus.credits_remaining > 0 && (
                      <div className="mt-2 p-2 bg-yellow-50 border border-yellow-200 rounded-lg">
                        <div className="text-xs text-yellow-600 text-center">
                          <strong>Insufficient Credits</strong><br />
                          Minimum 6 credits required to create designs
                        </div>
                        <div className="mt-2 text-center">
                          <Button
                            size="sm"
                            className="bg-gradient-to-r from-design-purple to-design-gold text-white text-xs"
                            onClick={() => navigate('/pricing')}
                          >
                            Buy More Credits
                          </Button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Refresh Button */}
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleRefreshCredits}
                  disabled={refreshingCredits}
                  className="text-design-navy/60 hover:text-design-navy hover:bg-design-purple/10 p-2 h-8 w-8 disabled:opacity-50"
                  title="Refresh Design Coins balance"
                >
                  <RefreshCw className={`w-4 h-4 ${refreshingCredits ? 'animate-spin' : ''}`} />
                </Button>
              </div>

              {/* Info about Design Credits */}
              <div className="mt-3 pt-3 border-t border-design-purple/20">
                <div className="text-xs text-design-navy/60">
                  <strong>What are Design Credits?</strong> Design Credits are used to create AI-powered room designs.
                  Each design costs 12 credits. Your balance resets monthly based on your subscription plan.
                </div>
              </div>
            </div>
          ) : (
            <div className="mt-4 p-4 bg-gradient-to-r from-design-purple/10 to-design-gold/10 rounded-xl border border-design-purple/20 max-w-sm">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-r from-design-purple to-design-gold rounded-full flex items-center justify-center">
                  <span className="text-white text-sm font-bold">DC</span>
                </div>
                <div className="flex-1">
                  <div className="text-sm text-design-navy/70 font-medium">Design Credits Balance</div>
                  <div className="text-2xl font-bold text-design-navy">
                    {loading ? 'Loading...' : 'Not Available'}
                  </div>
                  <div className="text-xs text-design-navy/60">
                    {loading ? 'Fetching your balance...' : 'Unable to load balance'}
                  </div>

                  {!loading && (
                    <div className="space-y-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={handleRefreshCredits}
                        className="w-full text-design-navy/60 hover:text-design-navy hover:bg-design-purple/10"
                      >
                        <RefreshCw className="w-4 h-4 mr-2" />
                        Refresh Credits
                      </Button>
                      <div className="text-xs text-design-navy/50 text-center">
                        If you just made a payment, click refresh to update your balance
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
        
        <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
          <Button
            ref={createButtonRef}
            onClick={handleCreateNew}
            size="lg"
            disabled={creditStatus && creditStatus.subscription_plan !== 'admin' && creditStatus.credits_remaining < 6}
            className={`w-full sm:w-auto transition-transform ${creditStatus && creditStatus.subscription_plan !== 'admin' && creditStatus.credits_remaining < 6
              ? 'bg-gray-400 cursor-not-allowed'
              : 'bg-gradient-to-r from-design-purple to-design-gold text-white hover:scale-105'
              }`}
            onMouseEnter={() => {
              if (creditStatus && creditStatus.subscription_plan !== 'admin' && creditStatus.credits_remaining >= 6) {
                handleButtonHover(createButtonRef, true);
              }
            }}
            onMouseLeave={() => handleButtonHover(createButtonRef, false)}
            title={
              creditStatus && creditStatus.subscription_plan !== 'admin' && creditStatus.credits_remaining < 6
                ? creditStatus.credits_remaining === 0
                  ? 'No design credits available. Please purchase a subscription plan.'
                  : 'Minimum 6 credits required to create designs.'
                : 'Create a new AI-powered room design'
            }
          >
            <Plus className="w-4 h-4 sm:w-5 sm:h-5 mr-2" />
            <span className="hidden sm:inline">Create New Design</span>
            <span className="sm:hidden">New Design</span>
          </Button>
          <Button
            ref={portfolioButtonRef}
            onClick={handleViewPortfolio}
            variant="outline"
            size="lg"
            className="border-design-navy text-design-navy hover:bg-design-navy hover:text-white w-full sm:w-auto"
            onMouseEnter={() => handleButtonHover(portfolioButtonRef, true)}
            onMouseLeave={() => handleButtonHover(portfolioButtonRef, false)}
          >
            <Home className="w-4 h-4 sm:w-5 sm:h-5 mr-2" />
            <span className="hidden sm:inline">View Portfolio</span>
            <span className="sm:hidden">Portfolio</span>
          </Button>
        </div>
      </div>

      {/* Statistics Cards */}
      <div ref={statsCardsRef} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 sm:gap-6 mb-8">
        <Card
          className="stat-card bg-gradient-to-br from-design-purple/10 to-design-gold/10 border-design-purple/20 cursor-pointer"
          onMouseEnter={(e) => handleCardHover(e.currentTarget, true)}
          onMouseLeave={(e) => handleCardHover(e.currentTarget, false)}
        >
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-design-purple" />
              Total Designs
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-design-navy">
              {loading ? '...' : stats?.total_designs || 0}
            </div>
            <p className="text-sm text-design-navy/60">Designs created</p>
          </CardContent>
        </Card>

        <Card
          className="stat-card bg-gradient-to-br from-design-gold/10 to-design-purple/10 border-design-gold/20 cursor-pointer"
          onMouseEnter={(e) => handleCardHover(e.currentTarget, true)}
          onMouseLeave={(e) => handleCardHover(e.currentTarget, false)}
        >
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center gap-2">
              <Eye className="w-5 h-5 text-design-gold" />
              Views
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-design-navy">
              {loading ? '...' : stats?.portfolio_views || 0}
            </div>
            <p className="text-sm text-design-navy/60">Portfolio views</p>
          </CardContent>
        </Card>

        <Card
          className="stat-card bg-gradient-to-br from-design-purple/10 to-design-gold/10 border-design-purple/20 cursor-pointer"
          onMouseEnter={(e) => handleCardHover(e.currentTarget, true)}
          onMouseLeave={(e) => handleCardHover(e.currentTarget, false)}
        >
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center gap-2">
              <Clock className="w-5 h-5 text-design-purple" />
              Recent
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-design-navy">
              {loading ? '...' : stats?.recent_designs || 0}
            </div>
            <p className="text-sm text-design-navy/60">Last 30 days</p>
          </CardContent>
        </Card>

        <Card
          className="stat-card bg-gradient-to-br from-design-gold/10 to-design-purple/10 border-design-gold/20 cursor-pointer"
          onMouseEnter={(e) => handleCardHover(e.currentTarget, true)}
          onMouseLeave={(e) => handleCardHover(e.currentTarget, false)}
        >
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center gap-2">
              <Tag className="w-5 h-5 text-design-gold" />
              Styles
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-design-navy">
              {loading ? '...' : stats?.unique_styles || 0}
            </div>
            <p className="text-sm text-design-navy/60">Styles explored</p>
          </CardContent>
        </Card>

        <Card
          className="stat-card bg-gradient-to-br from-design-purple/10 to-design-gold/10 border-design-purple/20 cursor-pointer"
          onMouseEnter={(e) => handleCardHover(e.currentTarget, true)}
          onMouseLeave={(e) => handleCardHover(e.currentTarget, false)}
        >
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center gap-2">
              <div className="w-5 h-5 bg-gradient-to-r from-design-purple to-design-gold rounded-full flex items-center justify-center">
                <span className="text-white text-xs font-bold">DC</span>
              </div>
              Design Credits
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-design-navy">
              {loading ? '...' : (creditStatus?.credits_remaining || 0)}
            </div>
            <p className="text-sm text-design-navy/60">
              {creditStatus?.subscription_plan === 'admin' ? 'Unlimited' : (creditStatus ? (creditStatus.credits_remaining === 0 ? 'No credits available' : creditStatus.credits_remaining < 6 ? 'Minimum 6 credits required' : `${Math.floor((creditStatus.credits_remaining || 0) / 12)} designs possible`) : 'Not loaded')}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Recent Designs */}
      <div ref={recentDesignsRef} className="mb-8">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-design-navy">Recent Designs</h2>
          <Button
            variant="outline"
            onClick={handleViewPortfolio}
            className="border-design-navy text-design-navy hover:bg-design-navy hover:text-white"
          >
            View All
          </Button>
        </div>

        {recentDesigns.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {recentDesigns.map((design) => (
              <Card
                key={design.id}
                className="design-card cursor-pointer hover:shadow-lg transition-shadow bg-white border-design-navy/10 hover:border-design-purple/30"
                onClick={() => handleDesignClick(design)}
                onMouseEnter={(e) => handleCardHover(e.currentTarget, true)}
                onMouseLeave={(e) => handleCardHover(e.currentTarget, false)}
              >
                <div className="aspect-square overflow-hidden rounded-t-lg">
                  <img
                    src={design.generatedImage || design.originalImage}
                    alt={design.style}
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-2">
                    <Badge variant="secondary" className="text-xs">
                      {design.style}
                    </Badge>
                    <span className="text-xs text-design-navy/60">
                      {new Date(design.date).toLocaleDateString()}
                    </span>
                  </div>
                  <h3 className="font-semibold text-design-navy text-sm line-clamp-2">
                    {design.description || `${design.style} Design`}
                  </h3>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
            <Card className="empty-state-card p-8 text-center bg-gradient-to-br from-design-cream to-white border-2 border-dashed border-design-navy/20">
            <div className="max-w-md mx-auto">
              <div className="w-16 h-16 bg-gradient-to-r from-design-purple to-design-gold rounded-full flex items-center justify-center mx-auto mb-4">
                <Plus className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-xl font-semibold text-design-navy mb-2">No designs yet</h3>
              <p className="text-design-navy/60 mb-6">
                Start creating beautiful room designs with AI. Upload a photo and transform your space!
              </p>
                {creditStatus && creditStatus.subscription_plan !== 'admin' && creditStatus.credits_remaining < 6 ? (
                  <div className="space-y-3">
                    <div className="text-sm text-red-600 bg-red-50 p-3 rounded-lg border border-red-200">
                      <strong>Design Credits Required</strong><br />
                      {creditStatus.credits_remaining === 0
                        ? 'You need design credits to create your first design.'
                        : 'Minimum 6 credits required to create designs.'
                      }
                    </div>
                    <Button
                      onClick={() => navigate('/pricing')}
                      className="bg-gradient-to-r from-design-purple to-design-gold text-white hover:scale-105 transition-transform"
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      Buy Design Credits
                    </Button>
                  </div>
                ) : (
                    <Button
                      onClick={handleCreateNew}
                      className="bg-gradient-to-r from-design-purple to-design-gold text-white hover:scale-105 transition-transform"
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      Create Your First Design
                    </Button>
                )}
            </div>
          </Card>
        )}
      </div>

      {/* Style Statistics */}
      <div ref={styleStatsRef} className="mb-8">
        <h2 className="text-2xl font-bold text-design-navy mb-6">Style Preferences</h2>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Most Used Styles</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {stats?.style_stats && stats.style_stats.length > 0 ? (
                  stats.style_stats.map((stat) => (
                    <div key={stat.style} className="style-stat flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-3 h-3 bg-gradient-to-r from-design-purple to-design-gold rounded-full"></div>
                        <span className="font-medium text-design-navy">{stat.style}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-20 h-2 bg-design-navy/10 rounded-full overflow-hidden">
                          <div
                            className="progress-bar h-full bg-gradient-to-r from-design-purple to-design-gold rounded-full"
                            style={{ width: `${stat.percentage}%` }}
                          ></div>
                        </div>
                        <span className="text-sm font-medium text-design-navy w-8 text-right">
                          {stat.count}
                        </span>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8 text-design-navy/60">
                    <div className="w-12 h-12 bg-gradient-to-r from-design-purple/10 to-design-gold/10 rounded-full flex items-center justify-center mx-auto mb-3">
                      <Tag className="w-6 h-6 text-design-navy/40" />
                    </div>
                    <p className="text-sm font-medium">No styles explored yet</p>
                    <p className="text-xs">Create your first design to see style preferences</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Design Activity</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-gradient-to-r from-design-gold/10 to-design-purple/10 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-design-gold rounded-full flex items-center justify-center">
                      <TrendingUp className="w-4 h-4 text-white" />
                    </div>
                    <div>
                      <p className="font-medium text-design-navy">This Week</p>
                      <p className="text-sm text-design-navy/60">3 new designs</p>
                    </div>
                  </div>
                </div>
                <div className="flex items-center justify-between p-3 bg-gradient-to-r from-design-purple/10 to-design-gold/10 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-design-purple rounded-full flex items-center justify-center">
                      <Eye className="w-4 h-4 text-white" />
                    </div>
                    <div>
                      <p className="font-medium text-design-navy">Portfolio Views</p>
                      <p className="text-sm text-design-navy/60">
                        {loading ? 'Loading...' : `${stats?.portfolio_views || 0} views this month`}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Design Detail Dialog */}
      <Dialog open={designDetailOpen} onOpenChange={setDesignDetailOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          {selectedDesign && (
            <div className="space-y-6">
              <DialogHeader>
                <DialogTitle className="text-2xl font-bold text-design-navy">
                  {selectedDesign.style} Design
                </DialogTitle>
                <DialogDescription className="text-design-navy/70">
                  Created on {new Date(selectedDesign.date).toLocaleDateString()}
                </DialogDescription>
              </DialogHeader>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div className="aspect-square overflow-hidden rounded-lg border border-design-navy/10">
                    <img
                      src={selectedDesign.generatedImage || selectedDesign.originalImage}
                      alt={selectedDesign.style}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" className="flex-1">
                      <Download className="w-4 h-4 mr-2" />
                      Download
                    </Button>
                    <Button variant="outline" className="flex-1">
                      <Eye className="w-4 h-4 mr-2" />
                      View Original
                    </Button>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <h3 className="font-semibold text-design-navy mb-2">Style</h3>
                    <Badge variant="secondary">{selectedDesign.style}</Badge>
                  </div>
                  
                  <div>
                    <h3 className="font-semibold text-design-navy mb-2">Description</h3>
                    <p className="text-design-navy/70">
                      {selectedDesign.description || `A beautiful ${selectedDesign.style} design transformation.`}
                    </p>
                  </div>

                  <div>
                    <h3 className="font-semibold text-design-navy mb-2">Details</h3>
                    <div className="space-y-2 text-sm text-design-navy/70">
                      <div className="flex justify-between">
                        <span>Created:</span>
                        <span>{new Date(selectedDesign.date).toLocaleDateString()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Style:</span>
                        <span className="capitalize">{selectedDesign.style}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Edit Profile Dialog */}
      <Dialog open={editProfileOpen} onOpenChange={setEditProfileOpen}>
        <DialogContent className="profile-card max-w-2xl max-h-[90vh] overflow-y-auto bg-gradient-to-br from-white via-design-cream/30 to-white border-2 border-design-purple/20 shadow-2xl">
          <DialogHeader className="relative overflow-hidden">
            {/* Floating background elements */}
            <div className="absolute inset-0 profile-gradient-bg bg-gradient-to-r from-design-purple/5 via-design-gold/5 to-design-purple/5 bg-[length:200%_200%]"></div>

            <div className="relative z-10">
              <DialogTitle className="text-2xl font-bold text-design-navy flex items-center gap-3">
                <div className="profile-floating-icon w-10 h-10 bg-gradient-to-r from-design-purple to-design-gold rounded-full flex items-center justify-center">
                  <PaletteIcon className="w-5 h-5 text-white" />
                </div>
                Edit Profile
              </DialogTitle>
              <DialogDescription className="text-design-navy/70 mt-2">
                Update your profile information and preferences.
              </DialogDescription>
            </div>
          </DialogHeader>

          {/* Profile Stats Section */}
          <div className="profile-form-field mb-6 p-4 bg-gradient-to-r from-design-purple/10 to-design-gold/10 rounded-xl border border-design-purple/20">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="profile-floating-icon w-8 h-8 bg-gradient-to-r from-design-purple to-design-gold rounded-full flex items-center justify-center">
                  <TrendingUp className="w-4 h-4 text-white" />
                </div>
                <div>
                  <h3 className="font-semibold text-design-navy">Profile Completion</h3>
                  <p className="text-sm text-design-navy/60">Keep your profile updated</p>
                </div>
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold text-design-navy">85%</div>
                <div className="text-xs text-design-navy/60">Complete</div>
              </div>
            </div>
            <div className="mt-3 w-full bg-design-navy/10 rounded-full h-2 overflow-hidden">
              <div className="profile-progress-bar h-full bg-gradient-to-r from-design-purple to-design-gold rounded-full" style={{ width: '85%' }}></div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="profile-form-field space-y-2" onClick={(e) => animateProfileField(e.currentTarget)}>
                <Label htmlFor="name" className="text-design-navy font-semibold flex items-center gap-2">
                  <div className="profile-floating-icon w-4 h-4 bg-design-purple rounded-full"></div>
                  Full Name
                </Label>
                <Input
                  id="name"
                  className="profile-input bg-white/80 backdrop-blur-sm border-2 border-design-purple/20 focus:border-design-purple/50 transition-all duration-300 hover:bg-white/90"
                  value={profileForm.name}
                  onChange={(e) => setProfileForm(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="Enter your full name"
                  onFocus={(e) => handleProfileInputFocus(e.currentTarget)}
                  onBlur={(e) => handleProfileInputBlur(e.currentTarget)}
                />
              </div>
              <div className="profile-form-field space-y-2" onClick={(e) => animateProfileField(e.currentTarget)}>
                <Label htmlFor="email" className="text-design-navy font-semibold flex items-center gap-2">
                  <div className="profile-floating-icon w-4 h-4 bg-design-gold rounded-full"></div>
                  Email
                </Label>
                <Input
                  id="email"
                  type="email"
                  className="profile-input bg-white/80 backdrop-blur-sm border-2 border-design-purple/20 focus:border-design-purple/50 transition-all duration-300 hover:bg-white/90"
                  value={profileForm.email}
                  onChange={(e) => setProfileForm(prev => ({ ...prev, email: e.target.value }))}
                  placeholder="Enter your email"
                  onFocus={(e) => handleProfileInputFocus(e.currentTarget)}
                  onBlur={(e) => handleProfileInputBlur(e.currentTarget)}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="profile-form-field space-y-2" onClick={(e) => animateProfileField(e.currentTarget)}>
                <Label htmlFor="phone" className="text-design-navy font-semibold flex items-center gap-2">
                  <div className="profile-floating-icon w-4 h-4 bg-design-purple rounded-full"></div>
                  Phone
                </Label>
                <Input
                  id="phone"
                  className="profile-input bg-white/80 backdrop-blur-sm border-2 border-design-purple/20 focus:border-design-purple/50 transition-all duration-300 hover:bg-white/90"
                  value={profileForm.phone}
                  onChange={(e) => setProfileForm(prev => ({ ...prev, phone: e.target.value }))}
                  placeholder="Enter your phone number"
                  onFocus={(e) => handleProfileInputFocus(e.currentTarget)}
                  onBlur={(e) => handleProfileInputBlur(e.currentTarget)}
                />
              </div>
              <div className="profile-form-field space-y-2" onClick={(e) => animateProfileField(e.currentTarget)}>
                <Label htmlFor="location" className="text-design-navy font-semibold flex items-center gap-2">
                  <div className="profile-floating-icon w-4 h-4 bg-design-gold rounded-full"></div>
                  Location
                </Label>
                <Input
                  id="location"
                  className="profile-input bg-white/80 backdrop-blur-sm border-2 border-design-purple/20 focus:border-design-purple/50 transition-all duration-300 hover:bg-white/90"
                  value={profileForm.location}
                  onChange={(e) => setProfileForm(prev => ({ ...prev, location: e.target.value }))}
                  placeholder="Enter your location"
                  onFocus={(e) => handleProfileInputFocus(e.currentTarget)}
                  onBlur={(e) => handleProfileInputBlur(e.currentTarget)}
                />
              </div>
            </div>

            <div className="profile-form-field space-y-2" onClick={(e) => animateProfileField(e.currentTarget)}>
              <Label htmlFor="bio" className="text-design-navy font-semibold flex items-center gap-2">
                <div className="profile-floating-icon w-4 h-4 bg-design-purple rounded-full"></div>
                Bio
              </Label>
              <Textarea
                id="bio"
                className="profile-input bg-white/80 backdrop-blur-sm border-2 border-design-purple/20 focus:border-design-purple/50 transition-all duration-300 hover:bg-white/90 resize-none"
                value={profileForm.bio}
                onChange={(e) => setProfileForm(prev => ({ ...prev, bio: e.target.value }))}
                placeholder="Tell us about yourself"
                rows={3}
                onFocus={(e) => handleProfileInputFocus(e.currentTarget)}
                onBlur={(e) => handleProfileInputBlur(e.currentTarget)}
              />
            </div>

            <div className="profile-form-field space-y-2" onClick={(e) => animateProfileField(e.currentTarget)}>
              <Label htmlFor="website" className="text-design-navy font-semibold flex items-center gap-2">
                <div className="profile-floating-icon w-4 h-4 bg-design-gold rounded-full"></div>
                Website
              </Label>
              <Input
                id="website"
                className="profile-input bg-white/80 backdrop-blur-sm border-2 border-design-purple/20 focus:border-design-purple/50 transition-all duration-300 hover:bg-white/90"
                value={profileForm.website}
                onChange={(e) => setProfileForm(prev => ({ ...prev, website: e.target.value }))}
                placeholder="Enter your website URL"
                onFocus={(e) => handleProfileInputFocus(e.currentTarget)}
                onBlur={(e) => handleProfileInputBlur(e.currentTarget)}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="profile-form-field space-y-2" onClick={(e) => animateProfileField(e.currentTarget)}>
                <Label htmlFor="instagram" className="text-design-navy font-semibold flex items-center gap-2">
                  <div className="profile-floating-icon w-4 h-4 bg-gradient-to-r from-pink-500 to-purple-500 rounded-full"></div>
                  Instagram
                </Label>
                <Input
                  id="instagram"
                  className="profile-input bg-white/80 backdrop-blur-sm border-2 border-design-purple/20 focus:border-design-purple/50 transition-all duration-300 hover:bg-white/90"
                  value={profileForm.instagram}
                  onChange={(e) => setProfileForm(prev => ({ ...prev, instagram: e.target.value }))}
                  placeholder="@username"
                  onFocus={(e) => handleProfileInputFocus(e.currentTarget)}
                  onBlur={(e) => handleProfileInputBlur(e.currentTarget)}
                />
              </div>
              <div className="profile-form-field space-y-2" onClick={(e) => animateProfileField(e.currentTarget)}>
                <Label htmlFor="pinterest" className="text-design-navy font-semibold flex items-center gap-2">
                  <div className="profile-floating-icon w-4 h-4 bg-gradient-to-r from-red-500 to-pink-500 rounded-full"></div>
                  Pinterest
                </Label>
                <Input
                  id="pinterest"
                  className="profile-input bg-white/80 backdrop-blur-sm border-2 border-design-purple/20 focus:border-design-purple/50 transition-all duration-300 hover:bg-white/90"
                  value={profileForm.pinterest}
                  onChange={(e) => setProfileForm(prev => ({ ...prev, pinterest: e.target.value }))}
                  placeholder="Pinterest URL"
                  onFocus={(e) => handleProfileInputFocus(e.currentTarget)}
                  onBlur={(e) => handleProfileInputBlur(e.currentTarget)}
                />
              </div>
              <div className="profile-form-field space-y-2" onClick={(e) => animateProfileField(e.currentTarget)}>
                <Label htmlFor="behance" className="text-design-navy font-semibold flex items-center gap-2">
                  <div className="profile-floating-icon w-4 h-4 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-full"></div>
                  Behance
                </Label>
                <Input
                  id="behance"
                  className="profile-input bg-white/80 backdrop-blur-sm border-2 border-design-purple/20 focus:border-design-purple/50 transition-all duration-300 hover:bg-white/90"
                  value={profileForm.behance}
                  onChange={(e) => setProfileForm(prev => ({ ...prev, behance: e.target.value }))}
                  placeholder="Behance URL"
                  onFocus={(e) => handleProfileInputFocus(e.currentTarget)}
                  onBlur={(e) => handleProfileInputBlur(e.currentTarget)}
                />
              </div>
            </div>

            <div className="flex gap-3 justify-end">
              <Button
                variant="outline"
                onClick={handleCloseEditProfile}
                className="profile-form-field border-2 border-design-navy/30 hover:border-design-navy/50 hover:bg-design-navy/5 transition-all duration-300"
                onMouseEnter={(e) => handleCardHover(e.currentTarget, true)}
                onMouseLeave={(e) => handleCardHover(e.currentTarget, false)}
              >
                Cancel
              </Button>
              <Button
                onClick={handleSaveProfile}
                className="profile-form-field bg-gradient-to-r from-design-purple to-design-gold text-white hover:shadow-lg hover:shadow-design-purple/25 transition-all duration-300 transform hover:scale-105"
                onMouseEnter={(e) => handleCardHover(e.currentTarget, true)}
                onMouseLeave={(e) => handleCardHover(e.currentTarget, false)}
              >
                <Save className="w-4 h-4 mr-2" />
                Save Profile
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Settings Dialog */}
      <Dialog open={settingsOpen} onOpenChange={setSettingsOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold text-design-navy">Settings</DialogTitle>
            <DialogDescription>
              Manage your account settings and preferences.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-6">
            {/* Notifications */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-design-navy flex items-center gap-2">
                <Bell className="w-5 h-5 text-design-gold" />
                Notifications
              </h3>
              
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Email Notifications</p>
                    <p className="text-sm text-design-navy/60">Receive email updates about your designs</p>
                  </div>
                  <Switch
                    checked={settings.emailNotifications}
                    onCheckedChange={(checked) => handleSettingChange('emailNotifications', checked)}
                  />
                </div>
                
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Push Notifications</p>
                    <p className="text-sm text-design-navy/60">Receive push notifications in your browser</p>
                  </div>
                  <Switch
                    checked={settings.pushNotifications}
                    onCheckedChange={(checked) => handleSettingChange('pushNotifications', checked)}
                  />
                </div>
                
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Design Reminders</p>
                    <p className="text-sm text-design-navy/60">Get reminded about unfinished designs</p>
                  </div>
                  <Switch
                    checked={settings.designReminders}
                    onCheckedChange={(checked) => handleSettingChange('designReminders', checked)}
                  />
                </div>
                
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Marketing Emails</p>
                    <p className="text-sm text-design-navy/60">Receive updates about new features and offers</p>
                  </div>
                  <Switch
                    checked={settings.marketingEmails}
                    onCheckedChange={(checked) => handleSettingChange('marketingEmails', checked)}
                  />
                </div>
              </div>
            </div>



            {/* Privacy & Security */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-design-navy flex items-center gap-2">
                <Shield className="w-5 h-5 text-design-gold" />
                Privacy & Security
              </h3>
              
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Public Profile</p>
                    <p className="text-sm text-design-navy/60">Allow others to view your portfolio</p>
                  </div>
                  <Switch
                    checked={settings.publicProfile}
                    onCheckedChange={(checked) => handleSettingChange('publicProfile', checked)}
                  />
                </div>
              </div>
            </div>

            <Separator />

            {/* App Preferences */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-design-navy">App Preferences</h3>
              
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Auto Save</p>
                    <p className="text-sm text-design-navy/60">Automatically save your work</p>
                  </div>
                  <Switch
                    checked={settings.autoSave}
                    onCheckedChange={(checked) => handleSettingChange('autoSave', checked)}
                  />
                </div>
                
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">High Quality Exports</p>
                    <p className="text-sm text-design-navy/60">Export designs in high resolution</p>
                  </div>
                  <Switch
                    checked={settings.highQualityExports}
                    onCheckedChange={(checked) => handleSettingChange('highQualityExports', checked)}
                  />
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3 justify-end">
              <Button variant="outline" onClick={handleCloseSettings}>
                Cancel
              </Button>
              <Button onClick={handleSaveSettings} className="bg-gradient-to-r from-design-purple to-design-gold text-white">
                <Save className="w-4 h-4 mr-2" />
                Save Settings
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
};

export default Dashboard; 