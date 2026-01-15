---
pagination_next: cli/version
---

# Init

The `asentric init` command creates a new Asentric watcher project with a ready-to-use structure.

## Usage

```bash
asentric init <project-name>
```

## Description

Creates a new Asentric project in the specified directory with:
- Project structure with config, rules, and entry point
- Default configuration files
- Example rule implementation
- Go module setup

## Arguments

| Argument | Required | Description |
|----------|----------|-------------|
| `<project-name>` | ✅ Yes | Name of the project directory to create |

## Examples

### Basic Usage

```bash
asentric init my-watcher
cd my-watcher
go mod tidy
```

### Custom Project Name

```bash
asentric init protocol-monitor
cd protocol-monitor
go mod tidy
```

## Generated Structure

After running `asentric init`, you'll get:

```
my-watcher/
├── config/
│   ├── asentric.yaml      # Runtime configuration
│   └── registry.yaml       # Target contracts
├── rules/
│   └── example_rule.go    # Example detection rule
├── abi/                    # Contract ABI files
│   └── .gitkeep
├── cmd/
│   └── watcher/
│       └── main.go        # Entry point
├── go.mod                  # Go module
└── README.md               # Project documentation
```

## Configuration Files

### config/asentric.yaml

Default runtime configuration:

```yaml
version: "1.0"

chain:
  id: 5003
  name: "Mantle Sepolia"
  rpcUrl: "https://rpc.sepolia.mantle.xyz"
  rpcWs: "wss://mantle-sepolia.drpc.org"

source:
  type: "websocket"
  url: "wss://mantle-sepolia.drpc.org"

sink:
  type: "console"
  url: ""

debug: true
```

### config/registry.yaml

Default target registry:

```yaml
targets:
  - address: "0xYourContractAddress"
    name: "Token Contract"
    abi_path: "abi/erc20.json"
```

## Example Rule

The generated `rules/example_rule.go` provides a template:

```go
package rules

import (
    "math/big"
    "github.com/asentric/asentric/pkg/asentric"
    "github.com/asentric/asentric/pkg/utils"
)

type ExampleRule struct {
    Threshold *big.Int
}

func NewExampleRule() *ExampleRule {
    threshold := new(big.Int)
    threshold.SetString("1000000000000000000", 10) // 1 token
    return &ExampleRule{Threshold: threshold}
}

func (r *ExampleRule) Name() string {
    return "example-rule"
}

func (r *ExampleRule) Severity() asentric.Severity {
    return asentric.SeverityHigh
}

func (r *ExampleRule) Evaluate(ctx asentric.Context) (*asentric.Alert, error) {
    for _, log := range ctx.Logs() {
        if log.Event.Name == "Transfer" {
            value := utils.GetFieldBigInt(log.Event.Fields, "value")
            if value != nil && value.Cmp(r.Threshold) > 0 {
                return asentric.NewAlert(r.Name(), "Large Transfer Detected", r.Severity()).
                    WithMetadata("value", value.String()), nil
            }
        }
    }
    return nil, nil
}
```

## Next Steps

After initialization:

1. **Edit Configuration** - Update `config/asentric.yaml` with your chain settings
2. **Add Targets** - Update `config/registry.yaml` with contracts to monitor
3. **Add ABI Files** - Place ABI JSON files in `abi/` directory
4. **Write Rules** - Create custom rules in `rules/` directory
5. **Run Watcher** - Execute `go run cmd/watcher/main.go`

## Options

Currently, `asentric init` has no additional options. All configuration is done through the generated files.

## Troubleshooting

### Error: Directory already exists

If the project directory already exists, the command will fail. Choose a different name or remove the existing directory.

### Error: Permission denied

Ensure you have write permissions in the current directory.

### Error: Go not found

Make sure Go is installed and available in your PATH. Asentric requires Go 1.22 or higher.

## Related Commands

- [Version](/cli/version) - Show Asentric version
- [Quick Start](/getting-started/quick-start) - Get started guide
- [Project Structure](/getting-started/project-structure) - Understand project layout
