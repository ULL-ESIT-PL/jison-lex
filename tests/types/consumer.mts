import RegExpLexer from "@ull-esit-pl/jison-lex";

const lexer = RegExpLexer("%%\nx return 'X';", "x");
const token: unknown = lexer.lex();
const source: string = RegExpLexer.generate({ rules: [["x", "return 'X';"]] });
const declaration: string = lexer.generateTypes("esm");
const generatedTypes: string = RegExpLexer.generateTypes("%%\nx return 'X';", "commonjs");
const grammar: RegExpLexer.Grammar = { rules: [["x", "return 'X';"]] };
const typed = RegExpLexer<"X", { count: number }>(grammar);
typed.setInput("x", { count: 1 });
const typedToken: "X" | number = typed.lex();
// @ts-expect-error arbitrary actions have an unknown return type by default
const invalid: string = lexer.lex();
// @ts-expect-error lexer state is not initialized until setInput
const text: string = lexer.yytext;
void [token, source, declaration, generatedTypes, typedToken, invalid, text];
