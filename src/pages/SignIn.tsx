
import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { ArrowLeft, Eye, EyeOff, Sparkles } from 'lucide-react';
import { gsap } from 'gsap';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';

const SignIn = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });

  const backLinkRef = useRef<HTMLAnchorElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const logoRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLFormElement>(null);

  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useToast();

  // Get the intended destination from location state, or default to dashboard
  const intendedDestination = location.state?.from?.pathname || '/dashboard';

  // GSAP animations
  useEffect(() => {
    // Back link animation
    gsap.fromTo(backLinkRef.current,
      {
        opacity: 0,
        x: -30
      },
      {
        opacity: 1,
        x: 0,
        duration: 0.8,
        ease: "power2.out"
      }
    );

    // Card animation
    gsap.fromTo(cardRef.current,
      {
        opacity: 0,
        y: 50,
        scale: 0.95
      },
      {
        opacity: 1,
        y: 0,
        scale: 1,
        duration: 1,
        delay: 0.2,
        ease: "power3.out"
      }
    );

    // Logo animation
    gsap.fromTo(logoRef.current,
      {
        opacity: 0,
        scale: 0,
        rotation: -180
      },
      {
        opacity: 1,
        scale: 1,
        rotation: 0,
        duration: 0.8,
        delay: 0.4,
        ease: "back.out(1.7)"
      }
    );

    // Form animation
    gsap.fromTo(formRef.current,
      {
        opacity: 0,
        y: 30
      },
      {
        opacity: 1,
        y: 0,
        duration: 0.8,
        delay: 0.6,
        ease: "power2.out"
      }
    );

    // Background elements animation
    const bgElements = document.querySelectorAll('.animate-float');
    bgElements.forEach((element, index) => {
      gsap.fromTo(element,
        {
          opacity: 0,
          scale: 0.5
        },
        {
          opacity: 1,
          scale: 1,
          duration: 1.5,
          delay: index * 0.3,
          ease: "power2.out"
        }
      );
    });
  }, []);

  // Redirect when authentication state changes
  useEffect(() => {
    if (isAuthenticated) {
      console.log('SignIn: User is authenticated, redirecting to:', intendedDestination);
      navigate(intendedDestination, { replace: true });
    }
  }, [isAuthenticated, navigate, intendedDestination]);

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      console.log('Attempting login...');
      const success = await login(formData.email, formData.password, rememberMe);
      console.log('Login result:', success);
      if (success) {
        console.log('Login successful');
        setIsSuccess(true);
        toast({
          title: "🎉 Login Successful!",
          description: `Welcome back! Redirecting you to ${intendedDestination === '/dashboard' ? 'your dashboard' : 'continue with your request'}...`,
          duration: 3000, // Show for 3 seconds
        });
        // Force redirect after a short delay to ensure state is updated
        setTimeout(() => {
          console.log('Forcing redirect to:', intendedDestination);
          navigate(intendedDestination, { replace: true });
        }, 2000); // Increased delay to show the success message
      } else {
        toast({
          title: "Error",
          description: "Invalid email or password. Please try again.",
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "An error occurred during sign in. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-design-cream via-white to-design-purple/10 flex items-center justify-center px-4">
      {/* Background elements */}
      <div className="absolute inset-0">
        <div className="absolute top-20 left-10 w-72 h-72 bg-design-purple/10 rounded-full blur-3xl animate-float" />
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-design-gold/5 rounded-full blur-3xl animate-float" style={{ animationDelay: '1s' }} />
      </div>

      <div className="relative z-10 w-full max-w-md">
        {/* Back to Home Link */}
        <Link
          ref={backLinkRef}
          to="/"
          className="inline-flex items-center gap-2 text-design-navy hover:text-design-purple transition-colors mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Home
        </Link>

        <Card ref={cardRef} className="shadow-2xl border-design-navy/10">
          <CardHeader className="text-center space-y-4">
            <div ref={logoRef} className="flex items-center justify-center gap-2">
              <Sparkles className="w-6 h-6 text-design-gold" />
              <span className="text-design-navy font-bold text-xl">AI Interior Design</span>
            </div>
            <CardTitle className="text-2xl text-design-navy">Welcome Back</CardTitle>
            <CardDescription className="text-design-navy/70">
              Sign in to continue your design journey
            </CardDescription>
          </CardHeader>

          <CardContent>
            <form ref={formRef} onSubmit={handleSubmit} className="space-y-4" style={{ opacity: isSuccess ? 0.6 : 1 }}>
              {/* Email Field */}
              <div className="space-y-2">
                <Label htmlFor="email" className="text-design-navy font-medium">
                  Email Address
                </Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => handleInputChange('email', e.target.value)}
                  className="border-design-navy/20 focus:border-design-purple"
                  placeholder="your@email.com"
                  required
                />
              </div>

              {/* Password Field */}
              <div className="space-y-2">
                <Label htmlFor="password" className="text-design-navy font-medium">
                  Password
                </Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    value={formData.password}
                    onChange={(e) => handleInputChange('password', e.target.value)}
                    className="border-design-navy/20 focus:border-design-purple pr-10"
                    placeholder="Enter your password"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-design-navy/50 hover:text-design-navy"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Remember Me & Forgot Password */}
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Checkbox 
                    id="remember" 
                    checked={rememberMe}
                    onCheckedChange={(checked) => setRememberMe(checked as boolean)}
                  />
                  <Label htmlFor="remember" className="text-sm text-design-navy/70 cursor-pointer">
                    Remember me
                  </Label>
                </div>
                <Link 
                  to="/forgot-password" 
                  className="text-sm text-design-purple hover:text-design-purple/80 transition-colors"
                >
                  Forgot password?
                </Link>
              </div>

              {/* Submit Button */}
              <Button
                type="submit"
                disabled={isLoading || isSuccess}
                className="w-full bg-gradient-to-r from-design-purple to-design-gold text-white font-semibold py-3 rounded-lg hover:opacity-90 transition-opacity mt-6 disabled:opacity-50"
              >
                {isLoading ? 'Signing In...' : isSuccess ? 'Login Successful!' : 'Sign In'}
              </Button>
            </form>

            {/* Success Message */}
            {isSuccess && (
              <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-lg text-center">
                <div className="flex items-center justify-center gap-3 text-green-700">
                  <div className="w-5 h-5 bg-green-500 rounded-full flex items-center justify-center">
                    <span className="text-white text-sm">✓</span>
                  </div>
                  <span className="font-medium">Login successful!</span>
                  <div className="flex items-center gap-1">
                    <span>Redirecting to {intendedDestination === '/dashboard' ? 'dashboard' : 'continue'}</span>
                    <div className="flex gap-1">
                      <div className="w-1 h-1 bg-green-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                      <div className="w-1 h-1 bg-green-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                      <div className="w-1 h-1 bg-green-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Sign Up Link */}
            <div className="text-center mt-6 pt-4 border-t border-design-navy/10">
              <p className="text-design-navy/70">
                Don't have an account?{' '}
                <Link 
                  to="/signup" 
                  className="text-design-purple hover:text-design-purple/80 font-medium transition-colors"
                >
                  Create Account
                </Link>
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default SignIn;
