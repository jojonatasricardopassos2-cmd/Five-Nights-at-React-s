
import React from 'react';
import { AnimatronicId, Language, Difficulty } from '../types';
import { TRANSLATIONS } from '../constants';
import { RotateCcw, Lightbulb, DoorOpen, Fan, Snowflake } from 'lucide-react';

interface OfficeProps {
  viewX: number; // 0 to 100 percentage
  leftDoorClosed: boolean;
  rightDoorClosed: boolean;
  leftLightOn: boolean;
  rightLightOn: boolean;
  flashlightOn: boolean;
  ventLightOn: boolean;
  ventDoorState: 'CLOSED' | 'OPEN';
  fanOn: boolean;
  viewMode: 'FRONT' | 'BACK';
  animatronicsInOffice: AnimatronicId[]; // Which animatronics are visibly attacking/in office
  animatronicsInVent: AnimatronicId[]; // Who is in the vent blind spot
  toggleDoor: (side: 'left' | 'right') => void;
  toggleLight: (side: 'left' | 'right') => void;
  toggleFlashlight: () => void;
  toggleVentLight: () => void;
  toggleVentDoor: () => void;
  toggleFan: () => void;
  setViewMode: (mode: 'FRONT' | 'BACK') => void;
  language: Language;
  difficulty: Difficulty;
  isPowerOut: boolean;
  temperature: number;
}

