#!/usr/bin/env node

var version = require('./package.json').version;

var path = require('path');
var fs = require('fs');
var lexParser = require('lex-parser');
var RegExpLexer = require('./index.js');
var { program } = require('commander');

program
  .version(version, '-V, --version')
  .name('jison-lex')
  .description('Lexical analyzer generator used by @ull-esit-pljison.\nSee https://github.com/ULL-ESIT-PL/jison-lex/blob/master/README.md for more information.')
  .argument('[file]', 'file containing a lexical grammar')
  .option('-o, --outfile <FILE>', 'Filename and base module name of the generated parser')
  .option('-t, --module-type <TYPE>', 'Module type to generate:\n  "commonjs" - CommonJS (Node.js require/exports)\n  "js" - IIFE standalone (global variable)\n  "amd" - AMD/RequireJS modules\n  "es6" (or "esm") - ES6 Modules (import/export)', 'commonjs')
  .option('--types', 'Generate a TypeScript declaration alongside the JavaScript output (requires -o)')
  .parse(process.argv);

var args = program.args;
var opts = {
  file: args[0],
  outfile: program.opts().outfile,
  'module-type': program.opts().moduleType,
  types: program.opts().types
};

exports.main = function (opts) {
    if (opts.types && !opts.outfile) {
        throw new Error('--types requires an output file specified with -o');
    }
    if (opts.file) {
        var raw = fs.readFileSync(path.normalize(opts.file), 'utf8'),
            name = path.basename((opts.outfile||opts.file)).replace(/\..*$/g,'');

        writeOutput(raw, name, opts.outfile||(name + '.js'), opts);
    } else {
        readin(function (raw) {
            if (opts.types) {
                var name = path.basename(opts.outfile).replace(/\..*$/g, '');
                writeOutput(raw, name, opts.outfile, opts);
            } else {
                console.log(processGrammar(raw, undefined, opts).code);
            }
        });
    }
};

function writeOutput (raw, name, output, opts) {
    var result = processGrammar(raw, name, opts);
    if (opts.types) {
        var typeOutput = declarationPath(output, result.moduleType);
        fs.writeFileSync(output, result.code);
        fs.writeFileSync(typeOutput, result.types);
    } else {
        fs.writeFileSync(output, result.code);
    }
}

function declarationPath (output, moduleType) {
    var ext = path.extname(output);
    var expected;
    if (ext === '.mjs') {
        expected = 'esm';
    } else if (ext === '.cjs') {
        expected = 'commonjs';
    } else if (ext === '.js') {
        var dir = path.dirname(path.resolve(output));
        while (true) {
            var packageFile = path.join(dir, 'package.json');
            try {
                var pkg = JSON.parse(fs.readFileSync(packageFile, 'utf8'));
                expected = pkg.type === 'module' ? 'esm' : 'commonjs';
                break;
            } catch (error) {
                if (error.code !== 'ENOENT') throw error;
            }
            var parent = path.dirname(dir);
            if (parent === dir) {
                expected = 'commonjs';
                break;
            }
            dir = parent;
        }
    } else {
        throw new Error('--types requires an output ending in .js, .mjs, or .cjs');
    }
    var actual = moduleType === 'commonjs' ? 'commonjs' : 'esm';
    if (actual !== expected) {
        throw new Error('Output ' + output + ' is interpreted as ' + expected +
            ', but the selected module format is ' + actual);
    }
    return output.slice(0, -ext.length) +
        (ext === '.mjs' ? '.d.mts' : ext === '.cjs' ? '.d.cts' : '.d.ts');
}

function processGrammar (file, name, opts) {
    var grammar;
    try {
        grammar = lexParser.parse(file);
    } catch (e) {
        try {
            grammar = JSON.parse(file);
        } catch (e2) {
            throw e;
        }
    }

    var settings = grammar.options || {};
    if (!settings.moduleType) settings.moduleType = opts['module-type'];
    if (!settings.moduleName && name) settings.moduleName = name.replace(/-\w/g, function (match){ return match.charAt(1).toUpperCase(); });

    grammar.options = settings;

    var types = opts.types ? RegExpLexer.generateTypes(grammar) : undefined;
    return {code: RegExpLexer.generate(grammar), types: types, moduleType: settings.moduleType};
}

function readin (cb) {
    var stdin = process.openStdin(),
        data = '';

    stdin.setEncoding('utf8');
    stdin.addListener('data', function (chunk) {
        data += chunk;
    });
    stdin.addListener('end', function () {
        cb(data);
    });
}

if (require.main === module)
    exports.main(opts);
