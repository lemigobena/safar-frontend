import type { Language } from '../types/safar';

export const TRANSLATIONS: Record<
  Language,
  {
    appTitle: string;
    subtitle: string;
    roleLabel: string;
    roles: Record<string, string>;
    nav: {
      dashboard: string;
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
    };
  }
> = {
  EN: {
    appTitle: 'SAFAR ERP',
    subtitle: 'Intercity Transport Coordination & Departure Management',
    roleLabel: 'Active Role',
    roles: {
      STATION_OPERATOR: 'Station Operator',
      STATION_ADMIN: 'Station Administrator',
      PASSENGER: 'Passenger',
      DRIVER: 'Driver (Independent)',
      MINISTRY_OFFICER: 'Ministry Officer (MoTL)',
      SYSTEM_ADMIN: 'System Admin',
    },
    nav: {
      dashboard: 'Station Dashboard',
      departures: 'Departure Verification',
      drivers: 'Register Driver (NID)',
      walkins: 'Walk-in & Payments',
      flagged: 'Flagged Departures',
      searchTrips: 'Find & Book Trip',
      myBookings: 'My Bookings & Refunds',
      requestTrip: 'Request a Trip',
      demandView: 'Demand View (Out/Return)',
      announceTrip: 'Announce Intended Trip',
      myTrips: 'My Trips & Delays',
      reports: 'Ministry Reports (7)',
      referenceData: 'Stations, Routes & Fares',
      auditTrail: 'Immutable Audit Trail',
      operators: 'Manage Station Operators',
      ussdSim: 'USSD (*842#) Simulator',
    },
    common: {
      approve: 'Approve Departure',
      reject: 'Reject',
      reserve: 'Reserve Seat',
      payMobileMoney: 'Pay via Mobile Money',
      noStationPayNote: 'Self-service bookings require digital Mobile Money payment (Pay at Station is disabled).',
      driverRegNote: 'Drivers are registered exclusively by a Station Operator with a valid National ID.',
      driverIndepNote: 'Informational only: Safar never assigns trips to independent drivers.',
    },
  },
  AM: {
    appTitle: 'ሰፈር (SAFAR ERP)',
    subtitle: 'የከተማ አቋራጭ ትራንስፖርት ማስተባበሪያና መነሻ አስተዳደር',
    roleLabel: 'ሚና',
    roles: {
      STATION_OPERATOR: 'የጣቢያ ኦፕሬተር',
      STATION_ADMIN: 'የጣቢያ አስተዳዳሪ',
      PASSENGER: 'ተሳፋሪ',
      DRIVER: 'አሽከርካሪ (ነፃ)',
      MINISTRY_OFFICER: 'የትራንስፖርት ሚኒስቴር ባለሙያ',
      SYSTEM_ADMIN: 'ሲስተም አድሚን',
    },
    nav: {
      dashboard: 'የጣቢያ ዳሽቦርድ',
      departures: 'መነሻ ማረጋገጫ',
      drivers: 'አሽከርካሪ ምዝገባ (ብሔራዊ መታወቂያ)',
      walkins: 'የጣቢያ ትኬት እና ክፍያ',
      flagged: 'ያልተፈቀዱ መነሻዎች',
      searchTrips: 'ጉዞ ፈልግ እና ቦታ ያዝ',
      myBookings: 'የእኔ ቦታ ማስያዣዎች',
      requestTrip: 'ጉዞ ጠይቅ',
      demandView: 'የተሳፋሪ ፍላጎት (መሄጃ/መመለሻ)',
      announceTrip: 'ጉዞ አሳውቅ',
      myTrips: 'የእኔ ጉዞዎች',
      reports: 'የሚኒስቴር ሪፖርቶች (7)',
      referenceData: 'ጣቢያዎች፣ መስመሮች እና ታሪፍ',
      auditTrail: 'የማይቀየር የኦዲት መዝገብ',
      operators: 'የጣቢያ ኦፕሬተሮችን ያስተዳድሩ',
      ussdSim: 'USSD (*842#) ሲሙሌተር',
    },
    common: {
      approve: 'መነሻ ፍቀድ',
      reject: 'አትፍቀድ',
      reserve: 'ወንበር ያዝ',
      payMobileMoney: 'በሞባይል ገንዘብ ክፈል',
      noStationPayNote: 'በራስ አገልግሎት ቦታ ሲያዙ በሞባይል ገንዘብ ብቻ መክፈል ይኖርብዎታል።',
      driverRegNote: 'አሽከርካሪዎች በጣቢያ ኦፕሬተር በብሔራዊ መታወቂያ ብቻ ይመዘገባሉ።',
      driverIndepNote: 'ለመረጃ ብቻ፡ ሰፈር ለአሽከርካሪዎች ጉዞ አይመድብም።',
    },
  },
  AO: {
    appTitle: 'SAFAR ERP',
    subtitle: 'Qindoomina Geejjiba Magaalotaa fi Bulchiinsa Imala',
    roleLabel: 'Gahee',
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
      departures: 'Mirkaneessa Imalaa',
      drivers: 'Galmee Konkolaachisaa (NID)',
      walkins: 'Tikkeettii fi Kaffaltii Buufataa',
      flagged: 'Imala Eeyyama Malee',
      searchTrips: 'Imala Barbaadi & Qabadhu',
      myBookings: 'Galmee Koo',
      requestTrip: 'Imala Gaafadhu',
      demandView: 'Fedhii Imaltootaa',
      announceTrip: 'Imala Beeksisuu',
      myTrips: 'Imala Koo',
      reports: 'Gabaasa Ministeeraa (7)',
      referenceData: 'Buufataalee, Daandii & Gatii',
      auditTrail: 'Galmee Odiitii Hin Jijjiiramne',
      operators: 'Ogeeyyii Buufataa Bulchi',
      ussdSim: 'USSD (*842#) Simulator',
    },
    common: {
      approve: 'Imala Eeyyami',
      reject: 'Kuffisi',
      reserve: 'Teessoo Qabadhu',
      payMobileMoney: 'Mobile Money dhaan Kaffali',
      noStationPayNote: 'Karaa ofii keessaniin yoo qabattan Mobile Money qofaan kaffaluun dirqama.',
      driverRegNote: 'Konkolaachistoonni Ogeessa Buufataatiin Waraqaa Eenyummaa Biyyaalessaan galmaa’u.',
      driverIndepNote: 'Odeeffannoo qofaaf: Safar konkolaachisaa kamiifuu imala hin ramadu.',
    },
  },
};
