const assert = require("node:assert/strict");

function check(module, lexerName) {
    assert.deepEqual(Object.keys(module).sort(), [lexerName, "lex"].sort());
    const lexer = module[lexerName];
    assert.equal(lexer.EOF, 1);
    assert.equal(lexer.yy, undefined);
    assert.equal(lexer.setInput("x 9", { token: "X" }), lexer);
    assert.equal(lexer.yy.token, "X");
    assert.equal(module.lex(), "X");
    assert.equal(lexer.yytext, "x");
    assert.deepEqual(lexer.yylloc.range, [0, 1]);
    assert.equal(lexer.next(), false);
    assert.deepEqual(lexer.yylloc.range, [1, 2]);
    assert.equal(module.lex(), 42);
    assert.equal(lexer.yytext, "9");
    assert.deepEqual(lexer.yylloc.range, [2, 3]);
    assert.equal(module.lex(), lexer.EOF);
}

async function main() {
    check(require("./generated-cjs.cjs"), "lexer");
    check(require("./commonjs/lexer.js"), "lexer");
    check(await import("./generated-esm.mjs"), "generatedEsm");
    check(await import("./esm/lexer.js"), "lexer");
    check(await import("./stdin.mjs"), "stdin");
    check(await import("./LexerCore.mjs"), "LexerCore");

    const instance = require("./instance.cjs");
    assert.deepEqual(Object.keys(instance).sort(), ["lex", "lexer"]);
    instance.lexer.setInput("x");
    assert.equal(instance.lex(), "X");

    const api = await import("./api.mjs");
    assert.deepEqual(Object.keys(api).sort(), ["apiLexer", "lex"]);
    api.apiLexer.setInput("x");
    assert.equal(api.lex(), "X");
}

main().catch(function(error) {
    console.error(error);
    process.exitCode = 1;
});
