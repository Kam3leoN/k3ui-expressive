/**
 * Typed CustomEvents for k3ui hosts.
 * Components emit `k3-*` events via K3Element.emit — listeners can use:
 * `el.addEventListener('k3-change', (e: K3ChangeEvent) => …)`.
 */

export interface K3ChangeDetail {
  [key: string]: unknown;
  value?: unknown;
  selected?: unknown;
  checked?: boolean;
  page?: number;
  indices?: number[];
}

export interface K3SortChangeDetail {
  column: number;
  direction: 'asc' | 'desc' | 'none';
}

export interface K3PageChangeDetail {
  page: number;
  pageSize: number;
}

export interface K3OpenCloseDetail {
  source?: string;
  open?: boolean;
}

export type K3ChangeEvent = CustomEvent<K3ChangeDetail>;
export type K3SortChangeEvent = CustomEvent<K3SortChangeDetail>;
export type K3PageChangeEvent = CustomEvent<K3PageChangeDetail>;
export type K3OpenEvent = CustomEvent<K3OpenCloseDetail>;
export type K3CloseEvent = CustomEvent<K3OpenCloseDetail>;

declare global {
  interface HTMLElementEventMap {
    'k3-change': K3ChangeEvent;
    'k3-click': CustomEvent<{ source?: string; selected?: boolean }>;
    'k3-input': CustomEvent<{ value?: string }>;
    'k3-clear': CustomEvent<Record<string, never>>;
    'k3-sort-change': K3SortChangeEvent;
    'k3-page-change': K3PageChangeEvent;
    'k3-open': K3OpenEvent;
    'k3-close': K3CloseEvent;
    'k3-select': CustomEvent<{ value?: string; item?: HTMLElement }>;
    'k3-select-start': CustomEvent<{ value?: string; item?: HTMLElement }>;
    'k3-reveal': CustomEvent<{ open?: boolean; side?: string }>;
    'k3-dismiss': CustomEvent<{ source?: string; item?: HTMLElement }>;
    'k3-expand': CustomEvent<{ expanded?: boolean; item?: HTMLElement }>;
    'k3-expand-start': CustomEvent<{ source?: string; item?: HTMLElement }>;
    'k3-collapse-start': CustomEvent<{ source?: string; item?: HTMLElement }>;
    'k3-expand-end': CustomEvent<{ source?: string; item?: HTMLElement }>;
    'k3-collapse-end': CustomEvent<{ source?: string; item?: HTMLElement }>;
  }
}

export {};
