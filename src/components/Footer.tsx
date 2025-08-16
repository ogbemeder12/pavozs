
import { Link } from 'react-router-dom';
import { Github, Twitter, Linkedin, Mail } from 'lucide-react';
import Logo from './Logo';

const Footer = () => {
  return (
    <footer className="bg-design-navy text-white py-12 relative z-10">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand Section */}
          <div className="col-span-1 md:col-span-2">
            <Logo size="lg" className="mb-4" />
            <p className="text-white/70 mb-6 max-w-md">
              Transform your living space with AI-powered interior design. 
              Get personalized redesigns in seconds with our cutting-edge technology.
            </p>
            <div className="flex gap-4">
              <a href="#" className="text-white/60 hover:text-design-gold transition-colors">
                <Twitter className="w-5 h-5" />
              </a>
              <a href="#" className="text-white/60 hover:text-design-gold transition-colors">
                <Github className="w-5 h-5" />
              </a>
              <a href="#" className="text-white/60 hover:text-design-gold transition-colors">
                <Linkedin className="w-5 h-5" />
              </a>
              <a href="#" className="text-white/60 hover:text-design-gold transition-colors">
                <Mail className="w-5 h-5" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-semibold mb-4 text-design-gold">Quick Links</h3>
            <ul className="space-y-2">
              <li><Link to="/" className="text-white/70 hover:text-white transition-colors cursor-pointer block py-1">Home</Link></li>
              <li><Link to="/about" className="text-white/70 hover:text-white transition-colors cursor-pointer block py-1">About</Link></li>
              <li><Link to="/features" className="text-white/70 hover:text-white transition-colors cursor-pointer block py-1">Features</Link></li>
              <li><Link to="/pricing" className="text-white/70 hover:text-white transition-colors cursor-pointer block py-1">Pricing</Link></li>
            </ul>
          </div>

          {/* Support */}
          <div>
            <h3 className="font-semibold mb-4 text-design-gold">Support</h3>
            <ul className="space-y-2">
              <li><Link to="/contact" className="text-white/70 hover:text-white transition-colors cursor-pointer block py-1">Contact</Link></li>
              <li><a href="#" className="text-white/70 hover:text-white transition-colors cursor-pointer block py-1">Help Center</a></li>
              <li><Link to="/privacy" className="text-white/70 hover:text-white transition-colors cursor-pointer block py-1">Privacy Policy</Link></li>
              <li><a href="#" className="text-white/70 hover:text-white transition-colors cursor-pointer block py-1">Terms of Service</a></li>
            </ul>
          </div>
        </div>

        <div className="border-t border-white/10 mt-8 pt-8 text-center">
          <p className="text-white/60">
            © 2024 Pavo. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
