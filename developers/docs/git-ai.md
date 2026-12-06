# git-ai

## Pregunta 1: ¿Cómo se marcan los cambios de un agente de IA en Git?

Cuando uso git-ai ¿debo hacer git  checkpoint antes y después de la modificación por el agente?

## Respuesta 1 (Claude)

**Normalmente no tienes que hacerlo a mano.** `git-ai install-hooks` configura hooks en agentes como Claude Code o Cursor, y el agente los ejecuta solo. Git AI requiere dos hooks: uno antes y otro después de que el agente edite código. El checkpoint previo marca como humanos los cambios hechos desde la última edición del agente, y el posterior marca como IA el código recién insertado.

Un matiz: el comando es `git-ai checkpoint` (o `git ai checkpoint`), no un `git checkpoint` genérico. Y no es un commit. Los checkpoints son temporales y se guardan en `.git/ai` hasta que haces el commit, momento en que se condensan en el registro de autoría (git notes).

**Cuándo sí hacerlo manualmente:**
- **Con un agente sin integración completa** (o uno propio): debes llamar a `git-ai checkpoint` antes de editar y a `git-ai checkpoint <agente>` después. Es lo que exige la guía para integrar agentes.
- **Tras editar a mano en medio de una sesión:** no es imprescindible, porque las líneas que editas tú entre ejecuciones del agente se registran como humanas en el siguiente pre-checkpoint. Pero un `git-ai checkpoint` manual antes de lanzar al agente lo deja explícito.

**Un caso límite:** en algunas integraciones, las herramientas de edición solo emiten el checkpoint posterior. Entonces las ediciones sin commitear que hiciste tú antes en el mismo archivo se atribuirían también al agente. Si dudas, haz un `git-ai checkpoint` (sin preset, que marca como humano) justo antes de pedirle algo al agente.

Para verificar que funciona: `git-ai status`, y tras el commit `git-ai blame` sobre el archivo.