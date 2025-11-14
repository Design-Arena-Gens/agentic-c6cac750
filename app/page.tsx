"use client";

import { useEffect, useMemo, useState } from 'react';
import type { AgentInput, GeneratedPack, Platform } from '@/lib/generator';
import { decodeState, encodeState, generatePack, packToText } from '@/lib/generator';

const ALL_PLATFORMS: Platform[] = ['Facebook', 'Instagram', 'Google Ads', 'TikTok', 'LinkedIn'];

const DEFAULT_INPUT: AgentInput = {
  companyName: 'Zielony Warsztat',
  location: 'Warszawa',
  products: ['zestawy wypoczynkowe', 'sto?y ogrodowe', '?awki'],
  materials: ['d?b', 'modrzew', 'kompozyt'],
  styles: ['nowoczesny', 'skandynawski'],
  uniqueSellingPoints: ['na wymiar', 'ekologiczne wyko?czenia', 'monta? i serwis'],
  audience: 'w?a?ciciele dom?w z ogrodem, restauracje z ogr?dkami',
  tone: 'ciep?y',
  season: 'wiosna-lato',
  promotion: 'Darmowa wycena i projekt 3D',
  platforms: ['Facebook', 'Instagram', 'Google Ads'],
  budgetPln: 6000,
  website: 'https://przyklad.pl',
  ctaPreference: ''
};

