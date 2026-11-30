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