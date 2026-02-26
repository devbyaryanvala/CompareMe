'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';

export default function HomePage() {
  return (
    <div className="min-h-screen relative overflow-hidden bg-[var(--surface-0)] flex flex-col justify-center">
      {/* Subtle background accent */}
      <div className="absolute inset-0 overflow-hidden -z-10">
        <div className="orb orb-violet w-[600px] h-[600px] absolute top-[-15%] right-[-10%]" />
        <div className="orb orb-cyan w-[400px] h-[400px] absolute bottom-[-10%] left-[-5%]" />
      </div>

      <main className="relative z-10 max-w-4xl mx-auto px-6 text-center py-24">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
        >
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[var(--accent-muted)] border border-[var(--border-accent)] mb-8 text-sm font-medium text-[var(--accent)]"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent)] animate-pulse" />
            The Ultimate Rating Arena
          </motion.div>

          {/* Title */}
          <h1 className="text-6xl md:text-8xl font-black gradient-text-animated mb-6 tracking-tight leading-none">
            CompareME.
          </h1>

          <p className="text-lg md:text-xl text-[var(--text-secondary)] font-medium mb-8 max-w-xl mx-auto leading-relaxed">
            Enter the arena. Rate anonymously across 5 parameters.
            <br className="hidden md:block" />
            Earn XP. Level up. Dominate the leaderboard.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mt-12">
            <Link href="/register">
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                className="btn-primary px-10 py-4 text-base rounded-xl font-bold tracking-wide"
              >
                Get Started
              </motion.button>
            </Link>

            <Link href="/login">
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                className="px-10 py-4 rounded-xl font-semibold text-base text-[var(--text-secondary)] hover:text-white border border-[var(--border)] hover:border-[var(--surface-3)] bg-transparent transition-all duration-200"
              >
                Sign In
              </motion.button>
            </Link>
          </div>
        </motion.div>

        {/* Feature Cards */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.6 }}
          className="mt-24 grid grid-cols-1 md:grid-cols-3 gap-5"
        >
          {[
            { icon: '🎭', title: 'Anonymous', desc: 'Rate others and get rated on 5 parameters. Votes are completely untraceable.' },
            { icon: '⚡', title: 'Earn XP', desc: 'Boost your score. Average above 8 for bonus XP and faster level progression.' },
            { icon: '🏆', title: 'Climb Ranks', desc: 'Only the best survive. Secure your rank on the global leaderboard.' },
          ].map((feature, i) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 + i * 0.1 }}
              className="card p-7 rounded-2xl hover:border-[var(--surface-3)] transition-all duration-200 group"
            >
              <div className="text-3xl mb-4">{feature.icon}</div>
              <h3 className="text-lg font-bold text-white mb-2">{feature.title}</h3>
              <p className="text-[var(--text-muted)] text-sm leading-relaxed">{feature.desc}</p>
            </motion.div>
          ))}
        </motion.div>
      </main>
    </div>
  );
}
