import { lexer, lex } from "./generated-cjs.cjs";
import { lexer as jsLexer } from "./commonjs/lexer.js";
import { lexer as instanceLexer } from "./instance.cjs";

lexer.setInput("x", { token: "X" });
const token: unknown = lex();
const next: unknown = jsLexer.next();
const range: [number, number] | undefined = lexer.yylloc?.range;
instanceLexer.setInput("x");
// @ts-expect-error generated lexers do not provide generator methods
lexer.generate();
// @ts-expect-error token types are not inferred from arbitrary actions
const invalid: string = lex();
void [token, next, range, invalid];
