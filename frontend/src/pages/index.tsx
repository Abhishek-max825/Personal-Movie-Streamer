import { motion, Variants } from 'framer-motion';
import Link from 'next/link';
import Head from 'next/head';
import { ArrowRight } from 'lucide-react';

import { useEffect, useState } from 'react';

export default function Showcase() {
  const text = "BBHC THEATRE";

  const [particles, setParticles] = useState<{
    id: number;
    initialX: string;
    initialY: string;
    scale: number;
    animateY: string;
    duration: number;
    width: number;
    height: number;
  }[]>([]);

  useEffect(() => {
    setParticles(Array.from({ length: 20 }).map((_, i) => ({
      id: i,
      initialX: Math.random() * 100 + "vw",
      initialY: Math.random() * 100 + "vh",
      scale: Math.random() * 0.5 + 0.5,
      animateY: Math.random() * 100 + "vh",
      duration: Math.random() * 10 + 20,
      width: Math.random() * 3,
      height: Math.random() * 3,
    })));
  }, []);

  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: (i = 1) => ({
      opacity: 1,
      transition: { staggerChildren: 0.12, delayChildren: 0.5 }
    })
  };

  const childVariants: Variants = {
    visible: {
      opacity: 1,
      y: 0,
      textShadow: "0px 0px 20px rgba(229, 9, 20, 0.8)",
      transition: {
        type: "spring",
        damping: 12,
        stiffness: 100
      }
    },
    hidden: {
      opacity: 0,
      y: 20,
      textShadow: "0px 0px 0px rgba(229, 9, 20, 0)"
    }
  };

  return (
    <>
      <Head>
        <title>Experience - BBHC Theatre</title>
      </Head>
      <div className="relative min-h-screen w-full bg-black overflow-hidden flex flex-col items-center justify-center">

        {/* Background Particles/Stars */}
        <div className="absolute inset-0 z-0">
          <div className="absolute h-full w-full bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-slate-900/50 via-black to-black"></div>
          {particles.map((particle) => (
            <motion.div
              key={particle.id}
              className="absolute rounded-full bg-white opacity-20"
              initial={{
                x: particle.initialX,
                y: particle.initialY,
                scale: particle.scale
              }}
              animate={{
                y: [null, particle.animateY],
                opacity: [0.2, 0.5, 0.2]
              }}
              transition={{
                duration: particle.duration,
                repeat: Infinity,
                ease: "linear"
              }}
              style={{
                width: particle.width + "px",
                height: particle.height + "px",
              }}
            />
          ))}
        </div>

        {/* Main Content */}
        <div className="z-10 text-center px-4">
          <motion.div
            className="mb-8 overflow-hidden flex justify-center"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
          >
            {Array.from(text).map((letter, index) => (
              <motion.span
                key={index}
                variants={childVariants}
                className="text-4xl sm:text-6xl md:text-8xl lg:text-9xl font-black text-white tracking-normal sm:tracking-widest inline-block"
                style={{
                  textShadow: "0 0 40px rgba(229, 9, 20, 0.5)",
                  marginRight: letter === " " ? (index > 4 ? "0.5rem" : "1rem") : "0"
                }}
              >
                {letter === " " ? "\u00A0" : letter}
              </motion.span>
            ))}
          </motion.div>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 2, duration: 1 }}
            className="text-sm md:text-2xl text-gray-300 font-light tracking-widest md:tracking-[0.5em] uppercase mb-12"
          >
            Experience the Magic
          </motion.p>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 2.5, duration: 0.5 }}
          >
            <Link
              href="/home"
              className="group relative inline-flex items-center gap-3 overflow-hidden rounded-full border border-red-500/50 bg-red-600/10 px-10 py-5 text-xl font-bold text-red-500 transition-all duration-500 hover:border-red-500 hover:bg-red-600 hover:text-white hover:shadow-[0_0_40px_rgba(229,9,20,0.6)]"
            >
              <span className="relative z-10">Enter StreamHub</span>
              <ArrowRight className="relative z-10 h-6 w-6 transition-transform duration-300 group-hover:translate-x-1" />
              <div className="absolute inset-0 -z-0 bg-gradient-to-r from-red-600/0 via-red-600/20 to-red-600/0 opacity-0 transition-opacity duration-500 group-hover:opacity-100 blur-xl" />
            </Link>
          </motion.div>
        </div>

        {/* Cinematic Vignette */}
        <div className="pointer-events-none absolute inset-0 z-20 bg-[radial-gradient(circle_at_center,_transparent_0%,_black_120%)]" />
      </div>
    </>
  );
}
