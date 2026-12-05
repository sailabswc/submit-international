import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { useAuthStore } from '../stores/authStore';
import { getAfricaText, isRtlLocale, localeOptions } from '../i18n/africaLocales';
import './AfricaExpansion.css';

const DOMAIN_KEYS = [
  ['businessFormation','formation'],['tax','tax'],['payrollAndSocialSecurity','payroll'],
  ['employmentAndOhs','labour'],['dataProtectionAndCyber','privacy'],
  ['amlAndBeneficialOwnership','aml'],['accountingAuditAndRecords','accounting'],
  ['sectorCustomsEnvironment','sector'],['enforcementAndPenalties','enforcement'],
];
const humanize = (value) => String(value || '').replaceAll('-', ' ').replace(/([A-Z])/g, ' $1').replace(/^./, (c) => c.toUpperCase());
function lines(value) {
  if (value == null) return ['Not specified in the research profile.'];
  if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') return [String(value)];
  if (Array.isArray(value)) return value.flatMap(lines);
  return Object.entries(value).filter(([key]) => !['sourceUrls','sourceUrl','status'].includes(key)).flatMap(([key, item]) => {
    if (item == null || item === '') return [];
    if (typeof item === 'object') return [`${humanize(key)}: ${lines(item).join('; ')}`];
    return [`${humanize(key)}: ${item}`];
  });
}

