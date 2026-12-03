import type { FormulaItem } from '@/components/FormulaItem/types';

/**
 * MachineCard props: only strings and numbers, no ids to look up.
 *
 * Layout: title / upper part / thin white line / lower part
 * Missing optional values show `-` (or nothing) in the view.
 * Items in the lower part are drawn with the FormulaItem component.
 */

/** One row of input or output in the upper part, shown as `紫晶礦(30/s)`. */
export interface MachineCardRateItem extends Omit<FormulaItem, 'amount'> {
  /** Items per second. */
  rate?: number
}

/** One recipe in the regular list, drawn as FormulaItems: inputs → outputs. */
export interface MachineCardRecipe {
  name: string
  inputs: FormulaItem[]
  outputs: FormulaItem[]
}

export type MachineCardType = 'regular' | 'take' | 'save'

export interface MachineCardProps {
  type: MachineCardType

  // ── title ──
  /** Shown as `已選取：{name}`. */
  name: string

  // ── upper part ──
  /** Machine image URL. If missing or it fails to load, show the purple/black missing-texture block. */
  image?: string
  /** 耗電量, in kW. */
  power?: number
  /** 目前配方. */
  recipeName?: string
  /** 輸入物品, one item per row. */
  inputs?: MachineCardRateItem[]
  /** 輸出物品, one item per row. */
  outputs?: MachineCardRateItem[]

  // ── lower part: regular ──
  /** Every recipe the machine can run. The one whose name equals `recipeName` is pinned to the top and highlighted. */
  recipes?: MachineCardRecipe[]

  // ── lower part: take ──
  /** Every item that can be taken. The search bar filters it by name inside the component. */
  items?: FormulaItem[]
  /** Name of the item being taken now. It is pinned to the top and highlighted. */
  selectedItem?: string

  // ── lower part: save ──
  /** Item being saved now. It is the only thing shown. */
  savingItem?: FormulaItem
}

export interface MachineCardEmits {
  /** regular: a recipe was clicked. Sends the recipe name. */
  (e: 'selectRecipe', recipeName: string): void
  /** take: an item was clicked. Sends the item name. */
  (e: 'selectItem', itemName: string): void
}
