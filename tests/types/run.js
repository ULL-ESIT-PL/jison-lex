var fs = require("fs");
var os = require("os");
var path = require("path");
var execFileSync = require("child_process").execFileSync;

var root = path.resolve(__dirname, "../..");
var dir = fs.mkdtempSync(path.join(os.tmpdir(), "jison-lex-types-"));
var standalone = fs.mkdtempSync(path.join(os.tmpdir(), "jison-lex-standalone-"));
var npm = process.env.npm_execpath;

if (!npm) {
    throw new Error("Run these tests with npm run test:types");
}

try {
    var pack = JSON.parse(execFileSync(process.execPath, [
        npm, "pack", "--json", "--ignore-scripts", "--pack-destination", dir
    ], { cwd: root, encoding: "utf8" }));
    var tarball = path.join(dir, pack[0].filename);
    fs.writeFileSync(path.join(dir, "package.json"), '{"private":true}\n');
    execFileSync(process.execPath, [
        npm, "install", "--ignore-scripts", "--no-save", "--no-audit", "--no-fund",
        "--package-lock=false", tarball
    ], { cwd: dir, stdio: "inherit" });

    ["consumer.cts", "consumer.mts", "bundler.ts", "generated.cts", "generated.mts",
        "generated-bundler.ts", "tsconfig.node.json", "tsconfig.bundler.json"]
        .forEach(function(file) {
            fs.copyFileSync(path.join(__dirname, file), path.join(dir, file));
        });

    var packageDir = path.join(dir, "node_modules", "@ull-esit-pl", "jison-lex");
    var cli = path.join(packageDir, "cli.js");
    var grammar = JSON.stringify({
        rules: [["x", "return yy.token;"], [" +", ""], ["9", "return 42;"]],
        options: { ranges: true }
    });
    var grammarFile = path.join(dir, "grammar.json");
    fs.writeFileSync(grammarFile, grammar);
    fs.mkdirSync(path.join(dir, "commonjs"));
    fs.mkdirSync(path.join(dir, "esm"));
    fs.writeFileSync(path.join(dir, "esm", "package.json"), '{"type":"module"}\n');
    [
        ["esm", "generated-esm.mjs"],
        ["esm", "LexerCore.mjs"],
        ["commonjs", "generated-cjs.cjs"],
        ["commonjs", "commonjs/lexer.js"],
        ["es6", "esm/lexer.js"]
    ].forEach(function(test) {
        execFileSync(process.execPath, [
            cli, grammarFile, "-t", test[0], "-o", path.join(dir, test[1]), "--types"
        ], { stdio: "inherit" });
    });
    execFileSync(process.execPath, [
        cli, "-t", "es6", "-o", path.join(dir, "stdin.mjs"), "--types"
    ], { input: grammar });

    var RegExpLexer = require(path.join(packageDir, "index.js"));
    var apiGrammar = {
        rules: [["x", "return 'X';"]],
        options: { moduleType: "esm", moduleName: "apiLexer" }
    };
    fs.writeFileSync(path.join(dir, "api.mjs"), RegExpLexer.generate(apiGrammar));
    fs.writeFileSync(path.join(dir, "api.d.mts"), RegExpLexer.generateTypes(apiGrammar));
    var instance = new RegExpLexer({ rules: [["x", "return 'X';"]] });
    fs.writeFileSync(path.join(dir, "instance.cjs"), instance.generateCommonJSModule());
    fs.writeFileSync(path.join(dir, "instance.d.cts"), instance.generateTypes("commonjs"));

    ["generated.cts", "generated.mts", "generated-bundler.ts",
        "generated-cjs.cjs", "generated-cjs.d.cts", "generated-esm.mjs",
        "generated-esm.d.mts", "stdin.mjs", "stdin.d.mts", "api.mjs", "api.d.mts",
        "LexerCore.mjs", "LexerCore.d.mts", "instance.cjs", "instance.d.cts",
        "commonjs", "esm"].forEach(function(file) {
            fs.cpSync(path.join(dir, file), path.join(standalone, file), { recursive: true });
        });
    fs.writeFileSync(path.join(standalone, "tsconfig.node.json"), JSON.stringify({
        compilerOptions: { strict: true, noEmit: true, module: "NodeNext", moduleResolution: "NodeNext" },
        files: ["generated.cts", "generated.mts"]
    }));
    fs.writeFileSync(path.join(standalone, "tsconfig.bundler.json"), JSON.stringify({
        compilerOptions: { strict: true, noEmit: true, module: "ESNext", moduleResolution: "bundler" },
        files: ["generated-bundler.ts"]
    }));

    ["typescript-min", "typescript"].forEach(function(compiler) {
        ["tsconfig.node.json", "tsconfig.bundler.json"].forEach(function(config) {
            console.log("Checking " + compiler + " with " + config);
            execFileSync(process.execPath, [
                path.join(root, "node_modules", compiler, "bin", "tsc"),
                "--project", path.join(dir, config)
            ], { stdio: "inherit" });
            console.log("Checking standalone declarations with " + compiler + " and " + config);
            execFileSync(process.execPath, [
                path.join(root, "node_modules", compiler, "bin", "tsc"),
                "--project", path.join(standalone, config)
            ], { stdio: "inherit" });
        });
    });

    var runtime = [
        "const assert = require('node:assert/strict');",
        "const Lexer = require('@ull-esit-pl/jison-lex');",
        "const lexer = new Lexer({ rules: [['x', \"return 'X';\"]] }, 'x');",
        "assert.equal(lexer.lex(), 'X');",
        "const generated = require('./generated-cjs.cjs');",
        "generated.lexer.setInput('x', {token: 'X'});",
        "assert.equal(generated.lex(), 'X');",
        "const generatedJs = require('./commonjs/lexer.js');",
        "generatedJs.lexer.setInput('x', {token: 'X'});",
        "assert.equal(generatedJs.lex(), 'X');",
        "const instance = require('./instance.cjs');",
        "instance.lexer.setInput('x');",
        "assert.equal(instance.lex(), 'X');",
        "import('./generated-esm.mjs').then(m => {",
        "  m.generatedEsm.setInput('x', {token: 'X'});",
        "  assert.equal(m.lex(), 'X');",
        "});",
        "import('./esm/lexer.js').then(m => {",
        "  m.lexer.setInput('x', {token: 'X'});",
        "  assert.equal(m.lex(), 'X');",
        "});",
        "import('./api.mjs').then(m => {",
        "  m.apiLexer.setInput('x');",
        "  assert.equal(m.lex(), 'X');",
        "});",
        "import('@ull-esit-pl/jison-lex').then(m => assert.equal(m.default, Lexer));"
    ].join("\n");
    execFileSync(process.execPath, ["-e", runtime], { cwd: dir, stdio: "inherit" });
} finally {
    fs.rmSync(dir, { recursive: true, force: true });
    fs.rmSync(standalone, { recursive: true, force: true });
}
