import React, { useEffect, useRef, useState } from 'react';
import {
  BadgeCheck, Building2, BriefcaseBusiness, Car, ClipboardList, CodeXml, Droplets, Factory, GraduationCap,
  Grid2X2, Hammer, Handshake, HardHat, HeartPulse, IdCard, Megaphone, MessageCircle, Monitor, PaintRoller, PartyPopper,
  Search, Share2, ShieldCheck, Snowflake, Star, Truck, UserRound, Users, Wallet, Wrench, FileText, Zap
} from 'lucide-react';
import carPhoto from './assets/hero/car.jpg';
import housePhoto from './assets/hero/house.jpg';
import loadPhoto from './assets/hero/load.jpg';
import mark from './nusqra-symbol.svg';

const services = [
  // Everyday local trades come first: they are what people in Saudi Arabia search for most.
  ['home-maintenance', 'Home maintenance', 'الصيانة المنزلية', Hammer],
  ['automotive-services', 'Automotive services', 'خدمات السيارات', Car],
  ['construction-engineering', 'Engineering and construction', 'الهندسة والتشييد', HardHat],
  ['transport-logistics', 'Transport and logistics', 'النقل والخدمات اللوجستية', Truck],
  ['business-services', 'Professional consulting', 'الاستشارات المهنية', Users],
  ['design-creative', 'Design and creative', 'التصميم والإبداع', Monitor],
  ['web-technology', 'Technology and software', 'التقنية وتطوير البرمجيات', CodeXml],
  ['marketing-sales', 'Digital marketing', 'التسويق الرقمي', Megaphone],
  ['writing-translation', 'Writing and translation', 'الكتابة والترجمة', FileText],
  ['finance-administration', 'Business and administration', 'الأعمال والإدارة', BriefcaseBusiness],
  ['education-training', 'Education and training', 'التعليم والتدريب', GraduationCap],
  ['healthcare-wellness', 'Health and wellness', 'الصحة والعافية', HeartPulse],
  ['hospitality-events', 'Hospitality and events', 'الضيافة والفعاليات', PartyPopper],
  ['hr-recruitment', 'HR and recruitment', 'الموارد البشرية والتوظيف', UserRound],
  ['industrial-manufacturing', 'Industry and manufacturing', 'الصناعة والتصنيع', Factory],
  ['investors-opportunities', 'Investor opportunities', 'فرص المستثمرين', Wallet],
];

export function ServiceIcon({ slug, size = 25 }) {
  const Icon = services.find(service => service[0] === slug)?.[3] || Grid2X2;
  return <Icon size={size} strokeWidth={1.6} aria-hidden="true" />;
}

export function Wordmark() {
  return <span className="saudi-wordmark">
    <img src={mark} alt="" width="38" height="38"/>
    <strong lang="en" dir="ltr">nusqra</strong>
  </span>;
}

const slides = [
  [carPhoto, 'Car broke down?', 'سيارتك تعطلت؟', 'Find a mechanic', 'ابحث عن ميكانيكي'],
  [housePhoto, 'Building a house?', 'تبني بيتك؟', 'Get offers from builders', 'استقبل عروض المقاولين'],
  [loadPhoto, 'Heavy load?', 'حمولة ثقيلة؟', 'Loading and unloading crews', 'عمال تحميل وتنزيل'],
];

function HeroSlider({ isAr }) {
  const [index, setIndex] = useState(0);
  const touch = useRef(null);
  const go = step => setIndex(i => (i + step + slides.length) % slides.length);
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const timer = setTimeout(() => go(1), 4000);
    return () => clearTimeout(timer);
  }, [index]);
  return <div className="fresh-slider" dir="ltr"
    onTouchStart={e => { touch.current = e.touches[0].clientX; }}
    onTouchEnd={e => { const d = e.changedTouches[0].clientX - touch.current; if (Math.abs(d) > 40) go(d < 0 ? 1 : -1); }}>
    <div className="fresh-track" style={{ transform: `translateX(-${index * 100}%)` }}>
      {slides.map(([photo, en, ar, subEn, subAr]) => <figure key={en}>
        <img src={photo} alt=""/>
        <figcaption dir={isAr ? 'rtl' : 'ltr'}><strong>{isAr ? ar : en}</strong><span>{isAr ? subAr : subEn}</span></figcaption>
      </figure>)}
    </div>
    <div className="fresh-dots">{slides.map((slide, i) => <button type="button" key={slide[1]} aria-label={`${i + 1}`} aria-current={i === index} onClick={() => setIndex(i)}/>)}</div>
  </div>;
}

// One-tap jobs people need every day. Each opens its service category.
const quickJobs = [
  ['automotive-services', Wrench, 'Car repair', 'إصلاح سيارة'],
  ['automotive-services', Car, 'Car electrics', 'كهرباء سيارات'],
  ['home-maintenance', Snowflake, 'AC repair', 'صيانة مكيفات'],
  ['home-maintenance', Zap, 'Electrician', 'كهربائي'],
  ['home-maintenance', Droplets, 'Plumber', 'سبّاك'],
  ['home-maintenance', PaintRoller, 'Painting', 'دهانات'],
  ['construction-engineering', HardHat, 'Building work', 'مقاولات وبناء'],
  ['transport-logistics', Truck, 'Loading crew', 'عمال تحميل وتنزيل'],
];