const Office: React.FC<OfficeProps> = ({
  viewX,
  leftDoorClosed,
  rightDoorClosed,
  leftLightOn,
  rightLightOn,
  flashlightOn,
  ventLightOn,
  ventDoorState,
  fanOn,
  viewMode,
  animatronicsInOffice,
  animatronicsInVent,
  toggleDoor,
  toggleLight,
  toggleFlashlight,
  toggleVentLight,
  toggleVentDoor,
  toggleFan,
  setViewMode,
  language,
  difficulty,
  isPowerOut,
  temperature
}) => {
  const t = TRANSLATIONS[language];
  const isFrozen = temperature < 50 && difficulty === 'HARD';

  // POWER OUT VISUAL (Pitch Black with Freddy Eyes)
  if (isPowerOut) {
      return (
          <div className="w-full h-full bg-black flex items-center justify-center overflow-hidden relative">
              <div className="absolute inset-0 bg-black z-50"></div>
              {/* Freddy Eyes */}
              <div className="z-[60] animate-pulse opacity-80">
                   <div className="flex gap-16">
                       <div className="w-8 h-8 bg-blue-200 rounded-full shadow-[0_0_20px_blue] animate-[ping_3s_infinite]"></div>
                       <div className="w-8 h-8 bg-blue-200 rounded-full shadow-[0_0_20px_blue] animate-[ping_3s_infinite]"></div>
                   </div>
                   {/* Faint Face Outline (Optional/Subtle) */}
                   <div className="absolute top-[-40px] left-[-30px] w-32 h-32 border-4 border-gray-800 rounded-full opacity-10"></div>
              </div>
          </div>
      )
  }

  // If we are looking BACK
  if (viewMode === 'BACK') {
      const isForcedOpen = ventDoorState === 'OPEN';
      
      return (
          <div className="relative w-full h-full bg-zinc-900 flex flex-col items-center justify-center border-8 border-gray-800 shadow-[inset_0_0_100px_black]">
             
             {/* Return Button */}
             <div className="absolute top-10 w-full flex justify-center z-50">
                 <button 
                    onClick={() => setViewMode('FRONT')}
                    className="bg-gray-700 hover:bg-gray-600 border-2 border-white px-8 py-2 text-xl font-bold rounded flex items-center gap-2"
                 >
                     <RotateCcw /> {t.TURN_BACK}
                 </button>
             </div>

             {/* VENTILATION DUCT */}
             <div className="relative w-[60vw] h-[60vh] bg-black border-[20px] border-zinc-700 shadow-2xl flex items-center justify-center overflow-hidden">
                 
                 {/* The Vent Shaft Visual */}
                 <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_#333_0%,_#000_100%)] opacity-50 pointer-events-none"></div>
                 <div className="absolute inset-0 bg-[repeating-linear-gradient(0deg,transparent,transparent_40px,#000_40px,#000_45px)] opacity-30 pointer-events-none"></div>

                 {/* Vent Door Graphic */}
                 <div className={`absolute inset-0 bg-gray-500 border-b-[20px] border-gray-700 transition-transform duration-300 z-20 ${ventDoorState === 'CLOSED' ? 'translate-y-0' : '-translate-y-full'}`}>
                      <div className="absolute inset-0 bg-[repeating-linear-gradient(45deg,#444,#444_10px,#333_10px,#333_20px)]"></div>
                 </div>

                 {/* Inside the Vent (Animatronics) */}
                 <div className="absolute inset-0 flex items-center justify-center z-10">
                      {ventLightOn ? (
                          animatronicsInVent.length > 0 ? (
                              <div className="transform scale-150 transition-all duration-75">
                                  {animatronicsInVent.includes(AnimatronicId.SPRINGTRAP) && (
                                      <div className="text-9xl filter grayscale contrast-125 drop-shadow-[0_0_20px_rgba(0,255,0,0.5)] animate-shake">🧟</div>
                                  )}
                                  {animatronicsInVent.includes(AnimatronicId.GOLDEN_FREDDY) && (
                                      <div className="text-9xl filter brightness-150 drop-shadow-[0_0_20px_rgba(255,255,0,0.8)] animate-pulse">🧸</div>
                                  )}
                              </div>
                          ) : (
                              <div className="w-20 h-20 bg-black/50 rounded-full blur-xl"></div>
                          )
                      ) : (
                          <div className="w-full h-full bg-black"></div>
                      )}
                 </div>
             </div>

             {/* Vent Controls */}
             <div className="flex gap-8 mt-8">
                 <button 
                    onMouseDown={toggleVentLight}
                    onMouseUp={toggleVentLight}
                    onMouseLeave={() => { if(ventLightOn) toggleVentLight() }} 
                    className={`w-24 h-24 rounded-full border-8 flex flex-col items-center justify-center font-bold transition-all active:scale-95 ${ventLightOn ? 'bg-white border-yellow-500 shadow-[0_0_30px_yellow]' : 'bg-gray-800 border-gray-600 text-gray-400'}`}
                 >
                     <Lightbulb size={32} />
                     <span className="text-[10px] mt-1">{t.LIGHT}</span>
                 </button>

                 <button 
                    onClick={toggleVentDoor}
                    className={`w-32 h-24 rounded border-8 flex flex-col items-center justify-center font-bold transition-all active:scale-95 ${!isForcedOpen ? 'bg-green-600 border-green-800 shadow-[0_0_20px_green]' : 'bg-red-600 border-red-800 animate-pulse'}`}
                 >
                     <DoorOpen size={32} />
                     <span className="text-xs mt-1 uppercase">{isForcedOpen ? t.VENT_STATUS_OPEN : t.VENT_STATUS_CLOSED}</span>
                     {isForcedOpen && <span className="text-[10px] font-black blink">CLICK TO CLOSE!</span>}
                 </button>
             </div>

          </div>
      );
  }

  // FRONT VIEW (Standard Office)
  const translateVal = (viewX / 100) * (140 - 100); 

  return (
    <div className="relative w-full h-full overflow-hidden bg-black cursor-crosshair">
      
      {/* Turn Around Button (Bottom Center Overlay) */}
      <div className="absolute bottom-24 left-1/2 -translate-x-1/2 z-50">
           <button 
                onClick={() => setViewMode('BACK')}
                className="bg-gray-800/80 hover:bg-gray-700 text-white border-2 border-gray-500 px-6 py-2 rounded-full font-bold flex items-center gap-2 shadow-lg backdrop-blur-sm transition-all hover:scale-105"
           >
                <RotateCcw size={18} /> {t.TURN_AROUND}
           </button>
      </div>

      {/* Panning Container */}
      <div 
        className="absolute top-0 h-full w-[140vw] flex transition-transform duration-75 ease-out"
        style={{ transform: `translateX(-${translateVal}vw)` }}
      >
        {/* --- LEFT SIDE --- */}
        <div className="relative w-[30vw] h-full bg-zinc-900 border-r-8 border-zinc-800 flex flex-col justify-center items-center">
            {/* Door Frame */}
            <div className="relative w-3/4 h-3/4 bg-black border-4 border-gray-700 shadow-inner overflow-hidden">
                {/* Door Graphic */}
                <div 
                    className={`absolute inset-0 bg-gray-400 border-b-8 border-gray-600 transition-all duration-200 z-10 ${leftDoorClosed ? 'translate-y-0' : '-translate-y-full'}`}
                    style={{ backgroundImage: 'linear-gradient(45deg, #444 25%, transparent 25%, transparent 75%, #444 75%, #444), linear-gradient(45deg, #444 25%, transparent 25%, transparent 75%, #444 75%, #444)', backgroundSize: '20px 20px', backgroundPosition: '0 0, 10px 10px' }}
                />
                {/* Darkness / Animatronic */}
                <div className="absolute inset-0 flex items-end justify-center">
                    {leftLightOn ? (
                        animatronicsInOffice.includes(AnimatronicId.BONNIE) ? (
                            <div className="w-full h-full bg-purple-900 animate-pulse flex items-center justify-center">
                                {/* Bonnie Visual */}
                                <div className="text-9xl drop-shadow-[0_0_15px_rgba(255,255,255,0.5)]">🐰</div>
                            </div>
                        ) : animatronicsInOffice.includes(AnimatronicId.ROXANNE_WOLF) ? (
                            <div className="w-full h-full bg-gray-600 animate-pulse flex items-center justify-center">
                                <div className="text-9xl drop-shadow-[0_0_15px_rgba(200,200,200,0.5)]">🐺</div>
                            </div>
                        ) : (
                            <div className="w-full h-full bg-yellow-100/10" /> 
                        )
                    ) : <div className="w-full h-full bg-black" />}
                </div>
            </div>
            
            {/* Button Panel */}
            <div className="absolute right-2 top-1/2 -translate-y-1/2 bg-gray-300 p-2 rounded border-4 border-gray-500 shadow-lg flex flex-col gap-4">
                <button 
                    onMouseDown={() => toggleDoor('left')}
                    className={`w-12 h-12 rounded-full border-4 shadow-md font-bold text-[10px] flex items-center justify-center ${leftDoorClosed ? 'bg-red-600 border-red-800 scale-95' : 'bg-red-400 border-red-600'} ${isFrozen ? 'cursor-not-allowed opacity-50' : ''}`}
                >
                    {isFrozen ? <Snowflake size={12}/> : t.DOOR}
                </button>
                <button 
                    onMouseDown={() => toggleLight('left')}
                    className={`w-12 h-12 rounded-full border-4 shadow-md font-bold text-[10px] flex items-center justify-center ${leftLightOn ? 'bg-white border-gray-300 scale-95 shadow-[0_0_15px_rgba(255,255,255,0.8)]' : 'bg-blue-300 border-blue-500'}`}
                >
                    {t.LIGHT}
                </button>
            </div>
        </div>

        {/* --- CENTER (HALLWAY) --- */}
        <div className="relative w-[80vw] h-full bg-zinc-900 flex flex-col items-center">
             {/* Main Hallway View */}
             <div className="relative w-1/2 h-full bg-black border-x-[50px] border-t-[20px] border-zinc-800 perspective-1000 shadow-[inset_0_0_100px_black]">
                {/* The "Darkness" down the hall */}
                <div className="absolute inset-0 flex items-center justify-center opacity-100 transition-opacity duration-100">
                    {flashlightOn ? (
                        <div className="absolute inset-0 bg-gradient-to-t from-transparent via-blue-900/10 to-transparent flex items-center justify-center">
                             {/* Flashlight Beam */}
                            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] bg-white opacity-20 blur-[80px] rounded-full pointer-events-none" />
                            
                            {/* Foxy or Freddy in Hall */}
                            {animatronicsInOffice.includes(AnimatronicId.FOXY) && (
                                <div className="text-[180px] animate-bounce drop-shadow-2xl grayscale contrast-125 z-10 transition-all duration-75">
                                    🦊
                                </div>
                            )}
                            {animatronicsInOffice.includes(AnimatronicId.FREDDY) && (
                                <div className="text-[150px] drop-shadow-2xl text-yellow-900 z-0">🐻</div>
                            )}
                            {animatronicsInOffice.includes(AnimatronicId.GLAMROCK_FREDDY) && (
                                <div className="text-[150px] drop-shadow-2xl text-orange-600 z-0 animate-pulse">⚡🐻</div>
                            )}
                        </div>
                    ) : (
                        <div className="absolute inset-0 bg-black" />
                    )}
                </div>
             </div>

             {/* Desk */}
             <div className="absolute bottom-0 w-full h-[30vh] bg-gray-800 border-t-8 border-gray-600 flex justify-center items-end shadow-2xl z-10">
                
                {/* Fan Group (Only in Hard Mode) */}
                {difficulty === 'HARD' && (
                    <div className="mb-4 flex flex-col items-center group relative">
                        <button 
                            onClick={toggleFan}
                            className="absolute -top-8 bg-gray-700 px-2 py-1 text-[8px] text-white rounded border border-gray-500 hover:bg-gray-600 active:bg-green-600"
                        >
                            {fanOn ? 'ON' : 'OFF'}
                        </button>
                        <div className="w-16 h-20 bg-black border border-gray-600 flex items-center justify-center text-green-500 font-mono text-xs shadow-[0_0_10px_rgba(0,255,0,0.2)] text-center cursor-pointer" onClick={toggleFan}>
                            {t.FAN}
                        </div>
                        {/* Fan Blades (CSS Animation) */}
                        <div 
                            className={`w-32 h-4 bg-gray-500 rounded-full mt-[-5px] ${fanOn ? 'animate-spin' : ''}`} 
                            style={{ animationDuration: '0.2s', transform: fanOn ? 'none' : 'rotate(45deg)' }}
                        ></div>
                        <div className="w-2 h-16 bg-gray-700"></div>
                        <div className="w-16 h-4 bg-gray-800 rounded-full"></div>
                    </div>
                )}
                
                {/* If Normal Mode, maybe just show papers or empty desk space */}
                {difficulty === 'NORMAL' && (
                    <div className="mb-4 flex flex-col items-center opacity-50">
                        <div className="w-20 h-2 bg-gray-500 rotate-12"></div>
                        <div className="w-20 h-2 bg-gray-400 -rotate-6 -mt-1"></div>
                    </div>
                )}

                {/* Plushies / Cup */}
                <div className="absolute left-1/4 bottom-10 opacity-80 hover:opacity-100 transition-opacity cursor-pointer">
                    <span className="text-4xl shadow-black drop-shadow-lg">🥤</span>
                </div>
                
                {/* Nose Honk Area */}
                <div className="absolute left-1/2 bottom-1/2 -translate-x-1/2 text-5xl opacity-20 pointer-events-none">
                    POSTER
                </div>
             </div>
        </div>

        {/* --- RIGHT SIDE --- */}
        <div className="relative w-[30vw] h-full bg-zinc-900 border-l-8 border-zinc-800 flex flex-col justify-center items-center">
            {/* Door Frame */}
            <div className="relative w-3/4 h-3/4 bg-black border-4 border-gray-700 shadow-inner overflow-hidden">
                <div 
                    className={`absolute inset-0 bg-gray-400 border-b-8 border-gray-600 transition-all duration-200 z-10 ${rightDoorClosed ? 'translate-y-0' : '-translate-y-full'}`}
                    style={{ backgroundImage: 'linear-gradient(45deg, #444 25%, transparent 25%, transparent 75%, #444 75%, #444), linear-gradient(45deg, #444 25%, transparent 25%, transparent 75%, #444 75%, #444)', backgroundSize: '20px 20px', backgroundPosition: '0 0, 10px 10px' }}
                />
                 {/* Darkness / Animatronic */}
                 <div className="absolute inset-0 flex items-end justify-center">
                    {rightLightOn ? (
                        animatronicsInOffice.includes(AnimatronicId.CHICA) ? (
                            <div className="w-full h-full bg-yellow-900 animate-pulse flex items-center justify-center">
                                {/* Chica Visual */}
                                <div className="text-9xl drop-shadow-[0_0_15px_rgba(255,255,255,0.5)]">🐤</div>
                            </div>
                        ) : animatronicsInOffice.includes(AnimatronicId.GLAMROCK_CHICA) ? (
                            <div className="w-full h-full bg-pink-900 animate-pulse flex items-center justify-center">
                                <div className="text-9xl drop-shadow-[0_0_15px_rgba(255,100,255,0.5)]">⚡🐤</div>
                            </div>
                        ) : (
                            <div className="w-full h-full bg-yellow-100/10" /> 
                        )
                    ) : <div className="w-full h-full bg-black" />}
                 </div>
            </div>

             {/* Button Panel */}
             <div className="absolute left-2 top-1/2 -translate-y-1/2 bg-gray-300 p-2 rounded border-4 border-gray-500 shadow-lg flex flex-col gap-4">
                <button 
                    onMouseDown={() => toggleDoor('right')}
                    className={`w-12 h-12 rounded-full border-4 shadow-md font-bold text-[10px] flex items-center justify-center ${rightDoorClosed ? 'bg-red-600 border-red-800 scale-95' : 'bg-red-400 border-red-600'} ${isFrozen ? 'cursor-not-allowed opacity-50' : ''}`}
                >
                    {isFrozen ? <Snowflake size={12}/> : t.DOOR}
                </button>
                <button 
                    onMouseDown={() => toggleLight('right')}
                    className={`w-12 h-12 rounded-full border-4 shadow-md font-bold text-[10px] flex items-center justify-center ${rightLightOn ? 'bg-white border-gray-300 scale-95 shadow-[0_0_15px_rgba(255,255,255,0.8)]' : 'bg-blue-300 border-blue-500'}`}
                >
                    {t.LIGHT}
                </button>
            </div>
        </div>
      </div>
      
      {/* Flashlight Click Area (Invisible Overlay for center) */}
      <div 
        className="absolute top-0 left-[30vw] w-[40vw] h-[80vh] z-20 cursor-crosshair"
        onClick={toggleFlashlight}
      ></div>
    </div>
  );
};

export default Office;
