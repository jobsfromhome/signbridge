export type SignCategory =
  | 'Fist & Closed'
  | 'Open & Extended'
  | 'Pinch & Curved'
  | 'Motion Sign';

export type SignDifficulty = 'Beginner' | 'Intermediate' | 'Dynamic';

export interface FingerPose {
  /** 0 = straight upright, 1 = tightly curled into palm */
  curl: number;
  /** -1 = tucked inward, 0 = neutral, +1 = spread outward */
  spread: number;
  /** 0 = normal, 1 = hooked/bent at middle PIP joint (e.g. X, C, E) */
  hook?: number;
  /** lateral shift in normalized palm units for crossing (e.g. R) */
  crossOffset?: number;
}

export interface ThumbPose {
  /** -1 = tucked across palm, 0 = beside index, +1 = extended wide out */
  abduction: number;
  /** 0 = upright, 1 = folded horizontally across palm/fingers */
  flexion: number;
  /** Tip target relative to palm center (normalized -1..1) */
  tipX: number;
  tipY: number;
  /** Whether thumb sits in front of curled fingers (S, E) or behind/under (M, N, T) */
  layer: 'front' | 'side' | 'tucked';
}

export interface HandPose {
  /** Wrist tilt in degrees (0 = upright, -85 = pointing left/sideways, +135 = pointing down) */
  wristAngle: number;
  /** Horizontal scale/perspective squeeze for 3/4 side views (1 = full front palm, 0.62 = 3/4 profile) */
  palmWidthRatio: number;
  /** Viewing mode hint */
  orientation: 'front' | 'three-quarter' | 'side-horizontal' | 'downward';
  index: FingerPose;
  middle: FingerPose;
  ring: FingerPose;
  pinky: FingerPose;
  thumb: ThumbPose;
  /** Dynamic path animation for J and Z */
  motion: 'static-hold' | 'j-curve' | 'z-trace';
}

export interface SignLetter {
  letter: string;
  category: SignCategory;
  difficulty: SignDifficulty;
  motionType: 'Static Hold' | 'Dynamic Motion';
  palmDirection: string;
  summary: string;
  steps: [string, string, string];
  tip: string;
  practiceWords: string[];
  pose: HandPose;
}

