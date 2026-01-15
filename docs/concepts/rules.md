# Rules

Rules are the core of Asentric SDK. They implement detection logic as pure functions that evaluate blockchain events and generate alerts when suspicious activity is detected.

## What are Rules?

Rules are Go structs that implement the `asentric.Rule` interface. They:

- **Evaluate** blockchain events against security heuristics
- **Generate alerts** when conditions are met
- **Are pure functions** - no side effects, no I/O
- **Are deterministic** - same input always produces same output
- **Are testable** - easy to unit test

## Rule Interface

```go
type Rule interface {
    // Name returns unique identifier for this rule
    Name() string
    
    // Severity returns the severity level of alerts produced
    Severity() Severity
    
    // Evaluate runs the rule logic against the context
    // Returns Alert if condition is met, nil otherwise
    // Returns error if evaluation fails
    Evaluate(ctx Context) (*Alert, error)
}
```

## Rule Characteristics

### Must Be Pure Functions

Rules **MUST**:
- ✅ Be deterministic (same input produces same output)
- ✅ Be side-effect free (no I/O, no network calls)
- ✅ Not mutate context
- ✅ Return `nil, nil` when no detection

Rules **MUST NOT**:
- ❌ Perform I/O operations
- ❌ Access global state
- ❌ Depend on external services
- ❌ Store state between evaluations

### Example Rule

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
            
            if value != nil && value.Cmp(r.Threshold) > 0 {
                isMint := utils.IsZeroAddress(from)
                title := "Large Transfer Detected"
                if isMint {
                    title = "Token Mint Detected"
                }
                
                return asentric.NewAlert(r.Name(), title, r.Severity()).
                    WithDescription("Transfer exceeds threshold").
                    WithMetadata("value", value.String()).
                    WithMetadata("from", from).
                    WithMetadata("isMint", isMint), nil
            }
        }
    }
    return nil, nil
}
```

## Severity Levels

Rules must return a severity level that indicates the importance of the alert:

| Severity | Description | Use Case |
|----------|-------------|----------|
| `CRITICAL` | Immediate action required | Exploit in progress, large fund movement |
| `HIGH` | Significant risk | Large withdrawals, role changes |
| `MEDIUM` | Moderate risk | Unusual patterns, new interactions |
| `LOW` | Minor concern | Informational alerts |
| `INFO` | Informational | General notifications |

## Rule Execution

### Execution Order

Rules are executed **sequentially** in registration order:

```go
engine := asentric.NewEngine()
engine.RegisterRule(&Rule1{})  // Executed first
engine.RegisterRule(&Rule2{})  // Executed second
engine.RegisterRule(&Rule3{})  // Executed third
```

### Execution Flow

1. **Context Creation** - Dispatcher builds context from event
2. **Rule Evaluation** - Engine calls `Evaluate()` on each rule
3. **Alert Generation** - Rules return alerts if conditions met
4. **Alert Delivery** - Alerts sent to configured sinks

### Error Handling

- **Rule Errors** - Logged, processing continues
- **Rule Panics** - Recovered, `ErrRulePanic` returned, processing continues
- **Multiple Alerts** - All triggered rules generate alerts

## Common Rule Patterns

### Pattern 1: Event-Based Detection

```go
func (r *MyRule) Evaluate(ctx asentric.Context) (*asentric.Alert, error) {
    for _, log := range ctx.Logs() {
        if log.Event.Name == "Transfer" {
            // Check conditions
        }
    }
    return nil, nil
}
```

### Pattern 2: Transaction Value Detection

```go
func (r *MyRule) Evaluate(ctx asentric.Context) (*asentric.Alert, error) {
    tx := ctx.Tx()
    if tx.Value().Cmp(r.Threshold) > 0 {
        return asentric.NewAlert(...), nil
    }
    return nil, nil
}
```

### Pattern 3: Address-Based Detection

```go
func (r *MyRule) Evaluate(ctx asentric.Context) (*asentric.Alert, error) {
    tx := ctx.Tx()
    if utils.IsZeroAddress(tx.To.String()) {
        // Contract creation
    }
    return nil, nil
}
```

## Testing Rules

Rules are pure functions, making them easy to test:

```go
func TestLargeTransferRule(t *testing.T) {
    ctx := mockContextWithTransfer(big.NewInt(2e18))
    rule := NewLargeTransferRule(big.NewInt(1e18))
    
    alert, err := rule.Evaluate(ctx)
    
    require.NoError(t, err)
    require.NotNil(t, alert)
    assert.Equal(t, "large-transfer", alert.Rule)
    assert.Equal(t, asentric.SeverityHigh, alert.Severity)
}
```

## Best Practices

1. **Keep Rules Focused** - One rule, one concern
2. **Use Descriptive Names** - Clear rule identifiers
3. **Add Metadata** - Include relevant context in alerts
4. **Handle Edge Cases** - Check for nil values, empty slices
5. **Write Tests** - Test all code paths
6. **Document Thresholds** - Explain why values are chosen

## Next Steps

- Learn [How to Write Rules](/guides/writing-rules)
- See [Rule API Reference](/api-reference/rule)
- Check [Examples](/examples/simple-watcher)
