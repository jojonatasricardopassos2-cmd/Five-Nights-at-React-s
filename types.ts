
export type Language = 'pt' | 'en';

export enum CameraId {
  CAM_1A = 'CAM_1A', // Stage
  CAM_1B = 'CAM_1B', // Dining Area
  CAM_1C = 'CAM_1C', // Pirate Cove
  CAM_2A = 'CAM_2A', // West Hall
  CAM_2B = 'CAM_2B', // West Hall Corner
  CAM_3 = 'CAM_3',   // Supply Closet
  CAM_4A = 'CAM_4A', // East Hall
  CAM_4B = 'CAM_4B', // East Hall Corner
  CAM_5 = 'CAM_5',   // Backstage
  CAM_6 = 'CAM_6',   // Kitchen (Audio Only)
  CAM_PRIZE = 'CAM_PRIZE', // Prize Corner (Puppet)
  CAM_V1 = 'CAM_V1', // Vent 1
  CAM_V2 = 'CAM_V2', // Vent 2
  CAM_V3 = 'CAM_V3', // Vent 3
  CAM_V4 = 'CAM_V4', // Vent 4
  CAM_V5 = 'CAM_V5', // Vent 5
}

export enum AnimatronicId {
  FREDDY = 'Freddy',
  BONNIE = 'Bonnie',
  CHICA = 'Chica',
  FOXY = 'Foxy',
  GOLDEN_FREDDY = 'GoldenFreddy',
  PUPPET = 'Puppet',
  SPRINGTRAP = 'Springtrap',
  GLAMROCK_FREDDY = 'GlamrockFreddy',
  GLAMROCK_CHICA = 'GlamrockChica',
  ROXANNE_WOLF = 'RoxanneWolf'
}

export enum GameStatus {
  MENU = 'MENU',
  DIFFICULTY_SELECT = 'DIFFICULTY_SELECT',
  CUSTOM_NIGHT_SELECT = 'CUSTOM_NIGHT_SELECT',
  PLAYING = 'PLAYING',
  POWER_OUT = 'POWER_OUT', // New phase before death
  JUMPSCARE = 'JUMPSCARE',
  WIN = 'WIN',
  GAME_OVER_POWER = 'GAME_OVER_POWER' // Deprecated, mostly handled by POWER_OUT now
}

export type Difficulty = 'NORMAL' | 'HARD';

export interface AnimatronicState {
  id: AnimatronicId;
  location: CameraId | 'OFFICE' | 'DOOR_LEFT' | 'DOOR_RIGHT' | 'HALLWAY' | 'VENT_BLIND_SPOT';
  aiLevel: number;
  movementOpportunity: number; // Used for timers (attack delays, movement checks)
  stageState?: number; // For Foxy (0-3 stages)
  patience?: number; // For Foxy hallway mechanic
}

export interface GameState {
  status: GameStatus;
  difficulty: Difficulty;
  night: number; // 1 to 5, 6 = Custom
  stars: number; // 0 to 3
  time: number; // 0 = 12AM, 6 = 6AM
  power: number; // 0-100
  usage: number; // 1-5 bars
  viewMode: 'FRONT' | 'BACK'; // Looking at office or vents
  camerasOpen: boolean;
  cameraSystemMode: 'CAMERAS' | 'DUCTS'; // Toggle between standard cams and vents
  currentCamera: CameraId;
  maskOn: boolean;
  flashlightOn: boolean;
  leftDoorClosed: boolean;
  rightDoorClosed: boolean;
  ventSnareActive: boolean; // CAMERA snare
  ventDoorState: 'CLOSED' | 'OPEN'; // PHYSICAL vent door behind player. OPEN = Danger, CLOSED = Safe.
  ventLightOn: boolean; // PHYSICAL vent light behind player
  leftLightOn: boolean;
  rightLightOn: boolean;
  fanOn: boolean; // New Fan State
  temperature: number; // New Temperature State (60-120)
  musicBoxLevel: number; // 0-100 for Puppet
  animatronics: Record<AnimatronicId, AnimatronicState>;
  jumpscareTarget?: AnimatronicId;
  unlockedCustomNight: boolean;
  powerOutTimer: number; // Track survival time when power is 0
}
