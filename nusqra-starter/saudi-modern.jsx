import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowDownRight, BriefcaseBusiness, Car, CodeXml, Factory, GraduationCap,
  Grid2X2, Hammer, HardHat, HeartPulse, Megaphone, Monitor, PartyPopper,
  Search, ShieldCheck, Truck, UserRound, Users, Wallet, FileText, Zap
} from 'lucide-react';
import carPhoto from './assets/hero/car.jpg';
import housePhoto from './assets/hero/house.jpg';
import loadPhoto from './assets/hero/load.jpg';
import mark from './nusqra-symbol.svg';

const services = [
  ['business-services', 'Professional consulting', 'الاستشارات المهنية', Users],
  ['design-creative', 'Design and creative', 'التصميم والإبداع', Monitor],
  ['web-technology', 'Technology and software', 'التقنية وتطوير البرمجيات', CodeXml],
  ['marketing-sales', 'Digital marketing', 'التسويق الرقمي', Megaphone],
  ['writing-translation', 'Writing and translation', 'الكتابة والترجمة', FileText],
  ['finance-administration', 'Business and administration', 'الأعمال والإدارة', BriefcaseBusiness],
  ['construction-engineering', 'Engineering and construction', 'الهندسة والتشييد', HardHat],
  ['home-maintenance', 'Home maintenance', 'الصيانة المنزلية', Hammer],
  ['automotive-services', 'Automotive services', 'خدمات السيارات', Car],
  ['education-training', 'Education and training', 'التعليم والتدريب', GraduationCap],
  ['healthcare-wellness', 'Health and wellness', 'الصحة والعافية', HeartPulse],
  ['transport-logistics', 'Transport and logistics', 'النقل والخدمات اللوجستية', Truck],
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

export function SaudiHero({ isAr, onBrowse, onJoin }) {
  return <>
    <section className="fresh-hero">
      <HeroSlider isAr={isAr}/>
      <h1>{isAr ? 'ما الذي تحتاج إنجازه اليوم؟' : 'What do you need done today?'}</h1>
      <div className="fresh-roles">
        <button type="button" onClick={onBrowse}><Search size={26}/><strong>{isAr ? 'ابحث عن محترف' : 'Find a professional'}</strong><small>{isAr ? 'عندي عمل وأريد من ينجزه' : 'I have a job to get done'}</small></button>
        <button type="button" onClick={onJoin}><UserRound size={26}/><strong>{isAr ? 'كن محترفاً' : 'Become a professional'}</strong><small>{isAr ? 'أريد أن أعمل وأكسب' : 'I want to work and earn'}</small></button>
      </div>
    </section>
    <div className="saudi-benefits" aria-label={isAr ? 'مزايا نسقرا' : 'NUSQRA benefits'}>
      {[
        [ShieldCheck, 'Private conversations', 'محادثات خاصة', 'Discuss your project directly', 'ناقش تفاصيل مشروعك مباشرة'],
        [Users, 'Professional profiles', 'ملفات مهنية', 'Review experience and work samples', 'اطّلع على الخبرات ونماذج الأعمال'],
        [Zap, 'Clear proposals', 'عروض واضحة', 'Compare price and delivery time', 'قارن الأسعار ومدد التنفيذ'],
        [ArrowDownRight, 'Direct agreements', 'اتفاق مباشر', 'Choose terms that suit both sides', 'اتفق على الشروط مع الطرف الآخر'],
      ].map(([Icon, en, ar, descEn, descAr]) => <div key={en}>
        <Icon size={25} strokeWidth={1.6} aria-hidden="true"/>
        <span><strong>{isAr ? ar : en}</strong><small>{isAr ? descAr : descEn}</small></span>
      </div>)}
    </div>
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
  return <section className="saudi-banner">
    <div><h2>{isAr ? 'قدّم خدماتك على نسقرا' : 'Offer your services on NUSQRA'}</h2>
      <p>{isAr ? 'اعرض خبراتك وقدّم عروضاً على المشاريع التي تناسب مهاراتك.' : 'Show your experience and send proposals for projects that match your skills.'}</p></div>
    <button type="button" className="saudi-outline" onClick={onJoin}><UserRound size={19}/>{isAr ? 'سجّل كمحترف' : 'Join as a professional'}</button>
  </section>;
}
