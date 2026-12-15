export interface LexerOptions {
    moduleType?: string;
    moduleName?: string;
    ranges?: boolean;
    flex?: boolean;
    backtrack_lexer?: boolean;
    "case-insensitive"?: boolean;
    [option: string]: unknown;
}

export interface Location {
    first_line: number;
    first_column: number;
    last_line: number;
    last_column: number;
    range?: [number, number];
}

export interface StartCondition {
    rules: number[];
    inclusive: boolean;
}

export interface LexerCore<Token = unknown, YY extends object = Record<string, unknown>> {
    EOF: number;
    yy?: Partial<YY>;
    options: LexerOptions;
    rules: RegExp[];
    conditions: Record<string, StartCondition>;
    yytext?: string;
    yyleng?: number;
    yylineno?: number;
    yylloc?: Location;
    match?: string;
    matched?: string;
    matches?: RegExpMatchArray;
    offset?: number;
    done?: boolean;
    conditionStack?: string[];
    setInput(input: string, yy?: YY): this;
    lex(): Token | number;
    next(): Token | number | false | undefined;
    input(): string;
    unput(text: string): this;
    more(): this;
    reject(): this | undefined;
    less(n: number): void;
    pastInput(): string;
    upcomingInput(): string;
    showPosition(): string;
    begin(condition: string): void;
    pushState(condition: string): void;
    popState(): string | undefined;
    topState(n?: number): string;
    stateStackSize(): number;
    parseError(message: string, hash?: unknown): void;
}