export const ASL_ALPHABET: SignLetter[] = [
  {
    letter: 'A',
    category: 'Fist & Closed',
    difficulty: 'Beginner',
    motionType: 'Static Hold',
    palmDirection: 'Palm facing forward',
    summary: 'Closed fist with the thumb resting upright against the side of the index finger.',
    steps: [
      'Fold all four fingers down smoothly so fingertips touch the upper palm pad.',
      'Keep your thumb straight and press its side firmly against the outer edge of your index knuckle.',
      'Hold your wrist upright with your palm facing directly toward the viewer.'
    ],
    tip: 'Unlike the letter S, your thumb stays on the side rather than wrapping across the front of your fingers.',
    practiceWords: ['ART', 'ABLE', 'ASK'],
    pose: {
      wristAngle: 0,
      palmWidthRatio: 1,
      orientation: 'front',
      index: { curl: 0.94, spread: 0 },
      middle: { curl: 0.96, spread: 0 },
      ring: { curl: 0.96, spread: 0 },
      pinky: { curl: 0.94, spread: 0 },
      thumb: { abduction: 0.25, flexion: 0.05, tipX: -0.44, tipY: -0.34, layer: 'side' },
      motion: 'static-hold',
    },
  },
  {
    letter: 'B',
    category: 'Open & Extended',
    difficulty: 'Beginner',
    motionType: 'Static Hold',
    palmDirection: 'Palm facing forward',
    summary: 'Four fingers extended straight upward together with the thumb folded across the palm.',
    steps: [
      'Extend your index, middle, ring, and pinky fingers straight up and press them side-by-side.',
      'Tuck your thumb neatly across the middle of your open palm toward the base of your pinky.',
      'Keep your wrist straight and fingers relaxed without spreading gaps.'
    ],
    tip: 'Keep all four upright fingers touching cleanly so B is distinct from the spread-finger number 4 or 5.',
    practiceWords: ['BOOK', 'BLUE', 'BASE'],
    pose: {
      wristAngle: 0,
      palmWidthRatio: 1,
      orientation: 'front',
      index: { curl: 0.02, spread: -0.04 },
      middle: { curl: 0.02, spread: 0 },
      ring: { curl: 0.03, spread: 0.02 },
      pinky: { curl: 0.04, spread: 0.05 },
      thumb: { abduction: -0.7, flexion: 0.85, tipX: 0.22, tipY: 0.14, layer: 'front' },
      motion: 'static-hold',
    },
  },
  {
    letter: 'C',
    category: 'Pinch & Curved',
    difficulty: 'Beginner',
    motionType: 'Static Hold',
    palmDirection: 'Palm angled sideways',
    summary: 'Fingers and thumb curve smoothly into an open C-shape silhouette.',
    steps: [
      'Turn your hand slightly so the thumb side faces toward the viewer in a three-quarter profile.',
      'Curve all four fingers together forward in a smooth, rounded arch.',
      'Curve your thumb upward below the fingers, keeping a clear circular opening.'
    ],
    tip: 'Avoid touching the thumb to the fingertips—leave an open gap so it never looks like the letter O.',
    practiceWords: ['CARE', 'CITY', 'COOL'],
    pose: {
      wristAngle: -8,
      palmWidthRatio: 0.68,
      orientation: 'three-quarter',
      index: { curl: 0.42, spread: 0, hook: 0.55 },
      middle: { curl: 0.44, spread: 0, hook: 0.55 },
      ring: { curl: 0.46, spread: 0, hook: 0.55 },
      pinky: { curl: 0.48, spread: 0, hook: 0.55 },
      thumb: { abduction: 0.65, flexion: 0.3, tipX: -0.58, tipY: -0.14, layer: 'side' },
      motion: 'static-hold',
    },
  },
  {
    letter: 'D',
    category: 'Open & Extended',
    difficulty: 'Beginner',
    motionType: 'Static Hold',
    palmDirection: 'Palm facing forward',
    summary: 'Index finger points straight up while middle, ring, and pinky meet the thumb in a circle.',
    steps: [
      'Extend your index finger straight upward toward the ceiling.',
      'Curve your middle, ring, and pinky fingers forward so their tips touch the tip of your thumb.',
      'Keep the rounded loop formed by your lower fingers clearly visible.'
    ],
    tip: 'Think of the vertical line and lower loop of a lowercase "d" facing right when viewed from the side.',
    practiceWords: ['DOOR', 'DAY', 'DEEP'],
    pose: {
      wristAngle: 0,
      palmWidthRatio: 0.92,
      orientation: 'front',
      index: { curl: 0.02, spread: 0 },
      middle: { curl: 0.68, spread: 0, hook: 0.3 },
      ring: { curl: 0.72, spread: 0, hook: 0.3 },
      pinky: { curl: 0.75, spread: 0, hook: 0.3 },
      thumb: { abduction: -0.22, flexion: 0.52, tipX: 0.02, tipY: -0.02, layer: 'front' },
      motion: 'static-hold',
    },
  },
  {
    letter: 'E',
    category: 'Fist & Closed',
    difficulty: 'Intermediate',
    motionType: 'Static Hold',
    palmDirection: 'Palm facing forward',
    summary: 'Four fingertips curl down to rest on top of the thumb tucked horizontally underneath.',
    steps: [
      'Fold your thumb horizontally inward across the lower half of your palm.',
      'Bend all four fingers at the middle joints so the fingertips rest lightly onto the upper edge of the thumb.',
      'Keep your palm facing forward with fingernails visible.'
    ],
    tip: 'Unlike A or S, the fingers form a relaxed claw arch with open space behind the knuckles.',
    practiceWords: ['EASY', 'ECHO', 'EAR'],
    pose: {
      wristAngle: 0,
      palmWidthRatio: 1,
      orientation: 'front',
      index: { curl: 0.74, spread: 0, hook: 0.75 },
      middle: { curl: 0.76, spread: 0, hook: 0.75 },
      ring: { curl: 0.76, spread: 0, hook: 0.75 },
      pinky: { curl: 0.74, spread: 0, hook: 0.75 },
      thumb: { abduction: -0.6, flexion: 0.88, tipX: 0.16, tipY: 0.12, layer: 'tucked' },
      motion: 'static-hold',
    },
  },
  {
    letter: 'F',
    category: 'Pinch & Curved',
    difficulty: 'Beginner',
    motionType: 'Static Hold',
    palmDirection: 'Palm facing forward',
    summary: 'Thumb and index fingertips pinch into a circle while the remaining three fingers stand upright.',
    steps: [
      'Bring the tip of your index finger and the tip of your thumb together into a neat circle.',
      'Extend your middle, ring, and pinky fingers straight upward and slightly spread.',
      'Keep your palm facing cleanly toward the viewer.'
    ],
    tip: 'Remember F has three fingers up (unlike D, which has only the index finger up).',
    practiceWords: ['FAST', 'FIVE', 'FREE'],
    pose: {
      wristAngle: 0,
      palmWidthRatio: 1,
      orientation: 'front',
      index: { curl: 0.65, spread: -0.08, hook: 0.45 },
      middle: { curl: 0.03, spread: 0.08 },
      ring: { curl: 0.04, spread: 0.24 },
      pinky: { curl: 0.05, spread: 0.42 },
      thumb: { abduction: 0.15, flexion: 0.45, tipX: -0.26, tipY: -0.14, layer: 'front' },
      motion: 'static-hold',
    },
  },
  {
    letter: 'G',
    category: 'Open & Extended',
    difficulty: 'Intermediate',
    motionType: 'Static Hold',
    palmDirection: 'Palm facing inward',
    summary: 'Index finger and thumb extend horizontally sideways in parallel, pointing toward the side.',
    steps: [
      'Rotate your wrist sideways so your thumb edge faces upward and your palm faces toward you.',
      'Extend your index finger straight out horizontally to the side.',
      'Hold your thumb parallel just below the index finger while curling the other three fingers in.'
    ],
    tip: 'Think of measuring a small inch-long gap sideways between your thumb and index finger.',
    practiceWords: ['GOAL', 'GOOD', 'GROW'],
    pose: {
      wristAngle: -82,
      palmWidthRatio: 0.74,
      orientation: 'side-horizontal',
      index: { curl: 0.05, spread: 0 },
      middle: { curl: 0.94, spread: 0 },
      ring: { curl: 0.96, spread: 0 },
      pinky: { curl: 0.96, spread: 0 },
      thumb: { abduction: 0.35, flexion: 0.15, tipX: -0.42, tipY: -0.45, layer: 'side' },
      motion: 'static-hold',
    },
  },
  {
    letter: 'H',
    category: 'Open & Extended',
    difficulty: 'Intermediate',
    motionType: 'Static Hold',
    palmDirection: 'Palm facing inward',
    summary: 'Index and middle fingers extend together sideways horizontally while ring and pinky curl.',
    steps: [
      'Rotate your wrist sideways just like the letter G.',
      'Extend both your index and middle fingers straight out together horizontally.',
      'Curl your ring and pinky fingers into your palm and tuck your thumb alongside.'
    ],
    tip: 'If G points one finger sideways, H points two fingers sideways pressed neatly together.',
    practiceWords: ['HAND', 'HELP', 'HOME'],
    pose: {
      wristAngle: -84,
      palmWidthRatio: 0.78,
      orientation: 'side-horizontal',
      index: { curl: 0.04, spread: -0.03 },
      middle: { curl: 0.04, spread: 0.03 },
      ring: { curl: 0.96, spread: 0 },
      pinky: { curl: 0.96, spread: 0 },
      thumb: { abduction: -0.35, flexion: 0.65, tipX: 0.05, tipY: 0.08, layer: 'front' },
      motion: 'static-hold',
    },
  },
  {
    letter: 'I',
    category: 'Open & Extended',
    difficulty: 'Beginner',
    motionType: 'Static Hold',
    palmDirection: 'Palm facing forward',
    summary: 'Closed fist with only the pinky finger extended straight upward.',
    steps: [
      'Curl your index, middle, and ring fingers cleanly into your palm.',
      'Rest your thumb across the curled fingers to hold them in place.',
      'Extend your pinky finger straight upward toward the sky.'
    ],
    tip: 'Keep the pinky upright and steady—adding a downward swoop turns I into J.',
    practiceWords: ['IDEA', 'INTO', 'IRON'],
    pose: {
      wristAngle: 0,
      palmWidthRatio: 1,
      orientation: 'front',
      index: { curl: 0.95, spread: 0 },
      middle: { curl: 0.96, spread: 0 },
      ring: { curl: 0.95, spread: 0 },
      pinky: { curl: 0.03, spread: 0.08 },
      thumb: { abduction: -0.45, flexion: 0.78, tipX: 0.05, tipY: 0.06, layer: 'front' },
      motion: 'static-hold',
    },
  },
  {
    letter: 'J',
    category: 'Motion Sign',
    difficulty: 'Dynamic',
    motionType: 'Dynamic Motion',
    palmDirection: 'Palm starts forward, scoops inward',
    summary: 'Pinky finger extends up and traces a smooth curved J-hook downward through the air.',
    steps: [
      'Form the letter I handshape with your pinky extended straight upward.',
      'Sweep your pinky downward and curve smoothly toward your center to draw a J.',
      'Finish the upward hook with your pinky pointing slightly inward.'
    ],
    tip: 'Lead the movement with your pinky tip so the viewer sees a clean cursive J path.',
    practiceWords: ['JOIN', 'JUMP', 'JOY'],
    pose: {
      wristAngle: 0,
      palmWidthRatio: 1,
      orientation: 'front',
      index: { curl: 0.95, spread: 0 },
      middle: { curl: 0.96, spread: 0 },
      ring: { curl: 0.95, spread: 0 },
      pinky: { curl: 0.03, spread: 0.1 },
      thumb: { abduction: -0.45, flexion: 0.78, tipX: 0.05, tipY: 0.06, layer: 'front' },
      motion: 'j-curve',
    },
  },
  {
    letter: 'K',
    category: 'Open & Extended',
    difficulty: 'Intermediate',
    motionType: 'Static Hold',
    palmDirection: 'Palm facing forward',
    summary: 'Index up, middle finger angled forward, and thumb tucked squarely between both fingers.',
    steps: [
      'Extend your index finger straight up and angle your middle finger slightly forward.',
      'Curl your ring and pinky fingers down into your palm.',
      'Rest the tip of your thumb firmly against the inner joint of your middle finger.'
    ],
    tip: 'The letter K uses the exact same handshape as P, only held upright instead of tilted downward.',
    practiceWords: ['KEEP', 'KIND', 'KEY'],
    pose: {
      wristAngle: 0,
      palmWidthRatio: 0.95,
      orientation: 'front',
      index: { curl: 0.03, spread: -0.14 },
      middle: { curl: 0.16, spread: 0.2, hook: 0.15 },
      ring: { curl: 0.96, spread: 0 },
      pinky: { curl: 0.96, spread: 0 },
      thumb: { abduction: -0.05, flexion: 0.35, tipX: -0.05, tipY: -0.28, layer: 'front' },
      motion: 'static-hold',
    },
  },
  {
    letter: 'L',
    category: 'Open & Extended',
    difficulty: 'Beginner',
    motionType: 'Static Hold',
    palmDirection: 'Palm facing forward',
    summary: 'Index finger points straight up and thumb stretches straight out at a right angle.',
    steps: [
      'Extend your index finger straight up and stretch your thumb horizontally outward.',
      'Curl your middle, ring, and pinky fingers neatly down into your palm.',
      'Face your open palm toward the viewer to form a crisp capital L.'
    ],
    tip: 'Keep the angle between thumb and index close to 90 degrees for instant readability.',
    practiceWords: ['LEARN', 'LIGHT', 'LIFE'],
    pose: {
      wristAngle: 0,
      palmWidthRatio: 1,
      orientation: 'front',
      index: { curl: 0.02, spread: 0 },
      middle: { curl: 0.96, spread: 0 },
      ring: { curl: 0.96, spread: 0 },
      pinky: { curl: 0.96, spread: 0 },
      thumb: { abduction: 0.95, flexion: 0.02, tipX: -0.82, tipY: 0.02, layer: 'side' },
      motion: 'static-hold',
    },
  },
  {
    letter: 'M',
    category: 'Fist & Closed',
    difficulty: 'Intermediate',
    motionType: 'Static Hold',
    palmDirection: 'Palm facing forward',
    summary: 'Three fingers drape forward over the tucked thumb, which peeks between ring and pinky.',
    steps: [
      'Tuck your thumb across the palm toward the base of your pinky finger.',
      'Fold your index, middle, and ring fingers cleanly down over the thumb.',
      'Curl your pinky beside them so the thumb tip sits visibly between ring and pinky.'
    ],
    tip: 'Memory trick: "M" has three vertical humps, so three fingers fold over the thumb.',
    practiceWords: ['MAKE', 'MIND', 'MOVE'],
    pose: {
      wristAngle: 0,
      palmWidthRatio: 1,
      orientation: 'front',
      index: { curl: 0.84, spread: 0, hook: 0.4 },
      middle: { curl: 0.84, spread: 0, hook: 0.4 },
      ring: { curl: 0.84, spread: 0, hook: 0.4 },
      pinky: { curl: 0.94, spread: 0.05 },
      thumb: { abduction: -0.68, flexion: 0.82, tipX: 0.25, tipY: 0.08, layer: 'tucked' },
      motion: 'static-hold',
    },
  },
  {
    letter: 'N',
    category: 'Fist & Closed',
    difficulty: 'Intermediate',
    motionType: 'Static Hold',
    palmDirection: 'Palm facing forward',
    summary: 'Two fingers drape forward over the tucked thumb, which peeks between middle and ring.',
    steps: [
      'Tuck your thumb inward across the palm toward the base of your ring finger.',
      'Fold your index and middle fingers down over the thumb.',
      'Curl your ring and pinky fingers down beside the thumb so the thumb tip is visible.'
    ],
    tip: 'Memory trick: "N" has two vertical humps, so two fingers fold over the thumb.',
    practiceWords: ['NAME', 'NEAR', 'NOTE'],
    pose: {
      wristAngle: 0,
      palmWidthRatio: 1,
      orientation: 'front',
      index: { curl: 0.84, spread: 0, hook: 0.4 },
      middle: { curl: 0.84, spread: 0, hook: 0.4 },
      ring: { curl: 0.95, spread: 0.04 },
      pinky: { curl: 0.95, spread: 0.04 },
      thumb: { abduction: -0.48, flexion: 0.78, tipX: 0.1, tipY: 0.04, layer: 'tucked' },
      motion: 'static-hold',
    },
  },
  {
    letter: 'O',
    category: 'Pinch & Curved',
    difficulty: 'Beginner',
    motionType: 'Static Hold',
    palmDirection: 'Palm angled sideways',
    summary: 'All four curved fingers touch the curved thumb tip-to-tip to form a closed oval.',
    steps: [
      'Angle your hand in a three-quarter profile with the thumb side facing forward.',
      'Curve all four fingers gently together in a smooth arc.',
      'Bring your thumb tip up to meet your fingertips, closing the circular O shape.'
    ],
    tip: 'Keep the fingers softly rounded rather than flattened so the interior opening forms a clean circle.',
    practiceWords: ['OPEN', 'ONLY', 'OVER'],
    pose: {
      wristAngle: -8,
      palmWidthRatio: 0.68,
      orientation: 'three-quarter',
      index: { curl: 0.6, spread: 0, hook: 0.55 },
      middle: { curl: 0.62, spread: 0, hook: 0.55 },
      ring: { curl: 0.64, spread: 0, hook: 0.55 },
      pinky: { curl: 0.66, spread: 0, hook: 0.55 },
      thumb: { abduction: 0.42, flexion: 0.45, tipX: -0.45, tipY: -0.32, layer: 'side' },
      motion: 'static-hold',
    },
  },
  {
    letter: 'P',
    category: 'Open & Extended',
    difficulty: 'Intermediate',
    motionType: 'Static Hold',
    palmDirection: 'Palm facing downward',
    summary: 'Downward-pointing K handshape with index pointing down-forward and thumb between fingers.',
    steps: [
      'Form the letter K handshape with index straight, middle angled, and thumb between them.',
      'Drop your wrist forward and downward so your fingers point toward the ground.',
      'Keep your ring and pinky fingers curled neatly back toward the palm.'
    ],
    tip: 'Form K first, then hinge only at the wrist to tilt straight down into P.',
    practiceWords: ['PATH', 'PLAY', 'PURE'],
    pose: {
      wristAngle: 142,
      palmWidthRatio: 0.85,
      orientation: 'downward',
      index: { curl: 0.04, spread: -0.14 },
      middle: { curl: 0.18, spread: 0.2, hook: 0.15 },
      ring: { curl: 0.96, spread: 0 },
      pinky: { curl: 0.96, spread: 0 },
      thumb: { abduction: -0.05, flexion: 0.35, tipX: -0.05, tipY: -0.28, layer: 'front' },
      motion: 'static-hold',
    },
  },
  {
    letter: 'Q',
    category: 'Pinch & Curved',
    difficulty: 'Intermediate',
    motionType: 'Static Hold',
    palmDirection: 'Palm facing downward',
    summary: 'Downward-pointing G handshape with index finger and thumb reaching straight toward the floor.',
    steps: [
      'Form the letter G handshape with index and thumb parallel.',
      'Rotate your wrist downward so both the index finger and thumb point directly at the floor.',
      'Keep your middle, ring, and pinky fingers curled cleanly out of view.'
    ],
    tip: 'G points sideways; Q drops the wrist so the same two fingers point straight downward.',
    practiceWords: ['QUIZ', 'QUICK', 'QUIET'],
    pose: {
      wristAngle: 158,
      palmWidthRatio: 0.74,
      orientation: 'downward',
      index: { curl: 0.05, spread: 0 },
      middle: { curl: 0.95, spread: 0 },
      ring: { curl: 0.96, spread: 0 },
      pinky: { curl: 0.96, spread: 0 },
      thumb: { abduction: 0.35, flexion: 0.15, tipX: -0.4, tipY: -0.42, layer: 'side' },
      motion: 'static-hold',
    },
  },
  {
    letter: 'R',
    category: 'Open & Extended',
    difficulty: 'Intermediate',
    motionType: 'Static Hold',
    palmDirection: 'Palm facing forward',
    summary: 'Index and middle fingers extend straight upward and cross neatly over one another.',
    steps: [
      'Extend your index and middle fingers straight upward.',
      'Cross your middle finger smoothly behind and over the index finger.',
      'Curl your ring and pinky fingers down and hold them with your thumb.'
    ],
    tip: 'Just like crossing your fingers for good luck—keep the cross tight and vertical.',
    practiceWords: ['READ', 'RAIN', 'RISE'],
    pose: {
      wristAngle: 0,
      palmWidthRatio: 1,
      orientation: 'front',
      index: { curl: 0.03, spread: 0.12, crossOffset: 0.08 },
      middle: { curl: 0.05, spread: -0.22, crossOffset: -0.1 },
      ring: { curl: 0.95, spread: 0 },
      pinky: { curl: 0.95, spread: 0 },
      thumb: { abduction: -0.45, flexion: 0.78, tipX: 0.15, tipY: 0.1, layer: 'front' },
      motion: 'static-hold',
    },
  },
  {
    letter: 'S',
    category: 'Fist & Closed',
    difficulty: 'Beginner',
    motionType: 'Static Hold',
    palmDirection: 'Palm facing forward',
    summary: 'Firm closed fist with the thumb wrapped horizontally across the front of the curled fingers.',
    steps: [
      'Curl all four fingers tightly into your palm to form a compact fist.',
      'Wrap your thumb horizontally right across the front of your index and middle fingers.',
      'Hold your palm facing steadily forward.'
    ],
    tip: 'Contrast with A: for S, the thumb sits squarely on top of the fingers, not beside them.',
    practiceWords: ['SIGN', 'STAR', 'SAFE'],
    pose: {
      wristAngle: 0,
      palmWidthRatio: 1,
      orientation: 'front',
      index: { curl: 0.96, spread: 0 },
      middle: { curl: 0.97, spread: 0 },
      ring: { curl: 0.97, spread: 0 },
      pinky: { curl: 0.96, spread: 0 },
      thumb: { abduction: -0.55, flexion: 0.85, tipX: 0.12, tipY: 0.04, layer: 'front' },
      motion: 'static-hold',
    },
  },
  {
    letter: 'T',
    category: 'Fist & Closed',
    difficulty: 'Intermediate',
    motionType: 'Static Hold',
    palmDirection: 'Palm facing forward',
    summary: 'Closed fist with the thumb tucked upward cleanly between the index and middle fingers.',
    steps: [
      'Place your thumb tip against the inside base of your middle finger.',
      'Fold your index finger over the thumb so the thumb tip peeks out between index and middle.',
      'Curl your middle, ring, and pinky fingers neatly beside it.'
    ],
    tip: 'Remember T = 1 finger over thumb, N = 2 fingers over thumb, M = 3 fingers over thumb.',
    practiceWords: ['TIME', 'TALK', 'TRUE'],
    pose: {
      wristAngle: 0,
      palmWidthRatio: 1,
      orientation: 'front',
      index: { curl: 0.84, spread: 0, hook: 0.42 },
      middle: { curl: 0.95, spread: 0.04 },
      ring: { curl: 0.96, spread: 0.04 },
      pinky: { curl: 0.96, spread: 0.04 },
      thumb: { abduction: -0.25, flexion: 0.65, tipX: -0.1, tipY: -0.02, layer: 'tucked' },
      motion: 'static-hold',
    },
  },
  {
    letter: 'U',
    category: 'Open & Extended',
    difficulty: 'Beginner',
    motionType: 'Static Hold',
    palmDirection: 'Palm facing forward',
    summary: 'Index and middle fingers extend straight upward pressed tightly together side-by-side.',
    steps: [
      'Extend your index and middle fingers straight up and keep them pressed together.',
      'Curl your ring and pinky fingers smoothly down into the palm.',
      'Place your thumb across the curled ring finger to anchor them.'
    ],
    tip: 'Keep both upright fingers touching with zero gap so U is unmistakable from V.',
    practiceWords: ['UNIT', 'USER', 'UPON'],
    pose: {
      wristAngle: 0,
      palmWidthRatio: 1,
      orientation: 'front',
      index: { curl: 0.02, spread: 0.02 },
      middle: { curl: 0.02, spread: -0.04 },
      ring: { curl: 0.95, spread: 0 },
      pinky: { curl: 0.95, spread: 0 },
      thumb: { abduction: -0.45, flexion: 0.78, tipX: 0.14, tipY: 0.1, layer: 'front' },
      motion: 'static-hold',
    },
  },
  {
    letter: 'V',
    category: 'Open & Extended',
    difficulty: 'Beginner',
    motionType: 'Static Hold',
    palmDirection: 'Palm facing forward',
    summary: 'Index and middle fingers extend upward and spread apart into a crisp V shape.',
    steps: [
      'Extend your index and middle fingers straight up and spread them apart in a V.',
      'Curl your ring and pinky fingers down into your palm.',
      'Rest your thumb across the curled ring finger.'
    ],
    tip: 'Maintain a clear V gap between the two upright fingers so it never reads as U.',
    practiceWords: ['VIEW', 'VOICE', 'VAST'],
    pose: {
      wristAngle: 0,
      palmWidthRatio: 1,
      orientation: 'front',
      index: { curl: 0.02, spread: -0.32 },
      middle: { curl: 0.02, spread: 0.28 },
      ring: { curl: 0.95, spread: 0 },
      pinky: { curl: 0.95, spread: 0 },
      thumb: { abduction: -0.45, flexion: 0.78, tipX: 0.14, tipY: 0.1, layer: 'front' },
      motion: 'static-hold',
    },
  },
  {
    letter: 'W',
    category: 'Open & Extended',
    difficulty: 'Beginner',
    motionType: 'Static Hold',
    palmDirection: 'Palm facing forward',
    summary: 'Three middle fingers—index, middle, and ring—extend upward and spread apart like a W.',
    steps: [
      'Extend your index, middle, and ring fingers straight upward and spread them evenly.',
      'Curl your pinky finger down into the palm.',
      'Touch your thumb tip over the curled pinky to hold it down.'
    ],
    tip: 'Three upright spread fingers form the three points of a W; contrast with F where thumb + index pinch.',
    practiceWords: ['WORD', 'WAVE', 'WORK'],
    pose: {
      wristAngle: 0,
      palmWidthRatio: 1,
      orientation: 'front',
      index: { curl: 0.02, spread: -0.28 },
      middle: { curl: 0.02, spread: 0 },
      ring: { curl: 0.03, spread: 0.28 },
      pinky: { curl: 0.92, spread: 0 },
      thumb: { abduction: -0.65, flexion: 0.8, tipX: 0.26, tipY: 0.14, layer: 'front' },
      motion: 'static-hold',
    },
  },
  {
    letter: 'X',
    category: 'Pinch & Curved',
    difficulty: 'Intermediate',
    motionType: 'Static Hold',
    palmDirection: 'Palm angled slightly sideways',
    summary: 'Index finger lifts and bends sharply at the middle joint into a curved hook.',
    steps: [
      'Lift your index finger upright while curling your middle, ring, and pinky fingers in.',
      'Bend your index finger sharply at the middle and top joints to create a hook shape.',
      'Hold your thumb neatly against your curled middle finger.'
    ],
    tip: 'Keep the hooked silhouette visible by angling your hand slightly in a 3/4 view.',
    practiceWords: ['XRAY', 'NEXT', 'TEXT'],
    pose: {
      wristAngle: -6,
      palmWidthRatio: 0.85,
      orientation: 'three-quarter',
      index: { curl: 0.45, spread: 0, hook: 0.88 },
      middle: { curl: 0.95, spread: 0 },
      ring: { curl: 0.96, spread: 0 },
      pinky: { curl: 0.96, spread: 0 },
      thumb: { abduction: -0.35, flexion: 0.72, tipX: 0.02, tipY: 0.08, layer: 'front' },
      motion: 'static-hold',
    },
  },
  {
    letter: 'Y',
    category: 'Open & Extended',
    difficulty: 'Beginner',
    motionType: 'Static Hold',
    palmDirection: 'Palm facing forward',
    summary: 'Thumb and pinky extend wide outward while the middle three fingers curl cleanly down.',
    steps: [
      'Curl your index, middle, and ring fingers cleanly into your palm.',
      'Stretch your thumb outward to one side and your pinky outward to the opposite side.',
      'Hold your palm facing forward with a relaxed, balanced V-silhouette.'
    ],
    tip: 'Think of the classic "hang loose" shape held steady with palm facing forward.',
    practiceWords: ['YEAR', 'YOUR', 'YES'],
    pose: {
      wristAngle: 0,
      palmWidthRatio: 1,
      orientation: 'front',
      index: { curl: 0.95, spread: 0 },
      middle: { curl: 0.96, spread: 0 },
      ring: { curl: 0.95, spread: 0 },
      pinky: { curl: 0.03, spread: 0.48 },
      thumb: { abduction: 0.92, flexion: 0.05, tipX: -0.82, tipY: -0.1, layer: 'side' },
      motion: 'static-hold',
    },
  },
  {
    letter: 'Z',
    category: 'Motion Sign',
    difficulty: 'Dynamic',
    motionType: 'Dynamic Motion',
    palmDirection: 'Palm facing forward',
    summary: 'Extended index finger traces a crisp three-stroke Z zig-zag in the air.',
    steps: [
      'Extend your index finger straight up/forward while curling all other fingers in.',
      'Move your index fingertip horizontally right, then diagonally down-left.',
      'Finish by sweeping horizontally right again to complete the Z.'
    ],
    tip: 'Keep the three strokes sharp and deliberate—imagine writing a Z on a clear pane of glass.',
    practiceWords: ['ZERO', 'ZONE', 'ZOOM'],
    pose: {
      wristAngle: 0,
      palmWidthRatio: 1,
      orientation: 'front',
      index: { curl: 0.05, spread: 0 },
      middle: { curl: 0.95, spread: 0 },
      ring: { curl: 0.96, spread: 0 },
      pinky: { curl: 0.96, spread: 0 },
      thumb: { abduction: -0.45, flexion: 0.78, tipX: 0.08, tipY: 0.06, layer: 'front' },
      motion: 'z-trace',
    },
  },
];

export const ASL_BY_LETTER: Record<string, SignLetter> = Object.fromEntries(
  ASL_ALPHABET.map((item) => [item.letter, item])
);

export const NEUTRAL_POSE: HandPose = {
  wristAngle: 0,
  palmWidthRatio: 1,
  orientation: 'front',
  index: { curl: 0.22, spread: -0.08 },
  middle: { curl: 0.24, spread: 0 },
  ring: { curl: 0.26, spread: 0.08 },
  pinky: { curl: 0.28, spread: 0.16 },
  thumb: { abduction: 0.6, flexion: 0.15, tipX: -0.62, tipY: -0.05, layer: 'side' },
  motion: 'static-hold',
};
