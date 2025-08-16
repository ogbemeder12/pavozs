
import { Mail, Phone, MapPin, Clock } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Button } from '@/components/ui/button';

// Register ScrollTrigger plugin
gsap.registerPlugin(ScrollTrigger);

const Contact = () => {
  const heroRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLDivElement>(null);
  const contactInfoRef = useRef<HTMLDivElement>(null);
  const quickSupportRef = useRef<HTMLDivElement>(null);
  const iconRefs = useRef<(HTMLDivElement | null)[]>([]);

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

    // Contact form animation
    gsap.fromTo(formRef.current,
      {
        opacity: 0,
        x: -60,
        scale: 0.95
      },
      {
        opacity: 1,
        x: 0,
        scale: 1,
        duration: 1,
        delay: 0.3,
        ease: "power3.out",
        scrollTrigger: {
          trigger: formRef.current,
          start: "top 85%",
          toggleActions: "play none none reverse"
        }
      }
    );

    // Contact information animation
    gsap.fromTo(contactInfoRef.current,
      {
        opacity: 0,
        x: 60,
        scale: 0.95
      },
      {
        opacity: 1,
        x: 0,
        scale: 1,
        duration: 1,
        delay: 0.5,
        ease: "power3.out",
        scrollTrigger: {
          trigger: contactInfoRef.current,
          start: "top 85%",
          toggleActions: "play none none reverse"
        }
      }
    );

    // Quick support animation
    gsap.fromTo(quickSupportRef.current,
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
          trigger: quickSupportRef.current,
          start: "top 85%",
          toggleActions: "play none none reverse"
        }
      }
    );

    // Animate contact info items with stagger effect
    iconRefs.current.forEach((item, index) => {
      if (item) {
        gsap.fromTo(item,
          {
            opacity: 0,
            x: 30,
            scale: 0.9
          },
          {
            opacity: 1,
            x: 0,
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

        // Animate icons with bounce effect
        const icon = item.querySelector('svg');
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
                trigger: item,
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

  // Function to add ref to each contact info item
  const addIconRef = (el: HTMLDivElement | null, index: number) => {
    iconRefs.current[index] = el;
  };

  return (
    <div className="min-h-screen bg-hero-gradient">
      <Navbar />
      
      <div className="container mx-auto px-4 py-20 pt-32">
        <div ref={heroRef} className="text-center max-w-4xl mx-auto mb-16">
          <h1 className="text-5xl md:text-6xl font-bold text-white mb-6">
            Get in 
            <span className="text-gradient bg-gradient-to-r from-design-purple to-design-gold bg-clip-text text-transparent">
              {" "}Touch
            </span>
          </h1>
          <p className="text-xl text-white/80 leading-relaxed">
            Have questions about Pavo? We'd love to hear from you. 
            Send us a message and we'll respond as soon as possible.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 max-w-6xl mx-auto">
          {/* Contact Form */}
          <div ref={formRef} className="glass-effect rounded-2xl p-8">
            <h2 className="text-2xl font-bold text-white mb-6">Send us a message</h2>
            <form className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-white/80 mb-2">First Name</label>
                  <input 
                    type="text" 
                    className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-design-gold"
                    placeholder="John"
                  />
                </div>
                <div>
                  <label className="block text-white/80 mb-2">Last Name</label>
                  <input 
                    type="text" 
                    className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-design-gold"
                    placeholder="Doe"
                  />
                </div>
              </div>
              
              <div>
                <label className="block text-white/80 mb-2">Email</label>
                <input 
                  type="email" 
                  className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-design-gold"
                  placeholder="john@example.com"
                />
              </div>
              
              <div>
                <label className="block text-white/80 mb-2">Subject</label>
                <input 
                  type="text" 
                  className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-design-gold"
                  placeholder="How can we help?"
                />
              </div>
              
              <div>
                <label className="block text-white/80 mb-2">Message</label>
                <textarea 
                  rows={6}
                  className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-design-gold resize-none"
                  placeholder="Tell us more about your question or feedback..."
                />
              </div>
              
              <Button className="w-full bg-gradient-to-r from-design-purple to-design-gold hover:from-design-purple/90 hover:to-design-gold/90 text-white py-3 rounded-xl font-semibold">
                Send Message
              </Button>
            </form>
          </div>

          {/* Contact Information */}
          <div className="space-y-8">
            <div ref={contactInfoRef} className="glass-effect rounded-2xl p-8">
              <h2 className="text-2xl font-bold text-white mb-6">Contact Information</h2>
              <div className="space-y-6">
                <div ref={(el) => addIconRef(el, 0)} className="flex items-start gap-4">
                  <Mail className="w-6 h-6 text-design-gold mt-1" />
                  <div>
                    <h3 className="text-white font-semibold mb-1">Email</h3>
                    <p className="text-white/70">hello@pavo.com</p>
                    <p className="text-white/70">support@pavo.com</p>
                  </div>
                </div>
                
                <div ref={(el) => addIconRef(el, 1)} className="flex items-start gap-4">
                  <Phone className="w-6 h-6 text-design-gold mt-1" />
                  <div>
                    <h3 className="text-white font-semibold mb-1">Phone</h3>
                    <p className="text-white/70">+1 (555) 123-4567</p>
                  </div>
                </div>
                
                <div ref={(el) => addIconRef(el, 2)} className="flex items-start gap-4">
                  <MapPin className="w-6 h-6 text-design-gold mt-1" />
                  <div>
                    <h3 className="text-white font-semibold mb-1">Address</h3>
                    <p className="text-white/70">123 Design Street<br />San Francisco, CA 94105</p>
                  </div>
                </div>
                
                <div ref={(el) => addIconRef(el, 3)} className="flex items-start gap-4">
                  <Clock className="w-6 h-6 text-design-gold mt-1" />
                  <div>
                    <h3 className="text-white font-semibold mb-1">Business Hours</h3>
                    <p className="text-white/70">Monday - Friday: 9:00 AM - 6:00 PM PST<br />Weekend: 10:00 AM - 4:00 PM PST</p>
                  </div>
                </div>
              </div>
            </div>

            <div ref={quickSupportRef} className="glass-effect rounded-2xl p-8">
              <h3 className="text-xl font-bold text-white mb-4">Quick Support</h3>
              <p className="text-white/70 mb-4">
                Need immediate help? Check out our help center or start a live chat.
              </p>
              <div className="space-y-3">
                <Button variant="outline" className="w-full border-white/20 text-white hover:bg-white/10">
                  Visit Help Center
                </Button>
                <Button variant="outline" className="w-full border-white/20 text-white hover:bg-white/10">
                  Start Live Chat
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default Contact;
