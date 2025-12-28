'use client';

import { useState } from 'react';
import { Navbar } from '@/components/Navbar';
import { Hero } from '@/components/Hero';
import { Features } from '@/components/Features';
import { HowItWorks } from '@/components/HowItWorks';
import { Pricing } from '@/components/Pricing';
import { CTA } from '@/components/CTA';
import { Footer } from '@/components/Footer';
import { WaitlistModal } from '@/components/WaitlistModal';

export default function HomePage() {
  const [isWaitlistOpen, setIsWaitlistOpen] = useState(false);

  return (
    <div className="min-h-screen">
      <Navbar onOpenWaitlist={() => setIsWaitlistOpen(true)} />
      
      <main>
        <Hero onOpenWaitlist={() => setIsWaitlistOpen(true)} />
        
        <div id="features">
          <Features />
        </div>
        
        <div id="how-it-works">
          <HowItWorks />
        </div>
        
        <div id="pricing">
          <Pricing onOpenWaitlist={() => setIsWaitlistOpen(true)} />
        </div>
        
        <CTA onOpenWaitlist={() => setIsWaitlistOpen(true)} />
      </main>
      
      <Footer />
      
      <WaitlistModal
        isOpen={isWaitlistOpen}
        onClose={() => setIsWaitlistOpen(false)}
      />
    </div>
  );
}
