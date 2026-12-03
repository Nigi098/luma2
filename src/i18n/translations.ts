import type { LanguageCode } from '../types';

export interface LanguageMeta {
  code: LanguageCode;
  nativeName: string;
  englishName: string;
}

export const SUPPORTED_LANGUAGES: LanguageMeta[] = [
  { code: 'en', nativeName: 'English', englishName: 'English' },
  { code: 'am', nativeName: 'አማርኛ', englishName: 'Amharic' },
  { code: 'om', nativeName: 'Afaan Oromoo', englishName: 'Afaan Oromo' },
  { code: 'ti', nativeName: 'ትግርኛ', englishName: 'Tigrinya' },
  { code: 'aa', nativeName: 'Qafár af', englishName: 'Afar' },
];

export interface SafetyPlanSection {
  id: string;
  title: string;
  summary: string;
  steps: string[];
}

export interface TranslationBundle {
  brandName: string;
  navCalendar: string;
  navWellness: string;
  navCycleLog: string;
  navResources: string;
  navPrivateSupport: string;
  quickExit: string;
  quickExitHint: string;
  panicHide: string;
  backToCalendar: string;
  languageLabel: string;
  accessibilityTitle: string;
  highContrast: string;
  textSize: string;
  readAloud: string;
  stopReading: string;

  // Menstrual Cycle Disguised Home
  cycleHeroTitle: string;
  cycleHeroSubtitle: string;
  cycleDayLabel: string;
  nextPeriodLabel: string;
  fertileWindowLabel: string;
  avgCycleLabel: string;
  logPeriodTitle: string;
  flowLabel: string;
  flowNone: string;
  flowLight: string;
  flowMedium: string;
  flowHeavy: string;
  symptomsLabel: string;
  symptomCramps: string;
  symptomFatigue: string;
  symptomHeadache: string;
  symptomMood: string;
  wellnessNoteLabel: string;
  wellnessNotePlaceholder: string;
  saveDayLog: string;
  dailyWellnessTitle: string;
  dailyWellnessTip: string;
  subtleSupportTitle: string;
  subtleSupportBody: string;
  openSupportWorkspace: string;

  // Support Workspace Tabs
  tabIntake: string;
  tabPortal: string;
  tabSafety: string;
  tabWitness: string;
  tabResponders: string;
  tabImpact: string;

  // First-time intake & Voice
  intakeTitle: string;
  intakeSubtitle: string;
  privacyNotice: string;
  urgencyToggle: string;
  regionLabel: string;
  regionPlaceholder: string;
  reportLabel: string;
  reportPlaceholder: string;
  submitReport: string;
  submitting: string;
  voiceTitle: string;
  voiceStart: string;
  voiceStop: string;
  voiceTranscribing: string;
  voiceDiscardNote: string;
  attachAudioEvidence: string;
  piiScrubNotice: string;

  // Case Code & Returning Portal
  caseCreatedTitle: string;
  caseCodeLabel: string;
  pinLabel: string;
  copyCredentials: string;
  copied: string;
  saveCredentialsWarning: string;
  portalTitle: string;
  portalSubtitle: string;
  enterCaseCode: string;
  enterPin: string;
  checkStatusBtn: string;
  followUpLabel: string;
  followUpPlaceholder: string;
  sendFollowUpBtn: string;
  responderNotesTitle: string;
  noNotesYet: string;

  // Safety Plans & Helplines
  safetyTitle: string;
  safetySubtitle: string;
  aiDisclaimer: string;
  helplinesTitle: string;
  safetyPlans: SafetyPlanSection[];

  // Witness Upload
  witnessTitle: string;
  witnessSubtitle: string;
  witnessCautionTitle: string;
  witnessCautionBody: string;
  witnessConfirmLabel: string;
  witnessNoteLabel: string;
  witnessNotePlaceholder: string;
  witnessSubmitBtn: string;

  // Action Takers Portal
  respondersTitle: string;
  respondersSubtitle: string;
  respondersDisclaimer: string;
  selectRole: string;
  rolePolice: string;
  rolePsychologist: string;
  roleHealth: string;

  // Impact
  impactTitle: string;
  impactSubtitle: string;
}

const EN_SAFETY_PLANS: SafetyPlanSection[] = [
  {
    id: 'physical',
    title: '1. Immediate Physical Safety',
    summary: 'Steps if tension or violence is escalating right now.',
    steps: [
      'Move toward a room with an exit door (avoid kitchens or bathrooms with locked doors or sharp objects).',
      'Identify a trusted neighbor, relative, or shopkeeper nearby where you can go immediately.',
      'Agree on a quiet code word or signal with a trusted person that means "Call 911 or come help me now."',
      'If active violence is occurring, leave immediately if safe and call Police (911) or Ambulance (907).',
    ],
  },
  {
    id: 'medical-72h',
    title: '2. Urgent 72-Hour Medical & PEP Care',
    summary: 'Critical time-sensitive health care after sexual or physical assault.',
    steps: [
      'Seek confidential medical care within 72 hours for HIV Post-Exposure Prophylaxis (PEP), STI prevention, and emergency contraception.',
      'Visit Gandhi Memorial Hospital One-Stop Center (+251 91 072 1145) or the nearest public One-Stop Center for integrated medical, psychological, and legal support.',
      'If planning a forensic medical exam, avoid showering or washing clothing beforehand if possible, or place clothes in a clean paper bag.',
    ],
  },
  {
    id: 'digital',
    title: '3. Digital & Phone Privacy',
    summary: 'Protect your device on shared or monitored phones.',
    steps: [
      'Use Quick Exit (or press Esc) anytime someone approaches your screen to return to the period calendar.',
      'Do not store your Case Code or PIN inside obvious note apps; write them disguised inside a notebook or memorize the 6-digit PIN.',
      'If someone monitors your call history, use a trusted friend’s phone or dial toll-free helplines (911, 907, 7711) and clear recent logs only if safe to do so without raising suspicion.',
    ],
  },
  {
    id: 'go-bag',
    title: '4. Essential Documents & Go-Bag',
    summary: 'Prepare key items in case you need to leave quickly.',
    steps: [
      'Keep your Kebele ID, Fayda ID, passport, birth certificates, and children’s school/health cards in a small pouch or with a trusted friend.',
      'Set aside a small amount of emergency cash (Birr), a spare phone charger, essential medication, and one change of clothes.',
      'Note down key helpline numbers on a small slip of paper inside your wallet (Police 911, AWSAD +251 11 667 2290, EWLA 7711).',
    ],
  },
];

