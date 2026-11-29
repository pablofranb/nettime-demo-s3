// Plantilla de gastos: los habituales se apuntan con un toque.
import { Plus, Trash2, Zap } from 'lucide-react'
import { useId, useState, type FormEvent } from 'react'
import { round2 } from '../lib/calc'
import { eur, parseAmount } from '../lib/format'
import { EXPENSE_CATEGORIES } from '../lib/types'
import { useStore } from '../store'
import { Button, Field, IconButton, cx, describedBy, inputCls } from './ui'

/** Fila de «Gastos rápidos»: un toque y queda apuntado con la fecha de hoy. */
export function QuickExpenses({ className }: { className?: string }) {
  const { data, addFromTemplate } = useStore()
  const list = data.templates
  return (
    <section aria-labelledby="rapidos" data-tour="quick" className={cx('rounded-2xl border border-line bg-white p-3 sm:p-4', className)}>
      <div className="mb-2.5 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <h2 id="rapidos" className="flex items-center gap-2 text-sm font-semibold text-ink">
          <Zap className="size-4 text-expense" aria-hidden /> Gastos rápidos
          <span className="font-normal text-ink-3">· un toque y apuntado hoy</span>
        </h2>
        <a href="#/impuestos" className="text-sm font-medium text-brand-700 hover:underline">Editar plantilla</a>
      </div>
      {list.length === 0 ? (
        <p className="text-sm text-ink-2">
          Tu plantilla está vacía. <a href="#/impuestos" className="font-medium text-brand-700 hover:underline">Crea tus gastos habituales</a> o marca «Guardar en mi plantilla» al añadir un gasto.
        </p>
      ) : (
        <ul className="flex flex-wrap gap-2">
          {list.map((t) => (
            <li key={t.id}>
              <button
                type="button"
                onClick={() => addFromTemplate(t.id)}
                aria-label={`Apuntar ${t.concept}, ${eur(t.amount)}, con fecha de hoy`}
                className="inline-flex h-11 items-center gap-2 rounded-full border border-line-strong/70 bg-canvas pr-4 pl-2 text-[15px] font-semibold text-ink transition-[border-color,transform,background-color] hover:border-ink/40 hover:bg-white active:scale-[0.97]"
              >
                <span className="grid size-7 place-items-center rounded-full bg-expense text-white"><Plus className="size-4" aria-hidden /></span>
                {t.concept}
                <span className="num font-medium text-ink-2">{eur(t.amount)}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

/** Lista editable de la plantilla (en «Hucha y ajustes»). */
export function TemplateManager() {
  const { data, saveTemplate, deleteTemplate, notify } = useStore()
  const uid = useId()
  const f = (n: string) => `${uid}-${n}`
  const [concept, setConcept] = useState('')
  const [category, setCategory] = useState<string>(EXPENSE_CATEGORIES[0])
  const [amount, setAmount] = useState('')
  const [errors, setErrors] = useState<Record<string, string | undefined>>({})

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const n = parseAmount(amount)
    const errs = {
      concept: concept.trim() === '' ? 'Ponle un nombre, por ejemplo «Café».' : concept.trim().length > 40 ? 'Máximo 40 caracteres.' : undefined,
      amount: n === null || n <= 0 ? 'Indica el importe habitual, por ejemplo 1,50.' : n > 100_000 ? 'El importe parece demasiado alto.' : undefined,
    }
    setErrors(errs)
    const first = Object.entries(errs).find(([, v]) => v)
    if (first) {
      document.getElementById(f(first[0]))?.focus()
      return
    }
    saveTemplate({ concept: concept.trim(), category, amount: round2(n!) })
    notify(`«${concept.trim()}» añadido a tu plantilla.`)
    setConcept('')
    setAmount('')
  }

  return (
    <div>
      {data.templates.length === 0 ? (
        <p className="mb-4 rounded-lg bg-canvas px-3 py-2 text-sm text-ink-2">Aún no tienes gastos en la plantilla.</p>
      ) : (
        <ul className="mb-4 divide-y divide-line rounded-xl border border-line">
          {data.templates.map((t) => (
            <li key={t.id} className="flex items-center gap-3 px-3 py-2.5">
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold text-ink">{t.concept}</p>
                <p className="text-xs text-ink-3">{t.category}</p>
              </div>
              <span className="num font-semibold text-ink">{eur(t.amount)}</span>
              <IconButton label={`Quitar ${t.concept} de la plantilla`} onClick={() => { deleteTemplate(t.id); notify(`«${t.concept}» quitado de la plantilla.`, 'info') }}>
                <Trash2 className="size-4" aria-hidden />
              </IconButton>
            </li>
          ))}
        </ul>
      )}

      <form onSubmit={submit} noValidate className="grid gap-3 sm:grid-cols-[1.4fr_1fr_0.8fr_auto] sm:items-start">
        <Field id={f('concept')} label="Gasto habitual" error={errors.concept}>
          <input id={f('concept')} value={concept} onChange={(e) => setConcept(e.target.value)} maxLength={40} placeholder="Ej.: Emisora" className={inputCls(errors.concept)} aria-invalid={!!errors.concept} aria-describedby={describedBy(f('concept'), errors.concept)} autoComplete="off" />
        </Field>
        <Field id={f('category')} label="Categoría">
          <select id={f('category')} value={category} onChange={(e) => setCategory(e.target.value)} className={inputCls()}>
            {EXPENSE_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </select>
        </Field>
        <Field id={f('amount')} label="Importe (€)" error={errors.amount}>
          <input id={f('amount')} inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0,00" className={cx(inputCls(errors.amount), 'num')} aria-invalid={!!errors.amount} aria-describedby={describedBy(f('amount'), errors.amount)} autoComplete="off" />
        </Field>
        <Button type="submit" variant="primary" className="sm:mt-6"><Plus className="size-4" aria-hidden /> Añadir</Button>
      </form>
    </div>
  )
}
