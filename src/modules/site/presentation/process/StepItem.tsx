export type ProcessStep = { readonly title: string; readonly text: string }

/*
 * Without motion every step shows its text. With motion the section stays in
 * place while the steps light up one by one, and the motion marks the other
 * steps as idle (data-state="idle").
 */
export const StepItem = ({
  step,
  index,
}: {
  readonly step: ProcessStep
  readonly index: number
}) => (
  <li data-step="" className="group/step flex gap-6 py-6 short:py-3">
    <span
      aria-hidden="true"
      className="w-0.5 shrink-0 rounded-full bg-gradient-brand transition-colors duration-(--duration-slow) group-data-[state=idle]/step:bg-charcoal-900/12 group-data-[state=idle]/step:bg-none"
    />
    <div className="flex flex-col gap-2">
      <h3 className="flex items-baseline gap-4">
        <span className="font-mono text-label text-cyan-700 transition-colors group-data-[state=idle]/step:text-gray-600">
          {String(index + 1).padStart(2, '0')}
        </span>
        <span className="font-display text-h4 font-semibold text-content-on-light transition-colors group-data-[state=idle]/step:text-content-on-light/62">
          {step.title}
        </span>
      </h3>
      <div className="grid grid-rows-[1fr] transition-[grid-template-rows,opacity] duration-(--duration-slow) ease-out-soft group-data-[state=idle]/step:grid-rows-[0fr] group-data-[state=idle]/step:opacity-0 in-data-[panels=on]:hidden">
        <p className="overflow-hidden text-body text-gray-600">{step.text}</p>
      </div>
    </div>
  </li>
)
