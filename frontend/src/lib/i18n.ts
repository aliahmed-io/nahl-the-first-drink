import type { Locale, ScenarioType } from "./types";

export interface CopyDictionary {
  brandName: string;
  brandSubtitle: string;
  nav: {
    twin: string;
    map: string;
    sites: string;
    hab: string;
    vision: string;
    audit: string;
  };
  controls: {
    siteLabel: string;
    scenarioLabel: string;
    seasonLabel: string;
    summer: string;
    winter: string;
    play: string;
    pause: string;
    nightMode: string;
    dayMode: string;
    langToggle: string;
  };
  scenarios: Record<ScenarioType, { label: string; desc: string }>;
  kpis: {
    pue: string;
    pueBaseline: string;
    roFeed: string;
    roCap: string;
    drinkingWater: string;
    peopleServed: string;
    elecSaved: string;
    waterSaved: string;
    violations: string;
  };
  stages: {
    intake: string;
    exchanger: string;
    datacenter: string;
    roPlant: string;
    city: string;
  };
}

export const DICTIONARY: Record<Locale, CopyDictionary> = {
  en: {
    brandName: "NAHL",
    brandSubtitle: "The First Drink — Red Sea AI Cooling & Desalination Twin",
    nav: {
      twin: "Live Twin",
      map: "KSA Satellite Map",
      sites: "Site & Bathymetry",
      hab: "Algal Bloom Intel",
      vision: "Vision 2030 & ROI",
      audit: "Judge Audit",
    },
    controls: {
      siteLabel: "Coastal Site",
      scenarioLabel: "Stress Scenario",
      seasonLabel: "Season",
      summer: "Summer",
      winter: "Winter",
      play: "Play 24h",
      pause: "Pause",
      nightMode: "Night Console",
      dayMode: "Daylight Mode",
      langToggle: "العربية",
    },
    scenarios: {
      normal: {
        label: "Nominal",
        desc: "21 °C deep intake, 8 K rise, 100% GPU cluster load.",
      },
      heatwave: {
        label: "Heatwave",
        desc: "Midday thermocline mixing pushes intake +4.2 °C; MPC blends cold bypass.",
      },
      hab_bloom: {
        label: "HAB Bloom",
        desc: "Peak Red Sea Chlorophyll-a bloom; MPC caps GPU checkpoints at 85%.",
      },
      ro_trip: {
        label: "RO Plant Trip",
        desc: "Unplanned RO shutdown 13:00–16:00; fail-safe bypass + 70% GPU cap.",
      },
    },
    kpis: {
      pue: "Modeled PUE",
      pueBaseline: "vs 1.50 Gulf chiller baseline",
      roFeed: "Peak RO Feed",
      roCap: "Hard cap 35.0 °C",
      drinkingWater: "Drinking Water",
      peopleServed: "people served / day",
      elecSaved: "Electricity Saved",
      waterSaved: "Water Not Evaporated",
      violations: "Thermal Violations",
    },
    stages: {
      intake: "Red Sea Deep Intake (200 m)",
      exchanger: "Titanium Heat Exchanger",
      datacenter: "100 MW AI Hall (32 °C Loop)",
      roPlant: "Reverse Osmosis Plant",
      city: "City Potable Supply",
    },
  },
  ar: {
    brandName: "نَهَل",
    brandSubtitle: "الشربة الأولى — التوأم الرقمي لتبريد الذكاء الاصطناعي وتحلية البحر الأحمر",
    nav: {
      twin: "التوأم المباشر",
      map: "خريطة المملكة",
      sites: "المواقع والأعماق",
      hab: "رصد المد الأحمر",
      vision: "رؤية ٢٠٣٠ والعائد",
      audit: "سجل التحكيم",
    },
    controls: {
      siteLabel: "الموقع الساحلي",
      scenarioLabel: "سيناريو الاختبار",
      seasonLabel: "الموسم",
      summer: "صيف",
      winter: "شتاء",
      play: "تشغيل ٢٤ ساعة",
      pause: "إيقاف",
      nightMode: "الوضع الليلي",
      dayMode: "الوضع النهاري",
      langToggle: "English",
    },
    scenarios: {
      normal: {
        label: "تشغيل طبيعي",
        desc: "سحب عميق ٢١ مئوية، ارتفاع ٨ كلفن، حمولة حوسبة ١٠٠٪.",
      },
      heatwave: {
        label: "موجة حر",
        desc: "اختلاط حراري يرفع حرارة السحب +٤٫٢ مئوية؛ المتحكم يخلط مياه باردة.",
      },
      hab_bloom: {
        label: "مد أحمر",
        desc: "ذروة الكلوروفيل؛ المتحكم يخفض استهلاك المعالجات إلى ٨٥٪.",
      },
      ro_trip: {
        label: "توقف المحطة",
        desc: "توقف طارئ للتحلية ١٣:٠٠–١٦:٠٠؛ تحويل للمصب وخفض المعالجات ٧٠٪.",
      },
    },
    kpis: {
      pue: "معامل كفاءة الطاقة",
      pueBaseline: "مقابل ١٫٥٠ للمبردات التقليدية",
      roFeed: "ذروة حرارة التغذية",
      roCap: "الحد الأقصى ٣٥٫٠ مئوية",
      drinkingWater: "مياه الشرب المنتجة",
      peopleServed: "مستفيد / يوم",
      elecSaved: "الكهرباء الموفرة",
      waterSaved: "المياه غير المتبخرة",
      violations: "تجاوزات حرارية",
    },
    stages: {
      intake: "سحب عميق من البحر الأحمر (٢٠٠ م)",
      exchanger: "مبادل حراري من التيتانيوم",
      datacenter: "مركز ذكاء اصطناعي ١٠٠ ميجاواط",
      roPlant: "محطة التناضح العكسي",
      city: "إمداد مياه الشرب للمدينة",
    },
  },
};
