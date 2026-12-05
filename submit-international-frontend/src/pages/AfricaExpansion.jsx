import { useEffect, useMemo, useState } from 'react';
import api from '../services/api';
import './AfricaExpansion.css';

export default function AfricaExpansion() {
  const [countries, setCountries] = useState([]);
  const [languages, setLanguages] = useState([]);
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState('ZA');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    Promise.all([api.get('/regions/countries'), api.get('/regions/languages')])
      .then(([countryResponse, languageResponse]) => {
        if (!active) return;
        setCountries(countryResponse.data.data || []);
        setLanguages(languageResponse.data.data || []);
      })
      .catch(() => { if (active) setError('The Africa catalogue could not be loaded. Please check the local application service.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const filtered = useMemo(() => countries.filter((country) =>
    country.name.toLowerCase().includes(query.toLowerCase()) || country.code.toLowerCase().includes(query.toLowerCase())
  ), [countries, query]);
  const activeCountry = countries.find((country) => country.code === selected);

  if (loading) return <section className="africa-page"><p>Loading jurisdiction catalogue…</p></section>;
  return (
    <section className="africa-page">
      <header className="africa-heading">
        <div><p className="africa-eyebrow">JURISDICTION MANAGEMENT</p><h1>Africa Expansion</h1><p>Country coverage and language foundations, added alongside the existing SubMIT workspace.</p></div>
        <div className="africa-count"><strong>{countries.length}</strong><span>African jurisdictions catalogued</span></div>
      </header>
      {error && <div className="africa-alert" role="alert">{error}</div>}
      <div className="africa-notice"><strong>Research-controlled release:</strong> country entries are catalogued, not represented as completed legal modules. New obligations will only be activated after primary-source verification and review. South African modules remain in place.</div>
      <div className="africa-grid">
        <section className="africa-card">
          <div className="africa-card-head"><h2>Jurisdictions</h2><span>{filtered.length} shown</span></div>
          <input aria-label="Search African countries" className="africa-search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search country or ISO code…" />
          <div className="africa-country-list">{filtered.map((country) => <button key={country.code} className={selected === country.code ? 'africa-country selected' : 'africa-country'} onClick={() => setSelected(country.code)}><span><strong>{country.name}</strong><small>{country.region} · {country.code}</small></span><span className={country.code === 'ZA' ? 'status status-baseline' : 'status'}>{country.code === 'ZA' ? 'SA baseline' : 'Research pending'}</span></button>)}</div>
        </section>
        <section className="africa-card africa-detail"><p className="africa-eyebrow">SELECTED JURISDICTION</p>{activeCountry ? <><h2>{activeCountry.name}</h2><p>{activeCountry.region} · ISO 3166-1 alpha-2: {activeCountry.code}</p><div className="africa-detail-row"><span>Coverage status</span><strong>{activeCountry.code === 'ZA' ? 'Existing South African baseline' : 'Research pending'}</strong></div><div className="africa-detail-row"><span>Legal content</span><strong>{activeCountry.code === 'ZA' ? 'Preserve existing modules; regression review required' : 'Not published'}</strong></div><div className="africa-detail-row"><span>Source standard</span><strong>Official primary sources required</strong></div><p className="africa-detail-note">No filing dates, tax rates, thresholds or penalties are inferred from this catalogue. Those belong in a separately verified country compliance pack.</p></> : <p>Select a jurisdiction to inspect its catalogue status.</p>}</section>
      </div>
      <section className="africa-card africa-languages"><div className="africa-card-head"><div><p className="africa-eyebrow">LANGUAGE FOUNDATION</p><h2>South African official & African spoken languages</h2></div><span>{languages.length} catalogued</span></div><div className="africa-language-grid">{languages.map((language) => <div className="africa-language" key={language.tag}><strong>{language.name}</strong><span>{language.tag} · {language.script}</span><small>{language.classification.replaceAll('-', ' ')}</small></div>)}</div><p className="africa-detail-note">The catalogue includes all 11 South African official languages, French, Portuguese and additional widely used African languages. Catalogue presence does not mean the interface or legal content has been translated. Legal translations require qualified human review.</p></section>
    </section>
  );
}
