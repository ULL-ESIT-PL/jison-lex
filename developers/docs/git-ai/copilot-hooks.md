# Explicación de los campos del hook git-ai para Copilot (por copilot cli)

Fichero : `~/.copilot/hooks/git-ai.json`

## Estructura general

```json
{
  "hooks": {                    // Contenedor principal de todos los hooks
    "PostToolUse": [ ... ],     // Evento: Después de usar una herramienta
    "PreToolUse": [ ... ]       // Evento: Antes de usar una herramienta
  }
}
```

## Desglose completo

### 1. **`hooks`** (nivel raíz)
- Contenedor que agrupa todas las definiciones de hooks para Copilot
- Es el punto de entrada que Copilot lee

### 2. **`PostToolUse`** / **`PreToolUse`** (eventos)

| Campo | Cuándo se ejecuta | Significado |
|-------|------------------|------------|
| **`PostToolUse`** | ✅ **Después** de que Copilot ejecute una herramienta | "Post" = Después. Se dispara cuando una herramienta termina |
| **`PreToolUse`** | ⏭️ **Antes** de que Copilot ejecute una herramienta | "Pre" = Antes. Se dispara justo antes de ejecutar una herramienta |

### 3. **Array `[ ]`** dentro de cada evento
- Permite definir **múltiples acciones** por evento
- En tu caso, cada evento tiene 1 acción (un objeto dentro del array)

### 4. **`command`** (dentro de cada acción)
```bash
/Users/casianorodriguezleon/.git-ai/bin/git-ai checkpoint github-copilot --hook-input stdin
```
- **Comando para macOS/Linux** (bash, sh, zsh)
- Se ejecuta en la terminal predeterminada
- Parámetros:
  - `checkpoint` → le dice a git-ai que guarde un punto de control
  - `github-copilot` → identifica que el checkpoint viene de Copilot
  - `--hook-input stdin` → recibe datos del hook por entrada estándar

### 5. **`powershell`** (dentro de cada acción)
```powershell
& '/Users/casianorodriguezleon/.git-ai/bin/git-ai' checkpoint github-copilot --hook-input stdin
```
- **Comando para Windows PowerShell**
- El `&` es el operador de invocación de comandos en PowerShell
- **Mismo propósito** que el campo `command`, pero con sintaxis de PowerShell

### 6. **`type`**
- **Valor**: `"command"`
- Indica el **tipo de acción** a ejecutar
- Otros valores posibles: `"script"`, `"webhook"`, etc. (depende de Copilot)
- En tu caso, es un comando directo a ejecutar

---

## Flujo en tu configuración

```
Copilot ejecuta una herramienta
         ↓
   PreToolUse (antes)
   ├─ Ejecuta git-ai checkpoint
   │
Herramienta se ejecuta
   │
   PostToolUse (después)
   └─ Ejecuta git-ai checkpoint
```

Ambos eventos llaman a **git-ai para crear checkpoints** antes y después de cada acción.

---
## Nuevos nombres de eventos en Copilot

`git-ai` 1.7.7 tiene desactualizados los nombres de eventos `PreToolUse` y `PostToolUse`. Ahora Copilot CLI usa:


* PreToolUse → preToolUse
* PostToolUse → postToolUse

La parte documentada por Copilot CLI se puede consultar directamente con:

```
copilot help hooks
copilot help config
```

Ahí se indica que:

* PreToolUse y PostToolUse siguen siendo compatibles.
* Esos nombres usan campos Claude Code: session_id, tool_name, tool_input.
* preToolUse y postToolUse usan campos Copilot: sessionId, toolName, toolArgs.