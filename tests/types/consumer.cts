import RegExpLexer = require("@ull-esit-pl/jison-lex");

const grammar: RegExpLexer.Grammar = {
    macros: { digit: "[0-9]" },
    startConditions: { COMMENT: 1 },
    rules: [
        ["{digit}+", "return 'NUMBER';"],
        [["COMMENT"], /x/, "return 'X';"],
        [" ", function () { return undefined; }]
    ],
    options: { ranges: true, moduleType: "esm" }
};

const lexer = new RegExpLexer<"NUMBER", { count: number }>(grammar);
lexer.setInput("12", { count: 0 });
const token: "NUMBER" | number = lexer.lex();
const next: "NUMBER" | number | false | undefined = lexer.next();
const text: string | undefined = lexer.yytext;
const location: RegExpLexer.Location | undefined = lexer.yylloc;
const count: number | undefined = lexer.yy.count;
const generated: string = lexer.generateESModule();
const source: string = RegExpLexer.generate(grammar, { 2: "NUMBER" });
const declaration: string = RegExpLexer.generateTypes(grammar);
const instanceDeclaration: string = lexer.generateTypes();
const rule: RegExp = lexer.rules[0];
const conditionRules: number[] = lexer.conditions.COMMENT.rules;
lexer.begin("COMMENT");
lexer.popState();

// @ts-expect-error input must be a string
lexer.setInput(42);
// @ts-expect-error yy must match the specified context
lexer.setInput("12", { count: "zero" });
// @ts-expect-error semantic actions do not guarantee a string token
const invalid: string = lexer.lex();

void [token, next, text, location, count, generated, source, declaration, instanceDeclaration, rule, conditionRules, invalid];
