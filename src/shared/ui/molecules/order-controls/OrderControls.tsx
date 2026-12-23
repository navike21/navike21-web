import { ArrowDownIcon, ArrowUpIcon, GripIcon } from '../../atoms/icon'
import { IconButton } from '../../atoms/icon-button'

type OrderControlsProps = {
  /** Names the item in the button labels, as in "Subir RK Power". */
  readonly title: string
  readonly isFirst: boolean
  readonly isLast: boolean
  readonly onMove: (offset: number) => void
}

/** Drag handle plus up and down buttons, so the order also works by keyboard. */
export const OrderControls = ({
  title,
  isFirst,
  isLast,
  onMove,
}: OrderControlsProps) => (
  <div className="flex items-center gap-1 text-content-tertiary">
    <GripIcon aria-hidden="true" className="cursor-grab" />
    <IconButton
      size="sm"
      label={`Subir ${title}`}
      disabled={isFirst}
      onClick={() => onMove(-1)}
    >
      <ArrowUpIcon width={14} height={14} />
    </IconButton>
    <IconButton
      size="sm"
      label={`Bajar ${title}`}
      disabled={isLast}
      onClick={() => onMove(1)}
    >
      <ArrowDownIcon width={14} height={14} />
    </IconButton>
  </div>
)