export default function Page() {
  const [input, setInput] = useState<AgentInput>(DEFAULT_INPUT);
  const [pack, setPack] = useState<GeneratedPack | null>(null);
  const [activeTab, setActiveTab] = useState<Platform>('Facebook');
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);

  // Load from permalink if present
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const hash = window.location.hash.replace(/^#/, '');
    if (hash) {
      const state = decodeState<AgentInput>(hash);
      if (state) {
        setInput(state);
      }
    } else {
      // localStorage fallback
      const raw = localStorage.getItem('agent-input');
      if (raw) {
        try { setInput(JSON.parse(raw)); } catch {}
      }
    }
  }, []);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('agent-input', JSON.stringify(input));
    }
  }, [input]);

  const permalink = useMemo(() => {
    const enc = encodeState(input);
    return `https://agentic-c6cac750.vercel.app#${enc}`;
  }, [input]);

  function onListChange(value: string): string[] {
    return value.split('\n').map(s => s.trim()).filter(Boolean);
  }

  async function onGenerate() {
    setBusy(true);
    try {
      const result = generatePack(input);
      setPack(result);
      setActiveTab(input.platforms[0] || 'Facebook');
    } finally {
      setBusy(false);
    }
  }

  async function copyAll() {
    if (!pack) return;
    await navigator.clipboard.writeText(packToText(pack));
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  function download(name: string, content: string) {
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    a.click();
    URL.revokeObjectURL(url);
  }

  function exportJSON() {
    if (!pack) return;
    download('pakiet-reklamowy.json', JSON.stringify({ input, pack }, null, 2));
  }

  function exportTXT() {
    if (!pack) return;
    download('pakiet-reklamowy.txt', packToText(pack));
  }

  const platformOutput = pack?.platforms[activeTab];

  return (
    <div className="container">
      <header className="header">
        <div className="brand">
          <div className="logo" />
          <div>
            <div className="h1">Agent reklamy ? Stolarka mebli ogrodowych</div>
            <div className="subtle">Generuj copy, nag??wki, hashtagi, s?owa kluczowe i briefy graficzne</div>
          </div>
        </div>
        <div className="subtle">PL ? v1.0</div>
      </header>

      <div className="grid">
        <section className="card">
          <h2>Ustawienia kampanii</h2>
          <div className="row">
            <div>
              <label>Nazwa firmy</label>
              <input type="text" value={input.companyName} onChange={e => setInput({ ...input, companyName: e.target.value })} />
            </div>
            <div>
              <label>Lokalizacja</label>
              <input type="text" value={input.location} onChange={e => setInput({ ...input, location: e.target.value })} />
            </div>
          </div>

          <div className="row">
            <div>
              <label>Strona WWW (opcjonalnie)</label>
              <input type="text" value={input.website || ''} onChange={e => setInput({ ...input, website: e.target.value })} />
            </div>
            <div>
              <label>Preferowane CTA (opcjonalnie)</label>
              <input type="text" value={input.ctaPreference || ''} onChange={e => setInput({ ...input, ctaPreference: e.target.value })} />
            </div>
          </div>

          <div className="row">
            <div>
              <label>Produkty (po 1 na lini?)</label>
              <textarea value={input.products.join('\n')} onChange={e => setInput({ ...input, products: onListChange(e.target.value) })} />
            </div>
            <div>
              <label>Materia?y (po 1 na lini?)</label>
              <textarea value={input.materials.join('\n')} onChange={e => setInput({ ...input, materials: onListChange(e.target.value) })} />
            </div>
          </div>

          <div className="row">
            <div>
              <label>Style (po 1 na lini?)</label>
              <textarea value={input.styles.join('\n')} onChange={e => setInput({ ...input, styles: onListChange(e.target.value) })} />
            </div>
            <div>
              <label>Unikalne przewagi (po 1 na lini?)</label>
              <textarea value={input.uniqueSellingPoints.join('\n')} onChange={e => setInput({ ...input, uniqueSellingPoints: onListChange(e.target.value) })} />
            </div>
          </div>

          <div className="row">
            <div>
              <label>Grupa docelowa</label>
              <input type="text" value={input.audience} onChange={e => setInput({ ...input, audience: e.target.value })} />
            </div>
            <div>
              <label>Ton komunikacji</label>
              <select value={input.tone} onChange={e => setInput({ ...input, tone: e.target.value as any })}>
                <option value="profesjonalny">profesjonalny</option>
                <option value="ciep?y">ciep?y</option>
                <option value="humorystyczny">humorystyczny</option>
                <option value="premium">premium</option>
                <option value="dynamiczny">dynamiczny</option>
              </select>
            </div>
          </div>

          <div className="row">
            <div>
              <label>Sezon</label>
              <input type="text" value={input.season} onChange={e => setInput({ ...input, season: e.target.value })} />
            </div>
            <div>
              <label>Promocja</label>
              <input type="text" value={input.promotion} onChange={e => setInput({ ...input, promotion: e.target.value })} />
            </div>
          </div>

          <div className="row">
            <div>
              <label>Bud?et (PLN / mies.)</label>
              <input type="number" min={0} value={input.budgetPln} onChange={e => setInput({ ...input, budgetPln: Number(e.target.value) || 0 })} />
            </div>
            <div>
              <label>Platformy</label>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {ALL_PLATFORMS.map(p => {
                  const active = input.platforms.includes(p);
                  return (
                    <button key={p} className={`tab ${active ? 'active' : ''}`} onClick={() => {
                      setInput(prev => ({
                        ...prev,
                        platforms: active ? prev.platforms.filter(x => x !== p) : Array.from(new Set([...prev.platforms, p]))
                      }));
                    }}>{p}</button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="actions" style={{ marginTop: 10 }}>
            <button className="button primary" onClick={onGenerate} disabled={busy}>{busy ? 'Generuj??' : 'Generuj pakiet'}</button>
            <a className="button ghost" href={permalink} target="_blank" rel="noreferrer">Udost?pnij ustawienia</a>
            <span className="subtle">Szybki zapis: <span className="kbd">Ctrl/?+S</span> (kopiuj tekst)</span>
          </div>
        </section>

        <section className="card">
          <h2>Wynik</h2>
          {!pack && (
            <div className="subtle">Wype?nij pola po lewej i kliknij ?Generuj pakiet?.</div>
          )}
          {pack && (
            <div className="output">
              <div className="subtle">{pack.summary}</div>
              <div className="output-block">
                <h3>Plan bud?etu</h3>
                <pre>{pack.budgetPlan}</pre>
              </div>

              <div className="tabs">
                {input.platforms.map(p => (
                  <button key={p} className={`tab ${activeTab === p ? 'active' : ''}`} onClick={() => setActiveTab(p)}>{p}</button>
                ))}
              </div>

              {platformOutput && (
                <div className="output-block">
                  <h3>{activeTab}</h3>
                  <pre><strong>Tekst:</strong> {platformOutput.primaryText}</pre>
                  {platformOutput.shortText && <pre><strong>Kr?tszy:</strong> {platformOutput.shortText}</pre>}
                  <pre><strong>Nag??wki:</strong> {(platformOutput.headlineVariants || []).join(' | ')}</pre>
                  <pre><strong>Opis:</strong> {platformOutput.description}</pre>
                  <pre><strong>CTA:</strong> {platformOutput.cta}</pre>
                  {platformOutput.hashtags && <pre><strong>Hashtagi:</strong> {(platformOutput.hashtags || []).join(' ')}</pre>}
                  {platformOutput.keywords && <pre><strong>S?owa kluczowe:</strong> {(platformOutput.keywords || []).join(', ')}</pre>}
                  {platformOutput.adGroups && (
                    <pre>
<strong>Grupy reklam:</strong>
{platformOutput.adGroups.map(g => `? ${g.name}: ${g.keywords.join(', ')}`).join('\n')}
                    </pre>
                  )}
                  {platformOutput.extensions && <pre><strong>Rozszerzenia:</strong> {platformOutput.extensions.join(' | ')}</pre>}
                </div>
              )}

              <div className="output-block">
                <h3>Briefy graficzne (prompty)</h3>
                <pre>{pack.imagePrompts.map((p, i) => `${i + 1}. ${p}`).join('\n')}</pre>
              </div>

              <div className="actions">
                <button className="button secondary" onClick={copyAll}>{copied ? 'Skopiowano!' : 'Kopiuj ca?o??'}</button>
                <button className="button ghost" onClick={exportTXT}>Eksport TXT</button>
                <button className="button ghost" onClick={exportJSON}>Eksport JSON</button>
              </div>
            </div>
          )}
        </section>
      </div>

      <footer className="footer">
        Podpowied?: dodaj swoje realizacje i materia?y, aby prompty by?y bardziej trafne.
      </footer>
    </div>
  );
}
