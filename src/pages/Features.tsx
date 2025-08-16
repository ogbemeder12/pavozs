
import { Camera, Wand2, Palette, Clock, Download, Heart } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

// Register ScrollTrigger plugin
gsap.registerPlugin(ScrollTrigger);

const Features = () => {
  const heroRef = useRef<HTMLDivElement>(null);
  const featuresGridRef = useRef<HTMLDivElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);
  const featureCardRefs = useRef<(HTMLDivElement | null)[]>([]);

  const features = [
    {
      icon: Camera,
      title: "Smart Photo Analysis",
      description: "Our AI analyzes your room's layout, lighting, and existing elements to create accurate redesigns."
    },
    {
      icon: Wand2,
      title: "Multiple Design Styles",
      description: "Choose from Modern, Scandinavian, Luxury, Bohemian, and many more design aesthetics."
    },
    {
      icon: Palette,
      title: "Color Harmony",
      description: "AI-powered color matching ensures perfect harmony and balance in your redesigned space."
    },
    {
      icon: Clock,
      title: "Instant Results",
      description: "Get professional-quality redesigns in just 10-20 seconds, no waiting required."
    },
    {
      icon: Download,
      title: "High-Resolution Downloads",
      description: "Download your redesigns in high resolution for printing or sharing with contractors."
    },
    {
      icon: Heart,
      title: "Personalized Recommendations",
      description: "Get furniture and decor suggestions tailored to your style and budget preferences."
    }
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

    // Features grid animation
    gsap.fromTo(featuresGridRef.current,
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
          trigger: featuresGridRef.current,
          start: "top 85%",
          toggleActions: "play none none reverse"
        }
      }
    );

    // CTA section animation
    gsap.fromTo(ctaRef.current,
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
          trigger: ctaRef.current,
          start: "top 85%",
          toggleActions: "play none none reverse"
        }
      }
    );

    // Animate individual feature cards with stagger effect
    featureCardRefs.current.forEach((card, index) => {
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
            delay: index * 0.1,
            ease: "power3.out",
            scrollTrigger: {
              trigger: card,
              start: "top 80%",
              toggleActions: "play none none reverse"
            }
          }
        );

        // Animate icons with bounce effect
        const icon = card.querySelector('svg');
        if (icon) {
          gsap.fromTo(icon,
            {
              scale: 0,
              rotation: -180
            },
            {
              scale: 1,
              rotation: 0,
              duration: 0.8,
              ease: "back.out(1.7)",
              scrollTrigger: {
                trigger: card,
                start: "top 80%",
                toggleActions: "play none none reverse"
              }
            }
          );
        }
      }
    });

    // Cleanup function
    return () => {
      ScrollTrigger.getAll().forEach(trigger => trigger.kill());
    };
  }, []);

  // Function to add ref to each feature card
  const addFeatureCardRef = (el: HTMLDivElement | null, index: number) => {
    featureCardRefs.current[index] = el;
  };

  return (
    <div className="min-h-screen bg-hero-gradient">
      <Navbar />
      
      <div className="container mx-auto px-4 py-20 pt-32">
        <div ref={heroRef} className="text-center max-w-4xl mx-auto mb-16">
          <h1 className="text-5xl md:text-6xl font-bold text-white mb-6">
            Powerful 
            <span className="text-gradient bg-gradient-to-r from-design-purple to-design-gold bg-clip-text text-transparent">
              {" "}Features
            </span>
          </h1>
          <p className="text-xl text-white/80 leading-relaxed">
            Discover the cutting-edge features that make Pavo the most advanced 
            interior design platform available.
          </p>
        </div>

        <div ref={featuresGridRef} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <div
              key={index}
              ref={(el) => addFeatureCardRef(el, index)}
              className="glass-effect rounded-2xl p-8 text-center hover:transform hover:scale-105 transition-all duration-300"
            >
              <feature.icon className="w-12 h-12 mx-auto mb-4 text-design-gold" />
              <h3 className="text-xl font-semibold text-white mb-4">{feature.title}</h3>
              <p className="text-white/70 leading-relaxed">{feature.description}</p>
            </div>
          ))}
        </div>

        {/* CTA Section */}
        <div ref={ctaRef} className="text-center mt-16">
          <div className="glass-effect rounded-2xl p-12 max-w-2xl mx-auto">
            <h2 className="text-3xl font-bold text-white mb-6">Ready to Experience AI Design?</h2>
            <p className="text-white/80 mb-8">
              Join thousands of users who have already transformed their spaces with our AI-powered platform.
            </p>
            <button className="bg-gradient-to-r from-design-purple to-design-gold hover:from-design-purple/90 hover:to-design-gold/90 text-white px-8 py-4 rounded-2xl font-semibold transition-all duration-300 transform hover:scale-105">
              Start Designing Now
            </button>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default Features;
