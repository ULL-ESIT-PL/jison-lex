import RegExpLexer from "@ull-esit-pl/jison-lex";

const lexer = new RegExpLexer({ rules: [["x", "return 'X';"]] });
const token: unknown = lexer.setInput("x").lex();
void token;
