# Action Plan for TS Support in jison-lex

## Motivación y prioridad

El soporte de TypeScript facilitaría el uso de Jison desde proyectos modernos:
autocompletado, comprobación de tipos y detección temprana de errores. Es útil
tanto para `jison-lex` como para `jison`, sin necesidad de reescribirlos en
TypeScript ni de generar código TypeScript ejecutable.

**Prioridad propuesta: media-alta.** Ya existen pruebas automatizadas y CI,
por lo que podemos comenzar. La primera fase reforzará ambos antes de añadir
tipos; no es necesario esperar a migrar el ejecutor de pruebas ni a reescribir
el proyecto en TypeScript. Primero conviene experimentar con `jison-lex`; la
experiencia servirá para diseñar el soporte de los parsers de `jison`, que
tienen sus propias API y acciones semánticas.

## Alcance

Hay dos necesidades distintas:

1. **Tipos del paquete**: describir la API de `@ull-esit-pl/jison-lex` para
   quienes crean lexers o generan código desde JavaScript o TypeScript.
2. **Tipos de los lexers generados**: producir, opcionalmente y junto al
   JavaScript generado, un archivo de declaraciones que describa sus exports
   y su API.

El primer objetivo puede entregarse de forma independiente y antes que el
segundo. No se pretende inferir los tipos precisos de las acciones JavaScript
arbitrarias de la gramática, convertir las acciones a TypeScript ni modificar
el comportamiento de los lexers existentes.

## Situación actual

- El paquete exporta `RegExpLexer` mediante CommonJS. Se puede construir un
  lexer con `new RegExpLexer(...)` y generar código con
  `RegExpLexer.generate(...)` o con métodos del lexer creado.
- La CLI genera CommonJS por defecto; también admite `es6`/`esm`, `amd` y
  `js` (IIFE). El formato se selecciona explícitamente: no debe suponerse que
  la extensión del archivo selecciona el formato.
- Un lexer CommonJS generado exporta `lexer` y `lex`. En ESM exporta `lex` y
  el identificador de lexer seleccionado por `moduleName`, que puede no ser
  `lexer`. Las declaraciones deben reflejar los nombres reales.
- Los tokens y `yy` pueden depender de acciones proporcionadas por el usuario.
  `next()` puede devolver `false` cuando una regla consume entrada sin
  producir un token; `lex()` sigue buscando. También existe el token `EOF`
  numérico. Hay que revisar los demás casos y el contrato de errores antes de
  fijar sus tipos.

## Plan propuesto

### 1. Establecer la línea base y el contrato

- Ajustar la matriz de [CI](../../.github/workflows/tests.yml) al rango de
  Node declarado en [`package.json`](../../package.json): probar al menos
  20.19.0, 22.13.0 y 24.0.0, además de versiones recientes de esas ramas.
  Node 18 está actualmente en CI, pero queda fuera del rango declarado; su
  prueba adicional no implica soporte oficial. Usar `npm ci` con el lockfile
  para obtener instalaciones reproducibles.
- Reforzar las pruebas ESM: las pruebas actuales comprueban el texto generado
  y eliminan los `export` antes de evaluarlo. Generar un archivo `.mjs`,
  importarlo realmente con Node y comprobar sus exports y el funcionamiento
  del lexer, incluido un `moduleName` personalizado. Cubrir también las
  opciones `es6` y `esm` y la selección del formato desde la CLI.
- Ejecutar la suite y registrar sus resultados y las versiones de Node usadas.
- Inventariar las entradas, opciones, resultados y errores de la API pública:
  gramáticas como objetos o texto, tokens, métodos de generación, estado del
  lexer, localizaciones y condiciones de inicio.
- Preparar ejemplos representativos: acciones que devuelven cadenas o
  números, `yy` personalizado, reglas que omiten entrada, localizaciones y
  `moduleName` personalizado.
- Decidir y documentar la versión mínima de TypeScript soportada y los modos
  de resolución que se probarán. No restringir los tipos más allá de lo que
  realmente garantiza el código.

#### Resultado: línea base y pruebas

Antes de los cambios se ejecutó la suite con las dependencias ya instaladas:
**45 pruebas superadas** en cada una de las versiones de Node 20.19.0,
22.13.0, 24.0.0 y 24.24.0. Tras añadir las pruebas de importación real, las
cuatro versiones pasan **47 pruebas**, tanto con las dependencias existentes
como con las instaladas mediante `npm ci` en un directorio aislado.

