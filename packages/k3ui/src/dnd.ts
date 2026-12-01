/**
 * Standalone DnD entry ('k3ui/dnd') — sortable / draggable / droppable.
 * Not part of the lazy base; also loaded transitively by card-set, chip-set, list.
 */
export {
  dnd,
  attachSortable,
  attachDraggable,
  attachDroppable,
  getActiveDndPayload,
  type DndPayload,
  type SortableOptions,
  type SortableDetail,
  type SortableReorderDetail,
  type SortableController,
  type DraggableOptions,
  type DraggableController,
  type DroppableOptions,
  type DroppableDetail,
  type DroppableController,
} from './core/dnd.js';
