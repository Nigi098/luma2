import type { LanguageCode, RiskLevel, SupportAnalysis, WitnessAnalysis } from './types.ts';

export interface HelplineContact {
  id: string;
  name: string;
  phone: string;
  description: string;
  availability: string;
  sector: 'POLICE' | 'MEDICAL' | 'SHELTER_LEGAL' | 'AMBULANCE';
}

export const ETHIOPIA_HELPLINES: HelplineContact[] = [
  {
    id: 'police-911',
    name: 'Ethiopia Federal & Addis Ababa Police Emergency',
    phone: '911',
    description: 'Immediate police dispatch for active physical danger or threats.',
    availability: '24/7 Toll-Free',
    sector: 'POLICE',
  },
  {
    id: 'red-cross-907',
    name: 'Ethiopian Red Cross Ambulance',
    phone: '907',
    description: 'Emergency medical transport and trauma first response.',
    availability: '24/7 Toll-Free',
    sector: 'AMBULANCE',
  },
  {
    id: 'awsad',
    name: 'AWSAD (Association for Women’s Sanctuary and Development)',
    phone: '+251 11 667 2290',
    description: 'Confidential safe houses, psychological care, and survivor shelter support.',
    availability: 'Helpline & Shelter Intake',
    sector: 'SHELTER_LEGAL',
  },
  {
    id: 'gandhi-onestop',
    name: 'Gandhi Memorial Hospital One-Stop Center',
    phone: '+251 91 072 1145',
    description: '24/7 medical care, PEP within 72 hours, forensic support, and counseling in one place.',
    availability: '24/7 One-Stop Center',
    sector: 'MEDICAL',
  },
  {
    id: 'ewla-7711',
    name: 'EWLA (Ethiopian Women Lawyers Association)',
    phone: '7711',
    description: 'Free confidential legal advice, protection orders, and representation.',
    availability: 'Toll-Free Legal Helpline',
    sector: 'SHELTER_LEGAL',
  },
];

export interface CrisisCheckResult {
  isCrisis: boolean;
  isSelfHarm: boolean;
  isImminentDanger: boolean;
  urgentMedicalPossible: boolean;
  matchedSignals: string[];
}

const IMMINENT_DANGER_PATTERNS: RegExp[] = [
  /\b(kill me|killing me|going to die|locked in|trapped|holding a knife|has a gun|weapon|beating me right now|bleeding|choking|strangling|threatening my life|he is outside|breaking the door|attacking me)\b/i,
  // Amharic cues
  /(ሊገድለኝ|ገድሎኛል|እየደበደበኝ|ደም እየፈሰሰኝ|ተቆልፎብኛል|ቢላዋ|ሽጉጥ|አሁን አደጋ|እርዱኝ አሁን)/,
  // Afaan Oromo cues
  /(na ajjeesuuf|na reebaa jira|dhiigni|balaa cimaa|mana keessatti cufame|meeshaa waraanaa)/i,
  // Tigrinya cues
  /(ክቐትለኒ|ይሃርመኒ ኣሎ|ደም|ተዓጽየ|ሕጂ ሓደጋ|ካራ|ሽጉጥ)/,
  // Afar cues
  /(yoo qidaam|gexxaam|biilu|xiggi)/i,
];

