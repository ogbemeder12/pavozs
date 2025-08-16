
import { Target, Users, Lightbulb, Award } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

// Register ScrollTrigger plugin
gsap.registerPlugin(ScrollTrigger);

const About = () => {
  const heroRef = useRef<HTMLDivElement>(null);
  const missionVisionRef = useRef<HTMLDivElement>(null);
  const valuesRef = useRef<HTMLDivElement>(null);
  const storyRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);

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

    // Mission & Vision cards animation
    gsap.fromTo(missionVisionRef.current,
      {
        opacity: 0,
        y: 60,
        scale: 0.9
      },
      {
        opacity: 1,
        y: 0,
        scale: 1,
        duration: 1,
        delay: 0.3,
        ease: "power3.out",
        scrollTrigger: {
          trigger: missionVisionRef.current,
          start: "top 85%",
          toggleActions: "play none none reverse"
        }
      }
    );

    // Values section animation
    gsap.fromTo(valuesRef.current,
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
          trigger: valuesRef.current,
          start: "top 85%",
          toggleActions: "play none none reverse"
        }
      }
    );

    // Story section animation
    gsap.fromTo(storyRef.current,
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
          trigger: storyRef.current,
          start: "top 85%",
          toggleActions: "play none none reverse"
        }
      }
    );

    // Animate individual cards with stagger effect
    cardRefs.current.forEach((card, index) => {
      if (card) {
        gsap.fromTo(card,
          {
            opacity: 0,
            y: 40,
            scale: 0.9,
            rotationY: 10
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

  // Function to add ref to each card
  const addCardRef = (el: HTMLDivElement | null, index: number) => {
    cardRefs.current[index] = el;
  };

  return (
    <div className="min-h-screen bg-hero-gradient">
      <Navbar />
      
      <div className="container mx-auto px-4 py-20 pt-32">
        {/* Hero Section */}
        <div ref={heroRef} className="text-center max-w-4xl mx-auto mb-16">
          <h1 className="text-5xl md:text-6xl font-bold text-white mb-6">
            About 
            <span className="text-gradient bg-gradient-to-r from-design-purple to-design-gold bg-clip-text text-transparent">
              {" "}Pavo
            </span>
          </h1>
          <p className="text-xl text-white/80 leading-relaxed">
            We're revolutionizing interior design with the power of artificial intelligence, 
            making beautiful, personalized spaces accessible to everyone.
          </p>
        </div>

        {/* Mission & Vision */}
        <div ref={missionVisionRef} className="grid grid-cols-1 md:grid-cols-2 gap-12 mb-20">
          <div ref={(el) => addCardRef(el, 0)} className="glass-effect rounded-2xl p-8">
            <Target className="w-12 h-12 text-design-gold mb-4" />
            <h2 className="text-2xl font-bold text-white mb-4">Our Mission</h2>
            <p className="text-white/80 leading-relaxed">
              To democratize interior design by harnessing AI technology, enabling anyone to transform 
              their living space into a beautiful, functional environment that reflects their personal style.
            </p>
          </div>

          <div ref={(el) => addCardRef(el, 1)} className="glass-effect rounded-2xl p-8">
            <Lightbulb className="w-12 h-12 text-design-purple mb-4" />
            <h2 className="text-2xl font-bold text-white mb-4">Our Vision</h2>
            <p className="text-white/80 leading-relaxed">
              A world where everyone has access to professional-quality interior design, where creativity 
              meets technology to create spaces that inspire and enhance daily life.
            </p>
          </div>
        </div>

        {/* Values */}
        <div ref={valuesRef} className="text-center mb-16">
          <h2 className="text-4xl font-bold text-white mb-12">Our Values</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div ref={(el) => addCardRef(el, 2)} className="glass-effect rounded-2xl p-6 text-center">
              <Users className="w-10 h-10 mx-auto mb-4 text-design-gold" />
              <h3 className="text-xl font-semibold text-white mb-3">Accessibility</h3>
              <p className="text-white/70">Making professional design accessible to everyone, regardless of budget or experience.</p>
            </div>
            
            <div ref={(el) => addCardRef(el, 3)} className="glass-effect rounded-2xl p-6 text-center">
              <Award className="w-10 h-10 mx-auto mb-4 text-design-purple" />
              <h3 className="text-xl font-semibold text-white mb-3">Quality</h3>
              <p className="text-white/70">Delivering high-quality, professional results that exceed expectations every time.</p>
            </div>
            
            <div ref={(el) => addCardRef(el, 4)} className="glass-effect rounded-2xl p-6 text-center">
              <Lightbulb className="w-10 h-10 mx-auto mb-4 text-design-gold" />
              <h3 className="text-xl font-semibold text-white mb-3">Innovation</h3>
              <p className="text-white/70">Continuously pushing the boundaries of what's possible with AI and design.</p>
            </div>
          </div>
        </div>

        {/* Story */}
        <div ref={storyRef} className="glass-effect rounded-2xl p-12 text-center">
          <h2 className="text-3xl font-bold text-white mb-6">Our Story</h2>
          <p className="text-white/80 leading-relaxed max-w-3xl mx-auto">
            Founded by a team of design enthusiasts and AI experts, Pavo was born from the frustration 
            of expensive design consultations and lengthy renovation processes. We believed there had to be a 
            better way to help people visualize and create their dream spaces. Today, our AI-powered platform 
            has helped thousands of users transform their homes with personalized design solutions that are 
            both beautiful and achievable.
          </p>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default About;
