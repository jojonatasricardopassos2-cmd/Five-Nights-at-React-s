import React, { useState, useEffect, useRef } from 'react';
import { CameraId, GameStatus, AnimatronicId, AnimatronicState, GameState, Language, Difficulty } from './types';
import { TICK_RATE_MS, PATHS, MOVEMENT_CHECK_INTERVAL, TRANSLATIONS, JUMPSCARE_SOUNDS, AMBIENCE_SOUND } from './constants';
import CameraSystem from './components/CameraSystem';
import Office from './components/Office';
import StaticNoise from './components/StaticNoise';
import { Battery, AlertTriangle, Monitor, Shield, Star, Play, ChevronLeft, ChevronRight, Globe, Thermometer, Snowflake, Flame } from 'lucide-react';

const INITIAL_STATE: GameState = {
  status: GameStatus.MENU,
  night: 1,
  difficulty: 'NORMAL',
  stars: 0,
  time: 0,
  power: 100,
  usage: 1,
  viewMode: 'FRONT',
  camerasOpen: false,
  cameraSystemMode: 'CAMERAS',
  currentCamera: CameraId.CAM_1A,
  maskOn: false,
  flashlightOn: false,
  leftDoorClosed: false,
  rightDoorClosed: false,
  ventSnareActive: false,
  ventDoorState: 'CLOSED', // Default closed/safe
  ventLightOn: false,
  leftLightOn: false,
  rightLightOn: false,
  fanOn: true, 
  temperature: 60,
  musicBoxLevel: 100,
  unlockedCustomNight: false,
  powerOutTimer: 10,
  animatronics: {
    [AnimatronicId.FREDDY]: { id: AnimatronicId.FREDDY, location: CameraId.CAM_1A, aiLevel: 0, movementOpportunity: 0 },
    [AnimatronicId.BONNIE]: { id: AnimatronicId.BONNIE, location: CameraId.CAM_1A, aiLevel: 0, movementOpportunity: 0 },
    [AnimatronicId.CHICA]: { id: AnimatronicId.CHICA, location: CameraId.CAM_1A, aiLevel: 0, movementOpportunity: 0 },
    [AnimatronicId.FOXY]: { id: AnimatronicId.FOXY, location: CameraId.CAM_1C, aiLevel: 0, movementOpportunity: 0, stageState: 0, patience: 10 },
    [AnimatronicId.GOLDEN_FREDDY]: { id: AnimatronicId.GOLDEN_FREDDY, location: CameraId.CAM_V1, aiLevel: 0, movementOpportunity: 0 },
    [AnimatronicId.PUPPET]: { id: AnimatronicId.PUPPET, location: CameraId.CAM_PRIZE, aiLevel: 0, movementOpportunity: 0 },
    [AnimatronicId.SPRINGTRAP]: { id: AnimatronicId.SPRINGTRAP, location: CameraId.CAM_V1, aiLevel: 0, movementOpportunity: 0 },
    [AnimatronicId.GLAMROCK_FREDDY]: { id: AnimatronicId.GLAMROCK_FREDDY, location: CameraId.CAM_1A, aiLevel: 0, movementOpportunity: 0 },
    [AnimatronicId.GLAMROCK_CHICA]: { id: AnimatronicId.GLAMROCK_CHICA, location: CameraId.CAM_1A, aiLevel: 0, movementOpportunity: 0 },
    [AnimatronicId.ROXANNE_WOLF]: { id: AnimatronicId.ROXANNE_WOLF, location: CameraId.CAM_1A, aiLevel: 0, movementOpportunity: 0 },
  },
};

const NIGHT_DIFFICULTY = {
  1: { Freddy: 0, Bonnie: 3, Chica: 3, Foxy: 1, Puppet: 2, Springtrap: 0, GoldenFreddy: 0, GlamrockFreddy: 0, GlamrockChica: 0, RoxanneWolf: 0 },
  2: { Freddy: 1, Bonnie: 5, Chica: 5, Foxy: 2, Puppet: 4, Springtrap: 0, GoldenFreddy: 0, GlamrockFreddy: 0, GlamrockChica: 0, RoxanneWolf: 0 },
  3: { Freddy: 3, Bonnie: 7, Chica: 7, Foxy: 4, Puppet: 6, Springtrap: 5, GoldenFreddy: 5, GlamrockFreddy: 8, GlamrockChica: 8, RoxanneWolf: 8 },
  4: { Freddy: 5, Bonnie: 10, Chica: 10, Foxy: 8, Puppet: 8, Springtrap: 10, GoldenFreddy: 10, GlamrockFreddy: 12, GlamrockChica: 12, RoxanneWolf: 12 },
  5: { Freddy: 8, Bonnie: 12, Chica: 12, Foxy: 12, Puppet: 10, Springtrap: 15, GoldenFreddy: 15, GlamrockFreddy: 15, GlamrockChica: 15, RoxanneWolf: 15 },
};

// Component for the animated title letters
const FallingTitle: React.FC<{ text: string }> = ({ text }) => {
  const letters = text.split('');
  return (
    <h1 className="text-5xl md:text-7xl font-bold tracking-tighter drop-shadow-[0_0_10px_rgba(255,0,0,0.8)] text-red-600 text-center flex flex-wrap justify-center gap-1">
      {letters.map((char, index) => (
        <span
          key={index}
          className="falling-letter"
          style={{ animationDelay: `${index * 0.1}s` }}
        >
          {char === ' ' ? '\u00A0' : char}
        </span>
      ))}
    </h1>
  );
};

