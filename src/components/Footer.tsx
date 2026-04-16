import { Facebook, Twitter, Instagram, Github } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-[#EDEEE9] px-10 py-6 flex flex-col md:flex-row justify-between items-center text-[12px] text-text-light">
      <div className="mb-4 md:mb-0">
        © 2024 SwiftCart E-Commerce. All transactions are encrypted and secure.
      </div>
      <div className="flex items-center gap-4 grayscale opacity-60">
        <span className="font-bold tracking-widest">[VISA]</span>
        <span className="font-bold tracking-widest">[AMEX]</span>
        <span className="font-bold tracking-widest">[PAYPAL]</span>
      </div>
    </footer>
  );
}
