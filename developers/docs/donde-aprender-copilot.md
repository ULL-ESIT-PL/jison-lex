# Aprender GitHub Copilot

## Pregunta 1

Quiero aprender a usar github copilot con mayor profundidad (archivos de sesión, etc.) ¿Que tutoriales me recomiendas?

# Respuesta 1 (GH copilot)

Te recomendaría este recorrido, centrado en sesiones y personalización:

1. **[Datos de sesión de Copilot CLI](https://docs.github.com/en/copilot/how-tos/copilot-cli/use-copilot-cli/chronicle)**. El más directamente relacionado con tu interés: explica `/resume`, `/session info`, checkpoints, exportación y búsqueda del historial.

2. **[El directorio `~/.copilot`](https://docs.github.com/en/copilot/reference/copilot-cli-reference/cli-config-dir-reference)**. Es la referencia para entender `session-state/`, `session-store.db`, logs, configuración, agentes y *skills*.

3. **[Historial de sesiones en VS Code](https://code.visualstudio.com/docs/agents/run/sessions/session-history)**. Explica cómo exportar conversaciones, buscar sesiones y configurar la sincronización. Importante: las sesiones iniciadas en un IDE pueden almacenarse de forma distinta a las de CLI.

4. **[Datos, privacidad y sincronización](https://docs.github.com/en/copilot/concepts/security-governance-and-network-settings/session-data)**. Aclara qué se guarda localmente, qué se sincroniza y quién puede acceder.

5. **[Personalizar Copilot en VS Code — Microsoft Learn](https://learn.microsoft.com/en-us/training/modules/configure-customize-github-copilot-visual-studio-code/)**. Tutorial práctico sobre instrucciones, prompts y agentes personalizados; su ejercicio utiliza C#.

6. **[GitHub Skills: Getting Started with Copilot](https://github.com/skills/getting-started-with-github-copilot)**. Ejercicio guiado si quieres repasar las distintas formas de interactuar con Copilot.

Para empezar de forma práctica, probaría `/session info`, `/session checkpoints` y `/share file` **en Copilot CLI**, y compararía ese resultado con **Chat: Export Chat...** en VS Code. Los comandos disponibles pueden variar según la versión.

Antes de compartir una exportación, revisa su contenido: puede incluir código, conversaciones o salidas sensibles.

## Pregunta 2

¿Que diferencias hay entre la CLI "copilot" y la versión integrada en VSCode?

## Respuesta 2 (GH copilot)

Compararé las dos interfaces usando la documentación actual y la guía que tienes en el repositorio.


La diferencia principal es **dónde y cómo trabajas**, no necesariamente el modelo: ambas interfaces pueden usar agentes que leen archivos, proponen cambios y ejecutan herramientas.

| | `copilot` en terminal | Copilot integrado en VS Code |
|---|---|---|
| **Interfaz** | Conversación en la terminal. | Chat, selección de código, sugerencias mientras escribes y revisión visual de cambios. |
| **Uso típico** | Trabajo centrado en comandos y automatización con `copilot -p`. | Trabajo interactivo junto al editor, pruebas y depurador. |
| **Sesiones** | Comandos como `/resume` y `/session info`; datos locales en `~/.copilot/session-state/`. | Lista de sesiones y exportación desde la interfaz; el almacenamiento depende del tipo de sesión. |
| **Permisos** | Confirmaciones y opciones de línea de comandos. | Controles y confirmaciones integrados en VS Code. |

**Pueden colaborar.** Ejecutar `copilot` en la terminal de VS Code sigue siendo una sesión de CLI, pero puedes conectarla al editor con `/ide`: así la CLI puede recibir tu selección y mostrar cambios como diffs. Además, VS Code puede abrir algunas sesiones compatibles de CLI; no todas las sesiones son intercambiables.

Ambos admiten instrucciones y agentes personalizados, pero conviene comprobar **qué configuración carga cada interfaz**. La disponibilidad de modelos, funciones y sincronización también depende de la versión, el plan y las políticas.

Para tu caso, usaría **VS Code para explorar y revisar código visualmente**, y **CLI para estudiar sesiones y experimentar con automatización**. Tu [guía de CLI](./copilot-cli-guide.md) recoge las opciones de la versión que has consultado.

Fuentes: 
- [Copilot CLI](https://docs.github.com/en/copilot/concepts/copilot-surfaces/copilot-cli), 
- [conexión con VS Code](https://docs.github.com/en/copilot/how-tos/copilot-cli/use-copilot-cli/connecting-vs-code) y 
- [gestión de sesiones en VS Code](https://code.visualstudio.com/docs/agents/run/sessions/manage-sessions).


## Pregunta 3
Comentas que debo usar **CLI para estudiar sesiones y experimentar con automatización**. ¿Podrías elaborar un poco más?

## Respuesta 3 (GH copilot)

Lo concretaré con ejercicios de sesión y automatización, distinguiendo lo que aporta la CLI de lo que también puedes hacer en VS Code.


Sí. Matizaría mi recomendación: **VS Code también permite estudiar sesiones**; la ventaja de la CLI es que expone comandos y facilita incorporarlos a scripts.

### 1. Experimentar con una sesión

En la terminal, dentro del proyecto:

```bash
copilot --name "Aprender sesiones"
```

La opción `--name` crea una sesión con un nombre descriptivo. 

Una vez dentro, puedes pedirle que explique `@index.js` (El `@` indica que es un archivo del proyecto) y después probar:

```text
/session info
/session files
/session checkpoints
```

El primero muestra el identificador y datos de la sesión; el segundo, archivos auxiliares de la sesión, **no los archivos del proyecto**. Los checkpoints pueden estar vacíos si aún no se ha compactado el contexto.

Tras salir, `copilot --resume` abre un selector para continuarla. También puedes probar `/fork` para crear una copia de la conversación y explorar otra idea.

### 2. Examinar los archivos locales

La CLI guarda por defecto sus sesiones bajo `~/.copilot/session-state/` y utiliza una base SQLite para búsquedas entre sesiones. Puedes empezar por ver los nombres, sin modificar nada:

```bash
ls -la ~/.copilot/session-state/
```

Usa el identificador mostrado por `/session info` para localizar tu sesión. Es mejor tratar estos archivos como **datos internos**: consultar y exportar mediante la CLI antes que editarlos directamente.

Dentro de la sesión, `/share file` exporta la conversación a Markdown. Revísala antes de compartirla: puede contener código y resultados de herramientas.

### 3. Consultar el historial

Dentro de la CLI puedes probar:

```text
/chronicle search lexer
/chronicle tips
```

El primero busca un tema en sesiones anteriores; el segundo propone consejos basados en tu uso. Al consultar el historial, Copilot puede enviar datos relevantes de esas sesiones al modelo.

### 4. Automatizar una consulta

El modo `-p` ejecuta una petición y termina, por lo que puede usarse desde scripts:

```bash
copilot -p 'Resume la responsabilidad de @index.js en cinco puntos. No modifiques archivos.' -s
```

`-s` reduce la salida a la respuesta. A partir de ahí podrías capturarla o redirigirla, teniendo presente que una respuesta del modelo **no sustituye a una prueba automática**.

En automatizaciones, concede solo los permisos necesarios: evita `--allow-all-tools` como opción predeterminada. Las instrucciones en el prompt, como «no modifiques archivos», no sustituyen a los controles de permisos.

**Para profundizar:** [sesiones de CLI](https://docs.github.com/en/copilot/how-tos/copilot-cli/use-copilot-cli/chronicle) y [uso programático](https://docs.github.com/en/copilot/how-tos/copilot-cli/automate-copilot-cli/run-cli-programmatically). Las opciones pueden variar con la versión; `copilot --help` y `/help` muestran las disponibles en tu instalación.