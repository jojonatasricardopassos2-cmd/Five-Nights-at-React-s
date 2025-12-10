
import React from 'react';
import { CameraId, Language } from '../types';
import { CAM_NAMES, TRANSLATIONS } from '../constants';
import { Wind, ShieldAlert } from 'lucide-react';

interface CameraSystemProps {
  currentCam: CameraId;
  onSelectCam: (cam: CameraId) => void;
  animatronicLocations: Record<string, string>;
  isOpen: boolean;
  musicBoxLevel: number;
  onWindMusicBox: (winding: boolean) => void;
  language: Language;
  systemMode: 'CAMERAS' | 'DUCTS';
  setSystemMode: (mode: 'CAMERAS' | 'DUCTS') => void;
  ventSnareActive: boolean;
  toggleVentSnare: () => void;
}

const CameraSystem: React.FC<CameraSystemProps> = ({ 
  currentCam, 
  onSelectCam, 
  animatronicLocations, 
  isOpen,
  musicBoxLevel,
  onWindMusicBox,
  language,
  systemMode,
  setSystemMode,
  ventSnareActive,
  toggleVentSnare
}) => {
  if (!isOpen) return null;

  const t = TRANSLATIONS[language];

  // Helper to render visuals on the "screen"
  const renderScreenContent = () => {
    let occupants: string[] = [];
    
    // Check who is at the current camera
    Object.entries(animatronicLocations).forEach(([name, location]) => {
      if (location === currentCam) {
        occupants.push(name);
      }
    });

    if (currentCam === CameraId.CAM_6) {
        return (
            <div className="flex flex-col items-center justify-center h-full text-gray-500 animate-pulse">
                <p>{t.AUDIO_ONLY}</p>
                <p className="text-xs">{t.CAM_DISABLED}</p>
            </div>
        )
    }

    return (
      <div className="relative w-full h-full flex flex-col items-center justify-center pointer-events-none">
        {/* Placeholder for Room Image Grid */}
        <div className="absolute inset-0 border-2 border-gray-800 opacity-20 bg-gray-900 grid grid-cols-8 grid-rows-8" />
        
        {/* Vent Overlay */}
        {(currentCam.startsWith('CAM_V')) && (
            <div className="absolute inset-0 border-8 border-zinc-800 opacity-50 bg-[repeating-linear-gradient(45deg,transparent,transparent_10px,#000_10px,#000_20px)]" />
        )}

        {occupants.length > 0 && (
          <div className="z-10 text-6xl font-black text-gray-900 drop-shadow-[0_0_10px_rgba(255,255,255,0.5)] animate-bounce text-center flex gap-4">
            {occupants.map(name => (
                <div key={name}>
                    {name === 'Puppet' ? '🎭' : 
                     name === 'Springtrap' ? '🧟' :
                     name === 'GoldenFreddy' ? '🧸' :
                     name === 'Freddy' ? '🐻' :
                     name === 'Bonnie' ? '🐰' :
                     name === 'Chica' ? '🐤' :
                     name === 'Foxy' ? '🦊' : 
                     name === 'GlamrockFreddy' ? '⚡🐻' :
                     name === 'GlamrockChica' ? '⚡🐤' :
                     name === 'RoxanneWolf' ? '🐺' : name}
                </div>
            ))}
          </div>
        )}
        
        {/* Special Case: Pirate Cove */}
        {currentCam === CameraId.CAM_1C && (
            <div className="absolute bottom-10">
                <div className="w-32 h-40 bg-purple-900/50 border-2 border-purple-500/50 flex items-center justify-center text-center text-white font-bold">
                   {animatronicLocations['Foxy'] === CameraId.CAM_1C ? t.CURTAINS_CLOSED : t.ITS_ME}
                </div>
            </div>
        )}

        {/* Special Case: Prize Corner (Puppet) */}
        {currentCam === CameraId.CAM_PRIZE && (
            <div className="absolute inset-0 flex flex-col items-center justify-center">
                 {!occupants.includes('Puppet') && (
                     <div className="text-4xl text-red-600 font-bold animate-ping">{t.BOX_EMPTY}</div>
                 )}
                 {occupants.includes('Puppet') && (
                     <div className="text-6xl">🎁</div>
                 )}
            </div>
        )}
      </div>
    );
  };

  return (
    <div className="absolute inset-0 z-30 bg-black flex flex-col items-center justify-center p-4 border-8 border-gray-800">
      <div className="relative w-full h-full max-w-5xl border-4 border-gray-600 bg-black overflow-hidden shadow-[0_0_50px_rgba(0,255,0,0.1)]">
        
        {/* The Screen View */}
        <div className="absolute inset-0 bg-gray-900/90">
            {renderScreenContent()}
        </div>

        {/* Recording Overlay */}
        <div className="absolute top-4 left-6 flex items-center gap-2 z-20 pointer-events-none">
            <div className="w-4 h-4 rounded-full bg-red-600 animate-pulse" />
            <span className="text-white font-mono text-xl tracking-widest">{t.RECORDING}</span>
        </div>
        <div className="absolute top-4 right-6 z-20 pointer-events-none">
            <span className="text-white font-mono text-xl">{CAM_NAMES[language][currentCam]}</span>
        </div>

        {/* Music Box Control (Only visible on CAM_PRIZE) */}
        {currentCam === CameraId.CAM_PRIZE && (
            <div className="absolute bottom-6 left-6 z-50 flex flex-col gap-2 w-64 select-none">
                <div className="flex justify-between text-white text-xs font-mono">
                    <span>{t.MUSIC_BOX}</span>
                    <span className={musicBoxLevel < 20 ? 'text-red-500 animate-ping' : ''}>{Math.floor(musicBoxLevel)}%</span>
                </div>
                {/* Progress Bar */}
                <div className="w-full h-4 bg-gray-800 border border-gray-500 rounded relative overflow-hidden">
                    <div 
                        className={`h-full transition-all duration-100 ${musicBoxLevel < 20 ? 'bg-red-600' : 'bg-blue-400'}`}
                        style={{ width: `${musicBoxLevel}%` }}
                    />
                </div>
                <button 
                    onMouseDown={(e) => { e.preventDefault(); onWindMusicBox(true); }}
                    onMouseUp={(e) => { e.preventDefault(); onWindMusicBox(false); }}
                    onMouseLeave={(e) => { e.preventDefault(); onWindMusicBox(false); }}
                    onTouchStart={(e) => { e.preventDefault(); onWindMusicBox(true); }}
                    onTouchEnd={(e) => { e.preventDefault(); onWindMusicBox(false); }}
                    className="w-full py-4 bg-gray-700 hover:bg-gray-600 active:bg-blue-600 border-2 border-white text-white font-bold flex items-center justify-center gap-2 cursor-pointer active:scale-95 transition-transform"
                >
                    <Wind size={20} /> {t.WIND_BOX}
                </button>
            </div>
        )}

        {/* Vent Snare Control (Visible on Vent Cams) */}
        {(currentCam.startsWith('CAM_V')) && (
             <div className="absolute bottom-6 left-6 z-50 flex flex-col gap-2 w-64 select-none">
                <button 
                    onClick={toggleVentSnare}
                    className={`w-full py-4 border-2 border-white text-white font-bold flex items-center justify-center gap-2 cursor-pointer transition-colors ${ventSnareActive ? 'bg-green-600 hover:bg-green-500' : 'bg-red-900 hover:bg-red-800'}`}
                >
                    <ShieldAlert size={20} /> {ventSnareActive ? t.VENT_SEALED : t.VENT_OPEN}
                </button>
             </div>
        )}

        {/* Map UI */}
        <div className="absolute bottom-4 right-4 w-72 h-64 bg-gray-900/90 border border-green-500/30 p-2 z-40 flex flex-col">
            
            {/* System Toggles */}
            <div className="flex w-full mb-2 border-b border-gray-700 pb-1 gap-1">
                 <button 
                    onClick={() => setSystemMode('CAMERAS')}
                    className={`flex-1 text-[9px] py-1 border ${systemMode === 'CAMERAS' ? 'bg-green-600 text-white border-white' : 'bg-gray-800 text-gray-400 border-gray-600'}`}
                 >
                    {t.SYSTEM_CAMS}
                 </button>
                 <button 
                    onClick={() => setSystemMode('DUCTS')}
                    className={`flex-1 text-[9px] py-1 border ${systemMode === 'DUCTS' ? 'bg-green-600 text-white border-white' : 'bg-gray-800 text-gray-400 border-gray-600'}`}
                 >
                    {t.SYSTEM_DUCTS}
                 </button>
            </div>

            <div className="relative w-full h-full flex-1 bg-black/50">
                {/* Standard Map */}
                {systemMode === 'CAMERAS' && (
                    <>
                        <button onClick={() => onSelectCam(CameraId.CAM_1A)} className={`absolute top-2 left-1/2 -translate-x-1/2 w-12 h-8 border ${currentCam === CameraId.CAM_1A ? 'bg-green-500 animate-pulse' : 'bg-gray-700'} text-[10px]`}>1A</button>
                        <button onClick={() => onSelectCam(CameraId.CAM_1B)} className={`absolute top-12 left-1/2 -translate-x-1/2 w-12 h-10 border ${currentCam === CameraId.CAM_1B ? 'bg-green-500 animate-pulse' : 'bg-gray-700'} text-[10px]`}>1B</button>
                        <button onClick={() => onSelectCam(CameraId.CAM_5)} className={`absolute top-10 left-4 w-8 h-8 border ${currentCam === CameraId.CAM_5 ? 'bg-green-500 animate-pulse' : 'bg-gray-700'} text-[10px]`}>5</button>
                        <button onClick={() => onSelectCam(CameraId.CAM_1C)} className={`absolute top-16 left-2 w-8 h-10 border ${currentCam === CameraId.CAM_1C ? 'bg-green-500 animate-pulse' : 'bg-gray-700'} text-[10px]`}>1C</button>
                        <button onClick={() => onSelectCam(CameraId.CAM_6)} className={`absolute bottom-2 right-2 w-10 h-10 border ${currentCam === CameraId.CAM_6 ? 'bg-green-500 animate-pulse' : 'bg-gray-700'} text-[10px]`}>6</button>
                        <button onClick={() => onSelectCam(CameraId.CAM_2A)} className={`absolute top-24 left-12 w-8 h-12 border ${currentCam === CameraId.CAM_2A ? 'bg-green-500 animate-pulse' : 'bg-gray-700'} text-[10px]`}>2A</button>
                        <button onClick={() => onSelectCam(CameraId.CAM_4A)} className={`absolute top-24 right-12 w-8 h-12 border ${currentCam === CameraId.CAM_4A ? 'bg-green-500 animate-pulse' : 'bg-gray-700'} text-[10px]`}>4A</button>
                        <button onClick={() => onSelectCam(CameraId.CAM_2B)} className={`absolute bottom-4 left-12 w-8 h-8 border ${currentCam === CameraId.CAM_2B ? 'bg-green-500 animate-pulse' : 'bg-gray-700'} text-[10px]`}>2B</button>
                        <button onClick={() => onSelectCam(CameraId.CAM_4B)} className={`absolute bottom-4 right-12 w-8 h-8 border ${currentCam === CameraId.CAM_4B ? 'bg-green-500 animate-pulse' : 'bg-gray-700'} text-[10px]`}>4B</button>
                        <button onClick={() => onSelectCam(CameraId.CAM_PRIZE)} className={`absolute top-2 right-4 w-12 h-12 border ${currentCam === CameraId.CAM_PRIZE ? 'bg-green-500 animate-pulse' : 'bg-gray-700'} text-[10px]`}>PRIZE</button>
                    </>
                )}

                {/* Ducts Map (Expanded to 5 cams) */}
                {systemMode === 'DUCTS' && (
                    <div className="absolute inset-0 flex flex-col items-center p-2 gap-2">
                        <div className="flex gap-2 w-full justify-center">
                            <button onClick={() => onSelectCam(CameraId.CAM_V1)} className={`w-10 h-8 border ${currentCam === CameraId.CAM_V1 ? 'bg-green-500' : 'bg-gray-700'} text-[9px]`}>V1</button>
                            <button onClick={() => onSelectCam(CameraId.CAM_V2)} className={`w-10 h-8 border ${currentCam === CameraId.CAM_V2 ? 'bg-green-500' : 'bg-gray-700'} text-[9px]`}>V2</button>
                        </div>
                        <div className="flex gap-2 w-full justify-center">
                            <button onClick={() => onSelectCam(CameraId.CAM_V3)} className={`w-10 h-8 border ${currentCam === CameraId.CAM_V3 ? 'bg-green-500' : 'bg-gray-700'} text-[9px]`}>V3</button>
                            <button onClick={() => onSelectCam(CameraId.CAM_V4)} className={`w-10 h-8 border ${currentCam === CameraId.CAM_V4 ? 'bg-green-500' : 'bg-gray-700'} text-[9px]`}>V4</button>
                        </div>
                         <button onClick={() => onSelectCam(CameraId.CAM_V5)} className={`w-10 h-8 border ${currentCam === CameraId.CAM_V5 ? 'bg-green-500' : 'bg-gray-700'} text-[9px]`}>V5</button>
                        
                        <div className="mt-4 w-16 h-16 border-2 border-red-500 rounded-full flex items-center justify-center text-[8px] bg-red-900/50">
                            OFFICE
                        </div>
                    </div>
                )}
            </div>
        </div>

        {/* Scanlines on Tablet */}
        <div className="absolute inset-0 pointer-events-none bg-[url('https://media.giphy.com/media/26tn33aiTi1jkl6H6/giphy.gif')] opacity-10 mix-blend-screen" />
      </div>
    </div>
  );
};

export default CameraSystem;
