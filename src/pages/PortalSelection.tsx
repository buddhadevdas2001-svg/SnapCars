
interface PortalSelectionProps {
  onNavigate: (page: string) => void;
  onBackToHome: () => void;
}

export default function PortalSelection({ onNavigate, onBackToHome }: PortalSelectionProps) {
  return (
    <div className="min-h-screen bg-black flex items-center justify-center p-4 sm:p-6 md:p-8 text-white font-sans">
      <main className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-16 items-center">
        {/* Left Card: Promo Visual */}
        <div className="hidden md:flex flex-col justify-between relative overflow-hidden rounded-3xl p-8 lg:p-12 min-h-[500px] bg-linear-to-b from-[#111622] to-[#0A0D14] border border-white/5 shadow-2xl">
          {/* Background Car Silhouette Overlay (using Rectangle6.png if available, else fallback gradient) */}
          <div className="absolute inset-0 z-0 opacity-40">
            <img 
              src="./img/Rectangle6.png" 
              alt="Background silhouette" 
              className="w-full h-full object-cover"
              onError={(e) => {
                (e.target as HTMLImageElement).style.display = 'none';
              }}
            />
          </div>

          <div className="z-10">
            <div className="flex items-center gap-2">
              <button 
                onClick={onBackToHome}
                className="tracking-wide flex items-center gap-1 cursor-pointer focus:outline-none"
              >
                <img src="./img/bg_logo.png" alt="logo" className="h-12 w-auto object-contain" />
              </button>
            </div>
          </div>

          <div className="z-10 text-center flex flex-col items-center space-y-4">
            <div className="space-y-1">
              <h2 className="text-2xl lg:text-3xl font-bold tracking-wider uppercase">Ride Your Way</h2>
              <p className="text-xs text-gray-400 tracking-wide">Affordable cars for your daily drives</p>
            </div>

            <div className="flex items-center gap-2 pt-2">
              <span className="w-6 h-1 rounded-full bg-white/40"></span>
              <span className="w-6 h-1 rounded-full bg-white/40"></span>
              <span className="w-8 h-1 rounded-full bg-white"></span>
            </div>
          </div>
        </div>

        {/* Right Section: Selection Buttons */}
        <div className="w-full max-w-md mx-auto lg:max-w-none bg-zinc-950/40 border border-zinc-900 rounded-3xl p-6 sm:p-10 lg:p-12 space-y-12 shadow-xl backdrop-blur-sm">
          
          {/* User Portal Option */}
          <button
            onClick={() => onNavigate('dashboard')}
            className="w-full text-left block group relative space-y-3 p-6 rounded-2xl hover:bg-zinc-900/30 border border-transparent hover:border-zinc-800/40 transition-all duration-300 cursor-pointer focus:outline-none"
          >
            <div className="space-y-1 text-center">
              <span className="text-xs font-bold tracking-widest text-sky-400 uppercase block group-hover:scale-105 transition-transform duration-300">
                User Portal
              </span>
              <h3 className="text-xl sm:text-2xl font-medium tracking-wide text-gray-300">
                Become a <span className="font-bold text-white group-hover:text-sky-400 transition-colors">Customer</span>
              </h3>
            </div>
          </button>

          <div className="relative flex py-2 items-center">
            <div className="grow border-t border-zinc-800/60"></div>
            <span className="shrink mx-4 text-[10px] font-black uppercase tracking-[0.3em] text-zinc-600">OR</span>
            <div className="grow border-t border-zinc-800/60"></div>
          </div>

          {/* Admin Portal Option */}
          <button
            onClick={() => onNavigate('admin_dashboard')}
            className="w-full text-left block group relative space-y-3 p-6 rounded-2xl hover:bg-zinc-900/30 border border-transparent hover:border-zinc-800/40 transition-all duration-300 cursor-pointer focus:outline-none"
          >
            <div className="space-y-1 text-center">
              <span className="text-xs font-bold tracking-widest text-sky-400 uppercase block group-hover:scale-105 transition-transform duration-300">
                Admin Portal
              </span>
              <h3 className="text-xl sm:text-2xl font-medium tracking-wide text-gray-300">
                Become a <span className="font-bold text-white group-hover:text-sky-400 transition-colors">Host</span>
              </h3>
            </div>
          </button>

        </div>
      </main>
    </div>
  );
}
