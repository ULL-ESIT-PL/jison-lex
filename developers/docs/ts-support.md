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

### 3. Diseñar la generación opcional de declaraciones

- Mantener intactos el JavaScript, las opciones y los valores de retorno
  actuales por defecto. La generación de declaraciones será explícita.
- Definir una opción de CLI para generar el archivo de declaraciones junto al
  JavaScript y una API programática que devuelva su contenido sin cambiar el
  retorno actual de `generate()`.
- Resolver explícitamente el comportamiento cuando la CLI recibe la gramática
  por stdin o escribe JavaScript en stdout: no mezclar declaraciones y código
  en el mismo flujo. Diseñar errores claros o una ruta de salida explícita.
- Hacer que las declaraciones de CommonJS y ESM correspondan a sus exports
  reales, incluido `moduleName` en ESM. Validar o rechazar nombres que no se
  puedan representar de forma segura, en vez de generar declaraciones inválidas.
- Inicialmente limitar esta función a CommonJS y ESM. Conservar AMD e IIFE
  sin cambios y comunicar claramente si se solicitan declaraciones para esos
  formatos; considerar su soporte en una fase posterior.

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

### 5. Documentar y aplicar lo aprendido a Jison

- Documentar instalación, ejemplos de consumo CommonJS y ESM, generación de
  declaraciones, extensiones y limitaciones de inferencia.
- Diseñar por separado las declaraciones de `jison` y de sus parsers
  generados: sus exports, resultados y acciones semánticas no son idénticos a
  los de un lexer. Reutilizar conceptos o tipos solo si los contratos coinciden.

## Criterios de aceptación

- Los consumidores TypeScript pueden utilizar la API del paquete instalado sin
  escribir declaraciones propias.
- Al solicitarlo, los lexers CommonJS y ESM incluyen declaraciones que se
  resuelven desde proyectos consumidores y corresponden a sus exports reales.
- La generación existente y los usuarios JavaScript no sufren cambios de
  comportamiento. La suite existente y las pruebas de tipos y ejecución pasan.
