declare const RegExpLexer: RegExpLexer.Constructor;

declare namespace RegExpLexer {
    interface Constructor {
        <Token = unknown, YY extends object = Record<string, unknown>>(
            grammar: Grammar | string, input?: string, tokens?: TokenMap
        ): Lexer<Token, YY>;
        new <Token = unknown, YY extends object = Record<string, unknown>>(
            grammar: Grammar | string, input?: string, tokens?: TokenMap
        ): Lexer<Token, YY>;
        generate(grammar: Grammar | string, tokens?: TokenMap): string;
    }

    type TokenMap = Record<string, string>;
    type Action = string | ((this: Lexer) => unknown);
    type Rule = [string | RegExp, Action] | [string[], string | RegExp, Action];

    interface Options {
        moduleType?: string;
        moduleName?: string;
        ranges?: boolean;
        flex?: boolean;
        backtrack_lexer?: boolean;
        "case-insensitive"?: boolean;
        [option: string]: unknown;
    }

    interface Grammar {
        rules: Rule[];
        macros?: Record<string, string>;
        startConditions?: Record<string, number | boolean>;
        options?: Options;
        actionInclude?: string;
        moduleInclude?: string;
    }

    interface Location {
        first_line: number;
        first_column: number;
        last_line: number;
        last_column: number;
        range?: [number, number];
    }

    interface StartCondition {
        rules: number[];
        inclusive: boolean;
    }

    interface Lexer<Token = unknown, YY extends object = Record<string, unknown>> {
        EOF: number;
        yy: Partial<YY>;
        options: Options;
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
        generate(): string;
        generateModule(): string;
        generateCommonJSModule(): string;
        generateAMDModule(): string;
        generateESModule(): string;
    }
}

export = RegExpLexer;
