import { Shield, Lock, Eye, Database, Sparkles, Star, Zap, Heart } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MotionPathPlugin } from 'gsap/MotionPathPlugin';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

// Register GSAP plugins
gsap.registerPlugin(ScrollTrigger, MotionPathPlugin);

const Privacy = () => {
  const headerRef = useRef<HTMLDivElement>(null);
  const lastUpdatedRef = useRef<HTMLDivElement>(null);
  const sectionsRef = useRef<HTMLDivElement>(null);
  const sectionRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });

  // Motion path objects refs
  const floatingObjectsRef = useRef<(HTMLDivElement | null)[]>([]);
  const pathObjectsRef = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    // Mouse move handler for parallax effect
    const handleMouseMove = (e: MouseEvent) => {
      setMousePosition({
        x: (e.clientX / window.innerWidth - 0.5) * 2,
        y: (e.clientY / window.innerHeight - 0.5) * 2
      });
    };

    window.addEventListener('mousemove', handleMouseMove);

    // Header animation
    gsap.fromTo(headerRef.current,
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

    // Last updated section animation
    gsap.fromTo(lastUpdatedRef.current,
      {
        opacity: 0,
        y: 30,
        scale: 0.9
      },
      {
        opacity: 1,
        y: 0,
        scale: 1,
        duration: 0.8,
        delay: 0.3,
        ease: "back.out(1.7)"
      }
    );

    // Animate each section on scroll
    sectionRefs.current.forEach((section, index) => {
      if (section) {
        gsap.fromTo(section,
          {
            opacity: 0,
            y: 60,
            scale: 0.95,
            rotationX: 5
          },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            rotationX: 0,
            duration: 1,
            ease: "power3.out",
            scrollTrigger: {
              trigger: section,
              start: "top 85%",
              end: "bottom 15%",
              toggleActions: "play none none reverse",
              markers: false
            }
          }
        );

        // Add stagger effect to list items within each section
        const listItems = section.querySelectorAll('li');
        if (listItems.length > 0) {
          gsap.fromTo(listItems,
            {
              opacity: 0,
              x: -20
            },
            {
              opacity: 1,
              x: 0,
              duration: 0.6,
              stagger: 0.1,
              ease: "power2.out",
              scrollTrigger: {
                trigger: section,
                start: "top 80%",
                toggleActions: "play none none reverse"
              }
            }
          );
        }

        // Animate icons with a subtle bounce
        const icon = section.querySelector('svg');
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
                trigger: section,
                start: "top 85%",
                toggleActions: "play none none reverse"
              }
            }
          );
        }
      }
    });

    // Motion path animations for floating objects
    floatingObjectsRef.current.forEach((obj, index) => {
      if (obj) {
        // Create different motion paths for each object
        const paths = [
          "M0,0 Q100,-50 200,0 T400,0", // Sine wave
          "M0,0 Q100,50 200,0 T400,0",  // Inverted sine
          "M0,0 Q100,-100 200,0 T400,0", // Deep curve
          "M0,0 Q100,100 200,0 T400,0",  // Deep inverted curve
          "M0,0 Q200,-50 400,0",         // Single curve
          "M0,0 Q200,50 400,0",          // Single inverted curve
        ];

        const path = paths[index % paths.length];

        // Primary motion path animation
        gsap.to(obj, {
          motionPath: {
            path: path,
            alignOrigin: [0.5, 0.5],
            autoRotate: true,
            useRadians: true
          },
          duration: 15 + index * 2,
          repeat: -1,
          ease: "none",
          scrollTrigger: {
            trigger: obj,
            start: "top bottom",
            end: "bottom top",
            scrub: 1
          }
        });

        // Secondary animations
        gsap.to(obj, {
          rotation: 360,
          duration: 8 + index * 1.5,
          repeat: -1,
          ease: "none"
        });

        gsap.to(obj, {
          scale: 0.8 + Math.sin(index) * 0.3,
          duration: 3 + index * 0.5,
          repeat: -1,
          yoyo: true,
          ease: "power2.inOut"
        });

        // Color cycling for some objects
        if (index % 2 === 0) {
          gsap.to(obj, {
            filter: "hue-rotate(360deg)",
            duration: 10 + index * 2,
            repeat: -1,
            ease: "none"
          });
        }
      }
    });

    // Path objects that follow more complex motion paths
    pathObjectsRef.current.forEach((obj, index) => {
      if (obj) {
        const complexPaths = [
          "M0,0 Q50,-100 100,0 Q150,100 200,0 Q250,-100 300,0 Q350,100 400,0", // Multiple curves
          "M0,0 C50,-80 150,-80 200,0 C250,80 350,80 400,0", // Bezier curves
          "M0,0 Q100,-80 200,0 Q300,80 400,0 Q500,-80 600,0", // Extended sine
          "M0,0 Q50,-60 100,0 Q150,60 200,0 Q250,-60 300,0", // Gentle waves
        ];

        const path = complexPaths[index % complexPaths.length];

        // Complex motion path with auto-rotation
        gsap.to(obj, {
          motionPath: {
            path: path,
            alignOrigin: [0.5, 0.5],
            autoRotate: true,
            useRadians: true
          },
          duration: 20 + index * 3,
          repeat: -1,
          ease: "none",
          scrollTrigger: {
            trigger: obj,
            start: "top bottom",
            end: "bottom top",
            scrub: 1.5
          }
        });

        // Secondary rotation and scaling
        gsap.to(obj, {
          rotation: -720,
          duration: 12 + index * 2,
          repeat: -1,
          ease: "none"
        });

        gsap.to(obj, {
          scale: 0.6 + Math.cos(index) * 0.4,
          duration: 4 + index * 0.8,
          repeat: -1,
          yoyo: true,
          ease: "power3.inOut"
        });

        // Opacity pulsing
        gsap.to(obj, {
          opacity: 0.3 + Math.sin(index) * 0.4,
          duration: 2 + index * 0.5,
          repeat: -1,
          yoyo: true,
          ease: "power2.inOut"
        });
      }
    });

    // Cleanup function
    return () => {
      ScrollTrigger.getAll().forEach(trigger => trigger.kill());
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, []);

  // Function to add ref to each section
  const addSectionRef = (el: HTMLDivElement | null, index: number) => {
    sectionRefs.current[index] = el;
  };

  // Function to add ref to floating objects
  const addFloatingObjectRef = (el: HTMLDivElement | null, index: number) => {
    floatingObjectsRef.current[index] = el;
  };

  // Function to add ref to path objects
  const addPathObjectRef = (el: HTMLDivElement | null, index: number) => {
    pathObjectsRef.current[index] = el;
  };

  return (
    <div className="min-h-screen bg-hero-gradient relative overflow-hidden">
      <Navbar />
      
      {/* Animated Background Elements */}
      <div className="absolute inset-0 pointer-events-none">
        {/* Floating Objects with Motion Paths */}
        <div
          ref={(el) => addFloatingObjectRef(el, 0)}
          className="absolute top-20 left-10 w-6 h-6 text-design-gold opacity-80"
          style={{
            transform: `translate(${mousePosition.x * 20}px, ${mousePosition.y * 20}px)`
          }}
        >
          <Sparkles className="w-full h-full" />
        </div>

        <div
          ref={(el) => addFloatingObjectRef(el, 1)}
          className="absolute top-40 right-20 w-8 h-8 text-design-purple opacity-70"
          style={{
            transform: `translate(${mousePosition.x * -15}px, ${mousePosition.y * 15}px)`
          }}
        >
          <Star className="w-full h-full" />
        </div>

        <div
          ref={(el) => addFloatingObjectRef(el, 2)}
          className="absolute top-80 left-1/4 w-5 h-5 text-design-gold opacity-90"
          style={{
            transform: `translate(${mousePosition.x * 25}px, ${mousePosition.y * -20}px)`
          }}
        >
          <Zap className="w-full h-full" />
        </div>

        <div
          ref={(el) => addFloatingObjectRef(el, 3)}
          className="absolute top-60 right-1/3 w-7 h-7 text-design-purple opacity-75"
          style={{
            transform: `translate(${mousePosition.x * -30}px, ${mousePosition.y * 25}px)`
          }}
        >
          <Heart className="w-full h-full" />
        </div>

        <div
          ref={(el) => addFloatingObjectRef(el, 4)}
          className="absolute top-96 left-1/2 w-6 h-6 text-design-gold opacity-85"
          style={{
            transform: `translate(${mousePosition.x * 35}px, ${mousePosition.y * -15}px)`
          }}
        >
          <Shield className="w-full h-full" />
        </div>

        <div
          ref={(el) => addFloatingObjectRef(el, 5)}
          className="absolute top-32 right-1/2 w-5 h-5 text-design-purple opacity-80"
          style={{
            transform: `translate(${mousePosition.x * -25}px, ${mousePosition.y * 30}px)`
          }}
        >
          <Lock className="w-full h-full" />
        </div>

        {/* Path Objects with Complex Motion Paths */}
        <div
          ref={(el) => addPathObjectRef(el, 0)}
          className="absolute top-16 left-0 w-4 h-4 text-design-gold opacity-60"
        >
          <div className="w-full h-full bg-gradient-to-r from-design-purple to-design-gold rounded-full animate-pulse" />
        </div>

        <div
          ref={(el) => addPathObjectRef(el, 1)}
          className="absolute top-24 right-0 w-6 h-6 text-design-purple opacity-70"
        >
          <div className="w-full h-full bg-gradient-to-r from-design-gold to-design-purple rounded-full animate-pulse" />
        </div>

        <div
          ref={(el) => addPathObjectRef(el, 2)}
          className="absolute top-72 left-0 w-5 h-5 text-design-gold opacity-65"
        >
          <div className="w-full h-full bg-gradient-to-r from-design-purple to-design-gold rounded-full animate-pulse" />
        </div>

        <div
          ref={(el) => addPathObjectRef(el, 3)}
          className="absolute top-64 right-0 w-7 h-7 text-design-purple opacity-75"
        >
          <div className="w-full h-full bg-gradient-to-r from-design-gold to-design-purple rounded-full animate-pulse" />
        </div>
      </div>

      <div className="container mx-auto px-4 py-20 pt-32 relative z-10">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div ref={headerRef} className="text-center mb-16">
            <h1 className="text-5xl md:text-6xl font-bold text-white mb-6">
              Privacy 
              <span className="text-gradient bg-gradient-to-r from-design-purple to-design-gold bg-clip-text text-transparent">
                {" "}Policy
              </span>
            </h1>
            <p className="text-xl text-white/80 leading-relaxed">
              Your privacy is important to us. Learn how Pavo protects and handles your information.
            </p>
          </div>

          {/* Last Updated */}
          <div ref={lastUpdatedRef} className="glass-effect rounded-2xl p-6 mb-8 text-center">
            <p className="text-white/70">
              <strong>Last Updated:</strong> {new Date().toLocaleDateString('en-US', { 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
              })}
            </p>
          </div>

          {/* Privacy Sections */}
          <div ref={sectionsRef} className="space-y-8">
            {/* Information We Collect */}
            <div ref={(el) => addSectionRef(el, 0)} className="glass-effect rounded-2xl p-8">
              <div className="flex items-center gap-3 mb-6">
                <Database className="w-8 h-8 text-design-gold" />
                <h2 className="text-2xl font-bold text-white">Information We Collect</h2>
              </div>
              <div className="space-y-4 text-white/80">
                <p>We collect information you provide directly to us, such as when you:</p>
                <ul className="list-disc list-inside space-y-2 ml-4">
                  <li>Create an account or profile</li>
                  <li>Upload room photos for AI redesign</li>
                  <li>Contact us for support</li>
                  <li>Subscribe to our newsletter</li>
                </ul>
                <p className="mt-4">
                  <strong>Types of information collected:</strong>
                </p>
                <ul className="list-disc list-inside space-y-2 ml-4">
                  <li>Account information (name, email, password)</li>
                  <li>Room photos and design preferences</li>
                  <li>Usage data and analytics</li>
                  <li>Communication preferences</li>
                </ul>
              </div>
            </div>

            {/* How We Use Information */}
            <div ref={(el) => addSectionRef(el, 1)} className="glass-effect rounded-2xl p-8">
              <div className="flex items-center gap-3 mb-6">
                <Eye className="w-8 h-8 text-design-purple" />
                <h2 className="text-2xl font-bold text-white">How We Use Your Information</h2>
              </div>
              <div className="space-y-4 text-white/80">
                <p>We use the information we collect to:</p>
                <ul className="list-disc list-inside space-y-2 ml-4">
                  <li>Provide and improve our AI interior design services</li>
                  <li>Process your room redesign requests</li>
                  <li>Send you updates about your account and services</li>
                  <li>Respond to your questions and support requests</li>
                  <li>Analyze usage patterns to improve our platform</li>
                  <li>Send marketing communications (with your consent)</li>
                </ul>
              </div>
            </div>

            {/* Information Sharing */}
            <div ref={(el) => addSectionRef(el, 2)} className="glass-effect rounded-2xl p-8">
              <div className="flex items-center gap-3 mb-6">
                <Lock className="w-8 h-8 text-design-gold" />
                <h2 className="text-2xl font-bold text-white">Information Sharing</h2>
              </div>
              <div className="space-y-4 text-white/80">
                <p>We do not sell, trade, or rent your personal information to third parties. We may share your information only in the following circumstances:</p>
                <ul className="list-disc list-inside space-y-2 ml-4">
                  <li><strong>Service Providers:</strong> With trusted third-party services that help us operate our platform</li>
                  <li><strong>Legal Requirements:</strong> When required by law or to protect our rights</li>
                  <li><strong>Business Transfers:</strong> In connection with a merger, acquisition, or sale of assets</li>
                  <li><strong>Consent:</strong> When you explicitly give us permission to share</li>
                </ul>
              </div>
            </div>

            {/* Data Security */}
            <div ref={(el) => addSectionRef(el, 3)} className="glass-effect rounded-2xl p-8">
              <div className="flex items-center gap-3 mb-6">
                <Shield className="w-8 h-8 text-design-purple" />
                <h2 className="text-2xl font-bold text-white">Data Security</h2>
              </div>
              <div className="space-y-4 text-white/80">
                <p>We implement appropriate security measures to protect your information:</p>
                <ul className="list-disc list-inside space-y-2 ml-4">
                  <li>Encryption of data in transit and at rest</li>
                  <li>Regular security audits and updates</li>
                  <li>Access controls and authentication</li>
                  <li>Secure cloud infrastructure</li>
                  <li>Regular backups and disaster recovery</li>
                </ul>
                <p className="mt-4">
                  However, no method of transmission over the internet is 100% secure, and we cannot guarantee absolute security.
                </p>
              </div>
            </div>

            {/* Your Rights */}
            <div ref={(el) => addSectionRef(el, 4)} className="glass-effect rounded-2xl p-8">
              <h2 className="text-2xl font-bold text-white mb-6">Your Rights</h2>
              <div className="space-y-4 text-white/80">
                <p>You have the following rights regarding your personal information:</p>
                <ul className="list-disc list-inside space-y-2 ml-4">
                  <li><strong>Access:</strong> Request a copy of your personal information</li>
                  <li><strong>Correction:</strong> Update or correct inaccurate information</li>
                  <li><strong>Deletion:</strong> Request deletion of your personal information</li>
                  <li><strong>Portability:</strong> Request transfer of your data to another service</li>
                  <li><strong>Objection:</strong> Object to certain processing of your information</li>
                  <li><strong>Withdrawal:</strong> Withdraw consent for marketing communications</li>
                </ul>
                <p className="mt-4">
                  To exercise these rights, please contact us at privacy@pavo.com
                </p>
              </div>
            </div>

            {/* Cookies */}
            <div ref={(el) => addSectionRef(el, 5)} className="glass-effect rounded-2xl p-8">
              <h2 className="text-2xl font-bold text-white mb-6">Cookies and Tracking</h2>
              <div className="space-y-4 text-white/80">
                <p>We use cookies and similar technologies to:</p>
                <ul className="list-disc list-inside space-y-2 ml-4">
                  <li>Remember your preferences and settings</li>
                  <li>Analyze website traffic and usage patterns</li>
                  <li>Provide personalized content and recommendations</li>
                  <li>Improve our services and user experience</li>
                </ul>
                <p className="mt-4">
                  You can control cookie settings through your browser preferences. However, disabling cookies may affect some features of our platform.
                </p>
              </div>
            </div>

            {/* Children's Privacy */}
            <div ref={(el) => addSectionRef(el, 6)} className="glass-effect rounded-2xl p-8">
              <h2 className="text-2xl font-bold text-white mb-6">Children's Privacy</h2>
              <div className="space-y-4 text-white/80">
                <p>
                  Our services are not intended for children under 13 years of age. We do not knowingly collect personal information from children under 13. 
                  If you believe we have collected information from a child under 13, please contact us immediately.
                </p>
              </div>
            </div>

            {/* Changes to Policy */}
            <div ref={(el) => addSectionRef(el, 7)} className="glass-effect rounded-2xl p-8">
              <h2 className="text-2xl font-bold text-white mb-6">Changes to This Policy</h2>
              <div className="space-y-4 text-white/80">
                <p>
                  We may update this Privacy Policy from time to time. We will notify you of any material changes by:
                </p>
                <ul className="list-disc list-inside space-y-2 ml-4">
                  <li>Posting the updated policy on our website</li>
                  <li>Sending you an email notification</li>
                  <li>Displaying a notice on our platform</li>
                </ul>
                <p className="mt-4">
                  Your continued use of our services after any changes constitutes acceptance of the updated policy.
                </p>
              </div>
            </div>

            {/* Contact Information */}
            <div ref={(el) => addSectionRef(el, 8)} className="glass-effect rounded-2xl p-8">
              <h2 className="text-2xl font-bold text-white mb-6">Contact Us</h2>
              <div className="space-y-4 text-white/80">
                <p>If you have any questions about this Privacy Policy, please contact us:</p>
                <div className="space-y-2">
                  <p><strong>Email:</strong> privacy@pavo.com</p>
                  <p><strong>Address:</strong> 123 Design Street, San Francisco, CA 94105</p>
                  <p><strong>Phone:</strong> +1 (555) 123-4567</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default Privacy;