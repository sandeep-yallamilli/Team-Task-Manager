import React from 'react';
import { Link } from 'react-router-dom';
import { Home, ArrowLeft, Ghost } from 'lucide-react';
import { motion } from 'framer-motion';

const NotFound = () => {
  return (
    <div className="app-shell min-h-screen flex items-center justify-center p-4 overflow-hidden">
      {/* Background Orbs */}
      <div className="app-orb size-96 bg-sky-500/30 -top-24 -left-24"></div>
      <div className="app-orb size-96 bg-indigo-500/30 -bottom-24 -right-24 [animation-delay:2s]"></div>

      <div className="max-w-2xl w-full text-center relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <div className="relative inline-block mb-8">
            <h1 className="text-[12rem] font-black text-white/10 select-none">404</h1>
            <div className="absolute inset-0 flex items-center justify-center">
                <motion.div
                    animate={{ 
                        y: [0, -20, 0],
                        rotate: [0, 5, -5, 0]
                    }}
                    transition={{ 
                        repeat: Infinity, 
                        duration: 4,
                        ease: "easeInOut"
                    }}
                >
                    <Ghost size={120} className="text-sky-400 drop-shadow-[0_0_15px_rgba(56,189,248,0.5)]" />
                </motion.div>
            </div>
          </div>

          <h2 className="text-4xl md:text-5xl font-black text-slate-100 mb-6 tracking-tight">
            Oops! You're <span className="heading-gradient">Lost in Space</span>
          </h2>
          <p className="text-slate-400 text-lg mb-12 max-w-lg mx-auto leading-relaxed">
            The page you are looking for has floated away into the void. Don't worry, your tasks are still safe!
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link 
              to="/" 
              className="btn-primary flex items-center gap-2 px-8 py-4 w-full sm:w-auto"
            >
              <Home size={20} />
              Return Home
            </Link>
            <button 
              onClick={() => window.history.back()} 
              className="btn-secondary flex items-center gap-2 px-8 py-4 w-full sm:w-auto"
            >
              <ArrowLeft size={20} />
              Go Back
            </button>
          </div>
        </motion.div>

        {/* Decorative elements */}
        <div className="mt-20 flex items-center justify-center gap-8 opacity-20">
          <div className="h-px w-24 bg-linear-to-r from-transparent to-slate-500"></div>
          <div className="size-2 rounded-full bg-slate-500"></div>
          <div className="size-2 rounded-full bg-slate-500"></div>
          <div className="size-2 rounded-full bg-slate-500"></div>
          <div className="h-px w-24 bg-linear-to-l from-transparent to-slate-500"></div>
        </div>
      </div>
    </div>
  );
};

export default NotFound;
