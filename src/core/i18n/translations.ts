import { SupportedLocale } from '@shared/types';

export interface TranslationDictionary {
  appName: string;
  greetingMorning: string;
  greetingAfternoon: string;
  greetingEvening: string;
  cachedBannerTitle: string;
  retry: string;
  offlineModeBadge: string;
  bookNow: string;
  availableToday: string;
  noItemsTitle: string;
  noItemsSubtitle: string;
  bookAppointment: string;
  selectDoctor: string;
  selectDate: string;
  selectSlot: string;
  pickSlotPrompt: string;
  availableSlots: string;
  noSlotsTitle: string;
  noSlotsSubtitle: string;
  slotTaken: string;
  confirmBooking: string;
  bookingConfirmedTitle: string;
  bookingConfirmedSubtitle: string;
  bookingQueuedTitle: string;
  bookingQueuedSubtitle: string;
  bookingConflictTitle: string;
  myBookings: string;
  noBookingsTitle: string;
  noBookingsSubtitle: string;
  syncPending: string;
  prescriptionsTitle: string;
  prescriptionsSubtitle: string;
  noPrescriptionsTitle: string;
  noPrescriptionsSubtitle: string;
  morning: string;
  afternoon: string;
  night: string;
  markTaken: string;
  takenLabel: string;
  remindersTitle: string;
  reminderEnabled: string;
  reminderDisabled: string;
  profileTitle: string;
  themeSectionTitle: string;
  normalDay: string;
  festivalDay: string;
  darkMode: string;
  languageSectionTitle: string;
  chaosSectionTitle: string;
  latencyLabel: string;
  simulateFailureLabel: string;
  simulateOfflineLabel: string;
  simulateEmptyLabel: string;
  forceConflictLabel: string;
  liveConfigEditor: string;
  openConfigEditor: string;
  deepLinksDemo: string;
  loadingSlots: string;
  loadingPrescriptions: string;
  errorLoadingTitle: string;
}

