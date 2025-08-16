
import { Upload, Camera, Wand2, Sparkles, Star, Zap, Heart, Palette } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';
import Navbar from './Navbar';
import Footer from './Footer';

const Hero = () => {
  const navigate = useNavigate();
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [isMobile, setIsMobile] = useState(false);
  const [isTablet, setIsTablet] = useState(false);

  // Refs for all animated elements
  const logoRef = useRef<HTMLDivElement>(null);
  const headlineRef = useRef<HTMLHeadingElement>(null);
  const descriptionRef = useRef<HTMLParagraphElement>(null);
  const featuresRef = useRef<HTMLDivElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);
  const featureCardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const pavoLogoRef = useRef<HTMLSpanElement>(null);
  const pavoHeadlineRef = useRef<HTMLSpanElement>(null);
  const subtitleRef = useRef<HTMLSpanElement>(null);
  const descriptionTextRef = useRef<HTMLSpanElement>(null);
  const featureTitleRefs = useRef<(HTMLHeadingElement | null)[]>([]);
  const featureDescRefs = useRef<(HTMLParagraphElement | null)[]>([]);
  const ctaButtonRef = useRef<HTMLButtonElement>(null);
  const ctaSubtextRef = useRef<HTMLParagraphElement>(null);
  const backgroundRef = useRef<HTMLDivElement>(null);

  // Responsive breakpoint detection
  useEffect(() => {
    const checkScreenSize = () => {
      const width = window.innerWidth;
      setIsMobile(width < 768);
      setIsTablet(width >= 768 && width < 1024);
    };

    checkScreenSize();
    window.addEventListener('resize', checkScreenSize);

    return () => window.removeEventListener('resize', checkScreenSize);
  }, []);

  // Mouse move handler for parallax effects (desktop only)
  const handleMouseMove = (e: React.MouseEvent) => {
    if (isMobile) return; // Disable on mobile for performance

    const { clientX, clientY } = e;
    const { innerWidth, innerHeight } = window;
    setMousePosition({
      x: (clientX - innerWidth / 2) / innerWidth,
      y: (clientY - innerHeight / 2) / innerHeight
    });
  };

  useEffect(() => {
    // Master timeline for orchestrated animations
    const masterTl = gsap.timeline();

    // Responsive animation adjustments
    const animationScale = isMobile ? 0.7 : isTablet ? 0.85 : 1;
    const animationDelay = isMobile ? 0.3 : isTablet ? 0.2 : 0.1;

    // Cosmic background animation
    if (backgroundRef.current) {
      gsap.set(backgroundRef.current, { opacity: 0 });
      gsap.to(backgroundRef.current, {
        opacity: isMobile ? 0.8 : 1, // Reduce opacity on mobile for performance
        duration: 2,
        ease: "power2.out"
      });
    }

    // Logo section with cosmic entrance
    masterTl.add(() => {
      if (logoRef.current) {
        gsap.fromTo(logoRef.current,
          {
            opacity: 0,
            scale: 0,
            rotation: isMobile ? -90 : -180, // Reduce rotation on mobile
            y: isMobile ? -50 : -100
          },
          {
            opacity: 1,
            scale: 1,
            rotation: 0,
            y: 0,
            duration: isMobile ? 1.2 : 1.5,
            ease: "elastic.out(1, 0.5)"
          }
        );
      }
    }, 0);

    // Pavo logo text with stellar animation
    masterTl.add(() => {
      if (pavoLogoRef.current) {
        // Initial entrance
        gsap.fromTo(pavoLogoRef.current,
          {
            opacity: 0,
            scale: 0.5,
            y: isMobile ? 30 : 50,
            rotation: isMobile ? 8 : 15
          },
          {
            opacity: 1,
            scale: 1,
            y: 0,
            rotation: 0,
            duration: isMobile ? 1 : 1.2,
            ease: "back.out(1.7)"
          }
        );

        // Continuous floating with cosmic motion (reduced on mobile)
        if (!isMobile) {
          gsap.to(pavoLogoRef.current, {
            y: -12,
            x: 3,
            rotation: 2,
            duration: 4,
            ease: "power2.inOut",
            yoyo: true,
            repeat: -1
          });
        } else {
          // Simpler floating on mobile
          gsap.to(pavoLogoRef.current, {
            y: -6,
            duration: 3,
            ease: "power2.inOut",
            yoyo: true,
            repeat: -1
          });
        }

        // Stellar glow effect
        gsap.to(pavoLogoRef.current, {
          textShadow: "0 0 25px rgba(255, 215, 0, 1), 0 0 50px rgba(255, 215, 0, 0.6), 0 0 75px rgba(255, 215, 0, 0.3)",
          duration: 2.5,
          ease: "power2.inOut",
          yoyo: true,
          repeat: -1
        });
      }
    }, 0.3);

    // Subtitle animation with typewriter effect
    masterTl.add(() => {
      if (subtitleRef.current) {
        const text = subtitleRef.current.textContent || '';
        subtitleRef.current.innerHTML = '';

        text.split('').forEach((char, index) => {
          const span = document.createElement('span');
          span.textContent = char;
          span.style.opacity = '0';
          span.style.transform = 'translateY(20px) scale(0.8)';
          span.style.display = 'inline-block';
          subtitleRef.current?.appendChild(span);
        });

        const chars = subtitleRef.current.querySelectorAll('span');
        chars.forEach((char, index) => {
          gsap.to(char, {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.4,
            delay: 1.2 + index * (isMobile ? 0.05 : 0.03), // Faster on mobile
            ease: "power3.out"
          });
        });
      }
    }, 0.8);

    // Main headline with cosmic reveal
    masterTl.add(() => {
      if (headlineRef.current) {
        gsap.fromTo(headlineRef.current,
          {
            opacity: 0,
            y: isMobile ? 40 : 80,
            scale: 0.8,
            rotationX: isMobile ? 20 : 45
          },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            rotationX: 0,
            duration: isMobile ? 1.2 : 1.5,
            delay: 0.5,
            ease: "power3.out"
          }
        );
      }
    }, 1.2);

    // Pavo headline with stellar character reveal
    masterTl.add(() => {
      if (pavoHeadlineRef.current) {
        const text = pavoHeadlineRef.current.textContent || '';
        pavoHeadlineRef.current.innerHTML = '';

        text.split('').forEach((char, index) => {
          const span = document.createElement('span');
          span.textContent = char;
          span.style.opacity = '0';
          span.style.transform = 'translateY(30px) scale(0.5) rotateY(90deg)';
          span.style.display = 'inline-block';
          span.style.transformOrigin = 'center';
          pavoHeadlineRef.current?.appendChild(span);
        });

        const chars = pavoHeadlineRef.current.querySelectorAll('span');
        chars.forEach((char, index) => {
          gsap.to(char, {
            opacity: 1,
            y: 0,
            scale: 1,
            rotationY: 0,
            duration: isMobile ? 0.6 : 0.8,
            delay: 2 + index * (isMobile ? 0.1 : 0.15), // Faster on mobile
            ease: "back.out(1.7)"
          });
        });

        // Cosmic shimmer after characters appear
        gsap.to(pavoHeadlineRef.current, {
          background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.4), transparent)",
          backgroundSize: "200% 100%",
          backgroundPosition: "-200% 0",
          duration: 3,
          delay: 3.5,
          ease: "power2.inOut"
        });

        // Continuous cosmic floating (reduced on mobile)
        if (!isMobile) {
          gsap.to(pavoHeadlineRef.current, {
            y: -8,
            x: 2,
            rotation: 1,
            duration: 5,
            ease: "power2.inOut",
            yoyo: true,
            repeat: -1
          });
        } else {
          gsap.to(pavoHeadlineRef.current, {
            y: -4,
            duration: 4,
            ease: "power2.inOut",
            yoyo: true,
            repeat: -1
          });
        }

        // Stellar color cycling
        gsap.to(pavoHeadlineRef.current, {
          color: "hsl(0, 100%, 75%)",
          duration: 0,
          delay: 3.2
        });

        gsap.to(pavoHeadlineRef.current, {
          color: "hsl(60, 100%, 75%)",
          duration: 3,
          delay: 3.2,
          ease: "power2.inOut",
          yoyo: true,
          repeat: -1
        });
      }
    }, 1.5);

    // Transform text animation
    masterTl.add(() => {
      const transformText = headlineRef.current?.querySelector('.transform-text');
      if (transformText) {
        gsap.fromTo(transformText,
          {
            opacity: 0,
            y: isMobile ? 20 : 40,
            scale: 0.9,
            rotationX: isMobile ? 8 : 15
          },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            rotationX: 0,
            duration: isMobile ? 1 : 1.2,
            delay: 0.3,
            ease: "power3.out"
          }
        );
      }
    }, 2.5);

    // Description with cosmic typewriter
    masterTl.add(() => {
      if (descriptionRef.current) {
        gsap.fromTo(descriptionRef.current,
          {
            opacity: 0,
            y: isMobile ? 30 : 60,
            scale: 0.9
          },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: isMobile ? 0.8 : 1,
            delay: 0.2,
            ease: "power2.out"
          }
        );
      }
    }, 2.8);

    // Description text character animation
    masterTl.add(() => {
      if (descriptionTextRef.current) {
        const text = descriptionTextRef.current.textContent || '';
        descriptionTextRef.current.innerHTML = '';

        text.split('').forEach((char, index) => {
          const span = document.createElement('span');
          // Handle spaces properly
          if (char === ' ') {
            span.innerHTML = '&nbsp;'; // Use non-breaking space
            span.style.whiteSpace = 'pre'; // Preserve whitespace
          } else {
            span.textContent = char;
          }
          span.style.opacity = '0';
          span.style.transform = 'translateY(15px) scale(0.8)';
          span.style.display = 'inline-block';
          descriptionTextRef.current?.appendChild(span);
        });

        const chars = descriptionTextRef.current.querySelectorAll('span');
        chars.forEach((char, index) => {
          gsap.to(char, {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.3,
            delay: 3.2 + index * (isMobile ? 0.015 : 0.02), // Faster on mobile
            ease: "power2.out"
          });
        });
      }
    }, 3);

    // Features section with stellar entrance
    masterTl.add(() => {
      if (featuresRef.current) {
        gsap.fromTo(featuresRef.current,
          {
            opacity: 0,
            y: isMobile ? 50 : 100,
            scale: 0.8,
            rotationY: isMobile ? 10 : 20
          },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            rotationY: 0,
            duration: isMobile ? 1.1 : 1.3,
            delay: 0.3,
            ease: "power3.out"
          }
        );
      }
    }, 3.5);

    // Individual feature cards with cosmic stagger
    masterTl.add(() => {
      featureCardRefs.current.forEach((card, index) => {
        if (card) {
          gsap.fromTo(card,
            {
              opacity: 0,
              y: isMobile ? 40 : 60,
              scale: 0.6,
              rotationY: isMobile ? 15 : 25,
              rotationX: isMobile ? 8 : 15
            },
            {
              opacity: 1,
              y: 0,
              scale: 1,
              rotationY: 0,
              rotationX: 0,
              duration: isMobile ? 0.8 : 1,
              delay: 4 + index * (isMobile ? 0.15 : 0.2),
              ease: "power3.out"
            }
          );

          // Animate icons with stellar bounce
          const icon = card.querySelector('svg');
          if (icon) {
            gsap.fromTo(icon,
              {
                scale: 0,
                rotation: -180,
                y: 20
              },
              {
                scale: 1,
                rotation: 0,
                y: 0,
                duration: isMobile ? 0.8 : 1,
                delay: 4.2 + index * (isMobile ? 0.15 : 0.2),
                ease: "back.out(1.7)"
              }
            );

            // Continuous icon floating (reduced on mobile)
            if (!isMobile) {
              gsap.to(icon, {
                y: -5,
                rotation: 5,
                duration: 3,
                ease: "power2.inOut",
                yoyo: true,
                repeat: -1,
                delay: 5.5 + index * 0.2
              });
            }
          }
        }
      });
    }, 4);

    // Feature titles and descriptions with cosmic reveal
    masterTl.add(() => {
      featureTitleRefs.current.forEach((title, index) => {
        if (title) {
          gsap.fromTo(title,
            {
              opacity: 0,
              y: isMobile ? 15 : 20,
              scale: 0.8
            },
            {
              opacity: 1,
              y: 0,
              scale: 1,
              duration: isMobile ? 0.6 : 0.8,
              delay: 4.5 + index * (isMobile ? 0.15 : 0.2),
              ease: "power2.out"
            }
          );
        }
      });

      featureDescRefs.current.forEach((desc, index) => {
        if (desc) {
          gsap.fromTo(desc,
            {
              opacity: 0,
              y: isMobile ? 12 : 15,
              scale: 0.9
            },
            {
              opacity: 1,
              y: 0,
              scale: 1,
              duration: isMobile ? 0.5 : 0.6,
              delay: 4.8 + index * (isMobile ? 0.15 : 0.2),
              ease: "power2.out"
            }
          );
        }
      });
    }, 4.5);

    // CTA section with cosmic entrance
    masterTl.add(() => {
      if (ctaRef.current) {
        gsap.fromTo(ctaRef.current,
          {
            opacity: 0,
            y: isMobile ? 50 : 80,
            scale: 0.8,
            rotationY: isMobile ? 8 : 15
          },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            rotationY: 0,
            duration: isMobile ? 1 : 1.2,
            delay: 0.3,
            ease: "power3.out"
          }
        );
      }
    }, 5.2);

    // CTA button with stellar animation
    masterTl.add(() => {
      if (ctaButtonRef.current) {
        gsap.fromTo(ctaButtonRef.current,
          {
            opacity: 0,
            y: isMobile ? 30 : 50,
            scale: 0.7,
            rotation: isMobile ? -3 : -5
          },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            rotation: 0,
            duration: isMobile ? 0.8 : 1,
            delay: 0.2,
            ease: "back.out(1.7)"
          }
        );

        // Continuous button floating (reduced on mobile)
        if (!isMobile) {
          gsap.to(ctaButtonRef.current, {
            y: -3,
            duration: 2.5,
            ease: "power2.inOut",
            yoyo: true,
            repeat: -1,
            delay: 6.5
          });
        }
      }
    }, 5.5);

    // CTA subtext with cosmic reveal
    masterTl.add(() => {
      if (ctaSubtextRef.current) {
        gsap.fromTo(ctaSubtextRef.current,
          {
            opacity: 0,
            y: isMobile ? 20 : 30,
            scale: 0.9
          },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: isMobile ? 0.6 : 0.8,
            delay: 0.3,
            ease: "power2.out"
          }
        );
      }
    }, 5.8);

    // Background cosmic elements animation (reduced on mobile)
    masterTl.add(() => {
      const bgElements = document.querySelectorAll('.cosmic-element');
      bgElements.forEach((element, index) => {
        gsap.fromTo(element,
          {
            opacity: 0,
            scale: 0.3,
            rotation: Math.random() * 360
          },
          {
            opacity: isMobile ? 0.6 : 1,
            scale: isMobile ? 0.8 : 1,
            rotation: 0,
            duration: isMobile ? 2 : 2.5,
            delay: index * (isMobile ? 0.2 : 0.3),
            ease: "power2.out"
          }
        );
      });
    }, 0.5);

    // Floating particles animation (reduced on mobile)
    masterTl.add(() => {
      const particles = document.querySelectorAll('.floating-particle');
      particles.forEach((particle, index) => {
        gsap.set(particle, { opacity: 0, scale: 0 });
        gsap.to(particle, {
          opacity: isMobile ? 0.7 : 1,
          scale: isMobile ? 0.8 : 1,
          duration: isMobile ? 0.8 : 1,
          delay: 1 + index * (isMobile ? 0.08 : 0.1),
          ease: "power2.out"
        });
      });
    }, 1);

    // Cosmic wave animation (reduced on mobile)
    masterTl.add(() => {
      const waves = document.querySelectorAll('.cosmic-wave');
      waves.forEach((wave, index) => {
        gsap.to(wave, {
          y: isMobile ? -10 : -20,
          opacity: isMobile ? 0.2 : 0.3,
          duration: isMobile ? 3 : 4,
          delay: index * (isMobile ? 0.3 : 0.5),
          ease: "power2.inOut",
          yoyo: true,
          repeat: -1
        });
      });
    }, 2);

    return () => {
      masterTl.kill();
    };
  }, [isMobile, isTablet]);

  // Function to add refs to feature elements
  const addFeatureRefs = (el: HTMLDivElement | null, index: number) => {
    featureCardRefs.current[index] = el;
  };

  const addFeatureTitleRef = (el: HTMLHeadingElement | null, index: number) => {
    featureTitleRefs.current[index] = el;
  };

  const addFeatureDescRef = (el: HTMLParagraphElement | null, index: number) => {
    featureDescRefs.current[index] = el;
  };

  // Enhanced mouse interaction effects for Pavo text
  const handlePavoMouseEnter = (element: HTMLElement) => {
    gsap.to(element, {
      scale: 1.15,
      duration: 0.4,
      ease: "power2.out"
    });

    // Create cosmic burst effect
    gsap.to(element, {
      textShadow: "0 0 40px rgba(255, 215, 0, 1), 0 0 80px rgba(255, 215, 0, 0.8), 0 0 120px rgba(255, 215, 0, 0.4)",
      duration: 0.4,
      ease: "power2.out"
    });

    // Add cosmic particles
    for (let i = 0; i < 8; i++) {
      const particle = document.createElement('div');
      particle.className = 'cosmic-burst-particle';
      particle.style.cssText = `
        position: absolute;
        width: 4px;
        height: 4px;
        background: radial-gradient(circle, rgba(255, 215, 0, 1) 0%, transparent 70%);
        border-radius: 50%;
        pointer-events: none;
        left: 50%;
        top: 50%;
        transform: translate(-50%, -50%);
      `;

      element.appendChild(particle);

      gsap.to(particle, {
        x: (Math.random() - 0.5) * 100,
        y: (Math.random() - 0.5) * 100,
        opacity: 0,
        scale: 0,
        duration: 1,
        ease: "power2.out",
        onComplete: () => particle.remove()
      });
    }
  };

  const handlePavoMouseLeave = (element: HTMLElement) => {
    gsap.to(element, {
      scale: 1,
      duration: 0.4,
      ease: "power2.out"
    });

    gsap.to(element, {
      textShadow: "0 0 20px rgba(255, 215, 0, 0.4)",
      duration: 0.4,
      ease: "power2.out"
    });
  };

  const handlePavoClick = (element: HTMLElement) => {
    // Create cosmic ripple effect
    gsap.to(element, {
      scale: 1.3,
      duration: 0.15,
      ease: "power2.out",
      yoyo: true,
      repeat: 1
    });

    // Add stellar rotation
    gsap.to(element, {
      rotation: 10,
      duration: 0.3,
      ease: "power2.out",
      yoyo: true,
      repeat: 1
    });

    // Create cosmic shockwave
    const shockwave = document.createElement('div');
    shockwave.className = 'cosmic-shockwave';
    shockwave.style.cssText = `
      position: absolute;
      width: 100px;
      height: 100px;
      border: 2px solid rgba(255, 215, 0, 0.8);
      border-radius: 50%;
      left: 50%;
      top: 50%;
      transform: translate(-50%, -50%);
      pointer-events: none;
    `;

    element.appendChild(shockwave);

    gsap.to(shockwave, {
      scale: 3,
      opacity: 0,
      duration: 0.8,
      ease: "power2.out",
      onComplete: () => shockwave.remove()
    });
  };

  return (
    <div
      className="min-h-screen bg-hero-gradient relative overflow-hidden"
      onMouseMove={handleMouseMove}
    >
      <style>{`
        @keyframes neon-glow {
          0%, 100% { 
            text-shadow: 
              0 0 5px rgba(255, 215, 0, 0.8),
              0 0 10px rgba(255, 215, 0, 0.6),
              0 0 15px rgba(255, 215, 0, 0.4),
              0 0 20px rgba(255, 215, 0, 0.2);
          }
          50% { 
            text-shadow: 
              0 0 10px rgba(255, 215, 0, 1),
              0 0 20px rgba(255, 215, 0, 0.8),
              0 0 30px rgba(255, 215, 0, 0.6),
              0 0 40px rgba(255, 215, 0, 0.4);
          }
        }
        
        @keyframes rainbow-shimmer {
          0% { filter: hue-rotate(0deg) brightness(1.3) saturate(1.6); }
          25% { filter: hue-rotate(90deg) brightness(1.4) saturate(1.7); }
          50% { filter: hue-rotate(180deg) brightness(1.5) saturate(1.8); }
          75% { filter: hue-rotate(270deg) brightness(1.4) saturate(1.7); }
          100% { filter: hue-rotate(360deg) brightness(1.3) saturate(1.6); }
        }
        
        @keyframes floating-particles {
          0% { transform: translateY(0px) rotate(0deg) scale(0.5); opacity: 0; }
          25% { transform: translateY(-30px) rotate(90deg) scale(1); opacity: 1; }
          50% { transform: translateY(-60px) rotate(180deg) scale(1.3); opacity: 0.8; }
          75% { transform: translateY(-90px) rotate(270deg) scale(1); opacity: 0.4; }
          100% { transform: translateY(-120px) rotate(360deg) scale(0.5); opacity: 0; }
        }
        
        @keyframes sparkle {
          0%, 100% { opacity: 0; transform: scale(0) rotate(0deg); }
          50% { opacity: 1; transform: scale(1) rotate(180deg); }
        }
        
        @keyframes cosmic-float {
          0%, 100% { transform: translateY(0px) translateX(0px) rotate(0deg); }
          25% { transform: translateY(-20px) translateX(10px) rotate(5deg); }
          50% { transform: translateY(-40px) translateX(-5px) rotate(10deg); }
          75% { transform: translateY(-20px) translateX(-10px) rotate(5deg); }
        }
        
        @keyframes stellar-pulse {
          0%, 100% { transform: scale(1) opacity: 0.6; }
          50% { transform: scale(1.2) opacity: 1; }
        }
        
        @keyframes cosmic-wave {
          0% { transform: translateY(0px) scaleX(1); opacity: 0.8; }
          50% { transform: translateY(-15px) scaleX(1.1); opacity: 0.4; }
          100% { transform: translateY(-30px) scaleX(1); opacity: 0; }
        }
        
        .pavo-glow {
          animation: neon-glow 3s ease-in-out infinite;
          transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
        }
        
        .pavo-rainbow {
          animation: rainbow-shimmer 4s linear infinite;
          transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
        }
        
        .pavo-particle {
          position: absolute;
          width: 4px;
          height: 4px;
          background: radial-gradient(circle, rgba(255, 215, 0, 0.8) 0%, transparent 70%);
          border-radius: 50%;
          pointer-events: none;
          animation: floating-particles 4s ease-out infinite;
        }
        
        .pavo-sparkle {
          position: absolute;
          width: 6px;
          height: 6px;
          background: radial-gradient(circle, rgba(255, 215, 0, 1) 0%, transparent 70%);
          border-radius: 50%;
          pointer-events: none;
          animation: sparkle 2.5s ease-in-out infinite;
        }
        
        .pavo-text-interactive {
          cursor: pointer;
          user-select: none;
          transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
        }
        
        .pavo-text-interactive:hover {
          transform: scale(1.05);
          filter: brightness(1.3);
        }
        
        .cosmic-element {
          animation: cosmic-float 8s ease-in-out infinite;
        }
        
        .floating-particle {
          animation: floating-particles 6s ease-out infinite;
        }
        
        .stellar-pulse {
          animation: stellar-pulse 3s ease-in-out infinite;
        }
        
        .cosmic-wave {
          animation: cosmic-wave 4s ease-in-out infinite;
        }
        
        .cosmic-burst-particle {
          position: absolute;
          pointer-events: none;
        }
        
        .cosmic-shockwave {
          position: absolute;
          pointer-events: none;
        }
        
        .glass-effect {
          background: rgba(255, 255, 255, 0.1);
          backdrop-filter: blur(20px);
          border: 1px solid rgba(255, 255, 255, 0.2);
          box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
        }
        
        .glow-box {
          box-shadow: 0 0 30px rgba(147, 51, 234, 0.5), 0 0 60px rgba(255, 215, 0, 0.3);
        }
        
        .animate-glow {
          animation: neon-glow 2s ease-in-out infinite;
        }
      `}</style>

      {/* Cosmic Animated Background */}
      <div ref={backgroundRef} className="absolute inset-0">
        {/* Cosmic orbs */}
        <div className="absolute top-10 sm:top-20 left-5 sm:left-10 w-40 h-40 sm:w-60 sm:h-60 md:w-80 md:h-80 bg-design-purple/15 rounded-full blur-2xl sm:blur-3xl cosmic-element"
          style={{ animationDelay: '0s' }}></div>
        <div className="absolute bottom-10 sm:bottom-20 right-5 sm:right-10 w-48 h-48 sm:w-72 sm:h-72 md:w-96 md:h-96 bg-design-gold/12 rounded-full blur-2xl sm:blur-3xl cosmic-element"
          style={{ animationDelay: '1s' }}></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-36 h-36 sm:w-56 sm:h-56 md:w-72 md:h-72 bg-white/8 rounded-full blur-xl sm:blur-2xl cosmic-element"
          style={{ animationDelay: '2s' }}></div>
        <div className="absolute top-1/3 right-2 sm:right-1/4 w-32 h-32 sm:w-48 sm:h-48 md:w-64 md:h-64 bg-design-purple/10 rounded-full blur-xl sm:blur-2xl cosmic-element"
          style={{ animationDelay: '3s' }}></div>

        {/* Floating particles */}
        <div className="absolute top-1/4 left-1/3 w-1.5 h-1.5 sm:w-2 sm:h-2 bg-design-gold/60 rounded-full floating-particle"
          style={{ animationDelay: '0s' }}></div>
        <div className="absolute top-3/4 right-1/4 w-1 h-1 sm:w-1.5 sm:h-1.5 bg-design-purple/60 rounded-full floating-particle"
          style={{ animationDelay: '1s' }}></div>
        <div className="absolute top-1/2 left-1/6 w-0.5 h-0.5 sm:w-1 sm:h-1 bg-white/60 rounded-full floating-particle"
          style={{ animationDelay: '2s' }}></div>
        <div className="absolute bottom-1/3 right-1/3 w-2 h-2 sm:w-2.5 sm:h-2.5 bg-design-gold/60 rounded-full floating-particle"
          style={{ animationDelay: '3s' }}></div>
        <div className="absolute top-1/6 right-1/2 w-1 h-1 sm:w-1.5 sm:h-1.5 bg-design-purple/60 rounded-full floating-particle"
          style={{ animationDelay: '4s' }}></div>

        {/* Cosmic waves */}
        <div className="absolute top-0 left-0 w-full h-16 sm:h-24 md:h-32 bg-gradient-to-b from-design-purple/20 to-transparent cosmic-wave"
          style={{ animationDelay: '0s' }}></div>
        <div className="absolute bottom-0 left-0 w-full h-16 sm:h-24 md:h-32 bg-gradient-to-t from-design-gold/20 to-transparent cosmic-wave"
          style={{ animationDelay: '1s' }}></div>

        {/* Stellar elements */}
        <div className="absolute top-1/4 left-1/6 w-2 h-2 sm:w-3 sm:h-3 bg-design-gold/80 rounded-full stellar-pulse"
          style={{ animationDelay: '0s' }}></div>
        <div className="absolute top-3/4 right-1/6 w-1.5 h-1.5 sm:w-2 sm:h-2 bg-design-purple/80 rounded-full stellar-pulse"
          style={{ animationDelay: '1s' }}></div>
        <div className="absolute top-1/2 left-1/12 w-2 h-2 sm:w-2.5 sm:h-2.5 bg-white/60 rounded-full stellar-pulse"
          style={{ animationDelay: '2s' }}></div>
      </div>

      <Navbar />

      <div className="relative z-10 container mx-auto px-4 sm:px-6 lg:px-8 pt-20 sm:pt-24 md:pt-28 lg:pt-32 pb-12 sm:pb-16 lg:pb-20">
        <div className="text-center max-w-4xl mx-auto w-full">
          {/* Logo section */}
          <div ref={logoRef} className="flex flex-col sm:flex-row pt-12 items-center justify-center gap-3 mb-6 sm:mb-8 px-4 sm:px-6 lg:px-8">
            <span className="text-design-gold font-semibold text-lg sm:text-xl text-center sm:text-left">
              <span
                ref={pavoLogoRef}
                className="text-2xl sm:text-3xl font-bold text-white pavo-glow pavo-text-interactive select-none"
                style={{
                  filter: "drop-shadow(0 0 12px rgba(255, 215, 0, 0.4))"
                }}
                onMouseEnter={(e) => handlePavoMouseEnter(e.currentTarget)}
                onMouseLeave={(e) => handlePavoMouseLeave(e.currentTarget)}
                onClick={(e) => handlePavoClick(e.currentTarget)}
                onTouchStart={(e) => handlePavoClick(e.currentTarget)}
              >
                Pavo
              </span>
              <span ref={subtitleRef} className="text-design-gold block sm:inline"> - AI-Powered Interior Design</span>
            </span>
          </div>

          {/* Main headline */}
          <h1 ref={headlineRef} className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl xl:text-8xl font-bold text-white mb-6 sm:mb-8 lg:mb-10 leading-tight px-4 sm:px-6 lg:px-8">
            <span
              ref={pavoHeadlineRef}
              className="text-gradient bg-gradient-to-r from-design-purple to-design-gold bg-clip-text text-transparent pavo-rainbow pavo-text-interactive relative inline-block select-none"
              style={{
                filter: "drop-shadow(0 0 20px rgba(147, 51, 234, 0.7))",
                textShadow: "0 0 25px rgba(255, 215, 0, 0.5)"
              }}
              onMouseEnter={(e) => handlePavoMouseEnter(e.currentTarget)}
              onMouseLeave={(e) => handlePavoMouseLeave(e.currentTarget)}
              onClick={(e) => handlePavoClick(e.currentTarget)}
              onTouchStart={(e) => handlePavoClick(e.currentTarget)}
            >
              Pavo
              {/* Enhanced floating particles around Pavo text */}
              <div className="absolute -top-2 sm:-top-3 -left-2 sm:-left-3 w-2 h-2 sm:w-3 sm:h-3 pavo-particle" style={{ animationDelay: '0s' }}></div>
              <div className="absolute -top-1 sm:-top-2 -right-1 sm:-right-2 w-1.5 h-1.5 sm:w-2 sm:h-2 pavo-particle" style={{ animationDelay: '0.5s' }}></div>
              <div className="absolute -bottom-1 sm:-bottom-2 -left-1 sm:-left-2 w-2 h-2 sm:w-2.5 sm:h-2.5 pavo-particle" style={{ animationDelay: '1s' }}></div>
              <div className="absolute -bottom-2 sm:-bottom-3 -right-1 sm:-right-3 w-2 h-2 sm:w-3 sm:h-3 pavo-particle" style={{ animationDelay: '1.5s' }}></div>
              <div className="absolute top-1/2 -left-2 sm:-left-4 w-1 h-1 sm:w-1.5 sm:h-1.5 pavo-particle" style={{ animationDelay: '2s' }}></div>
              <div className="absolute top-1/2 -right-2 sm:-right-4 w-1.5 h-1.5 sm:w-2 sm:h-2 pavo-particle" style={{ animationDelay: '2.5s' }}></div>

              {/* Enhanced sparkles */}
              <div className="absolute top-0 left-1/2 transform -translate-x-1/2 w-2.5 h-2.5 sm:w-4 sm:h-4 pavo-sparkle" style={{ animationDelay: '0.3s' }}></div>
              <div className="absolute bottom-0 right-0 w-2 h-2 sm:w-3 sm:h-3 pavo-sparkle" style={{ animationDelay: '0.8s' }}></div>
              <div className="absolute top-1/2 -right-1 sm:-right-2 w-2 h-2 sm:w-2.5 sm:h-2.5 pavo-sparkle" style={{ animationDelay: '1.2s' }}></div>
              <div className="absolute top-1/2 -left-1 sm:-left-2 w-1.5 h-1.5 sm:w-2 sm:h-2 pavo-sparkle" style={{ animationDelay: '1.6s' }}></div>
            </span>
            <span className="block text-white transform-text">
              Transform Your Space in Seconds
            </span>
          </h1>

          {/* Description */}
          <p ref={descriptionRef} className="text-lg sm:text-xl md:text-2xl lg:text-3xl text-white/90 mb-8 sm:mb-12 lg:mb-16 max-w-3xl mx-auto leading-relaxed px-4 sm:px-6 lg:px-8">
            <span ref={descriptionTextRef}>
              Upload a photo of your room and watch Pavo's AI create stunning, personalized redesigns tailored to your style and lifestyle.
            </span>
          </p>

          {/* Feature highlights */}
          <div ref={featuresRef} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-8 mb-8 sm:mb-12 lg:mb-16 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div ref={(el) => addFeatureRefs(el, 0)} className="glass-effect rounded-2xl sm:rounded-3xl p-4 sm:p-6 lg:p-8 text-center transform hover:scale-105 active:scale-95 transition-all duration-500 cursor-pointer touch-manipulation">
              <Camera className="w-12 h-12 sm:w-14 sm:h-14 lg:w-16 lg:h-16 mx-auto mb-4 sm:mb-6 text-design-gold" />
              <h3 ref={(el) => addFeatureTitleRef(el, 0)} className="text-white font-bold text-lg sm:text-xl mb-3 sm:mb-4">Upload Your Photo</h3>
              <p ref={(el) => addFeatureDescRef(el, 0)} className="text-white/80 text-sm sm:text-base lg:text-lg">Any room, any angle - our AI understands your space perfectly</p>
            </div>
            
            <div ref={(el) => addFeatureRefs(el, 1)} className="glass-effect rounded-2xl sm:rounded-3xl p-4 sm:p-6 lg:p-8 text-center transform hover:scale-105 active:scale-95 transition-all duration-500 cursor-pointer touch-manipulation">
              <Wand2 className="w-12 h-12 sm:w-14 sm:h-14 lg:w-16 lg:h-16 mx-auto mb-4 sm:mb-6 text-design-purple" />
              <h3 ref={(el) => addFeatureTitleRef(el, 1)} className="text-white font-bold text-lg sm:text-xl mb-3 sm:mb-4">Choose Your Style</h3>
              <p ref={(el) => addFeatureDescRef(el, 1)} className="text-white/80 text-sm sm:text-base lg:text-lg">Modern, Scandinavian, Luxury - we've got every aesthetic covered</p>
            </div>
            
            <div ref={(el) => addFeatureRefs(el, 2)} className="glass-effect rounded-2xl sm:rounded-3xl p-4 sm:p-6 lg:p-8 text-center transform hover:scale-105 active:scale-95 transition-all duration-500 cursor-pointer touch-manipulation sm:col-span-2 lg:col-span-1">
              <Sparkles className="w-12 h-12 sm:w-14 sm:h-14 lg:w-16 lg:h-16 mx-auto mb-4 sm:mb-6 text-design-gold" />
              <h3 ref={(el) => addFeatureTitleRef(el, 2)} className="text-white font-bold text-lg sm:text-xl mb-3 sm:mb-4">Get AI Magic</h3>
              <p ref={(el) => addFeatureDescRef(el, 2)} className="text-white/80 text-sm sm:text-base lg:text-lg">Stunning redesigns with smart descriptions in seconds</p>
            </div>
          </div>

          {/* CTA Button */}
          <div ref={ctaRef} className="w-full flex flex-col items-center">
            <Button
              ref={ctaButtonRef}
              onClick={() => navigate('/upload')}
              size="lg"
              className="bg-gradient-to-r from-design-purple to-design-gold hover:from-design-purple/90 hover:to-design-gold/90 active:from-design-purple/80 active:to-design-gold/80 text-white px-4 sm:px-6 md:px-8 lg:px-10 py-4 sm:py-6 md:py-7 lg:py-8 text-base sm:text-lg md:text-xl lg:text-2xl font-bold rounded-2xl sm:rounded-3xl transition-all duration-500 transform hover:scale-105 sm:hover:scale-110 active:scale-95 glow-box w-full max-w-sm sm:max-w-md md:max-w-lg lg:max-w-xl shadow-2xl hover:shadow-design-purple/50 touch-manipulation select-none"
            >
              <Upload className="w-4 h-4 sm:w-5 sm:h-5 md:w-6 md:h-6 lg:w-8 lg:h-8 mr-2 sm:mr-3 md:mr-4" />
              <span className="whitespace-nowrap">
                Start Your Design Journey
              </span>
            </Button>

            <p ref={ctaSubtextRef} className="text-white/70 mt-4 sm:mt-6 text-sm sm:text-base md:text-lg text-center px-4 max-w-md sm:max-w-lg md:max-w-xl">
              <span className="hidden sm:inline">✨  signup required  • ⚡ Results in 10-20 seconds • 🎨 Unlimited styles</span>
              <span className="sm:hidden">✨Quick signup • ⚡ 10-20s • 🎨 unlimited</span>
            </p>
          </div>

          {/* Guest Design Section */}
          <div className="w-full max-w-2xl mx-auto mt-8 sm:mt-12">
            <div className="glass-effect rounded-2xl p-6 sm:p-8 text-center border border-white/20">
              <div className="flex items-center justify-center gap-3 mb-4">
                <Zap className="w-8 h-8 text-design-gold animate-pulse" />
                <h3 className="text-white font-bold text-xl sm:text-2xl">Try Before You Sign Up</h3>
              </div>

              <p className="text-white/80 text-sm sm:text-base mb-6 leading-relaxed">
                Experience the magic of AI interior design instantly! Create one free design without creating an account.
              </p>

              <div className="bg-gradient-to-r from-design-purple/20 to-design-gold/20 rounded-xl p-4 mb-6 border border-white/10">
                <div className="flex items-center gap-2 mb-2">
                  <Star className="w-4 h-4 text-design-gold" />
                  <span className="text-white/90 font-semibold text-sm">Guest Design Limit</span>
                </div>
                <p className="text-white/70 text-xs">
                  You can create <span className="text-design-gold font-bold">1 design</span> as a guest.
                  After that, you'll need to create an account for unlimited designs.
                </p>
              </div>

              <Button
                onClick={() => navigate('/guest-design')}
                size="lg"
                variant="outline"
                className="border-design-gold text-design-gold hover:bg-design-gold hover:text-white transition-all duration-300 transform hover:scale-105 active:scale-95 w-full max-w-sm mx-auto"
              >
                <Wand2 className="w-4 h-4 mr-2" />
                Create Free Guest Design
              </Button>

              <p className="text-white/60 text-xs mt-3">
                No account required • No credit card • Instant results
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Enhanced bottom gradient fade */}
      <div className="absolute bottom-0 left-0 right-0 h-40 bg-gradient-to-t from-design-cream/30 to-transparent" />
      
      <Footer />
    </div>
  );
};

export default Hero;