const AM_SAFETY_PLANS: SafetyPlanSection[] = [
  {
    id: 'physical',
    title: '1. አፋጣኝ የአካል ደህንነት እቅድ',
    summary: 'ግጭት ወይም ጥቃት ሲባባስ የሚወሰዱ እርምጃዎች።',
    steps: [
      'መውጫ በር ወዳለው ክፍል ይጠጉ (ስለታም ነገሮች ካሉበት ወጥ ቤት ወይም መቆለፊያ ካለው ቦታ ይራቁ)።',
      'በአቅራቢያዎ ያለ ታማኝ ጎረቤት፣ ዘመድ ወይም የሱቅ ባለቤት መጠጊያ አስቀድመው ይለዩ።',
      'ከታማኝ ሰው ጋር "አሁን 911 ደውል ወይም እርዳኝ" የሚል ሚስጥራዊ ምልክት ወይም ቃል ይወስኑ።',
      'ጥቃት እየደረሰ ከሆነ ከተቻለ ወዲያውኑ ወጥተው ፖሊስ (911) ወይም አምቡላንስ (907) ይደውሉ።',
    ],
  },
  {
    id: 'medical-72h',
    title: '2. የ72 ሰዓት አስቸኳይ ህክምና እና PEP',
    summary: 'ከጾታዊ ወይም ከአካላዊ ጥቃት በኋላ በ72 ሰዓት ውስጥ የሚሰጥ እንክብካቤ።',
    steps: [
      'ለHIV መከላከያ (PEP)፣ ለኢንፌክሽን መከላከያ እና ለድንገተኛ እርግዝና መከላከያ በ72 ሰዓታት ውስጥ ሚስጥራዊ ህክምና ያግኙ።',
      'ጋንዲ መታሰቢያ ሆስፒታል አንድ-ማዕከል (+251 91 072 1145) ወይም በአቅራቢያዎ የሚገኝ አንድ-ማዕከል ህክምና፣ ስነ-ልቦናዊ እና ህጋዊ እገዛ በአንድ ቦታ ይሰጣል።',
      'የህክምና ምርመራ ለማድረግ ካሰቡ ከመታጠብ ወይም ልብስ ከማጠብ መቆጠብ ማስረጃ ለመጠበቅ ይረዳል።',
    ],
  },
  {
    id: 'digital',
    title: '3. የስልክ እና ዲጂታል ሚስጥራዊነት',
    summary: 'በጋራ ወይም በሚታይ ስልክ ላይ ደህንነትን መጠበቅ።',
    steps: [
      'ማንም ሰው ወደ ስልክዎ ሲጠጋ "በፍጥነት ውጣ" (Quick Exit) ወይም Esc ቁልፍን በመጫን ወደ የወር አበባ ካላንደር ይመለሱ።',
      'የጉዳይ ኮድ እና PIN በግልጽ ማስታወሻ ላይ አያስቀምጡ፤ በተመሳሳይ ደብተር ውስጥ በሚስጥር ይጻፉ ወይም በቃል ይያዙ።',
      'የስልክ ጥሪዎ የሚታይ ከሆነ የታማኝ ጓደኛ ስልክ ይጠቀሙ (911፣ 907፣ 7711)።',
    ],
  },
  {
    id: 'go-bag',
    title: '4. አስፈላጊ ሰነዶች እና የድንገተኛ ቦርሳ',
    summary: 'በፍጥነት መውጣት ካስፈለገ የሚያስፈልጉ ነገሮች።',
    steps: [
      'የቀበሌ መታወቂያ፣ የፋይዳ መታወቂያ፣ ፓስፖርት እና የልጆች የጤና/ትምህርት ሰነዶችን በታማኝ ሰው ዘንድ ወይም በተዘጋጀ ቦርሳ ያስቀምጡ።',
      'ትንሽ የድንገተኛ ገንዘብ፣ የስልክ ቻርጀር፣ አስፈላጊ መድኃኒት እና አንድ ቅያሪ ልብስ ያዘጋጁ።',
      'የእርዳታ ቁጥሮችን (ፖሊስ 911፣ AWSAD +251 11 667 2290፣ EWLA 7711) በትንሽ ወረቀት ጽፈው ያስቀምጡ።',
    ],
  },
];

const OM_SAFETY_PLANS: SafetyPlanSection[] = [
  {
    id: 'physical',
    title: '1. Nageenya Qaamaa Hatattamaa',
    summary: 'Yeroo jeequmsi ykn miidhaan cimaa dhufu tarkaanfii fudhatamu.',
    steps: [
      'Gara kutaa balbala bahumsaa qabuutti siqaa (kushinaa ykn mana fincaanii qara qabu irraa fagaadhaa).',
      'Ollaa, fira ykn abbaa suuqii amanamaa itti baqattan dursaatii adda baafadhaa.',
      'Nama amantan waliin jecha iccitii "Amma Poolisii 911 bilbili" jedhu qopheeffadhaa.',
      'Yoo miidhaan amma raawwatamaa jiraate Poolisii (911) ykn Ambulaansii (907) bilbilaa.',
    ],
  },
  {
    id: 'medical-72h',
    title: '2. Yaala Hatattamaa Sa’aatii 72 (PEP)',
    summary: 'Miidhaa saalaa ykn qaamaa booda yaala sa’aatii 72 keessatti kennamu.',
    steps: [
      'Qoricha ittisa HIV (PEP) fi yaala tasaa argachuuf sa’aatii 72 keessatti giddugala fayyaa deema.',
      'Giddugalli Gandhi Memorial (+251 91 072 1145) tajaajila yaalaa, xiinsammuu fi seeraa bakka tokkotti iccitiin kenna.',
      'Qorannoo seeraaf yoo ta’e dhiqachuu ykn uffata miicuu dura yaala argachuu yaalaa.',
    ],
  },
  {
    id: 'digital',
    title: '3. Iccitii Bilbilaa fi Dijitaalaa',
    summary: 'Bilbila waliinii irratti of eeggannoo gochuu.',
    steps: [
      'Namni biraa yoo dhufe button "Quick Exit" ykn Esc cuqaasuun gara Kaalaandarii marsaa laguutti deebi’aa.',
      'Koodii dhimmaa fi PIN iddoo mul’atutti hin barreessinaa.',
      'Yoo bilbilli keessan to’atame bilbila nama amanamaatiin 911, 907 ykn 7711 bilbilaa.',
    ],
  },
  {
    id: 'go-bag',
    title: '4. Sanadoota Barbaachisoo fi Boorsaa Tasaa',
    summary: 'Hatattamaan bahuuf wantoota qopheeffamuu qaban.',
    steps: [
      'Waraqaa eenyummaa (Kebele/Fayda), paaspoortii fi sanadoota ijoollee nama amanamaa bira kaa’aa.',
      'Maallaqa xiqqoo, chaarjarii bilbilaa, qoricha barbaachisaa fi uffata tokko qopheeffadhaa.',
      'Lakkoofsa gargaarsaa (911, AWSAD +251 11 667 2290, EWLA 7711) waraqaa irratti qabadhaa.',
    ],
  },
];

const TI_SAFETY_PLANS: SafetyPlanSection[] = [
  {
    id: 'physical',
    title: '1. ቅልጡፍ ኣካላዊ ድሕንነት',
    summary: 'ግርጭት ወይ መጥቃዕቲ ክውስኽ ከሎ ዝውሰዱ ስጉምትታት።',
    steps: [
      'መውጽኢ ማዕጾ ናብ ዘለዎ ክፍሊ ጽግዑ (በሊሕ ነገራት ካብ ዘለዎ ክሽነ ርሓቑ)።',
      'ኣብ ቀረባ ዘሎ እሙን ጎረቤት ወይ ቤተሰብ ኣቐዲምኩም ፍለጡ።',
      'ምስ እሙን ሰብ "ሕጂ 911 ደውል" ዝብል ምስጢራዊ ምልክት ወይ ቃል ተሰማምዑ።',
      'መጥቃዕቲ እንተሃልዩ ብቕልጡፍ ወጺእኩም ፖሊስ (911) ወይ ኣምቡላንስ (907) ደውሉ።',
    ],
  },
  {
    id: 'medical-72h',
    title: '2. ናይ 72 ሰዓት ህጹጽ ሕክምና (PEP)',
    summary: 'ድሕሪ ጾታዊ ወይ ኣካላዊ መጥቃዕቲ ኣብ ውሽጢ 72 ሰዓት ዝወሃብ ክንክን።',
    steps: [
      'ንመከላኸሊ HIV (PEP) ከምኡውን ህጹጽ ሕክምና ኣብ ውሽጢ 72 ሰዓት ምስጢራዊ ሕክምና ርኸቡ።',
      'ማእከል ሆስፒታል ጋንዲ (+251 91 072 1145) ሕክምና፣ ስነ-ልቦናዊ ደገፍን ሕጋዊ ምኽርን ብሓንሳብ ይህብ።',
      'ንሕጋዊ መርመራ ከይተሓጸብኩም ወይ ክዳን ከይሓጸብኩም ናብ ሕክምና ምኻድ ይሕግዝ።',
    ],
  },
  {
    id: 'digital',
    title: '3. ምስጢራውነት ስልክን ዲጂታልን',
    summary: 'ኣብ ናይ ሓባር ስልኪ ድሕንነት ምሕላው።',
    steps: [
      'ሰብ ክቐርብ ከሎ "Quick Exit" ወይ Esc ብምጥዋቕ ናብ ዓውደ-ኣዋርሕ ጽግያት ተመለሱ።',
      'ናይ ጉዳይ ኮድን PINን ኣብ ግሉጽ ቦታ ኣይተቐምጡ።',
      'ስልክኹም ዝከታተል ሰብ እንተሎ ብናይ እሙን ዓርኪ ስልኪ 911፣ 907 ወይ 7711 ደውሉ።',
    ],
  },
  {
    id: 'go-bag',
    title: '4. ኣገደስቲ ሰነዳትን ህጹጽ ቦርሳን',
    summary: 'ብቕልጡፍ ንምውጻእ ዝዳለዉ ነገራት።',
    steps: [
      'መንነት ቀበሌ/ፋይዳ፣ ፓስፖርትን ሰነዳት ቆልዑን ምስ እሙን ሰብ ኣቐምጡ።',
      'ንእሽቶ ገንዘብ፣ ቻርጀር ስልኪ፣ መድሓኒትን ሓደ ቅያር ክዳንን ኣዳልዉ።',
      'ቁጽርታት ሓገዝ (911፣ AWSAD +251 11 667 2290፣ EWLA 7711) ኣብ ወረቐት ጽሒፍኩም ሓዙ።',
    ],
  },
];

