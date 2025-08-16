
import { Check, Star, CreditCard, Crown, Zap } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useNavigate, useLocation } from 'react-router-dom';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import PaymentModal from '@/components/PaymentModal';
import { useAuth } from '@/contexts/AuthContext';
import { paymentService, PaymentPlan } from '@/services/paymentService';

// Register ScrollTrigger plugin
gsap.registerPlugin(ScrollTrigger);

const Pricing = () => {
  const heroRef = useRef<HTMLDivElement>(null);
  const plansGridRef = useRef<HTMLDivElement>(null);
  const faqRef = useRef<HTMLDivElement>(null);
  const planCardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const faqItemRefs = useRef<(HTMLDivElement | null)[]>([]);

  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<PaymentPlan | null>(null);
  const [userSubscription, setUserSubscription] = useState<any>(null);

  // Get plans from payment service
  const plans = paymentService.getPlans().map(plan => ({
    ...plan,
    displayPrice: paymentService.formatPrice(plan.price), // Keep original price for PaymentModal
    description: plan.name === "Basic" ? "Great for regular users" :
      plan.name === "Pro" ? "For serious interior design enthusiasts" :
        "For interior designers and agencies",
    popular: plan.name === "Pro",
    isFree: false
  }));

  // Add free plan
  const allPlans = [
    {
      name: "Starter",
      price: "Free",
      displayPrice: "Free",
      period: "",
      description: "Perfect for trying out our service",
      features: [
        "2 redesigns",
        "Standard resolution downloads",
        "Basic style options",
        "Email support"
      ],
      popular: false,
      isFree: true
    },
    ...plans
  ];

  useEffect(() => {
    // Hero section animation
    gsap.fromTo(heroRef.current,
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
        ease: "power3.out"
      }
    );

    // Plans grid animation
    gsap.fromTo(plansGridRef.current,
      {
        opacity: 0,
        y: 60,
        scale: 0.95
      },
      {
        opacity: 1,
        y: 0,
        scale: 1,
        duration: 1,
        ease: "power3.out",
        scrollTrigger: {
          trigger: plansGridRef.current,
          start: "top 85%",
          toggleActions: "play none none reverse"
        }
      }
    );

    // FAQ section animation
    gsap.fromTo(faqRef.current,
      {
        opacity: 0,
        y: 60,
        scale: 0.95
      },
      {
        opacity: 1,
        y: 0,
        scale: 1,
        duration: 1,
        ease: "power3.out",
        scrollTrigger: {
          trigger: faqRef.current,
          start: "top 85%",
          toggleActions: "play none none reverse"
        }
      }
    );

    // Animate individual plan cards with stagger effect
    planCardRefs.current.forEach((card, index) => {
      if (card) {
        gsap.fromTo(card,
          {
            opacity: 0,
            y: 50,
            scale: 0.8,
            rotationY: 15
          },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            rotationY: 0,
            duration: 0.8,
            delay: index * 0.2,
            ease: "power3.out",
            scrollTrigger: {
              trigger: card,
              start: "top 80%",
              toggleActions: "play none none reverse"
            }
          }
        );

        // Animate popular badge if exists
        const badge = card.querySelector('.bg-design-gold');
        if (badge) {
          gsap.fromTo(badge,
            {
              scale: 0,
              rotation: 360
            },
            {
              scale: 1,
              rotation: 0,
              duration: 0.8,
              delay: index * 0.2 + 0.3,
              ease: "back.out(1.7)",
              scrollTrigger: {
                trigger: card,
                start: "top 80%",
                toggleActions: "play none none reverse"
              }
            }
          );
        }

        // Animate check icons with stagger effect
        const checkIcons = card.querySelectorAll('svg');
        checkIcons.forEach((icon, iconIndex) => {
          gsap.fromTo(icon,
            {
              scale: 0,
              rotation: -180
            },
            {
              scale: 1,
              rotation: 0,
              duration: 0.6,
              delay: index * 0.2 + iconIndex * 0.1,
              ease: "back.out(1.7)",
              scrollTrigger: {
                trigger: card,
                start: "top 80%",
                toggleActions: "play none none reverse"
              }
            }
          );
        });
      }
    });

    // Animate FAQ items with stagger effect
    faqItemRefs.current.forEach((item, index) => {
      if (item) {
        gsap.fromTo(item,
          {
            opacity: 0,
            y: 30,
            scale: 0.95
          },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.6,
            delay: index * 0.1,
            ease: "power2.out",
            scrollTrigger: {
              trigger: item,
              start: "top 80%",
              toggleActions: "play none none reverse"
            }
          }
        );
      }
    });

    // Cleanup function
    return () => {
      ScrollTrigger.getAll().forEach(trigger => trigger.kill());
    };
  }, []);

  // Function to add ref to each plan card
  const addPlanCardRef = (el: HTMLDivElement | null, index: number) => {
    planCardRefs.current[index] = el;
  };

  // Function to add ref to each FAQ item
  const addFaqItemRef = (el: HTMLDivElement | null, index: number) => {
    faqItemRefs.current[index] = el;
  };

  // Handle plan selection
  const handlePlanSelect = (plan: any) => {
    if (plan.isFree) {
      // Redirect to signup for free plan, preserving the current location
      navigate('/signup', { state: { from: location } });
      return;
    }

    if (!isAuthenticated) {
      // Redirect to signin if not authenticated, preserving the current location
      navigate('/signin', { state: { from: location } });
      return;
    }

    // Find the corresponding payment plan
    const paymentPlan = paymentService.getPlanByName(plan.name);
    if (paymentPlan) {
      setSelectedPlan(paymentPlan);
      setIsPaymentModalOpen(true);
    }
  };

  // Get user subscription on component mount
  useEffect(() => {
    if (isAuthenticated) {
      paymentService.getSubscription()
        .then(subscription => setUserSubscription(subscription))
        .catch(error => console.error('Failed to get subscription:', error));
    }
  }, [isAuthenticated]);

  return (
    <div className="min-h-screen bg-hero-gradient">
      <Navbar />
      
      <div className="container mx-auto px-4 py-20  pt-32">
        <div ref={heroRef} className="text-center max-w-4xl mx-auto mb-16">
          <h1 className="text-5xl md:text-6xl font-bold text-white mb-6">
            Simple 
            <span className="text-gradient bg-gradient-to-r from-design-purple to-design-gold bg-clip-text text-transparent">
              {" "}Pricing
            </span>
          </h1>
          <p className="text-xl text-white/80 leading-relaxed">
            Choose the perfect plan for your interior design needs. 
            Start free and upgrade as you grow.
          </p>
        </div>

        <div ref={plansGridRef} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 max-w-7xl mx-auto">
          {allPlans.map((plan, index) => (
            <div
              key={index}
              ref={(el) => addPlanCardRef(el, index)}
              className={`glass-effect rounded-2xl p-8 relative ${plan.popular ? 'ring-2 ring-design-gold' : ''}`}
            >
              {plan.popular && (
                <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                  <div className="bg-design-gold text-design-navy px-4 py-2 rounded-full text-sm font-semibold flex items-center gap-1">
                    <Star className="w-4 h-4" />
                    Most Popular
                  </div>
                </div>
              )}
              
              <div className="text-center mb-8">
                <h3 className="text-2xl font-bold text-white mb-2">{plan.name}</h3>
                <div className="text-4xl font-bold text-design-gold mb-2">
                  {plan.displayPrice}
                  {plan.period && <span className="text-lg text-white/60">{plan.period}</span>}
                </div>
                <p className="text-white/70">{plan.description}</p>
              </div>

              <ul className="space-y-4 mb-8">
                {plan.features.map((feature, featureIndex) => (
                  <li key={featureIndex} className="flex items-start gap-3">
                    <Check className="w-5 h-5 text-design-gold mt-0.5 flex-shrink-0" />
                    <span className="text-white/80">{feature}</span>
                  </li>
                ))}
              </ul>

              {/* Current Plan Badge */}
              {userSubscription && userSubscription.plan === plan.name.toLowerCase() && (
                <div className="mb-4 text-center">
                  <Badge variant="secondary" className="bg-green-500/20 text-green-400 border-green-500/30">
                    <Crown className="w-3 h-3 mr-1" />
                    Current Plan
                  </Badge>
                </div>
              )}

              <Button 
                onClick={() => handlePlanSelect(plan)}
                className={`w-full py-3 rounded-xl font-semibold transition-all duration-300 ${
                  plan.popular 
                    ? 'bg-gradient-to-r from-design-purple to-design-gold hover:from-design-purple/90 hover:to-design-gold/90 text-white' 
                  : plan.isFree
                    ? 'bg-white/20 text-white hover:bg-white/30 border border-white/30'
                    : 'bg-white/10 text-white hover:bg-white/20 border border-white/20'
                }`}
              >
                {plan.isFree ? 'Get Started Free' :
                  userSubscription && userSubscription.plan === plan.name.toLowerCase() ? 'Current Plan' :
                    'Choose Plan'}
              </Button>
            </div>
          ))}
        </div>

        {/* FAQ Section */}
        <div ref={faqRef} className="mt-20 max-w-3xl mx-auto">
          <h2 className="text-3xl font-bold text-white text-center mb-12">Frequently Asked Questions</h2>
          <div className="space-y-6">
            <div ref={(el) => addFaqItemRef(el, 0)} className="glass-effect rounded-xl p-6">
              <h3 className="text-xl font-semibold text-white mb-3">Can I cancel anytime?</h3>
              <p className="text-white/70">Yes, you can cancel your subscription at any time. Your access will continue until the end of your billing period.</p>
            </div>
            <div ref={(el) => addFaqItemRef(el, 1)} className="glass-effect rounded-xl p-6">
              <h3 className="text-xl font-semibold text-white mb-3">What formats do you support?</h3>
              <p className="text-white/70">We support JPG, PNG, and WebP image formats. Images should be at least 512x512 pixels for best results.</p>
            </div>
            <div ref={(el) => addFaqItemRef(el, 2)} className="glass-effect rounded-xl p-6">
              <h3 className="text-xl font-semibold text-white mb-3">Is there a refund policy?</h3>
              <p className="text-white/70">We offer a 30-day money-back guarantee. If you're not satisfied, contact us for a full refund.</p>
            </div>
          </div>
        </div>
      </div>

      <Footer />

      {/* Payment Modal */}
      <PaymentModal
        isOpen={isPaymentModalOpen}
        onClose={() => setIsPaymentModalOpen(false)}
        selectedPlan={selectedPlan}
      />
    </div>
  );
};

export default Pricing;
