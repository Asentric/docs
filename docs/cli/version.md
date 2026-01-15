# Version

The `asentric version` command displays the Asentric CLI version information.

## Usage

```bash
asentric version
```

## Description

Shows the version of the Asentric CLI tool currently installed. This is useful for:
- Verifying installation
- Checking compatibility
- Reporting issues

## Examples

### Basic Usage

```bash
$ asentric version
asentric version 1.0.0
```

### Verbose Output

Some versions may include additional information:

```bash
$ asentric version
asentric version 1.0.0
commit: abc123def456
built: 2026-01-06T12:00:00Z
```

## Output Format

The version command outputs:
- **Version number** - Semantic version (e.g., 1.0.0)
- **Commit hash** - Git commit (if available)
- **Build date** - Build timestamp (if available)

## Checking Installation

Use this command to verify your Asentric CLI installation:

```bash
# Check if asentric is installed
asentric version

# Expected output if installed:
# asentric version 1.0.0
```

## Related Commands

- [Init](/cli/init) - Create new project
- [Installation](/getting-started/installation) - Installation guide