function JobPicker({ isAr, onSelect, onBrowse }) {
  const [text, setText] = useState('');
  const q = text.trim().toLowerCase();
  const shown = q ? quickJobs.filter(([, , en, ar]) => en.toLowerCase().includes(q) || ar.includes(text.trim())) : quickJobs;
  const pick = slug => (onSelect ? onSelect(slug) : onBrowse());
  return <div className="market-picker">
    <form role="search" onSubmit={e => { e.preventDefault(); shown.length ? pick(shown[0][0]) : onBrowse(); }}>
      <label className="market-search">
        <Search size={22} aria-hidden="true"/>
        <input type="search" value={text} onChange={e => setText(e.target.value)}
          placeholder={isAr ? 'مثال: مكيف، سباك، دهان…' : 'e.g. AC, plumber, painter…'}
          aria-label={isAr ? 'ابحث عن خدمة' : 'Search for a service'}/>
      </label>
      <button type="submit" className="market-go">{isAr ? 'ابحث' : 'Search'}</button>
    </form>
    <div className="market-chips">
      {shown.map(([slug, Icon, en, ar]) => <button type="button" key={en} onClick={() => pick(slug)}>
        <Icon size={20} strokeWidth={1.8} aria-hidden="true"/><span>{isAr ? ar : en}</span>
      </button>)}
      {!shown.length && <button type="button" onClick={onBrowse}><Grid2X2 size={20} aria-hidden="true"/><span>{isAr ? 'كل الخدمات' : 'All services'}</span></button>}
    </div>
  </div>;
}

function HowItWorks({ isAr }) {
  const steps = [
    [ClipboardList, 'Describe the job', 'اشرح ما تحتاجه', 'Car, house, or a heavy load: say what needs doing.', 'سيارة أو بيت أو حمولة: اكتب ما تريد إنجازه.'],
    [Users, 'Compare quotes', 'قارن العروض', 'Professionals send a price and a time before you agree.', 'يرسل المحترفون السعر والمدة قبل أن تتفق.'],
    [Handshake, 'Agree and pay them directly', 'اتفق وادفع له مباشرة', 'Cash, mada, Apple Pay, STC Pay or transfer, as you both agree.', 'نقداً أو مدى أو Apple Pay أو STC Pay أو تحويل، حسب اتفاقكما.'],
  ];
  return <section className="market-steps" aria-labelledby="market-steps-title">
    <h2 id="market-steps-title">{isAr ? 'كيف تعمل نسقرا' : 'How NUSQRA works'}</h2>
    <ol>{steps.map(([Icon, en, ar, dEn, dAr], i) => <li key={en}>
      <span className="market-step-icon"><Icon size={24} strokeWidth={1.7} aria-hidden="true"/><b>{i + 1}</b></span>
      <span><strong>{isAr ? ar : en}</strong><small>{isAr ? dAr : dEn}</small></span>
    </li>)}</ol>
    <p className="market-note">{isAr ? 'نسقرا لا تستلم أي مبالغ. الدفع يتم بينك وبين المحترف.' : 'NUSQRA never takes your money. You pay the professional directly.'}</p>
  </section>;
}

function TrustRow({ isAr }) {
  const items = [
    [BadgeCheck, 'Verified badges', 'شارات التوثيق', 'See who has checked documents and certificates.', 'اعرف من وثّق مستنداته وشهاداته.'],
    [Star, 'Reviews from real jobs', 'تقييمات من أعمال حقيقية', 'Only customers who finished a job with the professional can review.', 'لا يقيّم إلا العميل الذي أنهى عملاً مع المحترف.'],
    [Wallet, 'Price before the visit', 'السعر قبل الزيارة', 'Every quote shows the price and how long it takes.', 'كل عرض يوضح السعر ومدة التنفيذ.'],
    [MessageCircle, 'Private chat', 'محادثة خاصة', 'Agree on the details before anyone comes over.', 'اتفق على التفاصيل قبل حضور أي أحد.'],
  ];
  return <section className="market-trust" aria-label={isAr ? 'لماذا تثق بنسقرا' : 'Why you can trust NUSQRA'}>
    {items.map(([Icon, en, ar, dEn, dAr]) => <div key={en}>
      <Icon size={24} strokeWidth={1.7} aria-hidden="true"/>
      <span><strong>{isAr ? ar : en}</strong><small>{isAr ? dAr : dEn}</small></span>
    </div>)}
  </section>;
}

