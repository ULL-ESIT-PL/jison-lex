import type { LexerCore, LexerOptions } from "./lexer-types.js";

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
        generateTypes(grammar: Grammar | string, moduleType?: DeclarationModuleType): string;
    }

    type TokenMap = Record<string, string>;
    type DeclarationModuleType = "commonjs" | "es6" | "esm";
    type Action = string | ((this: Lexer) => unknown);
    type Rule = [string | RegExp, Action] | [string[], string | RegExp, Action];

    interface Options extends LexerOptions {}

    interface Grammar {
        rules: Rule[];
        macros?: Record<string, string>;
        startConditions?: Record<string, number | boolean>;
        options?: Options;
        actionInclude?: string;
        moduleInclude?: string;
    }

    type Location = import("./lexer-types.js").Location;

    type StartCondition = import("./lexer-types.js").StartCondition;

    interface Lexer<Token = unknown, YY extends object = Record<string, unknown>>
        extends LexerCore<Token, YY> {
        yy: Partial<YY>;
        generate(): string;
        generateModule(): string;
        generateCommonJSModule(): string;
        generateAMDModule(): string;
        generateESModule(): string;
        generateTypes(moduleType?: DeclarationModuleType): string;
    }
}

export = RegExpLexer;
