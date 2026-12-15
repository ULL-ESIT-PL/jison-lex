var fs = require("fs");
var os = require("os");
var path = require("path");
var execFileSync = require("child_process").execFileSync;

var root = path.resolve(__dirname, "../..");
var dir = fs.mkdtempSync(path.join(os.tmpdir(), "jison-lex-types-"));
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

    ["consumer.cts", "consumer.mts", "bundler.ts", "tsconfig.node.json", "tsconfig.bundler.json"]
        .forEach(function(file) {
            fs.copyFileSync(path.join(__dirname, file), path.join(dir, file));
        });

    ["typescript-min", "typescript"].forEach(function(compiler) {
        ["tsconfig.node.json", "tsconfig.bundler.json"].forEach(function(config) {
            console.log("Checking " + compiler + " with " + config);
            execFileSync(process.execPath, [
                path.join(root, "node_modules", compiler, "bin", "tsc"),
                "--project", path.join(dir, config)
            ], { stdio: "inherit" });
        });
    });

    var runtime = [
        "const assert = require('node:assert/strict');",
        "const Lexer = require('@ull-esit-pl/jison-lex');",
        "const lexer = new Lexer({ rules: [['x', \"return 'X';\"]] }, 'x');",
        "assert.equal(lexer.lex(), 'X');",
        "import('@ull-esit-pl/jison-lex').then(m => assert.equal(m.default, Lexer));"
    ].join("\n");
    execFileSync(process.execPath, ["-e", runtime], { cwd: dir, stdio: "inherit" });
} finally {
    fs.rmSync(dir, { recursive: true, force: true });
}
