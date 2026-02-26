'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';

export default function HomePage() {
  return (
    <div className="min-h-screen relative overflow-hidden bg-[var(--surface-0)] flex flex-col justify-center">
      {/* Animated Background Orbs */}
      <div className="absolute inset-0 overflow-hidden -z-10">
        <div className="orb orb-cyan w-[500px] h-[500px] absolute top-[-10%] left-[-5%]" style={{ animationDelay: '0s' }} />
        <div className="orb orb-violet w-[600px] h-[600px] absolute top-[20%] right-[-10%]" style={{ animationDelay: '2s' }} />
        <div className="orb orb-magenta w-[400px] h-[400px] absolute bottom-[-5%] left-[30%]" style={{ animationDelay: '4s' }} />
        <div className="orb orb-cyan w-[300px] h-[300px] absolute bottom-[20%] right-[20%]" style={{ animationDelay: '6s', animationDuration: '12s' }} />
      </div>

      {/* Noise Texture Overlay */}
      <div className="absolute inset-0 opacity-[0.03] -z-10" style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=\'0 0 256 256\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cfilter id=\'noise\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'0.9\' numOctaves=\'4\' stitchTiles=\'stitch\'/%3E%3C/filter%3E%3Crect width=\'100%25\' height=\'100%25\' filter=\'url(%23noise)\'/%3E%3C/svg%3E")' }} />

      <main className="relative z-10 max-w-5xl mx-auto px-6 text-center py-20">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
        >
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass neon-border-violet mb-8 text-sm font-medium text-violet-300"
          >
            <span className="w-2 h-2 rounded-full bg-violet-400 animate-pulse" />
            The Ultimate Rating Arena
          </motion.div>

          {/* Title */}
          <h1 className="text-7xl md:text-9xl font-black gradient-text-animated mb-6 tracking-tight leading-none">
            CompareME.
          </h1>

          <p className="text-lg md:text-2xl text-slate-400 font-medium mb-8 max-w-2xl mx-auto leading-relaxed">
            Enter the arena. Rate anonymously across 5 parameters.
            <br className="hidden md:block" />
            Earn XP. Level up. Dominate the leaderboard.
          </p>

          <div className="flex flex-col sm:flex-row gap-5 justify-center items-center mt-14">
            <Link href="/register">
              <motion.button
                whileHover={{ scale: 1.05, boxShadow: '0 0 40px rgba(139,92,246,0.5), 0 0 80px rgba(6,182,212,0.2)' }}
                whileTap={{ scale: 0.95 }}
                className="btn-neon px-12 py-5 text-lg rounded-2xl font-black tracking-wide"
              >
                ENTER THE GAME
              </motion.button>
            </Link>

            <Link href="/login">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="px-12 py-5 rounded-2xl font-bold text-lg text-slate-300 hover:text-white glass neon-border-violet hover:shadow-[0_0_30px_rgba(139,92,246,0.2)] transition-all duration-300"
              >
                LOGIN
              </motion.button>
            </Link>
          </div>
        </motion.div>

        {/* Feature Cards */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.8 }}
          className="mt-28 grid grid-cols-1 md:grid-cols-3 gap-6"
        >
          {[
            { icon: '🎭', title: '100% Anonymous', desc: 'Rate others and get rated on 5 parameters. Votes are completely untraceable.', color: 'cyan' },
            { icon: '⚡', title: 'Earn XP & Level Up', desc: 'Boost your score. Average above 8 for bonus XP and faster level progression.', color: 'violet' },
            { icon: '🏆', title: 'Climb the Ranks', desc: 'Only the best survive. Secure your rank on the global leaderboard.', color: 'magenta' },
          ].map((feature, i) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7 + i * 0.15 }}
              whileHover={{ y: -8, transition: { duration: 0.3 } }}
              className={`glass neon-border-${feature.color} p-8 rounded-2xl group cursor-default`}
            >
              <div className="text-4xl mb-4 group-hover:scale-110 transition-transform duration-300">{feature.icon}</div>
              <h3 className={`text-xl font-bold text-white mb-3 group-hover:neon-text-${feature.color} transition-all`}>{feature.title}</h3>
              <p className="text-slate-400 text-sm leading-relaxed">{feature.desc}</p>
            </motion.div>
          ))}
        </motion.div>
      </main>

      {/* Bottom fade */}
      <div className="absolute bottom-0 left-0 w-full h-32 bg-gradient-to-t from-[var(--surface-0)] to-transparent pointer-events-none" />
    </div>
  );
}
