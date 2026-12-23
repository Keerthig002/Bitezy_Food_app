import { Link } from 'react-router-dom';
import { Facebook, Instagram, Mail, Phone, Twitter, Utensils } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="mt-20 bg-ink-900 text-ink-300">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <div className="flex items-center gap-2 text-xl font-extrabold text-white"><span className="grid h-9 w-9 place-items-center rounded-xl bg-brand-500"><Utensils className="h-5 w-5" /></span>Bitezy</div>
          <p className="mt-3 text-sm">Hot, fresh food from your favourite restaurants, delivered to your door.</p>
          <div className="mt-4 flex gap-3">{[Facebook, Instagram, Twitter].map((I, i) => <a key={i} href="#" className="rounded-full bg-white/10 p-2 hover:bg-brand-500 hover:text-white transition"><I className="h-4 w-4" /></a>)}</div>
        </div>
        <div><h4 className="mb-3 font-semibold text-white">Explore</h4><ul className="space-y-2 text-sm"><li><Link to="/restaurants" className="hover:text-white">Restaurants</Link></li><li><Link to="/restaurants?tab=dishes" className="hover:text-white">Dishes</Link></li><li><Link to="/orders" className="hover:text-white">My orders</Link></li></ul></div>
        <div><h4 className="mb-3 font-semibold text-white">Partner with us</h4><ul className="space-y-2 text-sm"><li><Link to="/delivery/login" className="hover:text-white">Delivery partner login</Link></li><li><Link to="/admin/login" className="hover:text-white">Admin login</Link></li></ul></div>
        <div><h4 className="mb-3 font-semibold text-white">Contact</h4><ul className="space-y-2 text-sm"><li className="flex items-center gap-2"><Phone className="h-4 w-4" />+91 80 1234 5678</li><li className="flex items-center gap-2"><Mail className="h-4 w-4" />support@bitezy.example</li></ul></div>
      </div>
      <div className="border-t border-white/10 py-4 text-center text-xs">© {new Date().getFullYear()} Bitezy. All rights reserved.</div>
    </footer>
  );
}
