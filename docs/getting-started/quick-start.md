# Quick Start

This guide will help you create your first watcher with Asentric SDK in 5 minutes.

## Step 1: Create New Project

```bash
asentric init my-watcher
cd my-watcher
go mod tidy
```

This will create a project structure with default configuration:

```
my-watcher/
├── config/
│   ├── asentric.yaml      # Runtime configuration
│   └── registry.yaml       # Target contracts
├── rules/
│   └── example_rule.go    # Example detection rule
├── abi/                    # Contract ABI files
├── cmd/
│   └── watcher/
│       └── main.go         # Entry point
├── go.mod
└── README.md
```

## Step 2: Configuration

Edit `config/asentric.yaml` to configure chain and sink:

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
  type: "console"      # Options: console, webhook
  url: ""              # Required if type is webhook

debug: true
```

Edit `config/registry.yaml` to add target contracts:

```yaml
targets:
  - address: "0xYourContractAddress"
    name: "Token Contract"
    abi_path: "abi/erc20.json"
```

## Step 3: Write Rule (Optional)

Edit `rules/example_rule.go` or create a new rule:

```go
package rules

import (
    "math/big"
    "github.com/asentric/asentric/pkg/asentric"
    "github.com/asentric/asentric/pkg/utils"
)

type LargeTransferRule struct {
    Threshold *big.Int
}

func NewLargeTransferRule() *LargeTransferRule {
    threshold := new(big.Int)
    threshold.SetString("1000000000000000000", 10) // 1 token
    return &LargeTransferRule{Threshold: threshold}
}

func (r *LargeTransferRule) Name() string {
    return "large-transfer"
}

func (r *LargeTransferRule) Severity() asentric.Severity {
    return asentric.SeverityHigh
}

func (r *LargeTransferRule) Evaluate(ctx asentric.Context) (*asentric.Alert, error) {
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

## Step 4: Run Watcher

```bash
go run cmd/watcher/main.go
```

Expected output:

```
===========================================
  my-watcher - Asentric Watcher
===========================================
[OK] Rules registered
Connecting to Mantle Sepolia...
[OK] Runtime ready
-------------------------------------------
Chain:  Mantle Sepolia (ID: 5003)
Source: websocket
Sink:   console
-------------------------------------------
Listening for events... (Press Ctrl+C to stop)
```

## Step 5: Receive Alerts

When a rule is triggered, you'll see an alert in the console:

```
[ALERT] large-transfer - Large Transfer Detected
  Severity: HIGH
  Value: 2000000000000000000
  Tx: 0xabc123...
```

## Next Steps

- Learn more about [Project Structure](/getting-started/project-structure)
- Read the [Writing Rules](/guides/writing-rules) guide
- See [Configuration Guide](/guides/configuration)
