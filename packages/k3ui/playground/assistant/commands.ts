/**
 * Slash commands for the doc assistant — modelled on Discord application
 * commands: a `name`, a `description`, typed `options` (with fixed `choices`
 * or dynamic `autocomplete`), and a `run()` that replies with text or an embed.
 *
 *   /k3ui                → list
 *   /k3ui boutons        → positional value for the first option
 *   /k3ui composant:boutons
 *
 * No DOM here: the menu (command-menu.ts) and the renderer (ui.ts) consume
 * `suggest()` / `parse()` / `execute()`. Anyone can add commands through
 * `commandRegistry.register()` or `window.K3Assistant.command()`.
 */

export interface CommandChoice {
  /** Label shown in the menu (localized). */
  name: string;
  /** Value written into the input / passed to `run()`. */
  value: string;
  /** Secondary line or trailing meta in the menu. */
  description?: string;
}

export interface CommandOption {
  /** Lowercase, no spaces — like Discord option names. */
  name: string;
  description: string;
  required?: boolean;
  /** Fixed list (Discord `choices`). */
  choices?: CommandChoice[];
  /** Live suggestions while typing (Discord `autocomplete`). Max 25 shown. */
  autocomplete?: (value: string) => CommandChoice[];
}

export interface EmbedAction {
  label: string;
  /** Material Symbols name. */
  icon?: string;
  variant?: 'filled' | 'tonal' | 'outlined' | 'text';
  /** Run another command line (e.g. `/k3ui buttons`). */
  command?: string;
  /** Navigate (hash route or URL). */
  href?: string;
  /** Custom handler — its reply is appended like a command reply. */
  run?: () => CommandReply | Promise<CommandReply>;
}

/** Discord-like embed, rendered inside the chat's `<k3-bubble>`. */
export interface CommandEmbed {
  title: string;
  href?: string;
  description?: string;
  fields?: Array<{ name: string; value: string }>;
  /** Groups of small chips (e.g. components per category). */
  chipGroups?: Array<{ name: string; chips: EmbedAction[] }>;
  /** Code block (copy-ready). */
  code?: { language: string; code: string };
  actions?: EmbedAction[];
  footer?: string;
  /** Tone of the accent bar. */
  tone?: 'primary' | 'error';
}

export type CommandReply = string | CommandEmbed | Array<string | CommandEmbed>;

export interface CommandContext {
  lang: 'fr' | 'en';
}

export interface SlashCommand {
  name: string;
  description: string;
  /** Material Symbols name shown in the menu (default `code`). */
  icon?: string;
  options?: CommandOption[];
  run(args: Record<string, string>, ctx: CommandContext): CommandReply | Promise<CommandReply>;
}

export interface ParsedCommand {
  name: string;
  command?: SlashCommand;
  args: Record<string, string>;
  /** Text typed after the command name. */
  rest: string;
  /** First missing required option. */
  missing?: CommandOption;
}

export type SuggestionItem =
  | { kind: 'command'; command: SlashCommand; label: string }
  | { kind: 'choice'; command: SlashCommand; option: CommandOption; choice: CommandChoice };

export interface Suggestions {
  mode: 'commands' | 'options';
  /** Text the items filter on (after `/` or after the command name). */
  query: string;
  items: SuggestionItem[];
  command?: SlashCommand;
  option?: CommandOption;
}

/** Discord shows at most 25 suggestions. */
export const MAX_SUGGESTIONS = 25;

const NAME_RE = /^[\p{Ll}\p{Lo}\p{N}_-]{1,32}$/u;

function fold(value: string): string {
  return value.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim();
}

export class CommandRegistry {
  private commands = new Map<string, SlashCommand>();

  register(command: SlashCommand): this {
    const name = command.name.toLowerCase();
    if (!NAME_RE.test(name)) {
      throw new Error(`Invalid command name "${command.name}" (lowercase, 1–32 chars, no spaces)`);
    }
    this.commands.set(name, { ...command, name });
    return this;
  }

  unregister(name: string): this {
    this.commands.delete(name.toLowerCase());
    return this;
  }

  get(name: string): SlashCommand | undefined {
    return this.commands.get(name.toLowerCase());
  }

  list(): SlashCommand[] {
    return [...this.commands.values()].sort((a, b) => a.name.localeCompare(b.name));
  }

