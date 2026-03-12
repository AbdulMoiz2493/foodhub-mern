import { MapPin, Phone, Mail, Facebook, Instagram, Twitter } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-gray-900 text-white py-12">
      <div className="max-w-7xl mx-auto px-4">
        <div className="grid md:grid-cols-4 gap-8">
          {/* Brand */}
          <div>
            <div className="flex items-center space-x-2 mb-4">
              <div className="w-10 h-10 bg-yellow-500 rounded-full flex items-center justify-center">
                <span className="text-white font-bold text-lg">C</span>
              </div>
              <span className="text-xl font-bold">Cheezious</span>
            </div>
            <p className="text-gray-400 text-sm">
              Forun Aye Ga? Cheezious Hai! Delicious food delivered to your doorstep.
            </p>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-bold mb-4">Contact Us</h4>
            <div className="space-y-3 text-gray-400 text-sm">
              <p className="flex items-center space-x-2">
                <Phone className="w-4 h-4 text-yellow-500" />
                <span>111 44 66 99</span>
              </p>
              <p className="flex items-center space-x-2">
                <Mail className="w-4 h-4 text-yellow-500" />
                <span>info@cheezious.com</span>
              </p>
              <p className="flex items-center space-x-2">
                <MapPin className="w-4 h-4 text-yellow-500" />
                <span>Lahore, Pakistan</span>
              </p>
            </div>
          </div>

          {/* Hours */}
          <div>
            <h4 className="font-bold mb-4">Opening Hours</h4>
            <div className="text-gray-400 text-sm space-y-2">
              <p>Mon - Thu: 11:00 AM - 11:00 PM</p>
              <p>Fri - Sun: 11:00 AM - 12:00 AM</p>
            </div>
          </div>

          {/* Social */}
          <div>
            <h4 className="font-bold mb-4">Follow Us</h4>
            <div className="flex space-x-4">
              <a href="#" className="w-10 h-10 bg-gray-800 rounded-full flex items-center justify-center hover:bg-yellow-500 transition">
                <Facebook className="w-5 h-5" />
              </a>
              <a href="#" className="w-10 h-10 bg-gray-800 rounded-full flex items-center justify-center hover:bg-yellow-500 transition">
                <Instagram className="w-5 h-5" />
              </a>
              <a href="#" className="w-10 h-10 bg-gray-800 rounded-full flex items-center justify-center hover:bg-yellow-500 transition">
                <Twitter className="w-5 h-5" />
              </a>
            </div>
            <div className="mt-4 flex space-x-2">
              <span className="bg-yellow-500 text-xs px-3 py-1 rounded-full">Download App</span>
            </div>
          </div>
        </div>

        <div className="border-t border-gray-800 mt-10 pt-6 text-center text-gray-500 text-sm">
          <p>&copy; 2024 Cheezious. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
