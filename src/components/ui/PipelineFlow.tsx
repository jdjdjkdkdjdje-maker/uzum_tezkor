import { Card } from './Card';
import clsx from 'clsx';

interface Stage {
  key: string;
  label: string;
  count: number;
}

/**
 * Dashboard'ning "imzo" elementi: buyurtmalarning bosqichma-bosqich
 * oqimini (created → preparing → on the way → delivered) gorizontal
 * konveyer sifatida ko'rsatadi. Bu yetkazib berish biznesining haqiqiy
 * ketma-ket jarayonini aks ettiradi — shuning uchun raqamlash mazmunli.
 */
export function PipelineFlow({ stages }: { stages: Stage[] }) {
  const max = Math.max(...stages.map((s) => s.count), 1);

  return (
    <Card className="p-6">
      <div className="flex items-center justify-between mb-5">
        <h3 className="font-display font-semibold text-ink text-lg">Buyurtmalar oqimi</h3>
        <span className="text-xs text-slate-muted font-body">Jonli holat</span>
      </div>

      <div className="flex items-stretch">
        {stages.map((stage, i) => (
          <div key={stage.key} className="flex-1 flex items-center">
            <div className="flex-1 flex flex-col items-center gap-3">
              <div className="relative flex items-center justify-center">
                {stage.count > 0 && (
                  <span className="absolute h-3 w-3 rounded-full bg-mango animate-pulseDot" />
                )}
                <span
                  className={clsx(
                    'relative h-3 w-3 rounded-full',
                    stage.count > 0 ? 'bg-mango' : 'bg-slate-line',
                  )}
                />
              </div>
              <div className="text-center">
                <p className="font-display font-semibold text-2xl text-ink tabular-nums">
                  {stage.count}
                </p>
                <p className="text-xs text-slate-muted font-body mt-0.5">{stage.label}</p>
              </div>
              <div className="w-full h-1.5 rounded-full bg-slate-100 overflow-hidden">
                <div
                  className="h-full bg-mango/70 rounded-full transition-all"
                  style={{ width: `${Math.max((stage.count / max) * 100, 4)}%` }}
                />
              </div>
            </div>
            {i < stages.length - 1 && (
              <div className="w-8 h-px bg-slate-line mx-1 shrink-0 self-start mt-[6px]" />
            )}
          </div>
        ))}
      </div>
    </Card>
  );
}
