import React from 'react';
import type { CharacterAsset } from '../assets/characterAssetRegistry';
import {
  CHARACTER_ASSET_COUNTS,
  CHARACTER_ASSET_REGISTRY,
  getCharacterAssetsByKind,
} from '../assets/characterAssetRegistry';

const founder = getCharacterAssetsByKind('founder');
const executive = getCharacterAssetsByKind('executive');
const livingAgents = getCharacterAssetsByKind('living-agent');
const posters = getCharacterAssetsByKind('group-poster');

const CharacterCard: React.FC<{
  asset: CharacterAsset;
  featured?: boolean;
}> = ({ asset, featured = false }) => (
  <article className="overflow-hidden rounded-xl border border-[#c8a24b]/35 bg-white dark:bg-[#0d1b31] shadow-sm">
    <div className={`relative bg-[#081121] ${featured ? 'aspect-[4/5]' : 'aspect-[4/5]'}`}>
      <img
        src={asset.src}
        alt={asset.name}
        loading="lazy"
        decoding="async"
        className="h-full w-full object-cover object-top"
      />
      <span className="absolute left-2 top-2 rounded-md border border-[#e5c97b]/50 bg-[#081121]/90 px-2 py-1 text-[9px] font-semibold tracking-wider text-[#e5c97b]">
        FINAL MASTER · LOCKED
      </span>
    </div>
    <div className="space-y-1 p-3">
      <h3 className="text-sm font-bold text-slate-900 dark:text-white">{asset.name}</h3>
      <p className="min-h-8 text-[11px] leading-relaxed text-slate-600 dark:text-slate-300">{asset.role}</p>
    </div>
  </article>
);

const Section: React.FC<{ title: string; subtitle: string; children: React.ReactNode }> = ({
  title,
  subtitle,
  children,
}) => (
  <section className="space-y-3">
    <div>
      <h3 className="text-base font-bold text-slate-900 dark:text-white">{title}</h3>
      <p className="text-xs text-slate-500 dark:text-slate-400">{subtitle}</p>
    </div>
    {children}
  </section>
);

export const CharacterGallery: React.FC = () => (
  <div className="space-y-8">
    <header className="rounded-2xl border border-[#c8a24b]/50 bg-[#081121] p-5 text-white sm:p-7">
      <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#e5c97b]">LYCEUM | IX · FABER LUDENS</p>
      <h2 className="mt-2 text-2xl font-bold sm:text-3xl">Character Gallery</h2>
      <p className="mt-2 max-w-2xl text-sm text-slate-300">
        Galeri aset karakter resmi yang terhubung langsung ke Character Asset Registry.
        Seluruh master visual ditampilkan sebagai aset terkunci dan tidak diedit oleh aplikasi.
      </p>
      <div className="mt-5 flex flex-wrap gap-2 text-[11px]">
        <span className="rounded-lg border border-[#c8a24b]/40 px-3 py-2 text-[#e5c97b]">Founder: {CHARACTER_ASSET_COUNTS.founder}</span>
        <span className="rounded-lg border border-[#c8a24b]/40 px-3 py-2 text-[#e5c97b]">Executive: {CHARACTER_ASSET_COUNTS.executive}</span>
        <span className="rounded-lg border border-[#c8a24b]/40 px-3 py-2 text-[#e5c97b]">Living Agents: {CHARACTER_ASSET_COUNTS.livingAgent}</span>
        <span className="rounded-lg border border-[#c8a24b]/40 px-3 py-2 text-[#e5c97b]">Total: {CHARACTER_ASSET_COUNTS.total} aset</span>
      </div>
    </header>

    <Section title="Founder" subtitle="Founder & Supreme Chairman">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {founder.map((asset) => <CharacterCard key={asset.id} asset={asset} featured />)}
      </div>
    </Section>

    <Section title="AINUN CORE" subtitle="CEO · Executive Core">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {executive.map((asset) => <CharacterCard key={asset.id} asset={asset} featured />)}
      </div>
    </Section>

    <Section title="Living Agents" subtitle="16 spesialis LYCEUM · setiap potret bersumber dari registry resmi">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
        {livingAgents.map((asset) => <CharacterCard key={asset.id} asset={asset} />)}
      </div>
    </Section>

    <Section title="Official Group Poster" subtitle="Aset poster grup resmi · dipisahkan dari potret individu">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {posters.map((asset) => (
          <article key={asset.id} className="overflow-hidden rounded-xl border border-[#c8a24b]/40 bg-[#081121]">
            <img src={asset.src} alt={asset.name} loading="lazy" decoding="async" className="w-full object-contain" />
            <div className="space-y-1 p-3 text-white">
              <h3 className="text-sm font-bold">{asset.name}</h3>
              <p className="text-xs text-slate-300">{asset.role} · FINAL MASTER LOCKED</p>
            </div>
          </article>
        ))}
      </div>
    </Section>
  </div>
);
