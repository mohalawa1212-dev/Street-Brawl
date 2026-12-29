export type Language = 'ar' | 'en' | 'es' | 'es-AR';

export const LANGUAGE_LIST: { id: Language; shortLabel: string; nativeLabel: string; dir: 'rtl' | 'ltr' }[] = [
  { id: 'ar', shortLabel: 'عربي', nativeLabel: 'العربية', dir: 'rtl' },
  { id: 'en', shortLabel: 'EN', nativeLabel: 'English', dir: 'ltr' },
  { id: 'es', shortLabel: 'ES', nativeLabel: 'Español', dir: 'ltr' },
  { id: 'es-AR', shortLabel: 'AR', nativeLabel: 'Argentino', dir: 'ltr' },
];

export interface FighterTranslation {
  name: string;
  role: string;
  weapon: string;
  special: string;
}

export interface TranslationPack {
  dir: 'rtl' | 'ltr';
  comicFontClass: string;
  title: string;
  subtitle: string;
  modeLabel: string;
  modeDuel: string;
  modeWaves: string;
  playersLabel: string;
  playersCpu: string;
  players2p: string;
  difficultyLabel: string;
  diffEasy: string;
  diffMedium: string;
  diffHard: string;
  chooseP1: string;
  chooseP2: string;
  chooseCpu: string;
  startFight: string;
  statHp: string;
  statSpeed: string;
  statPower: string;
  controlsTitle: string;
  p1Label: string;
  p2Label: string;
  cpuLabel: string;
  moveKey: string;
  lightKey: string;
  heavyKey: string;
  blockKey: string;
  specialKey: string;
  pause: string;
  resume: string;
  restart: string;
  changeFighter: string;
  mute: string;
  unmute: string;
  round: string;
  wave: string;
  score: string;
  bestScore: string;
  bestCombo: string;
  wins: string;
  ko: string;
  fight: string;
  roundWin: string;
  youWin: string;
  youLose: string;
  p1Wins: string;
  p2Wins: string;
  draw: string;
  timeUp: string;
  nextRound: string;
  nextWave: string;
  playAgain: string;
  mainMenu: string;
  pausedTitle: string;
  superReady: string;
  waveCleared: string;
  goShort: string;
  goAdvance: string;
  bossAlert: string;
  healPickup: string;
  ragePickup: string;
  comboWord: string;
  thugName: string;
  bossName: string;
  hintShort: string;
  lockedShort: string;
  unlockRequirement: string;
  barqUnlockedBanner: string;
  wavesClearedLabel: string;
  winStreakLabel: string;
  bestStreakLabel: string;
  streakResetNotice: string;
  streakReqTemplate: string; // uses {n}
  unlockBannerTemplate: string; // uses {name} and {weapon}
  accountBtn: string;
  loginTab: string;
  signupTab: string;
  displayNameLabel: string;
  displayNamePlaceholder: string;
  emailLabel: string;
  passwordLabel: string;
  loginSubmit: string;
  signupSubmit: string;
  googleSignIn: string;
  orDivider: string;
  logoutBtn: string;
  closeBtn: string;
  cloudSyncedLabel: string;
  verifyEmailNotice: string;
  resendVerifyBtn: string;
  verifySentNotice: string;
  checkVerifiedBtn: string;
  authErrorInvalid: string;
  authErrorExists: string;
  authErrorWeakPassword: string;
  authErrorDisabled: string;
  authErrorGeneric: string;
  authGuestHint: string;
  authWelcomeTitle: string;
  fighters: {
    fahd: FighterTranslation;
    raad: FighterTranslation;
    sakhr: FighterTranslation;
    barq: FighterTranslation;
    zill: FighterTranslation;
    lahab: FighterTranslation;
    tannin: FighterTranslation;
  };
  impacts: {
    light: string[];
    heavy: string[];
    block: string[];
    special: string[];
    ko: string[];
    smash: string[];
    dash: string[];
  };
}