function ShareButton({ isAr }) {
  const share = () => {
    const url = window.location.origin;
    const text = isAr ? `نسقرا: اعثر على محترف قريب منك ${url}` : `NUSQRA: find a professional near you ${url}`;
    if (navigator.share) navigator.share({ title: 'NUSQRA', text, url }).catch(() => {});
    else window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
  };
  return <button type="button" className="market-share" onClick={share}>
    <Share2 size={19} aria-hidden="true"/>{isAr ? 'شارك نسقرا على واتساب' : 'Share NUSQRA on WhatsApp'}
  </button>;
}

export function SaudiHero({ isAr, onBrowse, onJoin, onSelect }) {
  return <>
    <section className="fresh-hero">
      <HeroSlider isAr={isAr}/>
      <h1>{isAr ? 'ما الذي تحتاج إنجازه اليوم؟' : 'What do you need done today?'}</h1>
      <JobPicker isAr={isAr} onSelect={onSelect} onBrowse={onBrowse}/>
      <div className="fresh-roles">
        <button type="button" onClick={onBrowse}><Search size={26}/><strong>{isAr ? 'ابحث عن محترف' : 'Find a professional'}</strong><small>{isAr ? 'عندي عمل وأريد من ينجزه' : 'I have a job to get done'}</small></button>
        <button type="button" onClick={onJoin}><UserRound size={26}/><strong>{isAr ? 'كن محترفاً' : 'Become a professional'}</strong><small>{isAr ? 'أريد أن أعمل وأكسب' : 'I want to work and earn'}</small></button>
      </div>
    </section>
    <HowItWorks isAr={isAr}/>
    <TrustRow isAr={isAr}/>
    <div className="market-share-row"><ShareButton isAr={isAr}/></div>
  </>;
}

export function ServicesGrid({ isAr, categories, directory, query = '', setQuery, onBrowse, onSelect }) {
  const search = query.trim().toLowerCase();
  const entries = directory
    ? (categories.length ? categories.map(c => [c.slug, c.name_en, c.name_ar, c.description_en, c.description_ar]) : services.map(([slug, en, ar]) => [slug, en, ar]))
    : services.slice(0, 7);
  const shown = entries.filter(entry => !directory || entry.filter(Boolean).join(' ').toLowerCase().includes(search));
  return <section className={directory ? 'saudi-services directory' : 'saudi-services'} id="entry-categories">
    {directory ? <h1>{isAr ? 'استكشف الخدمات' : 'Explore services'}</h1> : <h2>{isAr ? 'استكشف الخدمات' : 'Explore services'}</h2>}
    {directory && <label className="saudi-search"><Search size={20} aria-hidden="true"/><input type="search" value={query} onChange={e => setQuery(e.target.value)} placeholder={isAr ? 'ابحث عن تصنيف' : 'Search categories'} aria-label={isAr ? 'ابحث عن تصنيف' : 'Search categories'}/></label>}
    <div className="saudi-service-grid">
      {shown.map(([slug, en, ar, descEn, descAr]) => <button className="saudi-service" type="button" key={slug} onClick={() => onSelect(slug)}>
        <ServiceIcon slug={slug}/><strong>{isAr ? ar : en}</strong>
        {directory && (isAr ? descAr : descEn) && <small>{isAr ? descAr : descEn}</small>}
      </button>)}
      {!directory && <button className="saudi-service" type="button" onClick={onBrowse}>
        <Grid2X2 size={25} strokeWidth={1.6}/><strong>{isAr ? 'المزيد من الخدمات' : 'All services'}</strong>
      </button>}
    </div>
    {directory && !shown.length && <p role="status">{isAr ? 'لا توجد تصنيفات مطابقة.' : 'No matching categories.'}</p>}
  </section>;
}

export function ProfessionalBanner({ isAr, onJoin }) {
  const paths = [
    [IdCard, 'As an individual', 'كفرد', 'For Saudi freelancers with a freelance document (وثيقة العمل الحر).', 'للمستقلين السعوديين الذين لديهم وثيقة العمل الحر.'],
    [Building2, 'As a workshop or company', 'كورشة أو شركة', 'For businesses with a commercial registration. Add your technicians to your team.', 'للمنشآت التي لديها سجل تجاري. أضف فنييك إلى فريقك.'],
  ];
  return <section className="saudi-banner market-join">
    <div><h2>{isAr ? 'قدّم خدماتك على نسقرا' : 'Offer your services on NUSQRA'}</h2>
      <p>{isAr ? 'استقبل طلبات من عملاء قريبين منك وقدّم عرضك بالسعر والمدة.' : 'Get requests from customers near you and send your price and time.'}</p></div>
    <div className="market-paths">
      {paths.map(([Icon, en, ar, dEn, dAr]) => <button type="button" key={en} onClick={onJoin}>
        <Icon size={24} strokeWidth={1.7} aria-hidden="true"/>
        <span><strong>{isAr ? ar : en}</strong><small>{isAr ? dAr : dEn}</small></span>
      </button>)}
    </div>
    <p className="market-fine"><ShieldCheck size={16} aria-hidden="true"/>{isAr ? 'التوثيق يظهر في ملفك بعد مراجعة مستنداتك.' : 'Your verified badge appears after we review your documents.'}</p>
  </section>;
}
