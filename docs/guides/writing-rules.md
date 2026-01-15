---
pagination_next: guides/configuration
---

# Writing Rules

This guide explains how to write custom detection rules for Asentric SDK. Rules are the core of the security monitoring system - they implement your detection logic.

## Rule Basics

A rule is a Go struct that implements the `asentric.Rule` interface:

```go
type Rule interface {
    Name() string
    Severity() Severity
    Evaluate(ctx Context) (*Alert, error)
}
```

## Step-by-Step: Creating a Rule

### Step 1: Define the Rule Struct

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
```

### Step 2: Implement Name()

```go
func (r *LargeTransferRule) Name() string {
    return "large-transfer"
}
```

The name should be:
- **Unique** - No two rules should have the same name
- **Descriptive** - Clearly identify what the rule detects
- **Kebab-case** - Use lowercase with hyphens

### Step 3: Implement Severity()

```go
func (r *LargeTransferRule) Severity() asentric.Severity {
    return asentric.SeverityHigh
}
```

Choose the appropriate severity:
- `SeverityCritical` - Immediate action required
- `SeverityHigh` - Significant risk
- `SeverityMedium` - Moderate risk
- `SeverityLow` - Minor concern
- `SeverityInfo` - Informational

### Step 4: Implement Evaluate()

```go
func (r *LargeTransferRule) Evaluate(ctx asentric.Context) (*asentric.Alert, error) {
    // 1. Access context data
    for _, log := range ctx.Logs() {
        // 2. Check for specific events
        if log.Event.Name == "Transfer" {
            // 3. Extract event fields
            value := utils.GetFieldBigInt(log.Event.Fields, "value")
            from := utils.GetFieldString(log.Event.Fields, "from")
            to := utils.GetFieldString(log.Event.Fields, "to")
            
            // 4. Apply detection logic
            if value != nil && value.Cmp(r.Threshold) > 0 {
                // 5. Generate alert
                return asentric.NewAlert(
                    r.Name(),
                    "Large Transfer Detected",
                    r.Severity(),
                ).
                WithDescription("Transfer exceeds threshold").
                WithMetadata("value", value.String()).
                WithMetadata("from", from).
                WithMetadata("to", to), nil
            }
        }
    }
    
    // 6. Return nil if no detection
    return nil, nil
}
```

## Complete Example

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

func NewLargeTransferRule(threshold *big.Int) *LargeTransferRule {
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
                    WithDescription("Transfer amount exceeds configured threshold").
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

## Accessing Context Data

### Transaction Data

```go
tx := ctx.Tx()

// Transaction hash
txHash := tx.Hash

// From and To addresses
from := tx.From
to := tx.To

// Transaction value (in wei)
value := tx.Value()

// Gas information
gasLimit := tx.GasLimit
gasUsed := tx.GasUsed
```

### Block Data

```go
block := ctx.Block()

// Block number
blockNumber := block.Number

// Block timestamp
timestamp := block.Timestamp

// Block hash
blockHash := block.Hash
```

### Event Logs

```go
logs := ctx.Logs()

for _, log := range logs {
    // Contract address
    address := log.Address
    
    // Event name (decoded)
    eventName := log.Event.Name
    
    // Event fields (decoded)
    fields := log.Event.Fields
    
    // Extract specific fields
    value := utils.GetFieldBigInt(fields, "value")
    from := utils.GetFieldString(fields, "from")
}
```

## Utility Functions

Asentric provides utility functions for common operations:

### Field Extraction

```go
import "github.com/asentric/asentric/pkg/utils"

// Extract string field
value := utils.GetFieldString(fields, "from")

// Extract big.Int field
amount := utils.GetFieldBigInt(fields, "value")

// Extract address field
address := utils.GetFieldAddress(fields, "to")
```

### Address Utilities

```go
// Check if address is zero (mint/burn indicator)
isMint := utils.IsZeroAddress(from)

// Truncate address for display
short := utils.TruncateAddress("0x1234567890abcdef...")
// Returns: "0x1234...cdef"
```

### Token Formatting

```go
// Format token amount (wei to human-readable)
formatted := utils.FormatTokenAmount("1000000", 6)
// Returns: "1" (for 6 decimals)
```

## Common Patterns

### Pattern 1: Event-Based Detection

```go
func (r *MyRule) Evaluate(ctx asentric.Context) (*asentric.Alert, error) {
    for _, log := range ctx.Logs() {
        if log.Event.Name == "RoleGranted" {
            // Detect role changes
        }
    }
    return nil, nil
}
```

### Pattern 2: Value Threshold

```go
func (r *MyRule) Evaluate(ctx asentric.Context) (*asentric.Alert, error) {
    tx := ctx.Tx()
    if tx.Value().Cmp(r.Threshold) > 0 {
        return asentric.NewAlert(...), nil
    }
    return nil, nil
}
```

### Pattern 3: Address Whitelist/Blacklist

```go
func (r *MyRule) Evaluate(ctx asentric.Context) (*asentric.Alert, error) {
    tx := ctx.Tx()
    if r.isBlacklisted(tx.From) {
        return asentric.NewAlert(...), nil
    }
    return nil, nil
}
```

## Best Practices

### 1. Keep Rules Focused

One rule should detect one type of issue:

```go
// ✅ Good: Focused rule
type LargeTransferRule struct { ... }

// ❌ Bad: Too broad
type SecurityRule struct { ... }
```

### 2. Handle Nil Values

Always check for nil before using values:

```go
value := utils.GetFieldBigInt(fields, "value")
if value != nil && value.Cmp(r.Threshold) > 0 {
    // Safe to use value
}
```

### 3. Add Descriptive Metadata

Include relevant context in alert metadata:

```go
return asentric.NewAlert(...).
    WithMetadata("value", value.String()).
    WithMetadata("from", from).
    WithMetadata("to", to).
    WithMetadata("threshold", r.Threshold.String())
```

### 4. Use Constructor Functions

Provide constructors for easy initialization:

```go
func NewLargeTransferRule(threshold *big.Int) *LargeTransferRule {
    return &LargeTransferRule{Threshold: threshold}
}
```

### 5. Write Tests

Test all code paths:

```go
func TestLargeTransferRule(t *testing.T) {
    rule := NewLargeTransferRule(big.NewInt(1e18))
    
    // Test with value below threshold
    ctx1 := mockContextWithValue(big.NewInt(0.5e18))
    alert, err := rule.Evaluate(ctx1)
    require.NoError(t, err)
    require.Nil(t, alert)
    
    // Test with value above threshold
    ctx2 := mockContextWithValue(big.NewInt(2e18))
    alert, err = rule.Evaluate(ctx2)
    require.NoError(t, err)
    require.NotNil(t, alert)
}
```

## Registering Rules

After creating a rule, register it in your watcher:

```go
// cmd/watcher/main.go
engine := asentric.NewEngine()
engine.RegisterRule(rules.NewLargeTransferRule(big.NewInt(1e18)))
```

## Next Steps

- Learn about [Configuration](/guides/configuration)
- See [Alert Sinks](/guides/alert-sinks)
- Check [API Reference](/api-reference/rule)