export const TRANSLATIONS: Record<Language, TranslationPack> = {
  ar: {
    dir: 'rtl',
    comicFontClass: 'font-comic-ar',
    title: 'صراع الشوارع',
    subtitle: 'قتال آركيد بأسلوب الرسوم المصورة',
    modeLabel: 'الطور',
    modeDuel: 'مواجهة 1 ضد 1',
    modeWaves: 'موجات الشارع',
    playersLabel: 'اللاعبون',
    playersCpu: 'ضد الكمبيوتر',
    players2p: 'لاعبان',
    difficultyLabel: 'الصعوبة',
    diffEasy: 'سهل',
    diffMedium: 'متوسط',
    diffHard: 'صعب',
    chooseP1: 'مقاتل اللاعب 1',
    chooseP2: 'مقاتل اللاعب 2',
    chooseCpu: 'خصم الكمبيوتر',
    startFight: 'ابدأ القتال',
    statHp: 'الصحة',
    statSpeed: 'السرعة',
    statPower: 'القوة',
    controlsTitle: 'التحكم',
    p1Label: 'اللاعب 1',
    p2Label: 'اللاعب 2',
    cpuLabel: 'الكمبيوتر',
    moveKey: 'حركة',
    lightKey: 'خفيفة',
    heavyKey: 'قوية',
    blockKey: 'صد / مراوغة',
    specialKey: 'خارقة',
    pause: 'إيقاف',
    resume: 'استمرار',
    restart: 'إعادة',
    changeFighter: 'تغيير المقاتل',
    mute: 'كتم الصوت',
    unmute: 'تشغيل الصوت',
    round: 'الجولة',
    wave: 'الموجة',
    score: 'النقاط',
    bestScore: 'الأعلى',
    bestCombo: 'أكبر كومبو',
    wins: 'الانتصارات',
    ko: 'قاضية!',
    fight: 'قاتل!',
    roundWin: 'نهاية الجولة',
    youWin: 'انتصار!',
    youLose: 'هزيمة!',
    p1Wins: 'فاز اللاعب 1!',
    p2Wins: 'فاز اللاعب 2!',
    draw: 'تعادل!',
    timeUp: 'انتهى الوقت!',
    nextRound: 'الجولة التالية',
    nextWave: 'موجة جديدة!',
    playAgain: 'العب مجدداً',
    mainMenu: 'القائمة الرئيسية',
    pausedTitle: 'إيقاف مؤقت',
    superReady: 'الخارقة جاهزة!',
    waveCleared: 'تم تنظيف الشارع!',
    goShort: 'تقدّم!',
    goAdvance: 'امشِ لآخر الشارع →',
    bossAlert: 'الزعيم قادم!',
    healPickup: '+صحة',
    ragePickup: '+طاقة',
    comboWord: 'كومبو',
    thugName: 'مشاغب',
    bossName: 'الكاسر',
    hintShort: 'Esc إيقاف · M صوت',
    lockedShort: 'مُقفل',
    unlockRequirement: '5 انتصارات متتالية',
    barqUnlockedBanner: 'تم فتح «برق» والكاتانا الحمراء!',
    wavesClearedLabel: 'موجات الشارع',
    winStreakLabel: 'السلسلة الحالية',
    bestStreakLabel: 'أعلى سلسلة',
    streakResetNotice: 'انتهت السلسلة وعادت إلى 0',
    streakReqTemplate: '{n} انتصارات متتالية',
    unlockBannerTemplate: 'تم فتح «{name}» ({weapon})!',
    accountBtn: 'الحساب',
    loginTab: 'تسجيل دخول',
    signupTab: 'إنشاء حساب',
    displayNameLabel: 'اسم المقاتل',
    displayNamePlaceholder: 'اكتب اسمك داخل اللعبة',
    emailLabel: 'البريد الإلكتروني',
    passwordLabel: 'كلمة المرور',
    loginSubmit: 'دخول',
    signupSubmit: 'إنشاء الحساب',
    googleSignIn: 'الدخول بحساب Google',
    orDivider: 'أو',
    logoutBtn: 'تسجيل خروج',
    closeBtn: 'إغلاق',
    cloudSyncedLabel: 'تم حفظ تقدمك على السحابة',
    verifyEmailNotice: 'أرسلنا رابط تفعيل إلى بريدك. فعّله لتفعيل الحفظ السحابي الدائم.',
    resendVerifyBtn: 'إعادة إرسال الرابط',
    verifySentNotice: 'تم إرسال رابط التفعيل إلى بريدك!',
    checkVerifiedBtn: 'فعّلت بريدي، تحقّق الآن',
    authErrorInvalid: 'البريد الإلكتروني أو كلمة المرور غير صحيحة.',
    authErrorExists: 'هذا البريد الإلكتروني مسجّل بالفعل.',
    authErrorWeakPassword: 'كلمة المرور يجب أن تكون 6 أحرف على الأقل.',
    authErrorDisabled: 'الدخول بالبريد غير مفعّل بعد في Firebase Console — استخدم Google أو فعّل Email/Password من الإعدادات.',
    authErrorGeneric: 'تعذّر إتمام العملية. حاول مرة أخرى.',
    authGuestHint: 'يمكنك اللعب كضيف، وعند تسجيل الدخول يُدمج تقدمك تلقائياً.',
    authWelcomeTitle: 'حسابك',
    fighters: {
      fahd: { name: 'فهد', role: 'متوازن', weapon: 'سيف كاتانا', special: 'إعصار الكاتانا' },
      raad: { name: 'رعد', role: 'سريع', weapon: 'نونشاكو', special: 'وميض النونشاكو' },
      sakhr: { name: 'صخر', role: 'ثقيل', weapon: 'مطرقة ثقيلة', special: 'زلزال المطرقة' },
      barq: { name: 'برق', role: 'أسطوري', weapon: 'كاتانا حمراء', special: 'عاصفة الكاتانا الحمراء' },
      zill: { name: 'ظل', role: 'خاطف', weapon: 'منجل الظل', special: 'حصاد الظلام' },
      lahab: { name: 'لهب', role: 'مدمّر', weapon: 'سيف ناري', special: 'جحيم اللهب' },
      tannin: { name: 'تنين', role: 'أعلى رتبة', weapon: 'سيوف مزدوجة', special: 'إعصار التنين' },
    },
    impacts: {
      light: ['ضربة!', 'باو!', 'طاخ!'],
      heavy: ['سحق!', 'بوم!', 'قوية!'],
      block: ['صد!', 'حماية!'],
      special: ['خارقة!', 'انفجار!'],
      ko: ['قاضية!', 'انتهى!'],
      smash: ['تحطيم!', 'كسر!'],
      dash: ['هوب!', 'خاطف!'],
    },
  },
  en: {
    dir: 'ltr',
    comicFontClass: 'font-comic-latin',
    title: 'STREET BRAWL',
    subtitle: 'Top-down comic-book arcade fighter',
    modeLabel: 'Mode',
    modeDuel: '1v1 Duel',
    modeWaves: 'Street Waves',
    playersLabel: 'Players',
    playersCpu: 'vs AI',
    players2p: '2 Players',
    difficultyLabel: 'Difficulty',
    diffEasy: 'Easy',
    diffMedium: 'Normal',
    diffHard: 'Hard',
    chooseP1: 'Player 1 Fighter',
    chooseP2: 'Player 2 Fighter',
    chooseCpu: 'AI Opponent',
    startFight: 'START FIGHT',
    statHp: 'HP',
    statSpeed: 'SPD',
    statPower: 'PWR',
    controlsTitle: 'Controls',
    p1Label: 'P1',
    p2Label: 'P2',
    cpuLabel: 'CPU',
    moveKey: 'Move',
    lightKey: 'Light',
    heavyKey: 'Heavy',
    blockKey: 'Block / Dash',
    specialKey: 'Super',
    pause: 'Pause',
    resume: 'Resume',
    restart: 'Restart',
    changeFighter: 'Fighters',
    mute: 'Mute',
    unmute: 'Unmute',
    round: 'Round',
    wave: 'Wave',
    score: 'Score',
    bestScore: 'Best',
    bestCombo: 'Best Combo',
    wins: 'Wins',
    ko: 'K.O.!',
    fight: 'FIGHT!',
    roundWin: 'Round Over',
    youWin: 'VICTORY!',
    youLose: 'DEFEATED!',
    p1Wins: 'PLAYER 1 WINS!',
    p2Wins: 'PLAYER 2 WINS!',
    draw: 'DRAW!',
    timeUp: 'TIME UP!',
    nextRound: 'Next Round',
    nextWave: 'Next Wave!',
    playAgain: 'PLAY AGAIN',
    mainMenu: 'Main Menu',
    pausedTitle: 'PAUSED',
    superReady: 'SUPER READY!',
    waveCleared: 'STREET CLEARED!',
    goShort: 'GO!',
    goAdvance: 'WALK TO END »',
    bossAlert: 'BOSS INCOMING!',
    healPickup: '+HP',
    ragePickup: '+SUPER',
    comboWord: 'COMBO',
    thugName: 'Brawler',
    bossName: 'Crusher',
    hintShort: 'Esc Pause · M Audio',
    lockedShort: 'Locked',
    unlockRequirement: '5 win streak',
    barqUnlockedBanner: 'BARQ & Crimson Katana UNLOCKED!',
    wavesClearedLabel: 'Waves Cleared',
    winStreakLabel: 'Win Streak',
    bestStreakLabel: 'Best Streak',
    streakResetNotice: 'Win streak reset to 0',
    streakReqTemplate: '{n} win streak',
    unlockBannerTemplate: '{name} ({weapon}) UNLOCKED!',
    accountBtn: 'Account',
    loginTab: 'Sign In',
    signupTab: 'Create Account',
    displayNameLabel: 'Fighter Name',
    displayNamePlaceholder: 'Enter your fighter name',
    emailLabel: 'Email',
    passwordLabel: 'Password',
    loginSubmit: 'Sign In',
    signupSubmit: 'Create Account',
    googleSignIn: 'Continue with Google',
    orDivider: 'or',
    logoutBtn: 'Sign Out',
    closeBtn: 'Close',
    cloudSyncedLabel: 'Progress synced to cloud',
    verifyEmailNotice: 'We sent a verification link to your email. Verify it to enable cloud save.',
    resendVerifyBtn: 'Resend link',
    verifySentNotice: 'Verification email sent!',
    checkVerifiedBtn: 'I verified, check now',
    authErrorInvalid: 'Invalid email or password.',
    authErrorExists: 'An account with this email already exists.',
    authErrorWeakPassword: 'Password must be at least 6 characters.',
    authErrorDisabled: 'Email/Password sign-in is not enabled in Firebase Console yet — use Google or enable Email/Password.',
    authErrorGeneric: 'Could not complete the request. Please try again.',
    authGuestHint: 'You can play as a guest. Progress merges automatically when you sign in.',
    authWelcomeTitle: 'Your Account',
    fighters: {
      fahd: { name: 'FAHD', role: 'Balanced', weapon: 'Katana', special: 'Hurricane Slash' },
      raad: { name: 'RAAD', role: 'Fast', weapon: 'Nunchucks', special: 'Lightning Spin' },
      sakhr: { name: 'SAKHR', role: 'Heavy', weapon: 'War Hammer', special: 'Ground Slam' },
      barq: { name: 'BARQ', role: 'Legendary', weapon: 'Crimson Katana', special: 'Red Katana Storm' },
      zill: { name: 'ZILL', role: 'Phantom', weapon: 'Shadow Scythe', special: 'Night Reap' },
      lahab: { name: 'LAHAB', role: 'Inferno', weapon: 'Fire Sword', special: 'Solar Eruption' },
      tannin: { name: 'TANNIN', role: 'Apex', weapon: 'Dual Swords', special: 'Dragon Tempest' },
    },
    impacts: {
      light: ['POW!', 'POP!', 'WHAM!'],
      heavy: ['SMASH!', 'BOOM!', 'CRUNCH!'],
      block: ['BLOCK!', 'CLANG!'],
      special: ['SUPER!', 'KABOOM!'],
      ko: ['K.O.!', 'OUT!'],
      smash: ['CRASH!', 'BREAK!'],
      dash: ['ZIP!', 'DASH!'],
    },
  },
  es: {
    dir: 'ltr',
    comicFontClass: 'font-comic-latin',
    title: 'PELEA CALLEJERA',
    subtitle: 'Lucha arcade de cómic vista desde arriba',
    modeLabel: 'Modo',
    modeDuel: 'Duelo 1v1',
    modeWaves: 'Oleadas',
    playersLabel: 'Jugadores',
    playersCpu: 'vs IA',
    players2p: '2 Jugadores',
    difficultyLabel: 'Dificultad',
    diffEasy: 'Fácil',
    diffMedium: 'Normal',
    diffHard: 'Difícil',
    chooseP1: 'Luchador Jugador 1',
    chooseP2: 'Luchador Jugador 2',
    chooseCpu: 'Rival IA',
    startFight: '¡A PELEAR!',
    statHp: 'VID',
    statSpeed: 'VEL',
    statPower: 'POD',
    controlsTitle: 'Controles',
    p1Label: 'J1',
    p2Label: 'J2',
    cpuLabel: 'IA',
    moveKey: 'Mover',
    lightKey: 'Rápido',
    heavyKey: 'Fuerte',
    blockKey: 'Bloqueo',
    specialKey: 'Súper',
    pause: 'Pausa',
    resume: 'Seguir',
    restart: 'Reiniciar',
    changeFighter: 'Luchadores',
    mute: 'Silenciar',
    unmute: 'Sonido',
    round: 'Ronda',
    wave: 'Oleada',
    score: 'Puntos',
    bestScore: 'Récord',
    bestCombo: 'Mejor Combo',
    wins: 'Victorias',
    ko: '¡K.O.!',
    fight: '¡PELEA!',
    roundWin: 'Fin de Ronda',
    youWin: '¡VICTORIA!',
    youLose: '¡DERROTA!',
    p1Wins: '¡GANA JUGADOR 1!',
    p2Wins: '¡GANA JUGADOR 2!',
    draw: '¡EMPATE!',
    timeUp: '¡TIEMPO!',
    nextRound: 'Siguiente Ronda',
    nextWave: '¡Siguiente Oleada!',
    playAgain: 'JUGAR DE NUEVO',
    mainMenu: 'Menú Principal',
    pausedTitle: 'PAUSA',
    superReady: '¡SÚPER LISTO!',
    waveCleared: '¡CALLE DESPEJADA!',
    goShort: '¡VAMOS!',
    goAdvance: 'AVANZA AL FINAL »',
    bossAlert: '¡VIENE EL JEFE!',
    healPickup: '+VIDA',
    ragePickup: '+SÚPER',
    comboWord: 'COMBO',
    thugName: 'Matón',
    bossName: 'Titán',
    hintShort: 'Esc Pausa · M Sonido',
    lockedShort: 'Bloqueado',
    unlockRequirement: '5 victorias seguidas',
    barqUnlockedBanner: '¡BARQ y Katana Carmesí DESBLOQUEADOS!',
    wavesClearedLabel: 'Oleadas',
    winStreakLabel: 'Racha actual',
    bestStreakLabel: 'Mejor racha',
    streakResetNotice: 'La racha volvió a 0',
    streakReqTemplate: '{n} victorias seguidas',
    unlockBannerTemplate: '¡{name} ({weapon}) DESBLOQUEADO!',
    accountBtn: 'Cuenta',
    loginTab: 'Iniciar sesión',
    signupTab: 'Crear cuenta',
    displayNameLabel: 'Nombre de luchador',
    displayNamePlaceholder: 'Escribe tu nombre',
    emailLabel: 'Correo electrónico',
    passwordLabel: 'Contraseña',
    loginSubmit: 'Entrar',
    signupSubmit: 'Crear cuenta',
    googleSignIn: 'Continuar con Google',
    orDivider: 'o',
    logoutBtn: 'Cerrar sesión',
    closeBtn: 'Cerrar',
    cloudSyncedLabel: 'Progreso guardado en la nube',
    verifyEmailNotice: 'Enviamos un enlace de verificación. Verifícalo para activar el guardado en la nube.',
    resendVerifyBtn: 'Reenviar enlace',
    verifySentNotice: '¡Correo de verificación enviado!',
    checkVerifiedBtn: 'Ya verifiqué, comprobar',
    authErrorInvalid: 'Correo o contraseña incorrectos.',
    authErrorExists: 'Este correo ya está registrado.',
    authErrorWeakPassword: 'La contraseña debe tener al menos 6 caracteres.',
    authErrorDisabled: 'El acceso por correo no está habilitado en Firebase Console — usa Google o actívalo.',
    authErrorGeneric: 'No se pudo completar la operación. Inténtalo de nuevo.',
    authGuestHint: 'Puedes jugar como invitado. Tu progreso se combina al iniciar sesión.',
    authWelcomeTitle: 'Tu Cuenta',
    fighters: {
      fahd: { name: 'FAHD', role: 'Equilibrado', weapon: 'Katana', special: 'Torbellino' },
      raad: { name: 'RAAD', role: 'Rápido', weapon: 'Nunchakus', special: 'Relámpago' },
      sakhr: { name: 'SAKHR', role: 'Pesado', weapon: 'Martillo', special: 'Terremoto' },
      barq: { name: 'BARQ', role: 'Legendario', weapon: 'Katana Carmesí', special: 'Tormenta Roja' },
      zill: { name: 'ZILL', role: 'Sombra', weapon: 'Guadaña', special: 'Siega Oscura' },
      lahab: { name: 'LAHAB', role: 'Ígneo', weapon: 'Espada de Fuego', special: 'Erupción' },
      tannin: { name: 'TANNIN', role: 'Supremo', weapon: 'Espadas Dobles', special: 'Furia Dragón' },
    },
    impacts: {
      light: ['¡ZAS!', '¡TOMA!', '¡PUM!'],
      heavy: ['¡BRUTAL!', '¡CRAC!', '¡PAF!'],
      block: ['¡BLOQUEO!', '¡NADA!'],
      special: ['¡SÚPER!', '¡BOOM!'],
      ko: ['¡K.O.!', '¡FUERA!'],
      smash: ['¡CRASH!', '¡ROTO!'],
      dash: ['¡ZASCA!', '¡ESQUIVA!'],
    },
  },
  'es-AR': {
    dir: 'ltr',
    comicFontClass: 'font-comic-latin',
    title: 'PELEA DEL BARRIO',
    subtitle: 'Piñas arcade estilo historieta bien picante',
    modeLabel: 'Modo',
    modeDuel: 'Mano a Mano',
    modeWaves: 'A la Ronda',
    playersLabel: 'Jugadores',
    playersCpu: 'vs Máquina',
    players2p: 'De a Dos',
    difficultyLabel: 'Dificultad',
    diffEasy: 'Tranqui',
    diffMedium: 'Picante',
    diffHard: 'Brava',
    chooseP1: 'Elegí tu Jugador 1',
    chooseP2: 'Elegí tu Jugador 2',
    chooseCpu: 'Tu Rival',
    startFight: '¡DALE, A PELEAR!',
    statHp: 'AGU',
    statSpeed: 'VEL',
    statPower: 'POT',
    controlsTitle: 'Teclas',
    p1Label: 'J1',
    p2Label: 'J2',
    cpuLabel: 'IA',
    moveKey: 'Moverte',
    lightKey: 'Cortita',
    heavyKey: 'Piñón',
    blockKey: 'Cubrirte',
    specialKey: 'Bomba',
    pause: 'Pausa',
    resume: 'Seguí',
    restart: 'De cero',
    changeFighter: 'Cambiar',
    mute: 'Mudo',
    unmute: 'Audio',
    round: 'Round',
    wave: 'Tanda',
    score: 'Puntos',
    bestScore: 'Récord',
    bestCombo: 'Mega Combo',
    wins: 'Ganadas',
    ko: '¡A LA LONA!',
    fight: '¡DALE QUE VA!',
    roundWin: 'Terminó el Round',
    youWin: '¡SOS UN CRACK!',
    youLose: '¡TE DORMISTE!',
    p1Wins: '¡GANÓ EL J1, CAPO!',
    p2Wins: '¡GANÓ EL J2, CAPO!',
    draw: '¡PARDAS, CHE!',
    timeUp: '¡SE ACABÓ!',
    nextRound: 'Otro Round',
    nextWave: '¡Se vienen más!',
    playAgain: '¡REVANCHA!',
    mainMenu: 'Inicio',
    pausedTitle: 'UN MATE Y SEGUIMOS',
    superReady: '¡TENÉS LA BOMBA!',
    waveCleared: '¡QUEDÓ LIMPIO!',
    goShort: '¡DALE!',
    goAdvance: 'SEGUÍ HASTA EL FONDO »',
    bossAlert: '¡CUIDADO, EL PESADO!',
    healPickup: '+AGUANTE',
    ragePickup: '+PILAS',
    comboWord: 'RE-COMBO',
    thugName: 'Guapo',
    bossName: 'El Toro',
    hintShort: 'Esc Pausa · M Audio',
    lockedShort: 'Trabado',
    unlockRequirement: '5 al hilo',
    barqUnlockedBanner: '¡DESTRABASTE A BARQ y la Katana Roja!',
    wavesClearedLabel: 'Tandas',
    winStreakLabel: 'Racha actual',
    bestStreakLabel: 'Mejor racha',
    streakResetNotice: 'Se cortó la racha (0)',
    streakReqTemplate: '{n} al hilo',
    unlockBannerTemplate: '¡DESTRABASTE A {name} ({weapon})!',
    accountBtn: 'Cuenta',
    loginTab: 'Ingresar',
    signupTab: 'Crear cuenta',
    displayNameLabel: 'Nombre de luchador',
    displayNamePlaceholder: 'Poné tu nombre',
    emailLabel: 'Correo electrónico',
    passwordLabel: 'Contraseña',
    loginSubmit: 'Entrar',
    signupSubmit: 'Crear cuenta',
    googleSignIn: 'Seguir con Google',
    orDivider: 'o',
    logoutBtn: 'Salir',
    closeBtn: 'Cerrar',
    cloudSyncedLabel: 'Progreso guardado en la nube',
    verifyEmailNotice: 'Te mandamos un mail para verificar tu cuenta y activar el guardado en la nube.',
    resendVerifyBtn: 'Reenviar mail',
    verifySentNotice: '¡Mail de verificación enviado!',
    checkVerifiedBtn: 'Ya verifiqué, chequear',
    authErrorInvalid: 'Correo o contraseña incorrectos.',
    authErrorExists: 'Ese correo ya tiene cuenta.',
    authErrorWeakPassword: 'La contraseña necesita al menos 6 caracteres.',
    authErrorDisabled: 'Email/Password no está activo en Firebase Console — usá Google o activalo.',
    authErrorGeneric: 'Hubo un problema. Probá de nuevo.',
    authGuestHint: 'Podés jugar sin cuenta. Al entrar se junta todo tu progreso.',
    authWelcomeTitle: 'Tu Cuenta',
    fighters: {
      fahd: { name: 'FAHD', role: 'Completo', weapon: 'Katana', special: 'Tormenta' },
      raad: { name: 'RAAD', role: 'Ligero', weapon: 'Nunchakus', special: 'Rayo Porteño' },
      sakhr: { name: 'SAKHR', role: 'Pesado', weapon: 'Martillazo', special: 'Bombazo' },
      barq: { name: 'BARQ', role: 'Leyenda', weapon: 'Katana Roja', special: 'Furia Carmesí' },
      zill: { name: 'ZILL', role: 'Sombra', weapon: 'Guadaña', special: 'Corte Oscuro' },
      lahab: { name: 'LAHAB', role: 'Fuego', weapon: 'Espada Ígnea', special: 'Llamarada' },
      tannin: { name: 'TANNIN', role: 'Crack Total', weapon: 'Dobles Espadas', special: 'Tornado Dragón' },
    },
    impacts: {
      light: ['¡PIÑA!', '¡TOMÁ!', '¡TATE!'],
      heavy: ['¡QUÉ PIÑÓN!', '¡GROSA!', '¡BAM!'],
      block: ['¡NI AHÍ!', '¡BUENÍSIMA!'],
      special: ['¡BOMBA!', '¡TE DORMÍ!'],
      ko: ['¡A LA LONA!', '¡CHAU!'],
      smash: ['¡AL HUESO!', '¡ROTO!'],
      dash: ['¡RAJÁ!', '¡ZAFÉ!'],
    },
  },
};
