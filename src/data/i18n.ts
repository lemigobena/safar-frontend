import type { Language } from '../types/safar';

export interface TranslationBundle {
  htmlLang: string;
  appTitle: string;
  subtitle: string;
  ministryName: string;
  roleLabel: string;
  signedInAs: string;
  signOut: string;
  onlineLabel: string;
  offlineLabel: string;
  offlineBanner: string;
  openUssd: string;
  notificationsTitle: string;
  noNotifications: string;
  omnichannelSection: string;
  roles: Record<string, string>;
  nav: {
    dashboard: string;
    adminDashboard: string;
    departures: string;
    drivers: string;
    walkins: string;
    flagged: string;
    searchTrips: string;
    myBookings: string;
    requestTrip: string;
    demandView: string;
    announceTrip: string;
    myTrips: string;
    reports: string;
    referenceData: string;
    auditTrail: string;
    operators: string;
    ussdSim: string;
  };
  common: {
    approve: string;
    reject: string;
    reserve: string;
    payMobileMoney: string;
    noStationPayNote: string;
    driverRegNote: string;
    driverIndepNote: string;
    flagAction: string;
    saveCorrection: string;
    printSlip: string;
    exportCsv: string;
    printPdf: string;
    allStations: string;
    resetDemo: string;
  };
}