export default function AfricaExpansion() {
  const user = useAuthStore((state) => state.user);
  const updatePreferences = useAuthStore((state) => state.updatePreferences);
  const [countries, setCountries] = useState([]);
  const [languages, setLanguages] = useState([]);
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState(user?.preferredCountryCode || 'ZA');
  const [locale, setLocale] = useState(user?.preferredLocale || 'en-ZA');
  const [runtime, setRuntime] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);
  const t = getAfricaText(locale);

  useEffect(() => {
    let active = true;
    Promise.all([api.get('/regions/countries'), api.get('/regions/languages')])
      .then(([countryResponse, languageResponse]) => {
        if (!active) return;
        setCountries(countryResponse.data.data || []);
        setLanguages(languageResponse.data.data || []);
      })
      .catch(() => { if (active) setError(t.error); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    let active = true;
    setRuntime(null);
    api.get(`/regions/runtime/${selected}`)
      .then(({ data }) => { if (active) setRuntime(data.data); })
      .catch(() => { if (active) setError(t.error); });
    return () => { active = false; };
  }, [selected]);

  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = isRtlLocale(locale) ? 'rtl' : 'ltr';
    return () => { document.documentElement.dir = 'ltr'; };
  }, [locale]);

  const filtered = useMemo(() => countries.filter((country) =>
    country.name.toLowerCase().includes(query.toLowerCase()) || country.code.toLowerCase().includes(query.toLowerCase())
  ), [countries, query]);
  const country = runtime?.catalogue || countries.find((item) => item.code === selected);
  const profile = runtime?.profile;
  const additionalLocales = languages.filter((item) => !localeOptions.some((option) => option.tag.split('-')[0] === item.tag)).map((item) => ({ tag: item.tag, name: item.name, script: item.script, translated: false }));
  const availableLocales = [...localeOptions, ...additionalLocales];
  const status = selected === 'ZA' ? t.baseline : profile ? t.draft : t.pending;

  const save = async () => {
    setSaving(true); setSaved(false); setError('');
    try {
      await updatePreferences(selected, locale);
      setSaved(true);
    } catch (e) {
      setError(e.response?.data?.message || 'Could not save preferences. Please retry.');
    } finally { setSaving(false); }
  };

  if (loading) return <section className="africa-page"><p>{t.loading}</p></section>;
  return (
    <section className="africa-page" lang={locale} dir={isRtlLocale(locale) ? 'rtl' : 'ltr'}>
      <header className="africa-heading">
        <div><p className="africa-eyebrow">{t.eyebrow}</p><h1>{t.title}</h1><p>{t.subtitle}</p></div>
        <div className="africa-count"><strong>{countries.length}</strong><span>{t.countries}</span></div>
      </header>
      {error && <div className="africa-alert" role="alert">{error}</div>}
      <div className="africa-notice"><strong>{t.notice}</strong> South Africa remains the unchanged baseline. Country selection controls the active jurisdiction context; it does not certify draft research as legal advice.</div>
      <div className="africa-grid">
        <section className="africa-card">
          <div className="africa-card-head"><h2>{t.countries}</h2><span>{filtered.length} shown</span></div>
          <input aria-label={t.search} className="africa-search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder={t.search} />
          <div className="africa-country-list">{filtered.map((item) => <button key={item.code} type="button" className={selected === item.code ? 'africa-country selected' : 'africa-country'} onClick={() => { setSelected(item.code); setSaved(false); }}><span><strong>{item.name}</strong><small>{item.region} · {item.code}</small></span><span className={item.code === 'ZA' ? 'status status-baseline' : 'status'}>{item.code === 'ZA' ? t.baseline : item.legalContentStatus?.includes('draft') ? t.draft : t.pending}</span></button>)}</div>
        </section>
        <section className="africa-card africa-detail">
          <p className="africa-eyebrow">{t.selected}</p>
          {country ? <>
            <h2>{country.name}</h2><p>{country.region} · ISO 3166-1 alpha-2: {country.code}</p>
            <div className="africa-detail-row"><span>{t.coverage}</span><strong>{status}</strong></div>
            <div className="africa-detail-row"><span>{t.legal}</span><strong>{profile ? humanize(profile.coverageStatus) : selected === 'ZA' ? t.baseline : t.none}</strong></div>
            <div className="africa-detail-row"><span>Runtime source</span><strong>{runtime?.source || 'Loading…'}</strong></div>
            {profile?.currency && <div className="africa-detail-row"><span>Currency</span><strong>{profile.currency}</strong></div>}
            <div className="africa-detail-row"><span>Research date</span><strong>{profile?.researchAsOf || 'Existing South African modules'}</strong></div>
            <p className="africa-detail-note">{runtime?.note || 'Select a jurisdiction to load its runtime profile.'}</p>
          </> : <p>{t.loading}</p>}
          <div className="africa-preferences">
            <h3>{t.languages}</h3>
            <label htmlFor="africa-locale">{t.translation}</label>
            <select id="africa-locale" value={locale} onChange={(e) => { setLocale(e.target.value); setSaved(false); }}>
              {localeOptions.map((item) => <option key={item.tag} value={item.tag}>{item.name}{item.translated ? '' : ' — English fallback'}</option>)}
              {additionalLocales.map((item) => <option key={item.tag} value={item.tag}>{item.name} — English fallback</option>)}
            </select>
            <p className="africa-detail-note">{localeOptions.find((item) => item.tag === locale)?.translated ? t.translated : t.fallback}</p>
            <button type="button" className="africa-save" disabled={saving} onClick={save}>{saving ? 'Saving…' : t.save}</button>
            {saved && <span className="africa-saved" role="status">{t.saved}</span>}
          </div>
        </section>
      </div>

      {profile && <section className="africa-card africa-domains">
        <div className="africa-card-head"><div><p className="africa-eyebrow">COUNTRY COMPLIANCE PROFILE</p><h2>{t.domains} · {country.name}</h2></div><span>AFRICA-00{profile.code === 'KM' || profile.code === 'CG' || profile.code === 'CD' || profile.code === 'DJ' || profile.code === 'EG' ? '3' : profile.code === 'BI' || profile.code === 'CV' || profile.code === 'CM' || profile.code === 'CF' || profile.code === 'TD' ? '2' : '1'}</span></div>
        <div className="africa-domain-grid">{DOMAIN_KEYS.map(([key,label]) => {
          const domain = profile[key];
          return <article className="africa-domain" key={key}><h3>{t[label]}</h3><span className="status">{humanize(domain?.status || 'research draft')}</span><ul>{lines(domain).slice(0,8).map((line,index) => <li key={index}>{line}</li>)}</ul></article>;
        })}</div>
        {profile.verificationIssues?.length > 0 && <div className="africa-issues"><h3>{t.issues}</h3><ul>{profile.verificationIssues.map((issue,index) => <li key={index}>{issue}</li>)}</ul></div>}
        {profile.sourceRegister?.length > 0 && <div className="africa-sources"><h3>{t.sources}</h3>{profile.sourceRegister.map((source,index) => <div className="africa-source" key={index}><strong>{source.instrument}</strong><span>{source.verification}</span>{source.sourceUrl && <a href={source.sourceUrl} target="_blank" rel="noreferrer">Open source</a>}</div>)}</div>}
        <p className="africa-detail-note">{t.legalNotice} Profile provenance: {profile.provenance?.artifact || 'Africa compliance research batches'}. Last verified: {profile.provenance?.verifiedAt || 'Not yet independently verified'}.</p>
      </section>}
      <section className="africa-card africa-languages">
        <div className="africa-card-head"><div><p className="africa-eyebrow">LANGUAGE FOUNDATION</p><h2>{t.languages}</h2></div><span>{availableLocales.length} available</span></div>
        <div className="africa-language-grid">{availableLocales.map((item) => <div className="africa-language" key={item.tag}><strong>{item.name}</strong><span>{item.tag} · {item.script}</span><small>{item.translated ? t.translated : t.fallback}</small></div>)}</div>
        <p className="africa-detail-note">{t.legalNotice}</p>
      </section>
      <p className="africa-back"><Link to="/settings">Settings</Link> · <Link to="/">Dashboard</Link></p>
    </section>
  );
}