export const TRANSLATIONS: Record<SupportedLocale, TranslationDictionary> = {
  en: {
    appName: 'Tapza Care',
    greetingMorning: 'Good morning',
    greetingAfternoon: 'Good afternoon',
    greetingEvening: 'Good evening',
    cachedBannerTitle: 'Showing cached clinic layout — live server unavailable',
    retry: 'Retry',
    offlineModeBadge: 'Offline Mode',
    bookNow: 'Book',
    availableToday: 'Next available',
    noItemsTitle: 'Nothing here right now',
    noItemsSubtitle: 'Try switching category or refreshing the clinic catalog.',
    bookAppointment: 'Book Appointment',
    selectDoctor: 'Choose Doctor',
    selectDate: '1. Select Date',
    selectSlot: '2. Choose Time Slot',
    pickSlotPrompt: 'Tap a time slot to open confirmation sheet',
    availableSlots: 'Open Clinic Slots',
    noSlotsTitle: 'No slots open on this day',
    noSlotsSubtitle: 'Please pick another date from the strip above.',
    slotTaken: 'Booked',
    confirmBooking: 'Confirm Visit',
    bookingConfirmedTitle: 'Visit Confirmed!',
    bookingConfirmedSubtitle: 'Your clinic token is reserved. Show this screen at reception.',
    bookingQueuedTitle: 'Saved Offline — Will Sync Automatically',
    bookingQueuedSubtitle: 'Your booking is queued safely and will sync when network returns.',
    bookingConflictTitle: 'Slot Unavailable',
    myBookings: 'My Clinic Visits',
    noBookingsTitle: 'No visits booked yet',
    noBookingsSubtitle: 'Pick a doctor or service from Home to book your first visit.',
    syncPending: 'Sync Pending Bookings',
    prescriptionsTitle: 'Prescriptions',
    prescriptionsSubtitle: 'WhatsApp clinic prescriptions & daily medicine schedule',
    noPrescriptionsTitle: 'No prescriptions found',
    noPrescriptionsSubtitle: 'Prescriptions shared by your Tapza Clinic doctor appear here.',
    morning: 'Morning',
    afternoon: 'Afternoon',
    night: 'Night',
    markTaken: 'Mark Taken',
    takenLabel: 'Taken',
    remindersTitle: 'Daily Medicine Reminders',
    reminderEnabled: 'Reminder On',
    reminderDisabled: 'Enable Reminder',
    profileTitle: 'Family & App Settings',
    themeSectionTitle: 'Remote Config & Theme',
    normalDay: 'Normal Day',
    festivalDay: 'Sankranti Festival',
    darkMode: 'Dark Mode (Config-Driven)',
    languageSectionTitle: 'App Language',
    chaosSectionTitle: 'Network Resilience Controls',
    latencyLabel: 'Simulated Latency',
    simulateFailureLabel: 'Force API Failure (503)',
    simulateOfflineLabel: 'Offline Mode (Queue Bookings)',
    simulateEmptyLabel: 'Simulate Empty Lists',
    forceConflictLabel: 'Force Next Booking 409 Conflict',
    liveConfigEditor: 'Live Config Editor (Admin)',
    openConfigEditor: 'Edit LayoutConfig JSON Live',
    deepLinksDemo: 'Test Deep Links',
    loadingSlots: 'Finding open clinic slots...',
    loadingPrescriptions: 'Loading your prescriptions...',
    errorLoadingTitle: 'Could not reach clinic',
  },
  te: {
    appName: 'ట్యాప్జా కేర్',
    greetingMorning: 'శుభోదయం',
    greetingAfternoon: 'శుభ మధ్యాహ్నం',
    greetingEvening: 'శుభ సాయంత్రం',
    cachedBannerTitle: 'సేవ్ చేసిన క్లినిక్ వివరాలు చూపిస్తున్నాము — సర్వర్ అందుబాటులో లేదు',
    retry: 'మళ్ళీ ప్రయత్నించండి',
    offlineModeBadge: 'ఆఫ్‌లైన్ మోడ్',
    bookNow: 'బుక్ చేయండి',
    availableToday: 'తదుపరి సమయం',
    noItemsTitle: 'ప్రస్తుతం వివరాలు లేవు',
    noItemsSubtitle: 'దయచేసి మరో విభాగాన్ని ఎంచుకోండి లేదా రిఫ్రెష్ చేయండి.',
    bookAppointment: 'అపాయింట్‌మెంట్ బుక్ చేయండి',
    selectDoctor: 'డాక్టర్‌ను ఎంచుకోండి',
    selectDate: '1. తేదీని ఎంచుకోండి',
    selectSlot: '2. సమయం ఎంచుకోండి',
    pickSlotPrompt: 'సమయాన్ని నొక్కి నిర్ధారించండి',
    availableSlots: 'అందుబాటులో ఉన్న సమయాలు',
    noSlotsTitle: 'ఈ రోజు స్లాట్లు లేవు',
    noSlotsSubtitle: 'పైన ఉన్న తేదీలలో మరొక రోజు ఎంచుకోండి.',
    slotTaken: 'బుక్ అయింది',
    confirmBooking: 'బుకింగ్ నిర్ధారించండి',
    bookingConfirmedTitle: 'బుకింగ్ పూర్తయింది!',
    bookingConfirmedSubtitle: 'మీ క్లినిక్ టోకెన్ సిద్ధంగా ఉంది.',
    bookingQueuedTitle: 'ఆఫ్‌లైన్‌లో సేవ్ అయింది',
    bookingQueuedSubtitle: 'నెట్‌వర్క్ వచ్చిన వెంటనే మీ బుకింగ్ ఆటోమేటిక్‌గా సింక్ అవుతుంది.',
    bookingConflictTitle: 'ఈ సమయం అందుబాటులో లేదు',
    myBookings: 'నా క్లినిక్ బుకింగ్స్',
    noBookingsTitle: 'ఇంకా బుకింగ్స్ లేవు',
    noBookingsSubtitle: 'హోమ్ స్క్రీన్ నుండి డాక్టర్‌ను ఎంచుకొని బుక్ చేయండి.',
    syncPending: 'పెండింగ్ బుకింగ్స్ సింక్ చేయండి',
    prescriptionsTitle: 'మందుల చీటీలు',
    prescriptionsSubtitle: 'డాక్టర్ పంపిన మందుల వివరాలు & రిమైండర్లు',
    noPrescriptionsTitle: 'మందుల చీటీలు లేవు',
    noPrescriptionsSubtitle: 'మీ డాక్టర్ పంపిన ప్రిస్క్రిప్షన్లు ఇక్కడ కనిపిస్తాయి.',
    morning: 'ఉదయం',
    afternoon: 'మధ్యాహ్నం',
    night: 'రాత్రి',
    markTaken: 'వేసుకున్నాను',
    takenLabel: 'పూర్తయింది',
    remindersTitle: 'రోజువారీ మందుల రిమైండర్లు',
    reminderEnabled: 'రిమైండర్ ఆన్',
    reminderDisabled: 'రిమైండర్ పెట్టండి',
    profileTitle: 'కుటుంబం & సెట్టింగులు',
    themeSectionTitle: 'రిమోట్ కాన్ఫిగ్ & థీమ్',
    normalDay: 'సాధారణ రోజు',
    festivalDay: 'సంక్రాంతి పండుగ',
    darkMode: 'డార్క్ మోడ్',
    languageSectionTitle: 'యాప్ భాష',
    chaosSectionTitle: 'నెట్‌వర్క్ టెస్ట్ నియంత్రణలు',
    latencyLabel: 'నెట్‌వర్క్ ఆలస్యం',
    simulateFailureLabel: 'API లోపం చూపించు (503)',
    simulateOfflineLabel: 'ఆఫ్‌లైన్ మోడ్',
    simulateEmptyLabel: 'ఖాళీ జాబితా చూపించు',
    forceConflictLabel: 'తదుపరి బుకింగ్ 409 కన్‌ఫ్లిక్ట్',
    liveConfigEditor: 'లైవ్ కాన్ఫిగ్ ఎడిటర్',
    openConfigEditor: 'LayoutConfig JSON మార్చండి',
    deepLinksDemo: 'డీప్ లింక్స్ పరీక్ష',
    loadingSlots: 'సమయాలను చూస్తున్నాము...',
    loadingPrescriptions: 'మందుల చీటీలు లోడ్ అవుతున్నాయి...',
    errorLoadingTitle: 'క్లినిక్ సర్వర్ అందలేదు',
  },
  hi: {
    appName: 'टैप्ज़ा केयर',
    greetingMorning: 'सुप्रभात',
    greetingAfternoon: 'नमस्कार',
    greetingEvening: 'शुभ संध्या',
    cachedBannerTitle: 'सहेजा गया क्लिनिक लेआउट दिख रहा है — सर्वर उपलब्ध नहीं है',
    retry: 'पुनः प्रयास करें',
    offlineModeBadge: 'ऑफ़लाइन मोड',
    bookNow: 'बुक करें',
    availableToday: 'अगला समय',
    noItemsTitle: 'अभी कुछ उपलब्ध नहीं है',
    noItemsSubtitle: 'कृपया दूसरी श्रेणी चुनें या रीफ़्रेश करें।',
    bookAppointment: 'अपॉइंटमेंट बुक करें',
    selectDoctor: 'डॉक्टर चुनें',
    selectDate: '1. तारीख चुनें',
    selectSlot: '2. समय चुनें',
    pickSlotPrompt: 'पुष्टि करने के लिए समय चुनें',
    availableSlots: 'उपलब्ध क्लिनिक स्लॉट',
    noSlotsTitle: 'इस दिन कोई स्लॉट खाली नहीं है',
    noSlotsSubtitle: 'कृपया ऊपर से कोई दूसरी तारीख चुनें।',
    slotTaken: 'बुक हो चुका',
    confirmBooking: 'बुकिंग पक्की करें',
    bookingConfirmedTitle: 'बुकिंग पक्की हो गई!',
    bookingConfirmedSubtitle: 'आपका क्लिनिक टोकन तैयार है। रिसेप्शन पर दिखाएँ।',
    bookingQueuedTitle: 'ऑफ़लाइन सहेजा गया',
    bookingQueuedSubtitle: 'नेटवर्क आते ही आपकी बुकिंग अपने आप सिंक हो जाएगी।',
    bookingConflictTitle: 'स्लॉट उपलब्ध नहीं है',
    myBookings: 'मेरी क्लिनिक बुकिंग',
    noBookingsTitle: 'अभी कोई बुकिंग नहीं है',
    noBookingsSubtitle: 'होम स्क्रीन से डॉक्टर या सेवा चुनकर बुक करें।',
    syncPending: 'पेंडिंग बुकिंग सिंक करें',
    prescriptionsTitle: 'प्रिस्क्रिप्शन (पर्चे)',
    prescriptionsSubtitle: 'डॉक्टर के पर्चे और रोज़ की दवा का समय',
    noPrescriptionsTitle: 'कोई पर्चा नहीं मिला',
    noPrescriptionsSubtitle: 'आपके डॉक्टर द्वारा भेजे गए पर्चे यहाँ दिखेंगे।',
    morning: 'सुबह',
    afternoon: 'दोपहर',
    night: 'रात',
    markTaken: 'दवा ली',
    takenLabel: 'ली गई',
    remindersTitle: 'दवा याद दिलाने का अलार्म',
    reminderEnabled: 'रिमाइंडर चालू',
    reminderDisabled: 'रिमाइंडर लगाएँ',
    profileTitle: 'परिवार और ऐप सेटिंग्स',
    themeSectionTitle: 'रिमोट कॉन्फ़िग और थीम',
    normalDay: 'सामान्य दिन',
    festivalDay: 'संक्रांति उत्सव',
    darkMode: 'डार्क मोड',
    languageSectionTitle: 'ऐप की भाषा',
    chaosSectionTitle: 'नेटवर्क टेस्ट नियंत्रण',
    latencyLabel: 'नेटवर्क देरी',
    simulateFailureLabel: 'API विफलता दिखाएँ (503)',
    simulateOfflineLabel: 'ऑफ़लाइन मोड',
    simulateEmptyLabel: 'खाली सूची दिखाएँ',
    forceConflictLabel: 'अगली बुकिंग 409 टकराव',
    liveConfigEditor: 'लाइव कॉन्फ़िग एडिटर',
    openConfigEditor: 'LayoutConfig JSON संपादित करें',
    deepLinksDemo: 'डीप लिंक टेस्ट',
    loadingSlots: 'उपलब्ध समय खोज रहे हैं...',
    loadingPrescriptions: 'आपके पर्चे लोड हो रहे हैं...',
    errorLoadingTitle: 'क्लिनिक सर्वर से संपर्क नहीं हो सका',
  },
};
