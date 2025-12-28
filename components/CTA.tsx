'use client';

import { motion } from 'framer-motion';

interface CTAProps {
  onOpenWaitlist: () => void;
}

export function CTA({ onOpenWaitlist }: CTAProps) {
  return (
    <section className="px-4 py-24 sm:px-6 lg:px-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8 }}
        className="mx-auto max-w-4xl"
      >
        <div className="glass-card relative overflow-hidden rounded-3xl p-12 text-center">
          <div className="absolute inset-0 -z-10 bg-gradient-to-r from-blue-600/20 to-purple-600/20" />
          <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-blue-400/30 blur-3xl" />
          <div className="absolute -bottom-20 -left-20 h-64 w-64 rounded-full bg-purple-400/30 blur-3xl" />

          <motion.div
            initial={{ scale: 0.9 }}
            whileInView={{ scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <h2 className="mb-4 text-4xl font-bold text-gray-900 sm:text-5xl">
              Ready to turn your
              <br />
              <span className="gradient-text">spreadsheet into a website?</span>
            </h2>
            <p className="mx-auto mb-8 max-w-2xl text-xl text-gray-600">
              Join the waitlist and be among the first to experience the easiest
              way to build a website. No credit card required.
            </p>
            <button onClick={onOpenWaitlist} className="btn-primary">
              Join Waitlist Now
            </button>
          </motion.div>
        </div>
      </motion.div>
    </section>
  );
}