  /** Split `/name rest` and map the rest onto options (`opt:value` or positional). */
  parse(line: string): ParsedCommand | null {
    const m = /^\/(\S*)\s*([\s\S]*)$/.exec(line.trim());
    if (!m) return null;
    const name = (m[1] ?? '').toLowerCase();
    const rest = (m[2] ?? '').trim();
    const command = this.get(name);
    const args: Record<string, string> = {};
    if (command?.options?.length) {
      const opts = command.options;
      let positional = rest;
      /* Explicit `name:value` pairs (value runs until the next pair). */
      const pairRe = new RegExp(`(?:^|\\s)(${opts.map((o) => o.name).join('|')}):\\s*`, 'gi');
      const hits = [...rest.matchAll(pairRe)];
      if (hits.length) {
        hits.forEach((hit, i) => {
          const start = (hit.index ?? 0) + hit[0].length;
          const end = hits[i + 1]?.index ?? rest.length;
          const opt = opts.find((o) => o.name.toLowerCase() === hit[1]!.toLowerCase());
          if (opt) args[opt.name] = rest.slice(start, end).trim();
        });
        positional = rest.slice(0, hits[0]!.index ?? 0).trim();
      }
      /* Positional: one word per option, the last one takes the remainder. */
      const free = opts.filter((o) => !(o.name in args));
      if (positional && free.length) {
        const words = positional.split(/\s+/);
        free.forEach((opt, i) => {
          if (!words.length) return;
          const value = i === free.length - 1 ? words.splice(0).join(' ') : words.shift()!;
          if (value) args[opt.name] = value;
        });
      }
    }
    const missing = command?.options?.find((o) => o.required && !args[o.name]);
    return { name, command, args, rest, missing };
  }

  /** What the menu should show for the current input text (or `null` = closed). */
  suggest(input: string): Suggestions | null {
    if (!input.startsWith('/')) return null;
    const space = input.search(/\s/);
    if (space < 0) {
      const query = fold(input.slice(1));
      const all = this.list();
      const starts = all.filter((c) => c.name.startsWith(query));
      const contains = all.filter(
        (c) => !c.name.startsWith(query) && fold(`${c.name} ${c.description}`).includes(query),
      );
      return {
        mode: 'commands',
        query,
        items: [...starts, ...contains]
          .slice(0, MAX_SUGGESTIONS)
          .map((command) => ({ kind: 'command', command, label: `/${command.name}` })),
      };
    }
    const parsed = this.parse(input);
    const command = parsed?.command;
    const option = command?.options?.[0];
    if (!command || !option) return null;
    /* Single-option commands (like Discord's common case): suggest for the remainder. */
    const query = input
      .slice(space)
      .replace(new RegExp(`^\\s*${option.name}:`, 'i'), '')
      .trim();
    const source = option.autocomplete
      ? option.autocomplete(query)
      : (option.choices ?? []).filter((c) => fold(`${c.name} ${c.value}`).includes(fold(query)));
    return {
      mode: 'options',
      query,
      command,
      option,
      items: source
        .slice(0, MAX_SUGGESTIONS)
        .map((choice) => ({ kind: 'choice', command, option, choice })),
    };
  }

  /** Input text after picking a suggestion. */
  accept(item: SuggestionItem): string {
    if (item.kind === 'command') {
      return item.command.options?.length ? `/${item.command.name} ` : `/${item.command.name}`;
    }
    return `/${item.command.name} ${item.choice.value}`;
  }

  async execute(
    line: string,
    ctx: CommandContext,
  ): Promise<{
    parsed: ParsedCommand;
    reply: CommandReply;
  } | null> {
    const parsed = this.parse(line);
    if (!parsed) return null;
    if (!parsed.command) return { parsed, reply: '' };
    const reply = await parsed.command.run(parsed.args, ctx);
    return { parsed, reply };
  }
}

/** Shared registry used by the playground assistant. */
export const commandRegistry = new CommandRegistry();

/** Normalise any reply into a list of parts. */
export function replyParts(reply: CommandReply): Array<string | CommandEmbed> {
  return (Array.isArray(reply) ? reply : [reply]).filter(
    (r) => typeof r !== 'string' || r.trim().length > 0,
  );
}
