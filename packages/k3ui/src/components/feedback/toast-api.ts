/**
 * Imperative toast API without pulling the 'k3-toast' custom element into the
 * lazy base. The host CE loads on first 'show'.
 */
import { registry } from '../../registry/register.js';
import { toast } from './toast-manager.js';

export type {
  ToastAction,
  ToastApi,
  ToastOptions,
  ToastPosition,
  ToastType,
} from './toast-manager.js';
export { toast, toastManager } from './toast-manager.js';

async function ensureToastHost(): Promise<void> {
  await registry.register('k3-toast');
}

/** Show helpers that auto-mount '<k3-toast>' (same surface as before). */
export const showToast = Object.assign(
  async (options: Parameters<typeof toast.show>[0]) => {
    await ensureToastHost();
    return toast.show(options);
  },
  {
    info: async (title: string, options?: Parameters<typeof toast.info>[1]) => {
      await ensureToastHost();
      return toast.info(title, options);
    },
    success: async (title: string, options?: Parameters<typeof toast.success>[1]) => {
      await ensureToastHost();
      return toast.success(title, options);
    },
    warning: async (title: string, options?: Parameters<typeof toast.warning>[1]) => {
      await ensureToastHost();
      return toast.warning(title, options);
    },
    error: async (title: string, options?: Parameters<typeof toast.error>[1]) => {
      await ensureToastHost();
      return toast.error(title, options);
    },
    promise: async <T,>(
      p: Promise<T>,
      states: Parameters<typeof toast.promise<T>>[1],
    ) => {
      await ensureToastHost();
      return toast.promise(p, states);
    },
    dismiss: (id?: string) => toast.dismiss(id),
  },
);

export type ShowToast = typeof showToast;