const AA_SAFETY_PLANS: SafetyPlanSection[] = [
  {
    id: 'physical',
    title: '1. Afaatan Xagar Amaanay',
    summary: 'Balaa kee xagar biyaakitaamih uddur aban maqnisso.',
    steps: [
      'Awqenta alif le buxa fanah uksusa (qadara kee bisu le buxak exxaaxa).',
      'Kinnim kibalih amaanat geytoonu duudda numuh (daris, maraw) fan gexa.',
      'Amaanah num lih sirrih maxco "Away 911 wac" itta bicis.',
      'Away xagar biyaak yanim tekkek Poolis (911) hinnay Ambulaans (907) wacita.',
    ],
  },
  {
    id: 'medical-72h',
    title: '2. 72 Saaqat Addah Caafimaad (PEP)',
    summary: 'Xagar kee salaamah biyaakih lakal 72 saaqat addah geyta catto.',
    steps: [
      'HIV catto (PEP) kee afaatan caafimaad geytoonuh 72 saaqat addah hospitaal gexita.',
      'Gandhi Memorial Hospital (+251 91 072 1145) caafimaad, nafsi catto kee shariqah catto inki gubal yacee.',
    ],
  },
  {
    id: 'digital',
    title: '3. Telefoon Sirri Kee Amaan',
    summary: 'Inki telefoonih addat amaan dacrisso.',
    steps: [
      'Num yoomek "Quick Exit" hinnay Esc xiqqaay Kaalandar fanah gacita.',
      'Case Code kee PIN baxxaqqa itta gubal ma qellina.',
    ],
  },
  {
    id: 'go-bag',
    title: '4. Faxxiima Waraaqat Kee Boorsa',
    summary: 'Afaatan awqoonuh bicisoonuh faxxiimtam.',
    steps: [
      'Kebele/Fayda ID, paaspoort kee urri waraaqat amaanah num garil qellisa.',
      'Dago lac, telefoon chaarjer, diwa kee sartan bicis.',
      'Cattoh lakkuk (911, AWSAD +251 11 667 2290, EWLA 7711) waraaqatal uktuba.',
    ],
  },
];