La CI ahora incluye las versiones mínimas y las versiones recientes de las
ramas 20, 22 y 24; ejecuta `npm ci` y se activa con los pushes de cualquier
rama y los pull requests dirigidos a `master` o `main`. El usuario confirmó
que la acción se ejecutó correctamente en GitHub. El rango `>=24` también comprende
versiones posteriores a 24, que esta matriz todavía no cubre.

Las nuevas pruebas generan e importan archivos `.mjs` reales tanto desde la
API como desde la CLI, para `es6` y `esm`, y comprueban `moduleName`,
exports, tokens de cadena y numéricos, `yy`, entrada omitida y rangos de
localización. Otros ejemplos de condiciones de inicio y errores existentes
están en [`tests/regexplexer.js`](../../tests/regexplexer.js).

#### Inventario del contrato actual

Este inventario describe el comportamiento observado, no una garantía de que
se puedan inferir automáticamente los tipos de una gramática:

| Elemento | Comportamiento relevante |
| --- | --- |
| Export del paquete | CommonJS exporta la función `RegExpLexer`; se puede invocar con o sin `new`. |
| Gramática | `RegExpLexer(dict, input?, tokens?)` y `RegExpLexer.generate(dict, tokens?)` aceptan texto lex u objeto. El objeto usa `rules` y puede incluir `macros`, `startConditions`, `options`, `actionInclude` y `moduleInclude`. Una regla contiene patrón y acción, opcionalmente precedidos por condiciones de inicio; las acciones pueden ser cadenas o funciones. El procesamiento puede modificar reglas y macros recibidas. |
| Tokens | El argumento `tokens` relaciona identificadores numéricos con nombres; las acciones que devuelven nombres reconocidos pueden transformarse para devolver los identificadores. Las acciones arbitrarias también pueden devolver otros valores verdaderos. |
| Generación | `RegExpLexer.generate()` devuelve código como cadena. El lexer construido añade `generate()`, `generateModule()`, `generateCommonJSModule()`, `generateAMDModule()` y `generateESModule()`, también con resultado de tipo cadena. Solo las instancias creadas con `RegExpLexer` reciben esos métodos adicionales. |
| Opciones | `moduleType` y `moduleName` seleccionan formato y nombre; también se usan, entre otras, `ranges`, `flex`, `backtrack_lexer` y `case-insensitive`. La API sin `moduleType` genera IIFE; la CLI usa CommonJS por defecto. |
| Entrada y estado | `setInput(input, yy?)` reinicia el estado y devuelve el lexer. Sin `yy` reutiliza el contexto existente o crea uno vacío. Los lexers generados deben inicializarse con `setInput` antes de analizar. |
| Lectura | `next()` puede devolver `false` para una regla omitida; `lex()` continúa hasta obtener un resultado verdadero. Por defecto `EOF` vale `1`, aunque una regla explícita puede devolver otro token de fin. No se debe limitar el resultado de acciones arbitrarias a cadenas. |
| Localización | `yytext`, `yyleng`, `yylineno` y `yylloc` reflejan el estado del análisis. `yylloc` contiene líneas y columnas; `range` se añade cuando `options.ranges` está activo. |
| Condiciones | `begin` y `pushState` apilan estados; `popState`, `topState` y `stateStackSize` permiten consultarlos y modificarlos. También están disponibles `input`, `unput`, `more`, `less` y `reject`. |
| Errores | Una gramática o JavaScript generado inválidos pueden fallar durante el análisis o generación. Por defecto un error léxico lanza `Error`; si existe `yy.parser`, se delega en su `parseError`. `reject()` sin `backtrack_lexer` también notifica un error léxico. |

#### Decisión inicial de compatibilidad TypeScript

