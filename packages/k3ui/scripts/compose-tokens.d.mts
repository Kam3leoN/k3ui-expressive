/** Kinds of resolved token values. */
export type TokenValueKind =
  | 'length'
  | 'number'
  | 'color'
  | 'easing'
  | 'radius'
  | 'shape'
  | 'typescale'
  | 'motion'
  | 'typeface'
  | 'palette'
  | 'elevation'
  | 'expr';

/** One resolved token value (`css` is ready to paste in a stylesheet). */
export interface TokenValue {
  readonly kind: TokenValueKind;
  readonly css?: string;
  readonly value?: number;
  readonly dp?: number;
  readonly sp?: number;
  readonly role?: string;
  readonly key?: string;
  readonly ref?: string;
  readonly via?: string;
  readonly level?: number;
  readonly raw?: string;
  /** K3ui custom property the value needs but src/tokens does not define. */
  readonly missing?: string;
}

export interface ParsedTokenFile {
  readonly name: string;
  readonly version: string | null;
  readonly props: ReadonlyArray<{
    readonly name: string;
    readonly expr: string;
    readonly outdated: boolean;
  }>;
}

export interface ExtractedObject {
  readonly object: string;
  readonly version: string | null;
  readonly props: ReadonlyArray<{
    readonly key: string;
    readonly value: TokenValue;
    readonly outdated: boolean;
  }>;
}

export declare const TOKENS_DIR: string;
export declare function kebab(name: string): string;
export declare function camel(name: string): string;
export declare function parseTokenFile(source: string): ParsedTokenFile;
export declare function createResolver(
  tokensDir: string,
  k3Vars?: Set<string>,
): {
  resolve: (expr: string, depth?: number) => TokenValue;
  load: (object: string) => ParsedTokenFile | null;
};
export declare function readK3Vars(k3Root: string): Set<string>;
export declare function toTsModule(
  objects: readonly ExtractedObject[],
  meta?: { readonly commit?: string | null },
): string;
export declare function extractTokens(opts: {
  androidx: string;
  objects: string[];
  k3Root?: string;
}): { commit: string | null; objects: ExtractedObject[] };
