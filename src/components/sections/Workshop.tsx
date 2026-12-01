import { getTranslations } from 'next-intl/server';
import { projects } from '@/content/projects';
import { repo } from '@/lib/github';
import RunningHead from '@/components/ui/RunningHead';
import Plate from '@/components/ui/Plate';
import { StatusMark } from '@/components/ui/Evidence';
import CutPlan from '@/components/figures/CutPlan';

/** Counted in each repository at the time of writing; see docs/MAINTENANCE.md. */
const counts = { expensesTests: 19, catchTests: 13 };

async function EntryLinks({ slug }: { slug: string }) {
  const t = await getTranslations('workshop');
  const p = projects.find((x) => x.slug === slug)!;
  const r = repo(p.repo);
  return (
    <p className="mt-4 flex flex-wrap gap-x-5 gap-y-1 font-mono text-label uppercase">
      {r && (
        <a href={r.url} className="link" target="_blank" rel="noopener noreferrer">
          ↗ {t('code')}
        </a>
      )}
      {p.demo && (
        <a href={p.demo} className="link" target="_blank" rel="noopener noreferrer">
          ↗ {t('live')}
        </a>
      )}
      <StatusMark status={p.status} className="text-ink-3" />
    </p>
  );
}

function EntryHead({ id, no, title, kind }: { id: string; no: string; title: string; kind: string }) {
  return (
    <header className="flex items-baseline gap-3 border-t border-rule-strong pt-3">
      <span className="display tabular text-2xl text-signal">{no}</span>
      <div>
        <h3 id={id} className="display text-[1.7rem] leading-tight">{title}</h3>
        <p className="meta mt-1">{kind}</p>
      </div>
    </header>
  );
}

/**
 * The capture rule from the game server: three one-second ticks, each passing with
 * probability 0.8. Each bar is the chance the ball still holds after that tick.
 */
function CaptureOdds({ label, tick }: { label: string; tick: string }) {
  const odds = [0.8, 0.64, 0.512];
  return (
    <svg viewBox="0 0 128 72" className="h-auto w-40 shrink-0" role="img" aria-label={label}>
      {odds.map((p, i) => (
        <g key={i}>
          <text x={0} y={i * 22 + 13} fontSize="7" className="font-mono" fill="rgb(var(--ink) / 0.6)">
            {tick} {i + 1}
          </text>
          <rect x={30} y={i * 22 + 5} width={80} height={10} fill="rgb(var(--ink) / 0.14)" />
          <rect x={30} y={i * 22 + 5} width={80 * p} height={10} fill={i === 2 ? 'rgb(var(--signal-mark))' : 'rgb(var(--ink))'} />
          <text x={113} y={i * 22 + 13} fontSize="7" className="font-mono tabular" fill="rgb(var(--ink))">
            {p.toFixed(2)}
          </text>
        </g>
      ))}
    </svg>
  );
}

/** Entries 04–06. Short notes, each with its own small artefact, at different widths. */
export default async function Workshop() {
  const t = await getTranslations('workshop');
  const tp = await getTranslations('projects');

  return (
    <section id="workshop" aria-labelledby="workshop-title" className="scroll-mt-12">
      <div className="page">
        <RunningHead no="04–06" kicker={t('kicker')} />
        <h2 id="workshop-title" className="display mt-6 max-w-[24ch] text-[clamp(1.9rem,3.6vw,3rem)]">
          {t('title')}
        </h2>

        <div className="grid-journal mt-12 gap-y-14">
          <article className="col-span-4 md:col-span-5" aria-labelledby="entry-expenses">
            <div>
              <EntryHead id="entry-expenses" no="04" title={tp('expenses.title')} kind={tp('expenses.kind')} />
            </div>
            <p className="mt-5 text-[0.9375rem] leading-relaxed text-ink-2">{t('expenses.text')}</p>
            <p className="mt-5 border-y border-rule py-2 font-mono text-meta uppercase leading-relaxed text-ink">
              CSV / XLSX → parser → analytics → <span className="text-ink-3">[LLM summary, opt.]</span> → UI
            </p>
            <p className="meta mt-3">{t('expenses.facts', { tests: counts.expensesTests })}</p>
            <EntryLinks slug="expenses" />
          </article>

          <article className="col-span-4 md:col-span-7 md:pl-6" aria-labelledby="entry-cutting">
            <div>
              <EntryHead id="entry-cutting" no="05" title={tp('cutting.title')} kind={tp('cutting.kind')} />
            </div>
            <p className="mt-5 text-[0.9375rem] leading-relaxed text-ink-2">{t('cutting.text')}</p>
            <Plate
              fig="05.1"
              title={t('cutting.figTitle')}
              provenance="illustrative"
              caption={t('cutting.figCaption')}
              className="mt-6"
              source={{ href: 'https://github.com/AntonioLoLa/ProgramaCortes/blob/main/src/app/cutting/page.tsx', label: 'cutting/page.tsx' }}
            >
              <CutPlan barLabel={t('cutting.bar')} />
            </Plate>
            <p className="meta mt-3">{t('cutting.facts')}</p>
            <EntryLinks slug="cutting" />
          </article>

          <article className="col-span-4 md:col-span-12" aria-labelledby="entry-catch">
            <div className="grid gap-6 md:grid-cols-12">
              <div className="md:col-span-5">
                <EntryHead id="entry-catch" no="06" title={tp('catch.title')} kind={tp('catch.kind')} />
              </div>
              <div className="flex flex-col gap-6 sm:flex-row md:col-span-7">
                <CaptureOdds label={t('catch.figLabel')} tick={t('catch.tick')} />
                <div>
                  <p className="text-[0.9375rem] leading-relaxed text-ink-2">{t('catch.text')}</p>
                  <p className="meta mt-3">{t('catch.facts', { tests: counts.catchTests })}</p>
                  <EntryLinks slug="catch" />
                </div>
              </div>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
