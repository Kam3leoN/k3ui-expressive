import { createComponent } from '@lit/react';
import React from 'react';

/** Requires `import '@kam3leon/k3ui'` (or lazy / per-component) before first render so tags are defined. */
function elementClass(tag: string): CustomElementConstructor {
  const ctor = customElements.get(tag);
  if (!ctor) {
    throw new Error(
      `[k3ui-react] <${tag}> is not registered — import k3ui (and await K3UI.init) before rendering.`,
    );
  }
  return ctor;
}

type LitReactComponent = ReturnType<typeof createComponent>;

function lazyLitComponent(
  tag: string,
  events?: Record<string, string>,
): React.ForwardRefExoticComponent<Record<string, unknown>> {
  let cached: LitReactComponent | null = null;
  const Forwarded = React.forwardRef<HTMLElement, Record<string, unknown>>(function K3LazyLit(
    props,
    ref,
  ) {
    cached ??= createComponent({
      tagName: tag,
      elementClass: elementClass(tag),
      react: React,
      events,
    });
    const Comp = cached as React.ComponentType<
      Record<string, unknown> & { ref?: React.Ref<HTMLElement> }
    >;
    return React.createElement(Comp, { ...props, ref });
  });
  Forwarded.displayName = tag;
  return Forwarded;
}

export const K3ButtonReact = lazyLitComponent('k3-button', {
  onK3Click: 'k3-click',
  onK3Change: 'k3-change',
});

export const K3TextFieldReact = lazyLitComponent('k3-text-field', { onK3Change: 'k3-change' });
export const K3CheckboxReact = lazyLitComponent('k3-checkbox', { onK3Change: 'k3-change' });
export const K3SelectReact = lazyLitComponent('k3-select', { onK3Change: 'k3-change' });
export const K3DialogReact = lazyLitComponent('k3-dialog', {
  onK3Open: 'k3-open',
  onK3Close: 'k3-close',
});
export const K3TableReact = lazyLitComponent('k3-table');
export const K3IconButtonReact = lazyLitComponent('k3-icon-button');
export const K3FabReact = lazyLitComponent('k3-fab');

export const K3DrawerLayoutReact = lazyLitComponent('k3-drawer-layout', {
  onK3DrawerChange: 'k3-drawer-change',
});
export const K3NavMenuReact = lazyLitComponent('k3-nav-menu', { onK3Select: 'k3-select' });
export const K3ContentPaneReact = lazyLitComponent('k3-content-pane');
/** Compatibility wrapper — prefer `K3TextFieldReact` with `label` / `supportingText` / `error`. */
export const K3FormFieldReact = lazyLitComponent('k3-form-field');
export const K3TextAreaReact = lazyLitComponent('k3-textarea', { onK3Change: 'k3-change' });
export const K3DateFieldReact = lazyLitComponent('k3-date-field', { onK3Change: 'k3-change' });
