import type { UiLanguage } from "../types/app";

/**
 * All user-visible words live here so Tamil / English stay in sync.
 * User-visible copy stays in one place for the English and Tamil interface.
 */
export const strings = {
  en: {
    appNameApe: "අපේ",
    appNameRest: "Lingo",
    tagline: "Take a photo or type a notice. Read it in Tamil and English.",
    cameraButton: "Take photo or upload",
    cameraHint: "Sinhala or English boards in public places",
    typeInstead: "Type the text instead",
    typeLabel: "Notice text",
    textPlaceholder: "Type the Sinhala or English notice here",
    chooseImage: "Choose or take a photo",
    contributeLabel: "Share this reading privately for admin review",
    photoConsent: "I agree to store this photo privately for admin review.",
    readBoard: "Read this notice",
    readingBoard: "Reading the notice…",
    resultHeading: "AI reading — not verified yet",
    pendingHeading: "Sent privately for admin review",
    originalTextLabel: "Text on the notice",
    meaningTamilLabel: "Meaning in Tamil",
    meaningEnglishLabel: "Meaning in English",
    flaggedPhoto:
      "The photo may contain a face or vehicle number plate. An admin must check it before any approval.",
    newReading: "Read another notice",
    changePhoto: "Choose a different photo",
    unverifiedNote:
      "AI output is not checked against the verified board directory or by an admin yet. Do not rely on it for an important decision.",
    uploadImageError: "Choose a JPEG, PNG, or WebP photo.",
    laterCamera: "Use a photo or type a notice, then choose Read this notice.",
    laterType: "Typed notice reading is available; verified lookup is still being built.",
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
    termsTitle: "Terms and Conditions",
    termsDraftNote:
      "DRAFT — photo and text reading are available, but AI results are unverified. Verified lookup and admin review are still being built.",
    privacyTitle: "Privacy Policy",
    privacyDraftNote:
      "DRAFT — explains current AI processing and contribution storage. Optional email login and data deletion are not available yet.",
    draftLabel: "DRAFT — for owner review",
    consentCheckbox: "I have read and agree to these draft Terms and Conditions.",
    consentAccept: "Accept and continue",
    consentSaving: "Saving your acceptance…",
    howTitle: "How it works",
    howIntro:
      "AI readings are not yet matched against verified boards. Contributions stay private and pending admin review.",
    contactTitle: "About and Contact",
    aboutHeading: "About ApeLingo",
    aboutBody:
      "ApeLingo helps people understand Sinhala and English public notices in Tamil and English.",
    contactHeading: "Contact",
    contactComingSoon: "Contact coming soon",
    footerLabel: "Information links",
    footerTerms: "Terms",
    footerPrivacy: "Privacy",
    footerHowItWorks: "How it works",
    footerContact: "Contact",
  },
  ta: {
    appNameApe: "අපේ",
    appNameRest: "Lingo",
    tagline: "படம் எடுக்கவும் அல்லது அறிவிப்பைத் தட்டச்சு செய்யவும். தமிழிலும் ஆங்கிலத்திலும் பொருள்.",
    cameraButton: "படம் எடுக்க / பதிவேற்ற",
    cameraHint: "பொது இடங்களில் சிங்கள அல்லது ஆங்கிலப் பலகைகள்",
    typeInstead: "உரையைத் தட்டச்சு செய்ய",
    typeLabel: "அறிவிப்பு உரை",
    textPlaceholder: "சிங்கள அல்லது ஆங்கில அறிவிப்பை இங்கே தட்டச்சு செய்யவும்",
    chooseImage: "படம் எடுக்க / தேர்ந்தெடுக்க",
    contributeLabel: "இந்த வாசிப்பை நிர்வாகி ஆய்வுக்காகத் தனிப்பட்ட முறையில் பகிரவும்",
    photoConsent: "இந்தப் படத்தை நிர்வாகி ஆய்வுக்காகத் தனிப்பட்ட முறையில் சேமிக்க ஒப்புக்கொள்கிறேன்.",
    readBoard: "அறிவிப்பைப் படிக்கவும்",
    readingBoard: "அறிவிப்பு படிக்கப்படுகிறது…",
    resultHeading: "AI வாசிப்பு — இன்னும் உறுதிப்படுத்தப்படவில்லை",
    pendingHeading: "நிர்வாகி ஆய்வுக்காகத் தனிப்பட்ட முறையில் அனுப்பப்பட்டது",
    originalTextLabel: "அறிவிப்பில் உள்ள உரை",
    meaningTamilLabel: "தமிழில் பொருள்",
    meaningEnglishLabel: "ஆங்கிலத்தில் பொருள்",
    flaggedPhoto:
      "படத்தில் முகம் அல்லது வாகனப் பதிவு எண் இருக்கலாம். ஒப்புதலுக்கு முன் நிர்வாகி சரிபார்க்க வேண்டும்.",
    newReading: "மற்றொரு அறிவிப்பைப் படிக்கவும்",
    changePhoto: "வேறு படத்தைத் தேர்ந்தெடுக்கவும்",
    unverifiedNote:
      "AI பதில் உறுதிப்படுத்தப்பட்ட பலகைகள் பட்டியலுடனோ நிர்வாகியாலோ இன்னும் சரிபார்க்கப்படவில்லை. முக்கிய முடிவுகளுக்கு இதை நம்ப வேண்டாம்.",
    uploadImageError: "JPEG, PNG அல்லது WebP படத்தைத் தேர்ந்தெடுக்கவும்.",
    laterCamera: "படம் எடுக்கவும் அல்லது உரையைத் தட்டச்சு செய்து, அறிவிப்பைப் படிக்கவும் என்பதைத் தேர்ந்தெடுக்கவும்.",
    laterType: "உரை வாசிப்பு கிடைக்கிறது; உறுதிப்படுத்தப்பட்ட தேடல் இன்னும் உருவாக்கப்படுகிறது.",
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
    termsTitle: "விதிமுறைகள்",
    termsDraftNote:
      "வரைவு — படம் மற்றும் உரை வாசிப்பு கிடைக்கிறது; AI பதில்கள் இன்னும் உறுதிப்படுத்தப்படவில்லை. உறுதிப்படுத்தப்பட்ட தேடலும் நிர்வாகி ஆய்வும் உருவாக்கப்பட்டு வருகின்றன.",
    privacyTitle: "தனியுரிமைக் கொள்கை",
    privacyDraftNote:
      "வரைவு — தற்போதைய AI செயலாக்கம் மற்றும் பங்களிப்பு சேமிப்பை விளக்குகிறது. விருப்ப மின்னஞ்சல் உள்நுழைவும் தரவு நீக்கமும் இன்னும் கிடைக்கவில்லை.",
    draftLabel: "வரைவு — உரிமையாளர் மதிப்பாய்வுக்கு",
    consentCheckbox: "இந்த வரைவு விதிமுறைகளைப் படித்து ஏற்கிறேன்.",
    consentAccept: "ஏற்று தொடரவும்",
    consentSaving: "உங்கள் ஏற்றுக்கொள்ளல் சேமிக்கப்படுகிறது…",
    howTitle: "இது எப்படி வேலை செய்கிறது",
    howIntro:
      "AI வாசிப்புகள் இன்னும் உறுதிப்படுத்தப்பட்ட பலகைகளுடன் ஒப்பிடப்படவில்லை. பங்களிப்புகள் நிர்வாகி ஆய்வு வரும் வரை தனிப்பட்ட நிலுவையில் இருக்கும்.",
    contactTitle: "எங்களைப் பற்றி மற்றும் தொடர்பு",
    aboutHeading: "අපේLingo பற்றி",
    aboutBody:
      "சிங்கள மற்றும் ஆங்கிலப் பொது அறிவிப்புகளைத் தமிழிலும் ஆங்கிலத்திலும் புரிந்துகொள்ள අපේLingo உதவுகிறது.",
    contactHeading: "தொடர்பு",
    contactComingSoon: "தொடர்பு விவரம் விரைவில்",
    footerLabel: "தகவல் இணைப்புகள்",
    footerTerms: "விதிமுறைகள்",
    footerPrivacy: "தனியுரிமை",
    footerHowItWorks: "செயல்முறை",
    footerContact: "தொடர்பு",
  },
} as const;

export function t(lang: UiLanguage) {
  return strings[lang];
}
