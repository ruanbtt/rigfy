import React from 'react';
import { Link } from 'react-router-dom';

const RigfyIcon = ({ type }) => {
  switch (type) {
    case 'desktop':
      return (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
        </svg>
      );
    case 'laptop':
      return (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
      );
    case 'component':
      return (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2zM9 9h6v6H9V9z" />
        </svg>
      );
    default:
      return null;
  }
};

export const Home = () => {
  return (
    <div className="min-h-screen bg-primary text-surface font-sans tech-grid-horizontal selection:bg-accent selection:text-black">
      {/* 1. Navbar */}
      <nav className="fixed w-full z-50 bg-[#080c10]/90 backdrop-blur-md border-b border-white/5">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="font-display font-bold text-2xl tracking-tight">
            <span className="text-white">Rig</span><span className="text-accent">fy</span>
          </div>
          <div className="flex items-center gap-8">
            <div className="hidden md:flex gap-8">
              <a href="#how-it-works" className="text-white/60 hover:text-white transition-colors duration-200">How it works</a>
              <Link to="/login" className="text-white/60 hover:text-white transition-colors duration-200">Login</Link>
            </div>
            <Link to="/estimar" className="bg-accent hover:bg-accent-hover text-black font-semibold px-6 py-2.5 rounded-[6px] transition-colors duration-200">
              Get started
            </Link>
          </div>
        </div>
      </nav>

      <main>
        {/* 2. Hero Section */}
        <section className="relative pt-40 pb-24 px-6 overflow-hidden min-h-[90vh] flex items-center">
          <div className="absolute inset-0 bg-radial-glow"></div>
          <div className="max-w-7xl mx-auto w-full relative z-10">
            <div className="grid lg:grid-cols-12 gap-12 items-center">
              <div className="lg:col-span-7 animate-fade-up">
                <h1 className="font-display font-extrabold text-[40px] md:text-[64px] leading-[1.05] tracking-[-0.03em] text-white mb-6">
                  Know the exact value of your hardware
                </h1>
                <p className="font-sans font-light text-xl text-white/60 max-w-xl mb-10 leading-relaxed">
                  Rigfy's AI scans thousands of live listings to give you accurate sell prices for any PC, laptop, or individual component.
                </p>
                <Link to="/estimar" className="inline-flex items-center justify-center bg-accent hover:bg-accent-hover text-black font-semibold px-8 py-4 rounded-[6px] transition-transform hover:-translate-y-0.5 duration-200 group">
                  Get a free estimate
                  <svg className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                  </svg>
                </Link>
              </div>
              
              <div className="lg:col-span-5 animate-fade-up" style={{ animationDelay: '0.2s' }}>
                <div className="glass-card rounded-xl p-6 shadow-2xl">
                  <div className="flex justify-between items-start mb-8">
                    <div>
                      <h3 className="font-display font-semibold text-lg text-white mb-1">NVIDIA RTX 3070 Ti</h3>
                      <p className="text-white/40 text-sm">Used • Excellent condition</p>
                    </div>
                    <span className="text-[10px] uppercase tracking-wider text-accent/80 border border-accent/20 bg-accent/5 px-2 py-1 rounded">Live estimate</span>
                  </div>
                  
                  <div className="space-y-5">
                    <div>
                      <div className="flex justify-between text-sm mb-2">
                        <span className="text-white/60">Quick sale</span>
                        <span className="text-white font-medium">R$ 2.800</span>
                      </div>
                      <div className="w-full h-1 bg-white/10 rounded-full overflow-hidden">
                        <div className="w-[60%] h-full bg-white/40"></div>
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between text-sm mb-2">
                        <span className="text-accent font-medium">Market avg</span>
                        <span className="text-accent font-medium">R$ 3.200</span>
                      </div>
                      <div className="w-full h-1 bg-white/10 rounded-full overflow-hidden">
                        <div className="w-[75%] h-full bg-accent"></div>
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between text-sm mb-2">
                        <span className="text-white">Top of market</span>
                        <span className="text-white font-medium">R$ 3.600</span>
                      </div>
                      <div className="w-full h-1 bg-white/10 rounded-full overflow-hidden">
                        <div className="w-[90%] h-full bg-white"></div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="mt-8 pt-4 border-t border-white/10 text-xs text-white/40 text-center">
                    Based on 847 listings · Updated today
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 3. What you can price */}
        <section className="py-24 border-t border-white/5">
          <div className="max-w-7xl mx-auto px-6">
            <div className="mb-16 animate-fade-up">
              <span className="text-[0.7rem] uppercase tracking-[0.15em] text-accent font-bold mb-4 block">Capabilities</span>
              <h2 className="font-display font-bold text-4xl text-white">What you can price</h2>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 border-t border-l border-white/10 animate-fade-up" style={{ animationDelay: '0.1s' }}>
              <div className="p-8 border-r border-b border-white/10 hover:bg-white/[0.02] transition-colors group">
                <div className="w-10 h-10 border border-accent/20 rounded flex items-center justify-center text-accent mb-6 group-hover:border-accent/40 transition-colors">
                  <RigfyIcon type="desktop" />
                </div>
                <h3 className="font-display font-semibold text-xl text-white mb-3">Desktops & AIOs</h3>
                <p className="text-white/50 text-sm leading-relaxed font-light">Custom builds, pre-builts, and all-in-one systems accurately evaluated based on combined specs.</p>
              </div>
              <div className="p-8 border-r border-b border-white/10 hover:bg-white/[0.02] transition-colors group">
                <div className="w-10 h-10 border border-accent/20 rounded flex items-center justify-center text-accent mb-6 group-hover:border-accent/40 transition-colors">
                  <RigfyIcon type="laptop" />
                </div>
                <h3 className="font-display font-semibold text-xl text-white mb-3">Laptops & MacBooks</h3>
                <p className="text-white/50 text-sm leading-relaxed font-light">Gaming laptops to ultrabooks. We factor in exact models, condition, and battery health.</p>
              </div>
              <div className="p-8 border-r border-b border-white/10 hover:bg-white/[0.02] transition-colors group">
                <div className="w-10 h-10 border border-accent/20 rounded flex items-center justify-center text-accent mb-6 group-hover:border-accent/40 transition-colors">
                  <RigfyIcon type="component" />
                </div>
                <h3 className="font-display font-semibold text-xl text-white mb-3">Individual Components</h3>
                <p className="text-white/50 text-sm leading-relaxed font-light">CPUs, GPUs, RAM, Motherboards. Real-time secondary market values for any specific part.</p>
              </div>
            </div>
          </div>
        </section>

        {/* 4. How it works */}
        <section id="how-it-works" className="py-24 bg-primary-lighter border-t border-white/5">
          <div className="max-w-7xl mx-auto px-6">
            <h2 className="font-display font-bold text-4xl text-white text-center mb-20">How it works</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-12 relative">
              <div className="hidden md:block absolute top-[22px] left-[15%] right-[15%] h-[1px] bg-white/10"></div>
              
              <div className="relative text-center">
                <div className="w-11 h-11 rounded-full border border-white/20 bg-primary-lighter text-white/40 flex items-center justify-center mx-auto mb-6 text-sm relative z-10">1</div>
                <h3 className="font-display font-semibold text-lg text-white mb-3">Enter your specs</h3>
                <p className="text-white/50 text-sm font-light">Detail your hardware components and current condition.</p>
              </div>
              <div className="relative text-center">
                <div className="w-11 h-11 rounded-full border border-white/20 bg-primary-lighter text-white/40 flex items-center justify-center mx-auto mb-6 text-sm relative z-10">2</div>
                <h3 className="font-display font-semibold text-lg text-white mb-3">AI scans the market</h3>
                <p className="text-white/50 text-sm font-light">Our engine analyzes thousands of live and sold listings.</p>
              </div>
              <div className="relative text-center">
                <div className="w-11 h-11 rounded-full border border-accent/50 bg-primary-lighter text-accent flex items-center justify-center mx-auto mb-6 text-sm relative z-10 shadow-[0_0_15px_rgba(0,201,141,0.2)]">3</div>
                <h3 className="font-display font-semibold text-lg text-white mb-3">Receive your valuation</h3>
                <p className="text-white/50 text-sm font-light">Get actionable pricing tiers to sell your hardware fast.</p>
              </div>
            </div>
          </div>
        </section>

        {/* 5. Estatisticas */}
        <section className="py-24 border-t border-white/5">
          <div className="max-w-7xl mx-auto px-6">
            <div className="grid grid-cols-1 md:grid-cols-3 border-t border-b border-white/10 py-16">
              <div className="text-center border-b md:border-b-0 md:border-r border-white/10 pb-10 md:pb-0">
                <div className="font-display font-bold text-[2.5rem] text-white mb-2">12<span className="text-accent">k+</span></div>
                <div className="text-white/40 text-sm tracking-wide">Estimates completed</div>
              </div>
              <div className="text-center border-b md:border-b-0 md:border-r border-white/10 py-10 md:py-0">
                <div className="font-display font-bold text-[2.5rem] text-white mb-2">50<span className="text-accent">k+</span></div>
                <div className="text-white/40 text-sm tracking-wide">Listings analyzed weekly</div>
              </div>
              <div className="text-center pt-10 md:pt-0">
                <div className="font-display font-bold text-[2.5rem] text-white mb-2"><span className="text-accent">±</span>6%</div>
                <div className="text-white/40 text-sm tracking-wide">Accuracy vs final sale</div>
              </div>
            </div>
          </div>
        </section>

        {/* 7. CTA Final */}
        <section className="py-32 border-t border-white/5 text-center">
          <div className="max-w-3xl mx-auto px-6">
            <h2 className="font-display font-bold text-4xl text-white mb-6">Ready to price your hardware?</h2>
            <p className="text-white/50 mb-10 font-light">No account needed. First estimate is free.</p>
            <Link to="/estimar" className="inline-block bg-accent hover:bg-accent-hover text-black font-semibold px-10 py-4 rounded-[6px] transition-transform hover:-translate-y-0.5 duration-200">
              Get Started Now
            </Link>
          </div>
        </section>
      </main>

      {/* 8. Footer */}
      <footer className="border-t border-white/5 py-8">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center">
          <div className="font-display font-bold text-xl tracking-tight mb-4 md:mb-0">
            <span className="text-white/80">Rig</span><span className="text-accent/80">fy</span>
          </div>
          <div className="text-white/30 text-sm">
            &copy; {new Date().getFullYear()} Rigfy. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
};
