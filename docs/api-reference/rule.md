# Rule

The `Rule` interface defines the contract for detection rules in Asentric SDK. Rules implement custom security detection logic.

## Interface Definition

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

## Methods

### Name

```go
Name() string
```

Returns a unique identifier for the rule. Used in alerts and logging.

**Requirements:**
- Must be unique across all rules
- Should be descriptive (e.g., "large-transfer", "role-change")
- Use kebab-case (lowercase with hyphens)

**Example:**
```go
func (r *LargeTransferRule) Name() string {
    return "large-transfer"
}
```

### Severity

```go
Severity() Severity
```

Returns the severity level of alerts produced by this rule.

**Severity Levels:**
- `SeverityCritical` - Immediate action required
- `SeverityHigh` - Significant risk
- `SeverityMedium` - Moderate risk
- `SeverityLow` - Minor concern
- `SeverityInfo` - Informational

**Example:**
```go
func (r *LargeTransferRule) Severity() asentric.Severity {
    return asentric.SeverityHigh
}
```

### Evaluate

```go
Evaluate(ctx Context) (*Alert, error)
```

Runs the rule logic against the provided context.

**Parameters:**
- `ctx` - Execution context with transaction and log data

**Returns:**
- `*Alert` - Alert if condition is met, `nil` otherwise
- `error` - Error if evaluation fails

**Return Values:**
- `(alert, nil)` - Detection triggered, alert generated
- `(nil, nil)` - No detection, continue processing
- `(nil, error)` - Evaluation error, logged and processing continues

**Example:**
```go
func (r *LargeTransferRule) Evaluate(ctx asentric.Context) (*asentric.Alert, error) {
    for _, log := range ctx.Logs() {
        if log.Event.Name == "Transfer" {
            value := utils.GetFieldBigInt(log.Event.Fields, "value")
            if value != nil && value.Cmp(r.Threshold) > 0 {
                return asentric.NewAlert(
                    r.Name(),
                    "Large Transfer Detected",
                    r.Severity(),
                ).WithMetadata("value", value.String()), nil
            }
        }
    }
    return nil, nil
}
```

## Rule Invariants

Rules must maintain these invariants:

- ✅ **Pure function** - No side effects
- ✅ **Deterministic** - Same input → Same output
- ✅ **No I/O** - No network, file, or database access
- ✅ **No global state** - Stateless between evaluations
- ✅ **Max 1 alert** - Return at most one alert per evaluation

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

## Best Practices

### 1. Keep Rules Focused

One rule should detect one type of issue:

```go
// ✅ Good
type LargeTransferRule struct { ... }

// ❌ Bad - too broad
type SecurityRule struct { ... }
```

### 2. Handle Nil Values

Always check for nil before using values:

```go
value := utils.GetFieldBigInt(fields, "value")
if value != nil && value.Cmp(r.Threshold) > 0 {
    // Safe to use
}
```

### 3. Return Descriptive Alerts

Include relevant metadata in alerts:

```go
return asentric.NewAlert(...).
    WithDescription("Detailed explanation").
    WithMetadata("value", value.String()).
    WithMetadata("threshold", r.Threshold.String())
```

### 4. Use Constructor Functions

Provide constructors for easy initialization:

```go
func NewLargeTransferRule(threshold *big.Int) *LargeTransferRule {
    return &LargeTransferRule{Threshold: threshold}
}
```

## Testing Rules

Rules are pure functions, making them easy to test:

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
    assert.Equal(t, "large-transfer", alert.Rule)
}
```

## Related Types

- [Engine](/api-reference/engine) - Rule execution engine
- [Context](/api-reference/context) - Execution context
- [Alert](/api-reference/alert) - Alert structure

## Next Steps

- Learn [How to Write Rules](/guides/writing-rules)
- See [Context API](/api-reference/context)
- Check [Alert API](/api-reference/alert)