export const TRANSLATIONS: Record<Language, TranslationBundle> = {
  EN: {
    htmlLang: 'en',
    appTitle: 'SAFAR',
    subtitle: 'Intercity Transport Coordination & Departure Registry',
    ministryName: 'Ministry of Transport',
    roleLabel: 'Role',
    signedInAs: 'Signed in as',
    signOut: 'Sign Out',
    onlineLabel: 'Online',
    offlineLabel: 'Offline Cache',
    offlineBanner: 'Offline mode active: displaying last cached trip & booking snapshot. Dial *842# USSD for basic-phone transactions.',
    openUssd: 'Open *842# USSD',
    notificationsTitle: 'Notifications',
    noNotifications: 'No alerts for this role.',
    omnichannelSection: 'Basic Phone Channel',
    roles: {
      STATION_OPERATOR: 'Station Operator',
      STATION_ADMIN: 'Station Administrator',
      PASSENGER: 'Passenger',
      DRIVER: 'Driver (Independent)',
      MINISTRY_OFFICER: 'Ministry Officer (MoTL)',
      SYSTEM_ADMIN: 'System Administrator',
    },
    nav: {
      dashboard: 'Station Dashboard',
      adminDashboard: 'Oversight & Queues',
      departures: 'Departure Verification',
      drivers: 'Drivers & Vehicles (NID)',
      walkins: 'Walk-ins & Payments',
      flagged: 'Flagged & Corrections',
      searchTrips: 'Find & Book Trip',
      myBookings: 'My Bookings & Refunds',
      requestTrip: 'Request a Trip',
      demandView: 'Demand View (Out/Return)',
      announceTrip: 'Announce Intended Trip',
      myTrips: 'My Trips & Manifest',
      reports: 'Ministry Reports (7)',
      referenceData: 'Stations, Routes & Fares',
      auditTrail: 'Immutable Audit Trail',
      operators: 'Accounts & System Health',
      ussdSim: 'USSD (*842#) & SMS',
    },
    common: {
      approve: 'Approve Departure',
      reject: 'Reject Departure',
      reserve: 'Lock Seat & Pay',
      payMobileMoney: 'Pay via Mobile Money',
      noStationPayNote: 'Self-service bookings require digital Mobile Money payment. "Pay at Station" is reserved exclusively for Station Operator walk-in desks.',
      driverRegNote: 'Drivers and vehicles must be registered by a Station Operator with a valid National ID (self-registration is disabled).',
      driverIndepNote: 'Informational only: independent drivers decide when to drive — Safar never assigns trips.',
      flagAction: 'Flag Unapproved',
      saveCorrection: 'Record Correction',
      printSlip: 'Approval Slip',
      exportCsv: 'Export CSV',
      printPdf: 'Print / PDF',
      allStations: 'All Terminals',
      resetDemo: 'Reset Demo Data',
    },
  },
  AM: {
    htmlLang: 'am',
    appTitle: 'ሰፈር (SAFAR)',
    subtitle: 'የከተማ አቋራጭ ትራንስፖርት ማስተባበሪያና መነሻ መዝገብ',
    ministryName: 'የትራንስፖርት ሚኒስቴር',
    roleLabel: 'ሚና',
    signedInAs: 'የገቡት በ',
    signOut: 'ውጣ',
    onlineLabel: 'መስመር ላይ',
    offlineLabel: 'ከመስመር ውጭ (Cache)',
    offlineBanner: 'ከመስመር ውጭ ሁነታ፡ መጨረሻ የተቀመጡ ጉዞዎች እየታዩ ነው። ያለ ኢንተርኔት *842# USSD ይጠቀሙ።',
    openUssd: '*842# USSD ክፈት',
    notificationsTitle: 'ማሳወቂያዎች',
    noNotifications: 'ለዚህ ሚና አዲስ ማሳወቂያ የለም።',
    omnichannelSection: 'መደበኛ ስልክ',
    roles: {
      STATION_OPERATOR: 'የጣቢያ ኦፕሬተር',
      STATION_ADMIN: 'የጣቢያ አስተዳዳሪ',
      PASSENGER: 'ተሳፋሪ',
      DRIVER: 'አሽከርካሪ (ነፃ)',
      MINISTRY_OFFICER: 'የሚኒስቴር ባለሙያ',
      SYSTEM_ADMIN: 'ሲስተም አስተዳዳሪ',
    },
    nav: {
      dashboard: 'የጣቢያ ዳሽቦርድ',
      adminDashboard: 'ክትትል እና ወረፋ',
      departures: 'መነሻ ማረጋገጫ',
      drivers: 'አሽከርካሪ እና ተሽከርካሪ (NID)',
      walkins: 'የጣቢያ ትኬት እና ክፍያ',
      flagged: 'ያልተፈቀዱ እና እርማቶች',
      searchTrips: 'ጉዞ ፈልግ እና ያዝ',
      myBookings: 'የእኔ ቦታ ማስያዣዎች',
      requestTrip: 'ጉዞ ጠይቅ',
      demandView: 'የተሳፋሪ ፍላጎት (መሄጃ/መመለሻ)',
      announceTrip: 'ጉዞ አሳውቅ',
      myTrips: 'የእኔ ጉዞዎች እና ዝርዝር',
      reports: 'የሚኒስቴር ሪፖርቶች (7)',
      referenceData: 'ጣቢያዎች፣ መስመሮች እና ታሪፍ',
      auditTrail: 'የማይቀየር የኦዲት መዝገብ',
      operators: 'መለያዎች እና የሲስተም ጤና',
      ussdSim: 'USSD (*842#) እና SMS',
    },
    common: {
      approve: 'መነሻ ፍቀድ',
      reject: 'አትፍቀድ',
      reserve: 'ወንበር ያዝ እና ክፈል',
      payMobileMoney: 'በሞባይል ገንዘብ ክፈል',
      noStationPayNote: 'በራስ አገልግሎት ቦታ ሲያዙ በሞባይል ገንዘብ ብቻ መክፈል ይኖርብዎታል፤ በጣቢያ ክፍያ ለኦፕሬተር ብቻ የተወሰነ ነው።',
      driverRegNote: 'አሽከርካሪዎች በጣቢያ ኦፕሬተር በብሔራዊ መታወቂያ ብቻ ይመዘገባሉ።',
      driverIndepNote: 'ለመረጃ ብቻ፡ ሰፈር ለአሽከርካሪዎች ጉዞ አይመድብም።',
      flagAction: 'ያልተፈቀደ ምልክት አድርግ',
      saveCorrection: 'እርማት መዝግብ',
      printSlip: 'የፍቃድ ወረቀት',
      exportCsv: 'CSV አውርድ',
      printPdf: 'አትም / PDF',
      allStations: 'ሁሉም ጣቢያዎች',
      resetDemo: 'ናሙና ዳታ መልስ',
    },
  },
  AO: {
    htmlLang: 'om',
    appTitle: 'SAFAR',
    subtitle: 'Qindoomina Geejjiba Magaalotaa fi Galmee Imala',
    ministryName: 'Ministeera Geejjibaa',
    roleLabel: 'Gahee',
    signedInAs: 'Kan seene',
    signOut: 'Bahi',
    onlineLabel: 'Toora irra',
    offlineLabel: 'Toora alaa (Cache)',
    offlineBanner: 'Haala toora alaa: odeeffannoon imalaa kuufame mul’achaa jira. Bilbila salphaaf *842# USSD fayyadamaa.',
    openUssd: '*842# USSD Bani',
    notificationsTitle: 'Beeksisa',
    noNotifications: 'Gahee kanaaf beeksisni hin jiru.',
    omnichannelSection: 'Bilbila Salphaa',
    roles: {
      STATION_OPERATOR: 'Ogeessa Buufataa',
      STATION_ADMIN: 'Bulchaa Buufataa',
      PASSENGER: 'Imalaa',
      DRIVER: 'Konkolaachisaa (Walaba)',
      MINISTRY_OFFICER: 'Ogeessa Ministeeraa',
      SYSTEM_ADMIN: 'Bulchaa Sirnaa',
    },
    nav: {
      dashboard: 'Daashboordii Buufataa',
      adminDashboard: 'To’annoo fi Hiriira',
      departures: 'Mirkaneessa Imalaa',
      drivers: 'Konkolaachisaa & Konkolaataa (NID)',
      walkins: 'Tikkeettii fi Kaffaltii Buufataa',
      flagged: 'Eeyyama Malee & Sirreeffama',
      searchTrips: 'Imala Barbaadi & Qabadhu',
      myBookings: 'Galmee Koo',
      requestTrip: 'Imala Gaafadhu',
      demandView: 'Fedhii Imaltootaa',
      announceTrip: 'Imala Beeksisuu',
      myTrips: 'Imala Koo',
      reports: 'Gabaasa Ministeeraa (7)',
      referenceData: 'Buufataalee, Daandii & Gatii',
      auditTrail: 'Galmee Odiitii Hin Jijjiiramne',
      operators: 'Eenyummeessaa fi Sirna',
      ussdSim: 'USSD (*842#) & SMS',
    },
    common: {
      approve: 'Imala Eeyyami',
      reject: 'Kuffisi',
      reserve: 'Teessoo Qabadhu & Kaffali',
      payMobileMoney: 'Mobile Money dhaan Kaffali',
      noStationPayNote: 'Karaa ofii keessaniin yoo qabattan Mobile Money qofaan kaffaluun dirqama.',
      driverRegNote: 'Konkolaachistoonni Ogeessa Buufataatiin Waraqaa Eenyummaa Biyyaalessaan galmaa’u.',
      driverIndepNote: 'Odeeffannoo qofaaf: Safar konkolaachisaa kamiifuu imala hin ramadu.',
      flagAction: 'Mallattoo Godhi',
      saveCorrection: 'Sirreeffama Galmeessi',
      printSlip: 'Waraqaa Eeyyamaa',
      exportCsv: 'CSV Buusi',
      printPdf: 'Maxxansi / PDF',
      allStations: 'Buufataalee Hunda',
      resetDemo: 'Deetaa Jalqabaatti Deebisi',
    },
  },
};