const SELF_HARM_PATTERNS: RegExp[] = [
  /\b(suicide|kill myself|end my life|want to die|hurt myself|hang myself|overdose|no reason to live)\b/i,
  /(ራሴን ላጠፋ|መሞት እፈልጋለሁ|ራሴን ልጎዳ)/,
  /(of ajjeesuu|du'uu barbaada)/i,
  /(ነብሰይ ከጥፍእ|ክመውት እደሊ)/,
];

const MEDICAL_72H_PATTERNS: RegExp[] = [
  /\b(rape|raped|sexual assault|forced sex|bleeding|unprotected|hours ago|yesterday|last night|today|injury|injured|pregnant|pep|emergency pill)\b/i,
  /(ተደፍሬ|ጾታዊ ጥቃት|ደም|ትናንት|ዛሬ|ቁስል|ህክምና)/,
  /(gudeedame|miidhaa saalaa|dhiiga|kaleessa|har'a)/i,
  /(ጾታዊ መጥቃዕቲ|ትማሊ|ሎሚ|መቁሰልቲ)/,
];

export function detectImmediateCrisis(text: string): CrisisCheckResult {
  const matchedSignals: string[] = [];
  let isImminentDanger = false;
  let isSelfHarm = false;
  let urgentMedicalPossible = false;

  for (const p of IMMINENT_DANGER_PATTERNS) {
    if (p.test(text)) {
      isImminentDanger = true;
      matchedSignals.push('imminent_physical_danger');
      break;
    }
  }

  for (const p of SELF_HARM_PATTERNS) {
    if (p.test(text)) {
      isSelfHarm = true;
      matchedSignals.push('self_harm_risk');
      break;
    }
  }

  for (const p of MEDICAL_72H_PATTERNS) {
    if (p.test(text)) {
      urgentMedicalPossible = true;
      matchedSignals.push('urgent_medical_window');
      break;
    }
  }

  return {
    isCrisis: isImminentDanger || isSelfHarm,
    isSelfHarm,
    isImminentDanger,
    urgentMedicalPossible,
    matchedSignals,
  };
}

const FALLBACK_REPLIES: Record<LanguageCode, string> = {
  en: 'Thank you for reaching out. What happened is not your fault, and you deserve safety and care. Your report has been recorded confidentially. If you are in immediate physical danger, please call Police (911) or Ethiopian Red Cross Ambulance (907), or reach AWSAD (+251 11 667 2290) or Gandhi Memorial One-Stop Center (+251 91 072 1145).',
  am: 'ስለደረሰብዎት ሁኔታ ስለተናገሩ እናመሰግናለን። የደረሰብዎት ነገር የእርስዎ ጥፋት አይደለም፤ ደህንነት እና እንክብካቤ ይገባዎታል። ሪፖርትዎ በሚስጥር ተመዝግቧል። አፋጣኝ የአካል አደጋ ላይ ከሆኑ እባክዎ ፖሊስ (911) ወይም ቀይ መስቀል አምቡላንስ (907) ይደውሉ፤ ወይም AWSAD (+251 11 667 2290) እና ጋንዲ መታሰቢያ አንድ-ማዕከል (+251 91 072 1145) ያግኙ።',
  om: 'Waan nu qunnamtaniif galatoomaa. Wanti isin irra gahe balleessaa keessan miti; nageenyaafi kunuunsa argachuu qabdu. Gabaasni keessan iccitiin galmaa’eera. Balaa hatattamaa keessa yoo jiraattan, maaloo Poolisii (911) ykn Ambulaansii Fannoo Diimaa (907) bilbilaa, ykn AWSAD (+251 11 667 2290) fi Giddugala Gandhi (+251 91 072 1145) qunnamaa.',
  ti: 'ምሳና ስለዝተራኸብኩም ነመስግን። እቲ ዘጋጠመኩም ናትኩም ጌጋ ኣይኮነን፤ ድሕንነትን ክንክንን ይግባኣኩም እዩ። ጸብጻብኩም ብምስጢር ተመዝጊቡ ኣሎ። ህጹጽ ሓደጋ እንተሃልዩኩም በጃኹም ፖሊስ (911) ወይ ቀይሕ መስቀል ኣምቡላንስ (907) ደውሉ፣ ወይ AWSAD (+251 11 667 2290) ከምኡውን ማእከል ጋንዲ (+251 91 072 1145) ተወከሱ።',
  aa: 'Gadda geytoonuh gacsa sinam geyto. Ayyi caddok faxeeni sinam kinnim hinna; amaan kee catto sinam faxxinta. Ibaayis kee sirrih garayte. Afaatan balaa addat tanim tekkek Poolis (911) hinnay Ambulaans (907) wacita, hinnay AWSAD (+251 11 667 2290) kee Gandhi (+251 91 072 1145) wagita.',
};

const CRISIS_PREFIX: Record<LanguageCode, string> = {
  en: 'URGENT SAFETY NOTICE: It sounds like you may be in immediate danger or severe distress. Please move to a safer place if possible and contact Police (911) or Ambulance (907) right now. ',
  am: 'አስቸኳይ የደህንነት ማሳሰቢያ፡ በአሁኑ ሰዓት አፋጣኝ አደጋ ወይም ከባድ ጭንቀት ውስጥ ያሉ ይመስላል። ከተቻለ ወደ ደህንነቱ የተጠበቀ ቦታ ይሂዱ እና አሁኑኑ ፖሊስ (911) ወይም አምቡላንስ (907) ይደውሉ። ',
  om: 'BEEKSISA NAGEENYAA HATATTAMAA: Balaa hatattamaa keessa akka jirtan fakkaata. Yoo danda’ame gara iddoo nageenyaa deemaa, amma Poolisii (911) ykn Ambulaansii (907) bilbilaa. ',
  ti: 'ህጹጽ መጠንቀቕታ ድሕንነት፡ ሕጂ ኣብ ቅልጡፍ ሓደጋ ከምዘለኹም ይመስል። እንተተኻኢሉ ናብ ውሑስ ቦታ ኪዱ እሞ ሕጂ ፖሊስ (911) ወይ ኣምቡላንስ (907) ደውሉ። ',
  aa: 'AFAATAN AMAANAY WARSA: Afaatan balaa addat tanim celta. Duddubtek amaanat anba gexita, away Poolis (911) hinnay Ambulaans (907) wacita. ',
};

export function buildSafeSupportFallback(
  language: LanguageCode,
  crisis: CrisisCheckResult,
  urgencySelected?: boolean
): SupportAnalysis {
  const highRisk: RiskLevel =
    crisis.isCrisis || urgencySelected ? 'CRITICAL' : 'HIGH';

  const prefix = crisis.isCrisis ? CRISIS_PREFIX[language] : '';

  return {
    riskLevel: highRisk,
    category: crisis.isSelfHarm
      ? 'Severe Distress / Self-Harm Risk'
      : crisis.isImminentDanger
      ? 'Imminent Physical Danger / GBV Emergency'
      : 'Confidential GBV Support Request',
    recommendedSector:
      crisis.urgentMedicalPossible
        ? 'MULTI_SECTOR'
        : crisis.isCrisis
        ? 'POLICE'
        : 'PSYCHOLOGIST',
    nonPiiNeeds: [
      ...(crisis.isCrisis ? ['Immediate Safety Intervention'] : []),
      ...(crisis.urgentMedicalPossible ? ['72-Hour Medical / PEP Care'] : []),
      'Trauma-Informed Counseling',
      'Confidential Safety Planning',
    ],
    urgentMedicalWindow: crisis.urgentMedicalPossible,
    crisisDetected: crisis.isCrisis,
    traumaInformedReply: `${prefix}${FALLBACK_REPLIES[language]}`,
    caseworkerSummaryEn: `Automated safety fallback triggered. Signals: ${
      crisis.matchedSignals.length > 0
        ? crisis.matchedSignals.join(', ')
        : 'user urgency / fallback protection'
    }. Immediate human responder review recommended.`,
  };
}

export function buildSafeWitnessFallback(language: LanguageCode): WitnessAnalysis {
  return {
    riskLevel: 'HIGH',
    harassmentIndicators: ['Bystander-submitted incident media requiring human review'],
    sceneContextSummaryEn:
      'Witness media submitted anonymously. Automated analysis fell back to conservative review; responder verification required without assuming identities.',
    urgentInterventionNeeded: true,
    bystanderSafetyReply:
      language === 'am'
        ? 'ምስክርነትዎ በሚስጥር ተመዝግቧል። እባክዎ ከአደጋው ቦታ ደህንነቱ ወደተጠበቀ ርቀት ይራቁ፤ ተጎጂው አፋጣኝ እርዳታ ከፈለገ 911 ወይም 907 ይደውሉ።'
        : 'Your anonymous witness report has been recorded. Please prioritize your own and the survivor’s immediate physical safety—keep a safe distance and call 911 or 907 if active violence is occurring.',
    recommendedSector: 'POLICE',
  };
}
