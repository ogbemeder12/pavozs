import { useLocation } from "react-router-dom";
import { useEffect, useRef } from "react";
import { gsap } from 'gsap';

const NotFound = () => {
  const location = useLocation();
  const containerRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const messageRef = useRef<HTMLParagraphElement>(null);
  const linkRef = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    console.error(
      "404 Error: User attempted to access non-existent route:",
      location.pathname
    );
  }, [location.pathname]);

  // GSAP animations
  useEffect(() => {
    // Container animation
    gsap.fromTo(containerRef.current,
      {
        opacity: 0,
        scale: 0.8
      },
      {
        opacity: 1,
        scale: 1,
        duration: 1,
        ease: "power3.out"
      }
    );

    // Title animation
    gsap.fromTo(titleRef.current,
      {
        opacity: 0,
        y: -50,
        scale: 0.5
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

    // Message animation
    gsap.fromTo(messageRef.current,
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

    // Link animation
    gsap.fromTo(linkRef.current,
      {
        opacity: 0,
        y: 30
      },
      {
        opacity: 1,
        y: 0,
        duration: 0.8,
        delay: 0.9,
        ease: "power2.out"
      }
    );
  }, []);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-design-cream via-white to-design-purple/10">
      <div ref={containerRef} className="text-center">
        <h1 ref={titleRef} className="text-6xl md:text-8xl font-bold mb-4 text-design-navy">404</h1>
        <p ref={messageRef} className="text-xl md:text-2xl text-design-navy/70 mb-6">Oops! Page not found</p>
        <a
          ref={linkRef}
          href="/"
          className="inline-block bg-gradient-to-r from-design-purple to-design-gold text-white px-6 py-3 rounded-xl font-semibold hover:opacity-90 transition-opacity"
        >
          Return to Home
        </a>
      </div>
    </div>
  );
};

export default NotFound;