export const TRANSLATIONS: Record<LanguageCode, TranslationBundle> = {
  en: {
    brandName: 'TenaCycle',
    navCalendar: 'Calendar',
    navWellness: 'Cycle Log',
    navCycleLog: 'Wellness Guide',
    navResources: 'Resources',
    navPrivateSupport: 'Private Support',
    quickExit: 'Quick Exit',
    quickExitHint: 'Press Esc anytime to return to calendar',
    panicHide: 'Hide Screen',
    backToCalendar: 'Return to Calendar',
    languageLabel: 'Language',
    accessibilityTitle: 'Accessibility',
    highContrast: 'High Contrast',
    textSize: 'Text Size',
    readAloud: 'Read Aloud',
    stopReading: 'Stop Audio',

    cycleHeroTitle: 'Cycle & Daily Wellness',
    cycleHeroSubtitle:
      'Track your menstrual dates, physical symptoms, and everyday nourishment privately on your device.',
    cycleDayLabel: 'Current Cycle Day',
    nextPeriodLabel: 'Estimated Next Cycle',
    fertileWindowLabel: 'Mid-Cycle Window',
    avgCycleLabel: 'Cycle Length',
    logPeriodTitle: 'Selected Day Entry',
    flowLabel: 'Flow Intensity',
    flowNone: 'None',
    flowLight: 'Light',
    flowMedium: 'Medium',
    flowHeavy: 'Heavy',
    symptomsLabel: 'Symptoms',
    symptomCramps: 'Cramps',
    symptomFatigue: 'Fatigue',
    symptomHeadache: 'Headache',
    symptomMood: 'Mood Shift',
    wellnessNoteLabel: 'Personal Wellness Note',
    wellnessNotePlaceholder: 'Hydration, rest, herbal tea, or gentle notes...',
    saveDayLog: 'Save Day Note',
    dailyWellnessTitle: 'Everyday Nourishment & Rest',
    dailyWellnessTip:
      'Iron-rich teff injera, red lentils (misir), warm ginger-chamomile tea, and steady hydration help replenish energy across your cycle.',
    subtleSupportTitle: 'Confidential Women’s Support',
    subtleSupportBody:
      'Need a private space for safety planning, anonymous reporting, or speaking with support responders in Ethiopia? Enter the protected support workspace anytime.',
    openSupportWorkspace: 'Open Private Support',

    tabIntake: 'Report & Support',
    tabPortal: 'Case Portal',
    tabSafety: 'Safety & Helplines',
    tabWitness: 'Witness Upload',
    tabResponders: 'Action Takers',
    tabImpact: 'Impact & Ecosystem',

    intakeTitle: 'Confidential Support & Anonymous Reporting',
    intakeSubtitle:
      'No name, email, or phone number is required. Share what happened by voice or text to receive trauma-informed guidance and an anonymous Case Code.',
    privacyNotice:
      'Privacy Guarantee: Phone numbers, emails, and IDs are automatically scrubbed before AI processing. Sensitive reports are never saved in browser storage.',
    urgencyToggle: 'I feel in urgent danger or need immediate help',
    regionLabel: 'General Area (Optional, no street/house number)',
    regionPlaceholder: 'e.g., Addis Ababa, Hawassa, Bahir Dar, Adama...',
    reportLabel: 'Share what happened in your own words',
    reportPlaceholder:
      'You can write or use Voice-to-Text above in English, Amharic, Afaan Oromo, Tigrinya, or Afar...',
    submitReport: 'Get Support & Case Code',
    submitting: 'Processing safely...',
    voiceTitle: 'Speak Instead of Typing (Voice-to-Text)',
    voiceStart: 'Start Voice Recording',
    voiceStop: 'Stop & Transcribe',
    voiceTranscribing: 'Transcribing audio safely...',
    voiceDiscardNote:
      'Raw audio is discarded immediately after transcription unless you choose to attach it as evidence.',
    attachAudioEvidence: 'Keep audio attached as encrypted case evidence',
    piiScrubNotice: 'identifiers scrubbed automatically before AI review',

    caseCreatedTitle: 'Your Confidential Case Credentials',
    caseCodeLabel: 'Case Code',
    pinLabel: 'Private 6-Digit PIN',
    copyCredentials: 'Copy Code & PIN',
    copied: 'Copied',
    saveCredentialsWarning:
      'Write this Case Code and PIN somewhere discreet. They cannot be recovered if lost, and we never ask for your name or phone.',
    portalTitle: 'Returning Survivor Portal',
    portalSubtitle:
      'Enter your anonymous Case Code and PIN to read updates, responder notes, or send a confidential follow-up.',
    enterCaseCode: 'Case Code (e.g. ETH-XXXX-XXXX)',
    enterPin: '6-Digit PIN',
    checkStatusBtn: 'Open Case Updates',
    followUpLabel: 'Send a confidential follow-up message',
    followUpPlaceholder: 'Share an update or ask a question anonymously...',
    sendFollowUpBtn: 'Send Follow-Up',
    responderNotesTitle: 'Responder & Counselor Updates',
    noNotesYet: 'No responder notes yet. Your case is safely queued for review.',

    safetyTitle: 'Ethiopia Safety Plans & Verified Helplines',
    safetySubtitle:
      'Practical safety steps tailored for Ethiopia, including 72-hour medical/PEP care and direct emergency numbers.',
    aiDisclaimer:
      'Important Notice: Automated AI triage is a supportive tool and does not replace emergency services (911 / 907), licensed doctors, psychologists, or legal counsel.',
    helplinesTitle: 'Verified Ethiopia Emergency & Support Helplines',
    safetyPlans: EN_SAFETY_PLANS,

    witnessTitle: 'Anonymous Harassment Witness & Evidence Reporting',
    witnessSubtitle:
      'Bystanders can safely upload a photo or short video of public harassment. AI summarizes scene context without identifying private faces or exposing your identity.',
    witnessCautionTitle: 'Bystander Safety & Legal Caution',
    witnessCautionBody:
      'Only record if doing so does not escalate aggression or put you or the person harmed in physical danger. Never confront an armed or violent person; prioritize calling 911 or getting to safety.',
    witnessConfirmLabel:
      'I confirm I am in a safe position and filming/uploading will not endanger anyone.',
    witnessNoteLabel: 'Brief context (optional, avoid personal names/phones)',
    witnessNotePlaceholder: 'e.g., Afternoon harassment near a minibus stop...',
    witnessSubmitBtn: 'Submit Anonymous Witness Report',

    respondersTitle: 'Multi-Sector Action Takers Portal',
    respondersSubtitle:
      'Protected workspace for Ethiopian Police, Psychologists/Counselors, and Health Centers to coordinate trauma-informed response.',
    respondersDisclaimer:
      'Pilot / Hackathon Notice: Production deployment requires institutional identity verification, end-to-end HSM encryption, and immutable legal audit logging.',
    selectRole: 'Select Responder Sector',
    rolePolice: 'Police / Protection Unit',
    rolePsychologist: 'Psychologist / Counselor',
    roleHealth: 'Health Center / One-Stop Clinic',

    impactTitle: 'Survivor-Centered Innovation & Social Impact',
    impactSubtitle:
      'Built to elevate women in Ethiopian tech while bridging survivors safely to health, psychosocial, and legal protection.',
  },

  am: {
    brandName: 'TenaCycle',
    navCalendar: 'ካላንደር',
    navWellness: 'የወር አበባ መዝገብ',
    navCycleLog: 'የጤና ምክር',
    navResources: 'መረጃዎች',
    navPrivateSupport: 'ሚስጥራዊ ድጋፍ',
    quickExit: 'በፍጥነት ውጣ',
    quickExitHint: 'ወደ ካላንደር ለመመለስ በማንኛውም ጊዜ Esc ይጫኑ',
    panicHide: 'ስክሪን ደብቅ',
    backToCalendar: 'ወደ ካላንደር ተመለስ',
    languageLabel: 'ቋንቋ',
    accessibilityTitle: 'ተደራሽነት',
    highContrast: 'ከፍተኛ ንፅፅር',
    textSize: 'የጽሑፍ መጠን',
    readAloud: 'በድምፅ አንብብ',
    stopReading: 'ድምፅ አቁም',

    cycleHeroTitle: 'የወር አበባ እና የዕለት ጤና መከታተያ',
    cycleHeroSubtitle:
      'የወር አበባ ቀናትዎን፣ የጤና ምልክቶችዎን እና የዕለት እንክብካቤዎን በስልክዎ ላይ በሚስጥር ይከታተሉ።',
    cycleDayLabel: 'የአሁኑ የዑደት ቀን',
    nextPeriodLabel: 'ቀጣይ የሚገመት ቀን',
    fertileWindowLabel: 'መካከለኛ ዑደት',
    avgCycleLabel: 'የዑደት ርዝመት',
    logPeriodTitle: 'የተመረጠው ቀን መዝገብ',
    flowLabel: 'የደም መጠን',
    flowNone: 'የለም',
    flowLight: 'ቀላል',
    flowMedium: 'መካከለኛ',
    flowHeavy: 'ከባድ',
    symptomsLabel: 'ምልክቶች',
    symptomCramps: 'ቁርጠት',
    symptomFatigue: 'ድካም',
    symptomHeadache: 'ራስ ምታት',
    symptomMood: 'የስሜት መለዋወጥ',
    wellnessNoteLabel: 'የጤና ማስታወሻ',
    wellnessNotePlaceholder: 'ውሃ መጠጣት፣ እረፍት ወይም ማስታወሻ...',
    saveDayLog: 'ማስታወሻ አስቀምጥ',
    dailyWellnessTitle: 'የዕለት አመጋገብ እና እረፍት',
    dailyWellnessTip:
      'በብረት የበለፀገ የጤፍ እንጀራ፣ ምስር፣ ሙቅ ዝንጅብል ሻይ እና በቂ ውሃ መጠጣት በዑደትዎ ወቅት ጉልበትን ይመልሳሉ።',
    subtleSupportTitle: 'ሚስጥራዊ የሴቶች ድጋፍ',
    subtleSupportBody:
      'ለደህንነት እቅድ፣ ስም አልባ ሪፖርት ለማቅረብ ወይም በኢትዮጵያ ከሚገኙ ድጋፍ ሰጪዎች ጋር ለመገናኘት ሚስጥራዊ ቦታ ይፈልጋሉ?',
    openSupportWorkspace: 'ሚስጥራዊ ድጋፍ ክፈት',

    tabIntake: 'ሪፖርት እና ድጋፍ',
    tabPortal: 'የጉዳይ መከታተያ',
    tabSafety: 'ደህንነት እና ስልኮች',
    tabWitness: 'የምስክር ማስረጃ',
    tabResponders: 'የድጋፍ አካላት',
    tabImpact: 'ተፅዕኖ እና አጋሮች',

    intakeTitle: 'ሚስጥራዊ ድጋፍ እና ስም አልባ ሪፖርት',
    intakeSubtitle:
      'ስም፣ ኢሜይል ወይም ስልክ ቁጥር አያስፈልግም። የደረሰብዎትን በድምፅ ወይም በጽሑፍ ያጋሩ እና ስም አልባ የጉዳይ ኮድ ያግኙ።',
    privacyNotice:
      'የሚስጥር ዋስትና፡ ስልክ ቁጥሮች፣ ኢሜይሎች እና መታወቂያዎች ወደ AI ከመላካቸው በፊት በራስ-ሰር ይጠፋሉ። ሚስጥራዊ ሪፖርቶች በአሳሽ ውስጥ አይቀመጡም።',
    urgencyToggle: 'አፋጣኝ አደጋ ላይ ነኝ ወይም አስቸኳይ እርዳታ እፈልጋለሁ',
    regionLabel: 'አጠቃላይ አካባቢ (አማራጭ፣ የቤት ቁጥር አያስገቡ)',
    regionPlaceholder: 'ለምሳሌ፡ አዲስ አበባ፣ ሀዋሳ፣ ባህር ዳር...',
    reportLabel: 'የደረሰብዎትን በራስዎ ቃላት ይግለጹ',
    reportPlaceholder:
      'በአማርኛ፣ በእንግሊዝኛ፣ በኦሮምኛ፣ በትግርኛ ወይም በአፋርኛ መጻፍ ወይም በድምፅ መቅዳት ይችላሉ...',
    submitReport: 'ድጋፍ እና የጉዳይ ኮድ ያግኙ',
    submitting: 'በደህንነት እየተላከ ነው...',
    voiceTitle: 'ከመጻፍ ይልቅ በድምፅ ይናገሩ (Voice-to-Text)',
    voiceStart: 'ድምፅ መቅዳት ጀምር',
    voiceStop: 'አቁም እና ወደ ጽሑፍ ቀይር',
    voiceTranscribing: 'ድምፅ ወደ ጽሑፍ እየተቀየረ ነው...',
    voiceDiscardNote:
      'ድምፁ ወደ ጽሑፍ ከተቀየረ በኋላ እንደ ማስረጃ ካልመረጡ በስተቀር ወዲያውኑ ይሰረዛል።',
    attachAudioEvidence: 'ድምፁን እንደ ሚስጥራዊ የጉዳይ ማስረጃ አያይዝ',
    piiScrubNotice: 'ግላዊ መረጃዎች በራስ-ሰር ተሰርዘዋል',

    caseCreatedTitle: 'የእርስዎ ሚስጥራዊ የጉዳይ መለያ',
    caseCodeLabel: 'የጉዳይ ኮድ',
    pinLabel: '6-አሃዝ ሚስጥራዊ PIN',
    copyCredentials: 'ኮድ እና PIN ቅዳ',
    copied: 'ተቀድቷል',
    saveCredentialsWarning:
      'ይህን የጉዳይ ኮድ እና PIN በሚስጥር ቦታ ይያዙ። ከጠፉ መልሶ ማግኘት አይቻልም።',
    portalTitle: 'ተመላሽ ባለጉዳይ መከታተያ',
    portalSubtitle:
      'ዝማኔዎችን እና የድጋፍ ሰጪ ማስታወሻዎችን ለማንበብ የጉዳይ ኮድዎን እና PINዎን ያስገቡ።',
    enterCaseCode: 'የጉዳይ ኮድ (ለምሳሌ ETH-XXXX-XXXX)',
    enterPin: '6-አሃዝ PIN',
    checkStatusBtn: 'የጉዳይ ሁኔታ ክፈት',
    followUpLabel: 'ተጨማሪ ሚስጥራዊ መልዕክት ይላኩ',
    followUpPlaceholder: 'አዲስ መረጃ ወይም ጥያቄ በሚስጥር ይላኩ...',
    sendFollowUpBtn: 'መልዕክት ላክ',
    responderNotesTitle: 'የድጋፍ ሰጪዎች እና አማካሪዎች ማስታወሻ',
    noNotesYet: 'እስካሁን ማስታወሻ የለም። ጉዳይዎ ለግምገማ በደህንነት ተመዝግቧል።',

    safetyTitle: 'የኢትዮጵያ የደህንነት እቅዶች እና የእርዳታ ስልኮች',
    safetySubtitle:
      'ለኢትዮጵያ የተዘጋጁ የደህንነት እርምጃዎች፣ የ72 ሰዓት ህክምና እና ቀጥታ የእርዳታ ስልኮች።',
    aiDisclaimer:
      'አስፈላጊ ማሳሰቢያ፡ AI የድጋፍ መሳሪያ እንጂ የድንገተኛ አገልግሎቶችን (911 / 907)፣ ሐኪሞችን ወይም የህግ ባለሙያዎችን አይተካም።',
    helplinesTitle: 'የተረጋገጡ የኢትዮጵያ የድንገተኛ እና ድጋፍ ስልኮች',
    safetyPlans: AM_SAFETY_PLANS,

    witnessTitle: 'ስም አልባ የጥቃት ምስክርነት እና ማስረጃ',
    witnessSubtitle:
      'ምስክሮች የትንኮሳ ፎቶ ወይም አጭር ቪዲዮ በሚስጥር መላክ ይችላሉ። AI ማንነትን ሳይገልጽ ሁኔታውን ይተነትናል።',
    witnessCautionTitle: 'የምስክር ደህንነት እና የህግ ጥንቃቄ',
    witnessCautionBody:
      'መቅረጽ እርስዎን ወይም ተጎጂውን አደጋ ላይ የማይጥል ከሆነ ብቻ ይቅረጹ። ከአጥቂ ጋር አይጋጩ፤ በቅድሚያ ደህንነትዎን ይጠብቁ እና 911 ይደውሉ።',
    witnessConfirmLabel: 'ደህንነቱ በተጠበቀ ቦታ ላይ መሆኔን እና ማንንም አደጋ ላይ እንደማይጥል አረጋግጣለሁ።',
    witnessNoteLabel: 'አጭር መግለጫ (ስም ወይም ስልክ አይጻፉ)',
    witnessNotePlaceholder: 'ለምሳሌ፡ በሚኒባስ ማቆሚያ አካባቢ የታየ ትንኮሳ...',
    witnessSubmitBtn: 'ስም አልባ ምስክርነት ላክ',

    respondersTitle: 'የባለብዙ-ዘርፍ ድጋፍ ሰጪዎች ፖርታል',
    respondersSubtitle:
      'ለኢትዮጵያ ፖሊስ፣ የስነ-ልቦና ባለሙያዎች እና የጤና ማዕከላት የተዘጋጀ የተጠበቀ መድረክ።',
    respondersDisclaimer:
      'የሙከራ ማሳሰቢያ፡ በእውነተኛ አገልግሎት ላይ የተቋም ማረጋገጫ፣ ምስጠራ እና የህግ መዝገብ ያስፈልጋል።',
    selectRole: 'የድጋፍ ዘርፍ ይምረጡ',
    rolePolice: 'ፖሊስ / የጥበቃ ክፍል',
    rolePsychologist: 'የስነ-ልቦና ባለሙያ / አማካሪ',
    roleHealth: 'የጤና ማዕከል / አንድ-ማዕከል',

    impactTitle: 'ተጎጂ-ተኮር ፈጠራ እና ማህበራዊ ተፅዕኖ',
    impactSubtitle:
      'የኢትዮጵያ ሴቶችን በቴክኖሎጂ እያበረታታ ተጎጂዎችን ከጤና፣ ስነ-ልቦና እና ህግ ድጋፍ ጋር ማገናኘት።',
  },

  om: {
    brandName: 'TenaCycle',
    navCalendar: 'Kaalaandarii',
    navWellness: 'Galmee Marsaa',
    navCycleLog: 'Qajeelfama Fayyaa',
    navResources: 'Qabeenya',
    navPrivateSupport: 'Deeggarsa Iccitii',
    quickExit: 'Dafii Bahi',
    quickExitHint: 'Yeroo barbaaddan Esc cuqaasaa',
    panicHide: 'Iskiriinii Dhoksi',
    backToCalendar: 'Gara Kaalaandariitti Deebi’i',
    languageLabel: 'Afaan',
    accessibilityTitle: 'Dhaqqabummaa',
    highContrast: 'Ifa Olaanaa',
    textSize: 'Guddina Barruu',
    readAloud: 'Sagaleen Dubbisi',
    stopReading: 'Sagalee Dhaabi',

    cycleHeroTitle: 'Hordoffii Marsaa Laguu fi Fayyaa',
    cycleHeroSubtitle:
      'Guyyoota marsaa laguu, mallattoolee fi nyaata fayyaa keessan bilbila keessan irratti iccitiin hordofaa.',
    cycleDayLabel: 'Guyyaa Marsaa Ammaa',
    nextPeriodLabel: 'Guyyaa Itti Aanu',
    fertileWindowLabel: 'Yeroo Giddugaleessaa',
    avgCycleLabel: 'Dheerina Marsaa',
    logPeriodTitle: 'Galmee Guyyaa Filatame',
    flowLabel: 'Hamma Dhiigaa',
    flowNone: 'Hin jiru',
    flowLight: 'Salphaa',
    flowMedium: 'Giddugaleessa',
    flowHeavy: 'Cimaa',
    symptomsLabel: 'Mallattoolee',
    symptomCramps: 'Ciniinnaa Garaa',
    symptomFatigue: 'Dadhabbii',
    symptomHeadache: 'Bowwoo Mataa',
    symptomMood: 'Jijjiirama Miiraa',
    wellnessNoteLabel: 'Yaadannoo Fayyaa',
    wellnessNotePlaceholder: 'Bishaan dhuguu, boqonnaa, shaayii...',
    saveDayLog: 'Yaadannoo Olkaa’i',
    dailyWellnessTitle: 'Nyaata Guyyaa fi Boqonnaa',
    dailyWellnessTip:
      'Biddeena xaafii, misira, shaayii zinjibila ho’aa fi bishaan gahaa dhuguun humna qaamaa deebisa.',
    subtleSupportTitle: 'Deeggarsa Dubartootaa Iccitii',
    subtleSupportBody:
      'Karoora nageenyaa, gabaasa maqaa maleessa ykn ogeessota Itoophiyaa waliin qunnamuu barbaadduu?',
    openSupportWorkspace: 'Deeggarsa Iccitii Bani',

    tabIntake: 'Gabaasa fi Deeggarsa',
    tabPortal: 'Hordoffii Dhimmaa',
    tabSafety: 'Nageenya fi Bilbila',
    tabWitness: 'Ragaa Namoota',
    tabResponders: 'Qaamolee Deeggarsaa',
    tabImpact: 'Dhiibbaa Hawaasummaa',

    intakeTitle: 'Deeggarsa Iccitii fi Gabaasa Maqaa Maleessa',
    intakeSubtitle:
      'Maqaan, imeeliin ykn lakkoofsi bilbilaa hin barbaachisu. Sagalee ykn barruun gabaasaa.',
    privacyNotice:
      'Waadaa Iccitii: Lakkoofsi bilbilaa fi imeeliin gara AI osoo hin ergamin ofumaan haqamu.',
    urgencyToggle: 'Balaa hatattamaa keessa jira / gargaarsa ariifataa barbaada',
    regionLabel: 'Naannoo Waliigalaa (Dirqama miti)',
    regionPlaceholder: 'Fkn: Finfinnee, Adaamaa, Jimmaa...',
    reportLabel: 'Waan ta’e jecha keessaniin ibsaa',
    reportPlaceholder: 'Afaan Oromoo, Amaaraa, Ingilizii, Tigrinya ykn Afaariin barreessaa...',
    submitReport: 'Deeggarsa fi Koodii Argadhu',
    submitting: 'Nageenyaan ergaa jira...',
    voiceTitle: 'Barreessuu Irra Sagaleen Dubbadhaa',
    voiceStart: 'Sagalee Waraabi',
    voiceStop: 'Dhaabiitii Barruutti Jijjiiri',
    voiceTranscribing: 'Sagalee gara barruutti jijjiiraa jira...',
    voiceDiscardNote: 'Sagaleen erga jijjiiramee booda ofumaan haqama.',
    attachAudioEvidence: 'Sagalee akka ragaatti qabsiisi',
    piiScrubNotice: 'odeeffannoon dhuunfaa ofumaan haqameera',

    caseCreatedTitle: 'Koodii Dhimmaa Keessanii',
    caseCodeLabel: 'Koodii Dhimmaa',
    pinLabel: 'PIN Iccitii (6)',
    copyCredentials: 'Koodii fi PIN Garagalchi',
    copied: 'Garagalchameera',
    saveCredentialsWarning:
      'Koodii fi PIN kana bakka iccitii kaa’aa. Yoo bade deebi’ee hin argamu.',
    portalTitle: 'Bakka Deebii Hordoffii',
    portalSubtitle: 'Koodii fi PIN galchuun deebii ogeessotaa dubbisaa.',
    enterCaseCode: 'Koodii Dhimmaa (ETH-XXXX-XXXX)',
    enterPin: 'PIN 6-digit',
    checkStatusBtn: 'Haala Dhimmaa Bani',
    followUpLabel: 'Ergaa dabalataa ergaa',
    followUpPlaceholder: 'Gaaffii ykn haaromsa iccitiin ergaa...',
    sendFollowUpBtn: 'Ergaa Ergi',
    responderNotesTitle: 'Yaadannoo Ogeessotaa',
    noNotesYet: 'Yaadannoon amma hin jiru.',

    safetyTitle: 'Karoora Nageenyaa fi Lakkoofsota Gargaarsaa',
    safetySubtitle: 'Tarkaanfiiwwan nageenyaa Itoophiyaa fi yaala sa’aatii 72.',
    aiDisclaimer:
      'Hubachiisa: AI gargaarsa dabalataa malee Poolisii (911), Ambulaansii (907) ykn ogeessa fayyaa hin bakka bu’u.',
    helplinesTitle: 'Lakkoofsota Gargaarsaa Mirkanaa’an',
    safetyPlans: OM_SAFETY_PLANS,

    witnessTitle: 'Gabaasa Ragaa Maqaa Maleessa',
    witnessSubtitle: 'Suuraa ykn viidiyoo gabaabaa haala nageenyaan ergaa.',
    witnessCautionTitle: 'Of Eeggannoo Nageenyaa fi Seeraa',
    witnessCautionBody:
      'Yoo isin ykn miidhamaa balaa irra hin buusne qofa waraabaa. Poolisii 911 bilbiluu dursa kennaa.',
    witnessConfirmLabel: 'Bakka nageenyaa jiraachuu koo nan mirkaneessa.',
    witnessNoteLabel: 'Ibsa gabaabaa',
    witnessNotePlaceholder: 'Fkn: Naannoo buufata konkolaataa...',
    witnessSubmitBtn: 'Gabaasa Ragaa Ergi',

    respondersTitle: 'Portalii Qaamolee Tarkaanfii Fudhatanii',
    respondersSubtitle: 'Poolisii, Ogeessota Xiinsammuu fi Giddugala Fayyaaf.',
    respondersDisclaimer:
      'Yaadachiisa: Hojiirra oolmaa dhugaaf mirkaneessa dhaabbataa fi iccitii guutuu barbaachisa.',
    selectRole: 'Damee Filadhu',
    rolePolice: 'Poolisii',
    rolePsychologist: 'Ogeessa Xiinsammuu',
    roleHealth: 'Giddugala Fayyaa',

    impactTitle: 'Kalaqa Miidhamaa-Giddugaleessa fi Dhiibbaa',
    impactSubtitle: 'Dubartoota teeknooloojii keessatti ol kaasuu fi tajaajila walitti hidhuu.',
  },

  ti: {
    brandName: 'TenaCycle',
    navCalendar: 'ዓውደ-ኣዋርሕ',
    navWellness: 'መዝገብ ጽግያት',
    navCycleLog: 'ምኽሪ ጥዕና',
    navResources: 'ሓበሬታ',
    navPrivateSupport: 'ምስጢራዊ ደገፍ',
    quickExit: 'ብቕልጡፍ ውጻእ',
    quickExitHint: 'ናብ ዓውደ-ኣዋርሕ ንምምላስ Esc ጠውቑ',
    panicHide: 'ስክሪን ሕባእ',
    backToCalendar: 'ናብ ዓውደ-ኣዋርሕ ተመለስ',
    languageLabel: 'ቋንቋ',
    accessibilityTitle: 'ተበጻሕነት',
    highContrast: 'ልዑል ንጽጽር',
    textSize: 'ዓቐን ጽሑፍ',
    readAloud: 'ብድምጺ ኣንብብ',
    stopReading: 'ድምጺ ኣቋርጽ',

    cycleHeroTitle: 'ክትትል ጽግያትን መዓልታዊ ጥዕናን',
    cycleHeroSubtitle:
      'መዓልታት ጽግያትኩም፣ ምልክታት ጥዕናኹምን ክንክንኩምን ኣብ ስልክኹም ብምስጢር ተኸታተሉ።',
    cycleDayLabel: 'ናይ ሎሚ መዓልቲ ዑደት',
    nextPeriodLabel: 'ዝመጽእ ግምት',
    fertileWindowLabel: 'ማእከላይ እዋን',
    avgCycleLabel: 'ንውሓት ዑደት',
    logPeriodTitle: 'ዝተመርጸ መዓልቲ መዝገብ',
    flowLabel: 'ዓቐን ደም',
    flowNone: 'የለን',
    flowLight: 'ፈኲስ',
    flowMedium: 'ማእከላይ',
    flowHeavy: 'ከቢድ',
    symptomsLabel: 'ምልክታት',
    symptomCramps: 'ቃንዛ ከብዲ',
    symptomFatigue: 'ድኻም',
    symptomHeadache: 'ሕማም ርእሲ',
    symptomMood: 'ምቅይያር ስምዒት',
    wellnessNoteLabel: 'መዘኻኸሪ ጥዕና',
    wellnessNotePlaceholder: 'ማይ ምስታይ፣ ዕረፍቲ...',
    saveDayLog: 'መዝገብ ዓቅብ',
    dailyWellnessTitle: 'መዓልታዊ ኣመጋግባን ዕረፍትን',
    dailyWellnessTip:
      'ብሓጺን ዝሃብተመ እንጀራ ጣፍ፣ ብርስን፣ ውዑይ ሻሂ ጅንጅብልን እኹል ማይን ሓይሊ ይመልስ።',
    subtleSupportTitle: 'ምስጢራዊ ደገፍ ደቂ ኣንስትዮ',
    subtleSupportBody:
      'ንውሕስነት መደብ፣ ስም-ኣልቦ ጸብጻብ ወይ ምስ ደገፍቲ ኣካላት ንምርኻብ ምስጢራዊ ቦታ ትደልዩ ዶ?',
    openSupportWorkspace: 'ምስጢራዊ ደገፍ ክፈት',

    tabIntake: 'ጸብጻብን ደገፍን',
    tabPortal: 'ክትትል ጉዳይ',
    tabSafety: 'ድሕንነትን ስልክታትን',
    tabWitness: 'ምስክርነት መረዳእታ',
    tabResponders: 'ሰብ-መዚ ደገፍ',
    tabImpact: 'ጽልዋን ምትሕብባርን',

    intakeTitle: 'ምስጢራዊ ደገፍን ስም-ኣልቦ ጸብጻብን',
    intakeSubtitle:
      'ስም፣ ኢመይል ወይ ቁጽሪ ስልኪ ኣየድልን። ብድምጺ ወይ ብጽሑፍ ኣካፍሉ።',
    privacyNotice:
      'ውሕስነት ምስጢር፡ ቁጽርታት ስልክን መለለይን ናብ AI ቅድሚ ምኻዱ ብቀጥታ ይስረዙ።',
    urgencyToggle: 'ኣብ ህጹጽ ሓደጋ ኣለኹ / ቅልጡፍ ሓገዝ የድልየኒ',
    regionLabel: 'ሓፈሻዊ ከባቢ (ኣማራጺ)',
    regionPlaceholder: 'ንኣብነት፡ ኣዲስ ኣበባ፣ መቐለ፣ ኣዳማ...',
    reportLabel: 'ዘጋጠመኩም ብቃላትኩም ግለጹ',
    reportPlaceholder: 'ብትግርኛ፣ ኣምሓርኛ፣ ኦሮምኛ፣ ዓፋርኛ ወይ እንግሊዝኛ ጽሓፉ...',
    submitReport: 'ደገፍን ናይ ጉዳይ ኮድን ርኸቡ',
    submitting: 'ብውሑስ ይለኣኽ ኣሎ...',
    voiceTitle: 'ኣብ ክንዲ ምጽሓፍ ብድምጺ ተዛረቡ',
    voiceStart: 'ቀረጻ ድምጺ ጀምር',
    voiceStop: 'ኣቋርጽ እሞ ናብ ጽሑፍ ቀይር',
    voiceTranscribing: 'ድምጺ ናብ ጽሑፍ ይቕየር ኣሎ...',
    voiceDiscardNote: 'ድምጺ ድሕሪ ምቕያሩ ብቀጥታ ይስረዝ።',
    attachAudioEvidence: 'ድምጺ ከም ምስጢራዊ መረዳእታ ኣተሓሕዝ',
    piiScrubNotice: 'ውልቃዊ መለለይታት ብቀጥታ ተሰሪዞም',

    caseCreatedTitle: 'ምስጢራዊ መለለዪ ጉዳይኩም',
    caseCodeLabel: 'ናይ ጉዳይ ኮድ',
    pinLabel: '6-ኣሃዝ PIN',
    copyCredentials: 'ኮድን PINን ቅዳሕ',
    copied: 'ተቐዲሑ',
    saveCredentialsWarning: 'ነዚ ኮድን PINን ብምስጢር ሓዝዎ።',
    portalTitle: 'ተመላሲ ፖርታል ጉዳይ',
    portalSubtitle: 'ምዕባለን ማስታወሻን ንምንባብ ኮድን PINን የእትዉ።',
    enterCaseCode: 'ናይ ጉዳይ ኮድ (ETH-XXXX-XXXX)',
    enterPin: '6-ኣሃዝ PIN',
    checkStatusBtn: 'ኩነታት ጉዳይ ክፈት',
    followUpLabel: 'ተወሳኺ ምስጢራዊ መልእኽቲ ስደዱ',
    followUpPlaceholder: 'ሓድሽ ሓበሬታ ወይ ሕቶ...',
    sendFollowUpBtn: 'መልእኽቲ ስደድ',
    responderNotesTitle: 'ማስታወሻ ሰብ-መዚ ደገፍ',
    noNotesYet: 'ክሳብ ሕጂ ማስታወሻ የለን።',

    safetyTitle: 'መደባት ድሕንነትን ዝተረጋገጹ ስልክታትን',
    safetySubtitle: 'ንኢትዮጵያ ዝተዳለዉ ስጉምትታት ድሕንነትን 72 ሰዓት ሕክምናን።',
    aiDisclaimer: 'መተሓሳሰቢ፡ AI ንፖሊስ (911)፣ ኣምቡላንስ (907) ወይ ሓካይም ኣይትክእን።',
    helplinesTitle: 'ዝተረጋገጹ ናይ ሓገዝ ስልክታት ኢትዮጵያ',
    safetyPlans: TI_SAFETY_PLANS,

    witnessTitle: 'ስም-ኣልቦ ጸብጻብ ምስክርነት',
    witnessSubtitle: 'ምስክር ስእሊ ወይ ሓጺር ቪድዮ ብምስጢር ከቕርብ ይኽእል።',
    witnessCautionTitle: 'ጥንቃቐ ድሕንነትን ሕግን',
    witnessCautionBody: 'ንዓኹም ወይ ንተጎዳኢ ኣብ ሓደጋ ዘየእቱ እንተኾይኑ ጥራይ ቅረጹ። ቀዳምነት ን911 ደውሉ።',
    witnessConfirmLabel: 'ኣብ ውሑስ ቦታ ምህላወይ የረጋግጽ።',
    witnessNoteLabel: 'ሓጺር መግለጺ',
    witnessNotePlaceholder: 'ንኣብነት፡ ኣብ ጥቓ መዕረፊ ሚኒባስ...',
    witnessSubmitBtn: 'ስም-ኣልቦ ምስክርነት ስደድ',

    respondersTitle: 'ፖርታል ሰብ-መዚ ደገፍ',
    respondersSubtitle: 'ንፖሊስ፣ ስነ-ልቦናን ማእከላት ጥዕናን ኢትዮጵያ።',
    respondersDisclaimer: 'መተሓሳሰቢ፡ ኣብ ቀዋሚ ስርዓት ምርግጋጽ ትካልን ምስጠራን የድሊ።',
    selectRole: 'ዓውዲ ምረጹ',
    rolePolice: 'ፖሊስ',
    rolePsychologist: 'ክኢላ ስነ-ልቦና',
    roleHealth: 'ማእከል ጥዕና',

    impactTitle: 'ተጎዳኢ-ማእከል ፈጠራን ማሕበራዊ ጽልዋን',
    impactSubtitle: 'ደቂ ኣንስትዮ ኣብ ቴክኖሎጂ ምዕባይን ቅልጡፍ ሓገዝ ምትእስሳርን።',
  },

  aa: {
    brandName: 'TenaCycle',
    navCalendar: 'Kaalandar',
    navWellness: 'Caafimaad',
    navCycleLog: 'Malaak',
    navResources: 'Catto',
    navPrivateSupport: 'Sirrih Catto',
    quickExit: 'Afaatan Awqi',
    quickExitHint: 'Esc xiqqaay Kaalandar fan gacita',
    panicHide: 'Iskiriin Qellis',
    backToCalendar: 'Kaalandar Fan Gac',
    languageLabel: 'Af',
    accessibilityTitle: 'Geyto',
    highContrast: 'Naba Diifu',
    textSize: 'Qangara Gidda',
    readAloud: 'Xagah Akriy',
    stopReading: 'Xaga Solis',

    cycleHeroTitle: 'Caafimaad Kee Ayro Kaalandar',
    cycleHeroSubtitle: 'Isi telefoonih addat caafimaad kee ayroorra sirrih dacrisa.',
    cycleDayLabel: 'Away Ayro',
    nextPeriodLabel: 'Wadir Ayro',
    fertileWindowLabel: 'Gudda Udduur',
    avgCycleLabel: 'Uddur Dher',
    logPeriodTitle: 'Doorit Ayro',
    flowLabel: 'Qabala Gidda',
    flowNone: 'Mayan',
    flowLight: 'Xisne',
    flowMedium: 'Gudda',
    flowHeavy: 'Qilsa',
    symptomsLabel: 'Biyaaka',
    symptomCramps: 'Bagar Biyaak',
    symptomFatigue: 'Taqab',
    symptomHeadache: 'Moyya Biyaak',
    symptomMood: 'Nafsi Milag',
    wellnessNoteLabel: 'Caafimaad Kuttaab',
    wellnessNotePlaceholder: 'Lee, raaxa...',
    saveDayLog: 'Dacris',
    dailyWellnessTitle: 'Ayro Maqmaqo Kee Raaxa',
    dailyWellnessTip: 'Xaaf gaambo, misir kee lee maqaane xagar qasri gacsa.',
    subtleSupportTitle: 'Agabuh Sirrih Catto',
    subtleSupportBody: 'Amaanat malaak hinnay sirrih ibaayis faxxam tekkek?',
    openSupportWorkspace: 'Sirrih Catto Fak',

    tabIntake: 'Ibaayis Kee Catto',
    tabPortal: 'Dhimma Katay',
    tabSafety: 'Amaan Kee Lakkuk',
    tabWitness: 'Sumaaq',
    tabResponders: 'Cattoh Mara',
    tabImpact: 'Milaagu',

    intakeTitle: 'Sirrih Catto Kee Migaq Maleh Ibaayis',
    intakeSubtitle: 'Migaq, imeel hinnay telefoon lakku mafaxxima. Xagah hinnay kuttaabah waris.',
    privacyNotice: 'Sirrih Amaan: Telefoon lakkuk kee imeel AI fanah gexxak naharal bayta.',
    urgencyToggle: 'Afaatan balaa addat aniyyo',
    regionLabel: 'Araca (Doorit)',
    regionPlaceholder: 'Addis Ababa, Samara, Asaita...',
    reportLabel: 'Tememmeh tanim waris',
    reportPlaceholder: 'Qafar af, Amhara, Oromo, Tigrinya hinnay Ingiliiz afal uktub...',
    submitReport: 'Catto Kee Case Code Gey',
    submitting: 'Amaanat rubta...',
    voiceTitle: 'Kuttaabak Xagah Yaab',
    voiceStart: 'Xaga Yabtis',
    voiceStop: 'Solis Kee Uktub',
    voiceTranscribing: 'Xaga kuttaab fanah milaaga...',
    voiceDiscardNote: 'Xaga kuttaabih lakal afaatan bayta.',
    attachAudioEvidence: 'Xaga sumaaqah hayis',
    piiScrubNotice: 'nummah astooti bayte',

    caseCreatedTitle: 'Ku Sirrih Case Code Kee PIN',
    caseCodeLabel: 'Case Code',
    pinLabel: '6-Digit PIN',
    copyCredentials: 'Code Kee PIN Kobbis',
    copied: 'Kobbisime',
    saveCredentialsWarning: 'Tah amaanat gubal qellis.',
    portalTitle: 'Case Status Geyto',
    portalSubtitle: 'Case Code kee PIN hayis.',
    enterCaseCode: 'Case Code (ETH-XXXX-XXXX)',
    enterPin: '6-Digit PIN',
    checkStatusBtn: 'Dhimma Fak',
    followUpLabel: 'Qusba farmo rub',
    followUpPlaceholder: 'Essero hinnay qusba war...',
    sendFollowUpBtn: 'Farmo Rub',
    responderNotesTitle: 'Cattoh Maray Kuttaab',
    noNotesYet: 'Awayih uddur kuttaab mayan.',

    safetyTitle: 'Amaan Malaak Kee Lakkuk',
    safetySubtitle: 'Itiyoobiyah amaan malaak kee 72 saaqat caafimaad.',
    aiDisclaimer: 'AI catto Poolis (911) hinnay Ambulaans (907) makalta.',
    helplinesTitle: 'Itiyoobiyah Cattoh Lakkuk',
    safetyPlans: AA_SAFETY_PLANS,

    witnessTitle: 'Migaq Maleh Sumaaq Rubto',
    witnessSubtitle: 'Suura hinnay gabaaba viidiyo amaanat rub.',
    witnessCautionTitle: 'Amaan Kee Shariqah Dacayro',
    witnessCautionBody: 'Ku amaanat balaa matakkuway ittek dibuh qellis. Poolis 911 wac.',
    witnessConfirmLabel: 'Amaanat aracal aniyyo.',
    witnessNoteLabel: 'Gabaaba war',
    witnessNotePlaceholder: 'Araca waris...',
    witnessSubmitBtn: 'Sumaaq Rub',

    respondersTitle: 'Cattoh Maray Portal',
    respondersSubtitle: 'Poolis, Nafsi Ogeessa kee Caafimaad Mara.',
    respondersDisclaimer: 'Demo war: Nummah taamal dhaabbata mirkaneessa faxximta.',
    selectRole: 'Gita Doorit',
    rolePolice: 'Poolis',
    rolePsychologist: 'Nafsi Ogeessa',
    roleHealth: 'Caafimaad Giddugala',

    impactTitle: 'Agabu Kee Teknoloojih Milaagu',
    impactSubtitle: 'Itiyoobiyah agabu teeknoloojih addat ugus kee catto.',
  },
};