Para las siguientes fases se fija **TypeScript 5.0** como versión mínima
objetivo, y se probarán esa versión y una versión actual. NodeNext será el
modo principal para consumidores Node; también se probará `bundler` para
consumidores que utilicen empaquetadores. TypeScript 4.7 introdujo NodeNext
y las extensiones `.d.mts`/`.d.cts`; TypeScript 5.0 incorporó `bundler`.
Véanse las notas oficiales de [TypeScript 4.7](https://www.typescriptlang.org/docs/handbook/release-notes/typescript-4-7.html)
y [TypeScript 5.0](https://www.typescriptlang.org/docs/handbook/release-notes/typescript-5-0.html).
La compatibilidad efectiva deberá verificarse al implementar las declaraciones;
esta fase no instala TypeScript ni afirma haberlas probado.

### 2. Publicar declaraciones para la API del paquete

- Añadir declaraciones mantenidas junto al código JavaScript, describiendo el
  export CommonJS real, el constructor, `generate` y los métodos y propiedades
  públicas pertinentes del lexer.
- Investigar tipos genéricos configurables para tokens y `yy`; elegir valores
  predeterminados conservadores y documentar que el usuario es responsable de
  las acciones arbitrarias. No prometer inferencia automática de tokens.
- Configurar `package.json` para que TypeScript encuentre las declaraciones
  respetando el `exports` existente y sin romper `require()`. Verificar las
  formas de importación ESM y CommonJS que realmente se soporten, sin añadir
  un módulo ESM ejecutable al paquete por el mero hecho de añadir tipos.
- Comprobar con `npm pack` que las declaraciones se incluyen en el paquete
  publicado y que un proyecto consumidor las resuelve.

#### Resultado: declaraciones de la API

- `index.d.ts` describe el export CommonJS, su uso con y sin `new`, la
  generación y el estado del lexer. Los genéricos opcionales de tokens y `yy`
  son una declaración del consumidor, no una inferencia ni una comprobación
  de las acciones. Por defecto el token es `unknown`; los campos inicializados
  por `setInput` son opcionales y `yy` es parcial.
- El campo `types` y la condición `types` de `exports` apuntan a las
  declaraciones. El export ejecutable continúa apuntando a `index.js`.
- `npm run test:types` genera el tarball, lo instala en un consumidor temporal
  y comprueba la resolución y los casos positivos y negativos con TypeScript
  5.0.4 y 7.0.2 en modos NodeNext y bundler. También prueba `require` y el
  import ESM en ejecución. La suite general incluye esta comprobación.
- Esta fase no genera declaraciones para los lexers producidos: ese trabajo
  permanece en la fase 3.

### 3. Diseñar la generación opcional de declaraciones

- Mantener intactos el JavaScript, las opciones y los valores de retorno
  actuales por defecto. La generación de declaraciones será explícita.
- Añadir la opción independiente `--types` para generar las declaraciones junto
  al JavaScript. `-t` seguirá seleccionando el formato JavaScript; sin
  `--types` no cambiará el comportamiento actual.
- Exigir `-o` con `--types` y mostrar un error claro si no se proporciona, para
  evitar mezclar declaraciones y JavaScript en stdout. Con `--types -o` se
  admite también la gramática por stdin y se escriben ambos archivos en disco.
  Sin `--types`, el comportamiento anterior de stdin se mantiene.
- Definir una API programática que devuelva las declaraciones sin cambiar el
  retorno actual de `generate()`.
- Hacer que las declaraciones de CommonJS y ESM correspondan a sus exports
  reales, incluido `moduleName` en ESM. Validar o rechazar nombres que no se
  puedan representar de forma segura, en vez de generar declaraciones inválidas.
- Inicialmente limitar esta función a CommonJS y ESM. Conservar AMD e IIFE
  sin cambios y comunicar claramente si se solicitan declaraciones para esos
  formatos; considerar su soporte en una fase posterior.

Ejemplo de uso acordado:

```sh
jison-lex lexer.l -t esm -o lexer.mjs --types
# Genera lexer.mjs y lexer.d.mts
```

#### Extensiones y resolución

Con la resolución de módulos de Node en TypeScript, la extensión de las
declaraciones debe corresponder al archivo JavaScript importado:

| JavaScript generado | Declaración contigua |
| --- | --- |
| `lexer.mjs` | `lexer.d.mts` |
| `lexer.cjs` | `lexer.d.cts` |
| `lexer.js` | `lexer.d.ts` |

Para `.js`, el contexto del `package.json` y su campo `type` influyen en la
interpretación del módulo. No basta con generar siempre `.d.mts` para ESM o
`.d.cts` para CommonJS: TypeScript no los asociará automáticamente a un
archivo `.js`. Documentar las combinaciones válidas de extensión, formato y
contexto, y definir cómo detectar o comunicar las incompatibilidades sin
cambiar silenciosamente el formato solicitado.

#### Resultado: generación de declaraciones

- `--types` genera declaraciones autónomas para CommonJS y ESM. Se comprueba
  la extensión y, para `.js`, el `type` del `package.json` más cercano. Un
  formato incompatible, un nombre de módulo inválido, AMD o IIFE producen
  un error antes de escribir los archivos.
- `RegExpLexer.generateTypes(grammar, moduleType?)` y
  `lexer.generateTypes(moduleType?)` devuelven declaraciones como cadena.
  El formato opcional permite acompañar métodos como `generateESModule()`;
  el llamante debe hacerlo coincidir con el JavaScript. No se modifican los
  valores de retorno de los métodos de generación existentes.
- Las declaraciones comparten el contrato de `lexer-types.d.ts` con la API del
  paquete, pero incluyen una copia autónoma en cada salida. Los resultados de
  acciones arbitrarias siguen siendo `unknown`; no se infieren propiedades o
  exports adicionales añadidos por `moduleInclude`.
- La suite compila consumidores NodeNext y bundler con TypeScript 5.0.4 y 7,
  incluidos proyectos sin `jison-lex`, y ejecuta los módulos generados.

### 4. Validar como consumidor y en CI

- Añadir TypeScript como dependencia **de desarrollo** cuando se implementen
  las pruebas; los usuarios de los lexers generados no deberían necesitarlo
  en tiempo de ejecución.
- Compilar ejemplos con `tsc --noEmit`, comprobando importaciones y uso del
  paquete y de lexers `.mjs`, `.cjs` y `.js` en contextos adecuados. Incluir
  NodeNext y otros modos de resolución que se acuerden.
- Añadir casos negativos de tipos y comprobar `moduleName` personalizado,
  `yy`, tokens, `EOF`, reglas omitidas y localizaciones. No limitar las pruebas
  a comprobar el texto de las declaraciones.
- Ejecutar también el JavaScript generado y contrastar sus exports con las
  declaraciones. Probar CLI, API programática y paquete instalado desde el
  tarball, además de conservar la suite existente.
- Integrar las pruebas en CI con las versiones de Node y TypeScript elegidas.

#### Resultado: validación como consumidor

- `npm test` incluye las 49 pruebas del lexer y `npm run test:types`. Este
  último instala el tarball generado con `npm pack` en un proyecto temporal,
  prueba la API del paquete y genera lexers mediante CLI y API.
- Los consumidores compilados con `tsc --noEmit` cubren `.mjs`, `.cjs` y
  `.js` en contextos CommonJS y ESM, con NodeNext y bundler en TypeScript
  5.0.4 y 7.0.2. Hay casos negativos para exports, tokens, `yy`, resultados
  de `next()` y localizaciones.
- En otro proyecto temporal sin `jison-lex` se compilan las declaraciones
  autónomas y se ejecutan los lexers generados. Se contrastan los exports,
  el `moduleName`, `yy`, los tokens de cadena y numéricos, la regla omitida,
  EOF y los rangos de localización.
- La suite completa ampliada ha pasado localmente con Node 20.19.0, 22.13.0,
  24.0.0 y 24.24.0. La [CI](../../.github/workflows/tests.yml) ya ejecuta
  `npm test` con las versiones mínimas y recientes de las ramas 20, 22 y 24,
  por lo que ejecutará también estos casos; la nueva ejecución en GitHub queda
  pendiente de publicar los cambios.

### 5. Documentar y aplicar lo aprendido a Jison

- Documentar instalación, ejemplos de consumo CommonJS y ESM, generación de
  declaraciones, extensiones y limitaciones de inferencia.
- Diseñar por separado las declaraciones de `jison` y de sus parsers
  generados: sus exports, resultados y acciones semánticas no son idénticos a
  los de un lexer. Reutilizar conceptos o tipos solo si los contratos coinciden.

#### Resultado: documentación de jison-lex

El [README](../../README.md#typescript) documenta la instalación, el consumo
de la API y de lexers generados en CommonJS y ESM, `--types`, las extensiones,
la API de generación y los límites de inferencia. El diseño de declaraciones
para `jison` y sus parsers queda pendiente.

## Criterios de aceptación

- Los consumidores TypeScript pueden utilizar la API del paquete instalado sin
  escribir declaraciones propias.
- Al solicitarlo, los lexers CommonJS y ESM incluyen declaraciones que se
  resuelven desde proyectos consumidores y corresponden a sus exports reales.
- La generación existente y los usuarios JavaScript no sufren cambios de
  comportamiento. La suite existente y las pruebas de tipos y ejecución pasan.
