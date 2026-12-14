/* Os tipos do lib/meta-hash.js (14/12/2026), para o lib/meta/qualificado.ts
   usar as MESMAS funções de hash do resto do site em vez de uma cópia: duas
   versões da normalização divergiriam e os hashes parariam de casar sem
   erro nenhum. */
export declare const sha256: (v: string) => string;
export declare const normEmail: (e: unknown) => string;
export declare function normPhone(p: unknown, comDDI?: boolean): string;
export declare const normNome: (n: unknown) => string;
export declare const hashArray: (v: string | null | undefined) => string[] | undefined;
