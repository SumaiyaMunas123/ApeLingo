import type { UiLanguage } from "../types/app";

/**
 * All user-visible words live here so Tamil / English stay in sync.
 * Step 8 will expand this file. For Step 1 we only cover the shell.
 */
export const strings = {
  en: {
    appNameApe: "අපේ",
    appNameRest: "Lingo",
    tagline: "Photograph a notice board. Read it in Tamil and English.",
    cameraButton: "Take photo or upload",
    cameraHint: "Sinhala or English boards in public places",
    typeInstead: "Type the text instead",
    laterCamera:
      "Camera and upload start in Step 4, after the database and the AI function are connected.",
    laterType:
      "Typing a board starts in Step 5, once we can look up verified meanings.",
    navHome: "Home",
    navSearch: "Search",
    navHistory: "History",
    searchTitle: "Search",
    searchBody:
      "Search will query verified boards in Supabase. That comes after Step 2 (database) and Step 5 (results).",
    historyTitle: "History",
    historyBody:
      "History is optional and needs login. That is Step 7. You can use the app without an account.",
    adminTitle: "Admin",
    adminBody:
      "Approve, edit, and reject pending boards. This page is built in Step 6. Only your admin account will be allowed in.",
    langEn: "English",
    langTa: "தமிழ்",
    language: "Language",
  },
  ta: {
    appNameApe: "අපේ",
    appNameRest: "Lingo",
    tagline: "அறிவிப்புப் பலகையைப் படம் எடுக்கவும். தமிழிலும் ஆங்கிலத்திலும் பொருள்.",
    cameraButton: "படம் எடுக்க / பதிவேற்ற",
    cameraHint: "பொது இடங்களில் சிங்கள அல்லது ஆங்கிலப் பலகைகள்",
    typeInstead: "உரையைத் தட்டச்சு செய்ய",
    laterCamera:
      "புகைப்படமும் பதிவேற்றமும் படி 4-இல் வரும் — தரவுத்தளமும் AI செயலும் இணைந்த பிறகு.",
    laterType:
      "பலகை உரையைத் தட்டச்சு செய்வது படி 5-இல் வரும் — உறுதிப்படுத்தப்பட்ட பொருளைத் தேடிய பிறகு.",
    navHome: "முகப்பு",
    navSearch: "தேடல்",
    navHistory: "வரலாறு",
    searchTitle: "தேடல்",
    searchBody:
      "தேடல் உறுதிப்படுத்தப்பட்ட பலகைகளை Supabase-இல் பார்க்கும். அது படி 2 மற்றும் படி 5-க்குப் பிறகு.",
    historyTitle: "வரலாறு",
    historyBody:
      "வரலாறு விருப்பமானது. உள்நுழைவு படி 7. கணக்கு இல்லாமலேயே செயலியைப் பயன்படுத்தலாம்.",
    adminTitle: "நிர்வாகம்",
    adminBody:
      "நிலுவைப் பலகைகளை அங்கீகரிக்க / திருத்த / நிராகரிக்க. இந்தப் பக்கம் படி 6-இல். உங்கள் நிர்வாகக் கணக்கு மட்டுமே அனுமதிக்கப்படும்.",
    langEn: "English",
    langTa: "தமிழ்",
    language: "மொழி",
  },
} as const;

export function t(lang: UiLanguage) {
  return strings[lang];
}