export default function App() {
  const [gameState, setGameState] = useState<GameState>(INITIAL_STATE);
  const [viewX, setViewX] = useState(50); 
  const [windingMusicBox, setWindingMusicBox] = useState(false);
  const [language, setLanguage] = useState<Language>('pt');
  const [customAI, setCustomAI] = useState<Record<AnimatronicId, number>>({
      [AnimatronicId.FREDDY]: 0,
      [AnimatronicId.BONNIE]: 0,
      [AnimatronicId.CHICA]: 0,
      [AnimatronicId.FOXY]: 0,
      [AnimatronicId.GOLDEN_FREDDY]: 0,
      [AnimatronicId.PUPPET]: 0,
      [AnimatronicId.SPRINGTRAP]: 0,
      [AnimatronicId.GLAMROCK_FREDDY]: 0,
      [AnimatronicId.GLAMROCK_CHICA]: 0,
      [AnimatronicId.ROXANNE_WOLF]: 0,
  });
  
  // Use Ref for accumulator to prevent useEffect dependency loops and re-renders
  const timeAccumulatorRef = useRef(0);
  
  const tickRef = useRef<any>(null);
  const ventTimerRef = useRef<number>(0); 
  const ambienceRef = useRef<HTMLAudioElement | null>(null);
  const t = TRANSLATIONS[language];

  // Mouse Pan
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (gameState.status !== GameStatus.PLAYING && gameState.status !== GameStatus.POWER_OUT) return;
      const xPercent = (e.clientX / window.innerWidth) * 100;
      setViewX(xPercent);
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [gameState.status]);

  // Ambience Audio
  useEffect(() => {
    if (gameState.status === GameStatus.PLAYING) {
        if (!ambienceRef.current) {
            ambienceRef.current = new Audio(AMBIENCE_SOUND);
            ambienceRef.current.loop = true;
            ambienceRef.current.volume = 0.2;
        }
        ambienceRef.current.play().catch(() => {});
    } else {
        if (ambienceRef.current) {
            ambienceRef.current.pause();
        }
    }
  }, [gameState.status]);

  // ROBUST JUMPSCARE AUDIO
  useEffect(() => {
      if (gameState.status === GameStatus.JUMPSCARE) {
          const sound = JUMPSCARE_SOUNDS[Math.floor(Math.random() * JUMPSCARE_SOUNDS.length)];
          const audio = new Audio(sound);
          audio.volume = 1.0;
          audio.play().catch(e => console.error("Audio Playback Error:", e));
      }
  }, [gameState.status]);

  // Main Loop
  useEffect(() => {
    if (gameState.status !== GameStatus.PLAYING && gameState.status !== GameStatus.POWER_OUT) return;
    
    // Clear existing interval if any to avoid duplicates
    if (tickRef.current) clearInterval(tickRef.current);

    tickRef.current = setInterval(gameTick, TICK_RATE_MS);
    return () => clearInterval(tickRef.current);
  }, [gameState.status]); // Only restart loop on status change

  // Separate Fast Loop for Music Box Winding
  useEffect(() => {
      let interval: any;
      if (gameState.status === GameStatus.PLAYING && windingMusicBox && gameState.camerasOpen && gameState.currentCamera === CameraId.CAM_PRIZE) {
          interval = setInterval(() => {
              setGameState(prev => ({
                  ...prev,
                  musicBoxLevel: Math.min(100, prev.musicBoxLevel + 3) // Fast recharge
              }));
          }, 100); 
      }
      return () => clearInterval(interval);
  }, [windingMusicBox, gameState.status, gameState.camerasOpen, gameState.currentCamera]);

  // AI Loop
  useEffect(() => {
    if (gameState.status !== GameStatus.PLAYING) return;
    const aiInterval = setInterval(handleAI, 1000); 
    return () => clearInterval(aiInterval);
  }, [gameState.status]);

  const toggleCamera = () => {
    setGameState(prev => ({
        ...prev,
        camerasOpen: !prev.camerasOpen,
        leftLightOn: false,
        rightLightOn: false,
        flashlightOn: false,
        viewMode: 'FRONT'
    }));
  };

  const toggleMask = () => {
      setGameState(prev => ({
          ...prev,
          maskOn: !prev.maskOn,
          camerasOpen: false,
          flashlightOn: false
      }));
  };
  
  const toggleFan = () => {
      if (gameState.difficulty !== 'HARD') return;
      setGameState(prev => ({ ...prev, fanOn: !prev.fanOn }));
  };

  const gameTick = () => {
    setGameState(prev => {
        // --- TIME SYSTEM ---
        let newTime = prev.time;
        // Use ref for accumulator
        let nextTimeAccumulator = timeAccumulatorRef.current + TICK_RATE_MS;
        
        let secondsPerHour = 20; 
        
        if (prev.difficulty === 'HARD') {
            secondsPerHour = 40; 
        } else {
            if (prev.night === 1 || prev.night === 2 || prev.night === 3) {
                secondsPerHour = 20;
            } else {
                secondsPerHour = 40; 
            }
        }
        
        const msPerHour = secondsPerHour * 1000;

        if (nextTimeAccumulator >= msPerHour) {
            newTime += 1;
            nextTimeAccumulator = 0; 
        }

        // Update Ref
        timeAccumulatorRef.current = nextTimeAccumulator;

        if (newTime >= 6) {
            return { ...prev, status: GameStatus.WIN };
        }

        // --- POWER OUT PHASE ---
        if (prev.status === GameStatus.POWER_OUT) {
             const newTimer = prev.powerOutTimer - 1;
             
             if (newTimer <= 0) {
                 return { ...prev, status: GameStatus.JUMPSCARE, jumpscareTarget: AnimatronicId.FREDDY };
             }
             
             return { ...prev, time: newTime, powerOutTimer: newTimer };
        }

        // --- POWER SYSTEM ---
        let powerDrain = 0;
        
        const oneDoorClosed = (prev.leftDoorClosed && !prev.rightDoorClosed) || (!prev.leftDoorClosed && prev.rightDoorClosed);
        const bothDoorsClosed = prev.leftDoorClosed && prev.rightDoorClosed;
        
        if (oneDoorClosed) powerDrain += 0.33;
        if (bothDoorsClosed) powerDrain += 2.0;
        
        // Vent Door Drains 0.5/sec (1 every 2 seconds)
        if (prev.ventDoorState === 'CLOSED') {
            powerDrain += 0.5;
        }
        
        if (prev.leftLightOn || prev.rightLightOn || prev.flashlightOn || prev.ventLightOn) {
            powerDrain += 0.5;
        }

        if (prev.camerasOpen) {
            powerDrain += 0.2;
        }

        const usage = Math.min(5, Math.ceil(powerDrain));
        const newPower = Math.max(0, prev.power - powerDrain);

        if (newPower <= 0) {
            return { 
                ...prev, 
                power: 0, 
                status: GameStatus.POWER_OUT, 
                powerOutTimer: 10, 
                leftDoorClosed: false, rightDoorClosed: false, ventSnareActive: false, 
                ventDoorState: 'CLOSED', leftLightOn: false, rightLightOn: false, 
                flashlightOn: false, ventLightOn: false, camerasOpen: false, fanOn: false 
            };
        }

        // --- TEMPERATURE SYSTEM (Hard Mode) ---
        let newTemp = prev.temperature;
        if (prev.difficulty === 'HARD') {
            if (prev.fanOn) {
                newTemp = Math.max(40, prev.temperature - 2); 
            } else {
                newTemp = Math.min(120, prev.temperature + 1); 
            }
        }

        let newMusicBox = Math.max(0, prev.musicBoxLevel - 0.8); 

        // Flashlight Logic
        const nextAnimatronics = { ...prev.animatronics };
        
        const retreatFromHall = (id: AnimatronicId) => {
            if (nextAnimatronics[id].location === 'HALLWAY' && prev.flashlightOn) {
                if (Math.random() > 0.4) {
                    if (id === AnimatronicId.FOXY) {
                         nextAnimatronics[id].location = CameraId.CAM_1C;
                         nextAnimatronics[id].stageState = 0;
                    } else if (id === AnimatronicId.FREDDY) {
                         nextAnimatronics[id].location = CameraId.CAM_1A;
                    } else if (id === AnimatronicId.GLAMROCK_FREDDY) {
                        nextAnimatronics[id].location = CameraId.CAM_1A;
                    }
                }
            }
        };
        
        retreatFromHall(AnimatronicId.FOXY);
        retreatFromHall(AnimatronicId.FREDDY);
        retreatFromHall(AnimatronicId.GLAMROCK_FREDDY);

        return { ...prev, power: newPower, usage, time: newTime, musicBoxLevel: newMusicBox, animatronics: nextAnimatronics, temperature: newTemp };
    });
  };

  const handleAI = () => {
    setGameState(prev => {
        const nextAnimatronics = { ...prev.animatronics };
        let jumpscareTriggered = false;
        let killer: AnimatronicId | undefined;

        const triggerKill = (id: AnimatronicId) => {
             jumpscareTriggered = true;
             killer = id;
        };

        const isHot = prev.difficulty === 'HARD' && prev.temperature > 100;
        const heatAggroBonus = isHot ? 5 : 0; 
        
        // 3AM - 5AM Aggro Boost for Glamrocks
        const isGlamrockHour = prev.time >= 3 && prev.time < 5;
        const glamrockBonus = isGlamrockHour ? 10 : 0;

        // --- VENT ANIMATRONICS (Night 3+) ---
        if (prev.night >= 3 || prev.unlockedCustomNight) {
            ventTimerRef.current += 1000; 

            // 10 Second Interval Check
            if (ventTimerRef.current >= 10000) {
                ventTimerRef.current = 0;
                
                // Springtrap, GoldenFreddy
                [AnimatronicId.SPRINGTRAP, AnimatronicId.GOLDEN_FREDDY].forEach(id => {
                    const anim = nextAnimatronics[id];
                    // Standard Movement logic along V1-V5
                    const path = PATHS[id];
                    if (path) {
                        const currentIndex = path.indexOf(anim.location as any);
                        
                        // 50% chance to move
                        if (Math.random() > 0.5) {
                            if (currentIndex !== -1 && currentIndex < path.length - 1) {
                                // If at V5 (last cam), check snare
                                if (anim.location === CameraId.CAM_V5) {
                                     if (prev.ventSnareActive) {
                                         // Blocked, go back to V1
                                         anim.location = CameraId.CAM_V1;
                                     } else {
                                         // Move to blind spot
                                         anim.location = 'VENT_BLIND_SPOT';
                                         if (id === AnimatronicId.GOLDEN_FREDDY) {
                                             anim.movementOpportunity = 5; // Golden Freddy waits 5 seconds to attack
                                         } else {
                                             anim.movementOpportunity = 4; // Springtrap aggressive
                                         }
                                     }
                                } else {
                                    // Move next
                                    anim.location = path[currentIndex + 1] as any;
                                    
                                    // Golden Freddy Random Jump Logic
                                    if (id === AnimatronicId.GOLDEN_FREDDY && Math.random() > 0.7) {
                                        // Jump to random spot in vent
                                        const vents = [CameraId.CAM_V1, CameraId.CAM_V2, CameraId.CAM_V3, CameraId.CAM_V4, CameraId.CAM_V5];
                                        anim.location = vents[Math.floor(Math.random() * vents.length)];
                                    }
                                }
                            }
                        }
                    }
                });
            }

            // Handle Countdowns in Blind Spot (Attack Phase)
            [AnimatronicId.SPRINGTRAP, AnimatronicId.GOLDEN_FREDDY].forEach(id => {
                const anim = nextAnimatronics[id];
                
                if (anim.location === 'VENT_BLIND_SPOT') {
                    if (anim.movementOpportunity > 0) {
                        anim.movementOpportunity -= 1;
                        
                        // If it's Golden Freddy, he attacks after 5 seconds
                        // If it's Springtrap, he attacks after 4 seconds IF door is open
                        
                        if (anim.movementOpportunity === 0) {
                             if (prev.ventDoorState === 'CLOSED') {
                                 // Blocked!
                                 anim.location = CameraId.CAM_V1;
                             } else {
                                 // Kill
                                 triggerKill(id);
                             }
                        }
                    }
                }
            });
        }

        // PUPPET
        if (prev.musicBoxLevel <= 0) {
             if (Math.random() > 0.8) triggerKill(AnimatronicId.PUPPET);
        }

        // STANDARD & GLAMROCK AI
        if (Math.random() < 0.25) { 
             
            const attemptMove = (id: AnimatronicId) => {
                const anim = nextAnimatronics[id];
                let level = anim.aiLevel;
                
                if (id === AnimatronicId.FOXY) level += heatAggroBonus;
                
                // Boost Glamrocks during 3AM-5AM
                if (id === AnimatronicId.GLAMROCK_FREDDY || id === AnimatronicId.GLAMROCK_CHICA || id === AnimatronicId.ROXANNE_WOLF) {
                    level += glamrockBonus;
                }
    
                if (level === 0 && !isHot) return;
                if (Math.random() * 20 > level) return;
    
                if (id === AnimatronicId.FOXY) {
                     if (prev.camerasOpen && prev.currentCamera === CameraId.CAM_1C) return;
                     const stage = anim.stageState || 0;
                     if (stage < 3) {
                         anim.stageState = stage + 1;
                         if (anim.stageState === 3) anim.location = 'HALLWAY';
                     }
                     return;
                }
    
                const path = PATHS[id as keyof typeof PATHS];
                if (!path) return;
                const currentIndex = path.indexOf(anim.location as any);
                
                if (currentIndex !== -1 && currentIndex < path.length - 1) {
                    anim.location = path[currentIndex + 1] as any;
                }
            };
    
            [AnimatronicId.FREDDY, AnimatronicId.BONNIE, AnimatronicId.CHICA, AnimatronicId.FOXY, AnimatronicId.GLAMROCK_FREDDY, AnimatronicId.GLAMROCK_CHICA, AnimatronicId.ROXANNE_WOLF].forEach(id => attemptMove(id));
            
            // ATTACK LOGIC (Standard)
            // LEFT DOOR (Bonnie, Roxanne)
            if (nextAnimatronics[AnimatronicId.BONNIE].location === 'DOOR_LEFT' || nextAnimatronics[AnimatronicId.ROXANNE_WOLF].location === 'DOOR_LEFT') {
                if (prev.leftDoorClosed) {
                    if (Math.random() > 0.3) {
                        if (nextAnimatronics[AnimatronicId.BONNIE].location === 'DOOR_LEFT') nextAnimatronics[AnimatronicId.BONNIE].location = CameraId.CAM_1B; 
                        if (nextAnimatronics[AnimatronicId.ROXANNE_WOLF].location === 'DOOR_LEFT') nextAnimatronics[AnimatronicId.ROXANNE_WOLF].location = CameraId.CAM_2A; 
                    }
                } else if (!prev.maskOn && Math.random() > 0.8) { 
                    if (nextAnimatronics[AnimatronicId.BONNIE].location === 'DOOR_LEFT') triggerKill(AnimatronicId.BONNIE);
                    else triggerKill(AnimatronicId.ROXANNE_WOLF);
                }
            }
    
            // RIGHT DOOR (Chica, Glamrock Chica)
            if (nextAnimatronics[AnimatronicId.CHICA].location === 'DOOR_RIGHT' || nextAnimatronics[AnimatronicId.GLAMROCK_CHICA].location === 'DOOR_RIGHT') {
                if (prev.rightDoorClosed) {
                    if (Math.random() > 0.3) {
                        if (nextAnimatronics[AnimatronicId.CHICA].location === 'DOOR_RIGHT') nextAnimatronics[AnimatronicId.CHICA].location = CameraId.CAM_1B;
                        if (nextAnimatronics[AnimatronicId.GLAMROCK_CHICA].location === 'DOOR_RIGHT') nextAnimatronics[AnimatronicId.GLAMROCK_CHICA].location = CameraId.CAM_4B;
                    }
                } else if (!prev.maskOn && Math.random() > 0.8) { 
                    if (nextAnimatronics[AnimatronicId.CHICA].location === 'DOOR_RIGHT') triggerKill(AnimatronicId.CHICA);
                    else triggerKill(AnimatronicId.GLAMROCK_CHICA);
                }
            }
    
            // HALLWAY (Freddy, Foxy, Glamrock Freddy)
            if ((nextAnimatronics[AnimatronicId.FREDDY].location === 'HALLWAY' || nextAnimatronics[AnimatronicId.GLAMROCK_FREDDY].location === 'HALLWAY') && !prev.flashlightOn && !prev.camerasOpen && !prev.maskOn) {
                 if (Math.random() > 0.95) {
                     if (nextAnimatronics[AnimatronicId.FREDDY].location === 'HALLWAY') triggerKill(AnimatronicId.FREDDY);
                     else triggerKill(AnimatronicId.GLAMROCK_FREDDY);
                 }
            }
            if (nextAnimatronics[AnimatronicId.FOXY].location === 'HALLWAY' && !prev.flashlightOn && !prev.camerasOpen) {
                const effectiveAI = nextAnimatronics[AnimatronicId.FOXY].aiLevel + heatAggroBonus;
                if (Math.random() > (1 - (effectiveAI / 40))) {
                    triggerKill(AnimatronicId.FOXY);
                }
            }
        }

        if (jumpscareTriggered) {
            return { ...prev, status: GameStatus.JUMPSCARE, jumpscareTarget: killer, animatronics: nextAnimatronics };
        }

        return { ...prev, animatronics: nextAnimatronics };
    });
  };

  const startNight = (nightNum: number, selectedDifficulty?: Difficulty) => {
      // RESET LOGIC: Recreate animatronics state completely from scratch to avoid carried over states
      const cleanAnimatronics = JSON.parse(JSON.stringify(INITIAL_STATE.animatronics));
      
      const diff = selectedDifficulty || gameState.difficulty;
      
      let startHour = 0;
      if (diff === 'NORMAL' && nightNum <= 2) {
          startHour = 1;
      }
      
      if (nightNum <= 5) {
          const aiConfig = NIGHT_DIFFICULTY[nightNum as keyof typeof NIGHT_DIFFICULTY];
          if (aiConfig) {
            Object.keys(aiConfig).forEach(k => {
                const key = k as keyof typeof aiConfig;
                if (cleanAnimatronics[key as AnimatronicId]) {
                    cleanAnimatronics[key as AnimatronicId].aiLevel = aiConfig[key];
                }
            });
          }
      } else {
          Object.keys(customAI).forEach(k => {
             if (cleanAnimatronics[k as AnimatronicId]) {
                 cleanAnimatronics[k as AnimatronicId].aiLevel = customAI[k as AnimatronicId];
             }
          });
      }

      timeAccumulatorRef.current = 0;
      ventTimerRef.current = 0;

      setGameState(prev => ({
          ...INITIAL_STATE, // Resets power, doors, usage, etc.
          status: GameStatus.PLAYING,
          night: nightNum,
          time: startHour, 
          difficulty: diff,
          unlockedCustomNight: prev.unlockedCustomNight,
          stars: prev.stars,
          animatronics: cleanAnimatronics // Use the clean state
      }));
  };

  const handleWin = () => {
      let newStars = gameState.stars;
      const isHard = gameState.difficulty === 'HARD';
      
      if (gameState.night === 5) {
          if (newStars < 1) newStars = 1; 
          if (isHard && newStars < 3) newStars = 3; 
      }

      if (gameState.night === 6) {
          const isMaxMode = Object.values(customAI).every(v => v === 20);
          if (isMaxMode && isHard && newStars < 2) newStars = 2; 
      }
      
      let unlockCustom = gameState.unlockedCustomNight;
      if (gameState.night === 5) unlockCustom = true;
      
      let nextNight = gameState.night;
      if (gameState.night < 5) nextNight += 1;

      setGameState(prev => ({
          ...INITIAL_STATE,
          night: nextNight,
          difficulty: prev.difficulty,
          unlockedCustomNight: unlockCustom,
          stars: Math.max(prev.stars, newStars), 
          status: GameStatus.MENU
      }));
  };

  const toggleDoor = (side: 'left' | 'right') => {
      const isFrozen = gameState.temperature < 50 && gameState.difficulty === 'HARD';
      if (isFrozen) return; 

      setGameState(prev => ({
          ...prev,
          leftDoorClosed: side === 'left' ? !prev.leftDoorClosed : prev.leftDoorClosed,
          rightDoorClosed: side === 'right' ? !prev.rightDoorClosed : prev.rightDoorClosed
      }));
  };

  const toggleLight = (side: 'left' | 'right') => {
      setGameState(prev => ({
          ...prev,
          leftLightOn: side === 'left' ? !prev.leftLightOn : false,
          rightLightOn: side === 'right' ? !prev.rightLightOn : false
      }));
  };

  const toggleFlashlight = () => {
    if (gameState.camerasOpen) return;
    setGameState(prev => ({ ...prev, flashlightOn: !prev.flashlightOn }));
  };

  const toggleVentLight = () => {
      setGameState(prev => ({ ...prev, ventLightOn: !prev.ventLightOn }));
  };
  
  const toggleVentDoor = () => {
      setGameState(prev => {
          // Standard toggle
          const newState = prev.ventDoorState === 'OPEN' ? 'CLOSED' : 'OPEN';
          return { ...prev, ventDoorState: newState }; 
      });
  };

  const animatronicLocations = Object.fromEntries(
      Object.values(gameState.animatronics).map((a: AnimatronicState) => [a.id, a.location])
  );

  const getVisibleThreats = () => {
      const list = [];
      if (gameState.animatronics[AnimatronicId.BONNIE].location === 'DOOR_LEFT') list.push(AnimatronicId.BONNIE);
      if (gameState.animatronics[AnimatronicId.ROXANNE_WOLF].location === 'DOOR_LEFT') list.push(AnimatronicId.ROXANNE_WOLF);
      
      if (gameState.animatronics[AnimatronicId.CHICA].location === 'DOOR_RIGHT') list.push(AnimatronicId.CHICA);
      if (gameState.animatronics[AnimatronicId.GLAMROCK_CHICA].location === 'DOOR_RIGHT') list.push(AnimatronicId.GLAMROCK_CHICA);
      
      if (gameState.animatronics[AnimatronicId.FOXY].location === 'HALLWAY') list.push(AnimatronicId.FOXY);
      if (gameState.animatronics[AnimatronicId.FREDDY].location === 'HALLWAY') list.push(AnimatronicId.FREDDY);
      if (gameState.animatronics[AnimatronicId.GLAMROCK_FREDDY].location === 'HALLWAY') list.push(AnimatronicId.GLAMROCK_FREDDY);
      return list;
  }
  
  const getVentThreats = () => {
      const list = [];
      if (gameState.animatronics[AnimatronicId.SPRINGTRAP].location === 'VENT_BLIND_SPOT') list.push(AnimatronicId.SPRINGTRAP);
      if (gameState.animatronics[AnimatronicId.GOLDEN_FREDDY].location === 'VENT_BLIND_SPOT') list.push(AnimatronicId.GOLDEN_FREDDY);
      return list;
  }

  // --- MENU RENDERERS ---

  if (gameState.status === GameStatus.MENU) {
      return (
          <div className="w-full h-screen bg-black flex flex-col items-center justify-center text-white relative overflow-hidden font-mono">
              <StaticNoise opacity={0.15} />
              <div className="z-50 text-center flex flex-col items-center gap-6">
                {/* Falling Title */}
                <FallingTitle text="FIVE NIGHTS AT REACT'S" />
                
                <div className="flex gap-4 text-yellow-500">
                    <Star fill={gameState.stars >= 1 ? "currentColor" : "none"} className={gameState.stars >= 1 ? "" : "opacity-20"} size={32} />
                    <Star fill={gameState.stars >= 2 ? "currentColor" : "none"} className={gameState.stars >= 2 ? "" : "opacity-20"} size={32} />
                    <Star fill={gameState.stars >= 3 ? "currentColor" : "none"} className={gameState.stars >= 3 ? "" : "opacity-20"} size={32} />
                </div>

                <div className="flex flex-col gap-4 mt-8 w-64">
                    <button onClick={() => setGameState(prev => ({...prev, status: GameStatus.DIFFICULTY_SELECT}))} className="hover:text-red-500 text-xl border-b border-transparent hover:border-red-500 pb-1">{t.NEW_GAME}</button>
                    {gameState.night > 1 && (
                         <button onClick={() => startNight(gameState.night)} className="hover:text-red-500 text-xl border-b border-transparent hover:border-red-500 pb-1">
                             {t.CONTINUE} ({t.NIGHT} {gameState.night})
                         </button>
                    )}
                    {gameState.unlockedCustomNight && (
                        <button onClick={() => setGameState(prev => ({...prev, status: GameStatus.CUSTOM_NIGHT_SELECT}))} className="hover:text-purple-500 text-xl text-purple-300 border-b border-transparent hover:border-purple-500 pb-1">
                            {t.CUSTOM_NIGHT}
                        </button>
                    )}
                    
                    <button onClick={() => setLanguage(prev => prev === 'pt' ? 'en' : 'pt')} className="flex items-center justify-center gap-2 mt-4 text-xs text-gray-500 hover:text-white">
                        <Globe size={14} /> {t.LANG_SELECT}
                    </button>
                </div>
              </div>
          </div>
      );
  }

  if (gameState.status === GameStatus.DIFFICULTY_SELECT) {
      return (
          <div className="w-full h-screen bg-black flex flex-col items-center justify-center text-white font-mono">
              <h2 className="text-3xl font-bold mb-8 text-white">{t.SELECT_DIFFICULTY}</h2>
              <div className="flex flex-col gap-4 w-64">
                  <button 
                    onClick={() => startNight(1, 'NORMAL')} 
                    className="py-4 border border-gray-500 hover:bg-gray-800 hover:text-green-400 text-lg transition-colors"
                  >
                      {t.NORMAL}
                  </button>
                  <button 
                    onClick={() => startNight(1, 'HARD')} 
                    className="py-4 border border-red-800 hover:bg-red-900 hover:text-white text-lg transition-colors"
                  >
                      {t.HARD}
                  </button>
                  
                  <button onClick={() => setGameState(prev => ({...prev, status: GameStatus.MENU}))} className="mt-8 text-gray-500 hover:text-white text-sm">
                      {t.BACK}
                  </button>
              </div>
          </div>
      );
  }

  if (gameState.status === GameStatus.CUSTOM_NIGHT_SELECT) {
      return (
          <div className="w-full h-screen bg-gray-900 text-white flex flex-col items-center overflow-y-auto py-10 font-mono">
               <h2 className="text-3xl font-bold mb-8 text-purple-400">{t.CUSTOM_AI}</h2>
               <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-8">
                   {Object.keys(customAI).map((key) => (
                       <div key={key} className="flex flex-col items-center bg-black p-4 border border-gray-700 rounded">
                           <div className="text-4xl mb-2">
                               {key === 'Freddy' ? '🐻' : 
                                key === 'Bonnie' ? '🐰' : 
                                key === 'Chica' ? '🐤' : 
                                key === 'Foxy' ? '🦊' : 
                                key === 'GoldenFreddy' ? '🧸' : 
                                key === 'Springtrap' ? '🧟' :
                                key === 'Puppet' ? '🎭' : '⚡'}
                           </div>
                           <span className="text-xs font-bold mb-2 break-all">{key}</span>
                           <div className="flex items-center gap-2">
                               <button 
                                 className="w-8 h-8 bg-red-900 flex items-center justify-center rounded hover:bg-red-700"
                                 onClick={() => setCustomAI(p => ({...p, [key]: Math.max(0, p[key as AnimatronicId] - 1)}))}
                               >
                                   <ChevronLeft size={16} />
                               </button>
                               <span className="text-xl w-8 text-center">{customAI[key as AnimatronicId]}</span>
                               <button 
                                 className="w-8 h-8 bg-green-900 flex items-center justify-center rounded hover:bg-green-700"
                                 onClick={() => setCustomAI(p => ({...p, [key]: Math.min(20, p[key as AnimatronicId] + 1)}))}
                               >
                                   <ChevronRight size={16} />
                               </button>
                           </div>
                       </div>
                   ))}
               </div>
               <div className="flex gap-4">
                   <button onClick={() => setGameState(prev => ({...prev, status: GameStatus.MENU}))} className="px-6 py-3 border border-gray-500 hover:bg-gray-800">{t.BACK}</button>
                   <button onClick={() => startNight(6)} className="px-8 py-3 bg-red-700 hover:bg-red-600 font-bold text-xl flex items-center gap-2 animate-pulse">
                       <Play fill="currentColor" /> {t.START}
                   </button>
               </div>
          </div>
      );
  }

  if (gameState.status === GameStatus.JUMPSCARE) {
      return (
          <div className="w-full h-screen bg-black flex items-center justify-center relative overflow-hidden">
             <div className="absolute inset-0 bg-red-900 animate-ping opacity-20"></div>
             <div className="z-50 text-[200px] animate-bounce filter contrast-150 drop-shadow-2xl">
                {gameState.jumpscareTarget === AnimatronicId.BONNIE && '🐰'}
                {gameState.jumpscareTarget === AnimatronicId.CHICA && '🐤'}
                {gameState.jumpscareTarget === AnimatronicId.FREDDY && '🐻'}
                {gameState.jumpscareTarget === AnimatronicId.FOXY && '🦊'}
                {gameState.jumpscareTarget === AnimatronicId.PUPPET && '🎭'}
                {gameState.jumpscareTarget === AnimatronicId.SPRINGTRAP && '🧟'}
                {gameState.jumpscareTarget === AnimatronicId.GOLDEN_FREDDY && '🧸'}
                {gameState.jumpscareTarget === AnimatronicId.GLAMROCK_FREDDY && '⚡🐻'}
                {gameState.jumpscareTarget === AnimatronicId.GLAMROCK_CHICA && '⚡🐤'}
                {gameState.jumpscareTarget === AnimatronicId.ROXANNE_WOLF && '🐺'}
             </div>
             <div className="absolute bottom-10 text-red-600 font-mono text-4xl font-bold tracking-widest">{t.GAME_OVER}</div>
             {/* RESET EVERYTHING BY CALLING startNight VIA A HELPER OR JUST RESETTING TO MENU WITH CLEAN STATE */}
             <button 
                onClick={() => startNight(gameState.night, gameState.difficulty)}
                className="absolute bottom-20 px-6 py-2 bg-white text-black font-bold z-50 hover:bg-gray-300"
             >
                 {t.TRY_AGAIN}
             </button>
          </div>
      );
  }

  if (gameState.status === GameStatus.WIN) {
       return (
          <div className="w-full h-screen bg-black flex flex-col items-center justify-center text-white font-mono">
              <h1 className="text-8xl font-mono text-white drop-shadow-[0_0_20px_white] animate-pulse">{t.WIN_TITLE}</h1>
              <p className="mt-8 text-2xl text-green-400">{t.WIN_SUBTITLE}</p>
               <button 
                onClick={handleWin}
                className="mt-12 px-8 py-3 border-2 border-white hover:bg-white hover:text-black transition-colors font-bold text-xl"
             >
                 {t.CONTINUE}
             </button>
          </div>
      );
  }

  return (
    <div className="w-full h-screen bg-black relative overflow-hidden font-mono select-none">
      <div className="pointer-events-none absolute inset-0 z-50 vignette shadow-[inset_0_0_200px_black]" />
      <StaticNoise opacity={0.05} />
      
      <Office 
         viewX={viewX}
         leftDoorClosed={gameState.leftDoorClosed}
         rightDoorClosed={gameState.rightDoorClosed}
         leftLightOn={gameState.leftLightOn}
         rightLightOn={gameState.rightLightOn}
         flashlightOn={gameState.flashlightOn}
         ventLightOn={gameState.ventLightOn}
         ventDoorState={gameState.ventDoorState}
         fanOn={gameState.fanOn}
         viewMode={gameState.viewMode}
         animatronicsInOffice={getVisibleThreats()}
         animatronicsInVent={getVentThreats()}
         toggleDoor={toggleDoor}
         toggleLight={toggleLight}
         toggleFlashlight={toggleFlashlight}
         toggleVentLight={toggleVentLight}
         toggleVentDoor={toggleVentDoor}
         toggleFan={toggleFan}
         setViewMode={(mode) => setGameState(prev => ({ ...prev, viewMode: mode, camerasOpen: false }))}
         language={language}
         difficulty={gameState.difficulty}
         isPowerOut={gameState.status === GameStatus.POWER_OUT}
         temperature={gameState.temperature}
      />

      {/* --- HUD --- */}
      {/* Hide HUD during Power Out */}
      {gameState.status !== GameStatus.POWER_OUT && (
        <div className="absolute top-4 left-4 z-40 text-white flex flex-col gap-2 drop-shadow-[0_2px_2px_rgba(0,0,0,0.8)]">
            <div className="flex items-center gap-2 text-xl font-bold">
                <span>{gameState.time === 0 ? '12' : gameState.time} {t.AM}</span>
                <span className="text-sm text-gray-400 ml-2">{t.NIGHT} {gameState.night === 6 ? 'CUSTOM' : gameState.night}</span>
            </div>
            <div className="flex items-center gap-2">
                <Battery className={`${gameState.power < 20 ? 'text-red-500 animate-pulse' : 'text-green-500'}`} />
                <span>{Math.floor(gameState.power)}%</span>
            </div>
            <div className="flex gap-1">
                <span className="text-xs text-gray-400">{t.USAGE}:</span>
                {[...Array(gameState.usage)].map((_, i) => (
                    <div key={i} className="w-4 h-2 bg-green-500" />
                ))}
            </div>
            
            {/* TEMPERATURE GAUGE - Only in HARD Mode */}
            {gameState.difficulty === 'HARD' && (
                <div className="flex flex-col gap-1 mt-1">
                    <div className="flex items-center gap-2">
                        <Thermometer size={16} className={`${gameState.temperature > 100 ? 'text-red-500 animate-pulse' : 'text-blue-400'}`} />
                        <span className={`${gameState.temperature > 100 ? 'text-red-500' : 'text-blue-400'}`}>
                            {gameState.temperature}°
                        </span>
                    </div>
                    {/* Warnings */}
                    {gameState.temperature < 50 && (
                        <div className="text-blue-300 text-xs animate-pulse flex items-center gap-1">
                            <Snowflake size={10} /> {t.TOO_COLD}
                        </div>
                    )}
                    {gameState.temperature > 100 && (
                        <div className="text-red-500 text-xs animate-pulse flex items-center gap-1">
                            <Flame size={10} /> {t.TOO_HOT}
                        </div>
                    )}
                </div>
            )}

            {gameState.musicBoxLevel < 20 && (
                <div className="flex items-center gap-2 text-red-500 animate-bounce">
                    <AlertTriangle size={16} />
                    <span className="text-xs">{t.MUSIC_BOX}</span>
                </div>
            )}
        </div>
      )}

      {/* --- MASK OVERLAY --- */}
      {gameState.maskOn && gameState.status !== GameStatus.POWER_OUT && (
          <div className="absolute inset-0 z-30 pointer-events-none">
             {/* The Mask Image with Eye Holes */}
             <div className="absolute inset-0 bg-black opacity-95" 
                  style={{ 
                      maskImage: 'radial-gradient(circle at 30% 40%, transparent 12%, black 15%), radial-gradient(circle at 70% 40%, transparent 12%, black 15%)',
                      WebkitMaskImage: 'radial-gradient(circle at 30% 40%, transparent 12%, black 15%), radial-gradient(circle at 70% 40%, transparent 12%, black 15%)'
                  }}>
             </div>
             {/* Eye Hole Outlines (Decorative) */}
             <div className="absolute inset-0" style={{ boxShadow: 'inset 0 0 100px black' }}></div>
          </div>
      )}

      {/* --- CAMERA SYSTEM --- */}
      {/* Hide Cameras during Power Out */}
      {gameState.status !== GameStatus.POWER_OUT && (
        <CameraSystem 
            isOpen={gameState.camerasOpen}
            currentCam={gameState.currentCamera}
            onSelectCam={(cam) => setGameState(prev => ({ ...prev, currentCamera: cam }))}
            animatronicLocations={animatronicLocations}
            musicBoxLevel={gameState.musicBoxLevel}
            onWindMusicBox={setWindingMusicBox}
            language={language}
            systemMode={gameState.cameraSystemMode}
            setSystemMode={(mode) => setGameState(prev => ({ ...prev, cameraSystemMode: mode }))}
            ventSnareActive={gameState.ventSnareActive}
            toggleVentSnare={() => setGameState(prev => ({ ...prev, ventSnareActive: !prev.ventSnareActive }))}
        />
      )}

      {/* --- CONTROL BAR --- */}
      {/* Hide controls if looking back (only mask valid?) or if blocked or Power Out */}
      {gameState.viewMode === 'FRONT' && gameState.status !== GameStatus.POWER_OUT && (
        <div className="absolute bottom-0 w-full h-20 bg-gray-900/80 border-t-2 border-gray-600 z-50 flex items-center justify-center gap-8 backdrop-blur-sm">
             <button 
                  onClick={toggleMask}
                  disabled={gameState.camerasOpen}
                  className={`w-32 h-14 border-2 flex flex-col items-center justify-center transition-all ${
                      gameState.maskOn 
                      ? 'bg-red-800 border-red-500 text-white shadow-[0_0_15px_red]' 
                      : 'bg-gray-800 border-gray-500 text-gray-400 hover:bg-gray-700 hover:text-white'
                  } ${gameState.camerasOpen ? 'opacity-20 cursor-not-allowed' : ''}`}
             >
                  <Shield size={20} />
                  <span className="text-xs font-bold tracking-widest mt-1">{t.MASK}</span>
             </button>
  
             <button 
                  onClick={toggleCamera}
                  disabled={gameState.maskOn}
                  className={`w-48 h-16 border-2 flex flex-col items-center justify-center transition-all ${
                      gameState.camerasOpen 
                      ? 'bg-green-900 border-green-500 text-white shadow-[0_0_15px_lime]' 
                      : 'bg-gray-800 border-gray-500 text-gray-400 hover:bg-gray-700 hover:text-white'
                  } ${gameState.maskOn ? 'opacity-20 cursor-not-allowed' : ''}`}
             >
                  <Monitor size={24} />
                  <span className="text-xs font-bold tracking-widest mt-1">{t.CAMERAS}</span>
             </button>
        </div>
      )}
    </div>
  );
}