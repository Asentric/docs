---
pagination_next: #
---

# Simple Watcher

This example demonstrates a complete Asentric watcher that monitors ERC20 token transfers and detects large transfers.

## Overview

The simple watcher:
- Monitors ERC20 Transfer events
- Detects transfers above a threshold
- Sends alerts to console
- Runs on Mantle Sepolia testnet

## Project Structure

```
simple-watcher/
├── config/
│   ├── asentric.yaml
│   └── registry.yaml
├── rules/
│   └── large_transfer.go
├── abi/
│   └── erc20.json
├── cmd/
│   └── watcher/
│       └── main.go
└── go.mod
```

## Step 1: Initialize Project

```bash
asentric init simple-watcher
cd simple-watcher
go mod tidy
```

## Step 2: Configuration

### config/asentric.yaml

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

```yaml
targets:
  - address: "0x09Bc4E0D864854c6aFB6eB9A9cdF58aC190D0dF9"  # Example ERC20 on Mantle Sepolia
    name: "USDC Token"
    abi_path: "abi/erc20.json"
```

## Step 3: Add ERC20 ABI

Create `abi/erc20.json` with the ERC20 ABI (you can get this from Etherscan or Remix):

```json
[
  {
    "anonymous": false,
    "inputs": [
      {"indexed": true, "name": "from", "type": "address"},
      {"indexed": true, "name": "to", "type": "address"},
      {"indexed": false, "name": "value", "type": "uint256"}
    ],
    "name": "Transfer",
    "type": "event"
  }
]
```

## Step 4: Create Rule

Create `rules/large_transfer.go`:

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
    // Threshold: 1,000 tokens (assuming 18 decimals)
    threshold := new(big.Int)
    threshold.SetString("1000000000000000000000", 10)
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
            from := utils.GetFieldString(log.Event.Fields, "from")
            to := utils.GetFieldString(log.Event.Fields, "to")
            
            if value != nil && value.Cmp(r.Threshold) > 0 {
                isMint := utils.IsZeroAddress(from)
                isBurn := utils.IsZeroAddress(to)
                
                title := "Large Transfer Detected"
                if isMint {
                    title = "Large Token Mint Detected"
                } else if isBurn {
                    title = "Large Token Burn Detected"
                }
                
                return asentric.NewAlert(r.Name(), title, r.Severity()).
                    WithDescription("Transfer amount exceeds 1,000 tokens").
                    WithMetadata("value", value.String()).
                    WithMetadata("from", from).
                    WithMetadata("to", to).
                    WithMetadata("isMint", isMint).
                    WithMetadata("isBurn", isBurn), nil
            }
        }
    }
    return nil, nil
}
```

## Step 5: Entry Point

The generated `cmd/watcher/main.go` should look like:

```go
package main

import (
    "context"
    "log"
    "os"
    "os/signal"
    
    "github.com/asentric/asentric/pkg/asentric"
    "simple-watcher/rules"
)

func main() {
    // Load configuration
    config, err := asentric.LoadConfig("config/asentric.yaml")
    if err != nil {
        log.Fatal("Failed to load config:", err)
    }
    
    // Create engine and register rules
    engine := asentric.NewEngine()
    engine.RegisterRule(rules.NewLargeTransferRule())
    
    // Create runtime
    runtime, err := asentric.NewRuntime(config, engine)
    if err != nil {
        log.Fatal("Failed to create runtime:", err)
    }
    
    // Start runtime
    ctx, cancel := signal.NotifyContext(context.Background(), os.Interrupt, os.Kill)
    defer cancel()
    
    log.Println("Starting watcher...")
    if err := runtime.Start(ctx); err != nil {
        log.Fatal("Runtime error:", err)
    }
    
    log.Println("Watcher stopped")
}
```

## Step 6: Run Watcher

```bash
go run cmd/watcher/main.go
```

Expected output:

```
Starting watcher...
===========================================
  simple-watcher - Asentric Watcher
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

## Step 7: Receive Alerts

When a large transfer is detected, you'll see:

```
[ALERT] large-transfer - Large Transfer Detected
  Severity: HIGH
  Rule: large-transfer
  Title: Large Transfer Detected
  Description: Transfer amount exceeds 1,000 tokens
  Metadata:
    value: 2000000000000000000000
    from: 0x1234...
    to: 0x5678...
    isMint: false
    isBurn: false
  Context:
    Chain: Mantle Sepolia (5003)
    Block: 12345678
    Tx: 0xabc123...
```

## Customization

### Change Threshold

Modify the threshold in the rule:

```go
func NewLargeTransferRule() *LargeTransferRule {
    // 10,000 tokens instead of 1,000
    threshold := new(big.Int)
    threshold.SetString("10000000000000000000000", 10)
    return &LargeTransferRule{Threshold: threshold}
}
```

### Add More Rules

Create additional rules in `rules/`:

```go
// rules/suspicious_transfer.go
type SuspiciousTransferRule struct { ... }
```

Register them:

```go
engine.RegisterRule(rules.NewLargeTransferRule())
engine.RegisterRule(rules.NewSuspiciousTransferRule())
```

### Use Webhook Sink

Update `config/asentric.yaml`:

```yaml
sink:
  type: "webhook"
  url: "https://your-webhook.com/alerts"
```

## Testing

Test your rule with unit tests:

```go
// rules/large_transfer_test.go
package rules

import (
    "math/big"
    "testing"
    "github.com/asentric/asentric/pkg/asentric"
    "github.com/stretchr/testify/require"
)

func TestLargeTransferRule(t *testing.T) {
    rule := NewLargeTransferRule()
    
    // Test with value below threshold
    ctx1 := mockContextWithTransfer(big.NewInt(500e18))
    alert, err := rule.Evaluate(ctx1)
    require.NoError(t, err)
    require.Nil(t, alert)
    
    // Test with value above threshold
    ctx2 := mockContextWithTransfer(big.NewInt(2000e18))
    alert, err = rule.Evaluate(ctx2)
    require.NoError(t, err)
    require.NotNil(t, alert)
    require.Equal(t, "large-transfer", alert.Rule)
}
```

## Next Steps

- Learn [How to Write Rules](/guides/writing-rules)
- See [Configuration Guide](/guides/configuration)
- Check [API Reference](/api-reference/engine)
