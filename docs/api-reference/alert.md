# Alert

The `Alert` type represents a detection result from a rule. Alerts are sent to configured sinks (console, webhook, etc.) when rules detect suspicious activity.

## Type Definition

```go
type Alert struct {
    Rule        string                 // Rule identifier
    Severity    Severity               // Alert severity level
    Title       string                 // Short title
    Description string                 // Detailed description
    Timestamp   time.Time              // Alert timestamp
    Metadata    map[string]interface{} // Flexible metadata
    Ref         *ExecutionRef          // Execution context reference
}

type ExecutionRef struct {
    TxHash      string
    BlockNumber uint64
    LogIndex    int
}

type Severity string

const (
    SeverityCritical Severity = "CRITICAL"
    SeverityHigh     Severity = "HIGH"
    SeverityMedium   Severity = "MEDIUM"
    SeverityLow      Severity = "LOW"
    SeverityInfo     Severity = "INFO"
)
```

## Constructor

### NewAlert

```go
func NewAlert(rule, title string, severity Severity) *Alert
```

Creates a new alert with required fields. Timestamp is automatically set to current time.

**Parameters:**
- `rule` - Rule identifier (from `Rule.Name()`)
- `title` - Short alert title
- `severity` - Alert severity level

**Example:**
```go
alert := asentric.NewAlert(
    "large-transfer",
    "Large Transfer Detected",
    asentric.SeverityHigh,
)
```

## Methods

### WithDescription

```go
func (a *Alert) WithDescription(desc string) *Alert
```

Sets the alert description. Returns self for method chaining.

**Example:**
```go
alert := asentric.NewAlert(...).
    WithDescription("Transfer amount exceeds configured threshold")
```

### WithMetadata

```go
func (a *Alert) WithMetadata(key string, value interface{}) *Alert
```

Adds a key-value pair to metadata. Returns self for method chaining.

**Example:**
```go
alert := asentric.NewAlert(...).
    WithMetadata("value", value.String()).
    WithMetadata("from", from).
    WithMetadata("to", to).
    WithMetadata("isMint", isMint)
```

### WithRef

```go
func (a *Alert) WithRef(ref *ExecutionRef) *Alert
```

Sets the execution reference. Returns self for method chaining.

**Example:**
```go
ref := asentric.NewExecutionRef(txHash, blockNumber, logIndex)
alert := asentric.NewAlert(...).WithRef(ref)
```

## Helper Functions

### NewExecutionRef

```go
func NewExecutionRef(txHash string, blockNumber uint64, logIndex int) *ExecutionRef
```

Creates a new execution reference.

**Example:**
```go
ref := asentric.NewExecutionRef(
    "0xabc123...",
    12345678,
    0,
)
```

## Severity Levels

| Severity | Description | Use Case |
|----------|-------------|----------|
| `CRITICAL` | Immediate action required | Exploit in progress, large fund movement |
| `HIGH` | Significant risk | Large withdrawals, role changes |
| `MEDIUM` | Moderate risk | Unusual patterns, new interactions |
| `LOW` | Minor concern | Informational alerts |
| `INFO` | Informational | General notifications |

## Complete Example

```go
func (r *LargeTransferRule) Evaluate(ctx asentric.Context) (*asentric.Alert, error) {
    // ... detection logic ...
    
    return asentric.NewAlert(
        r.Name(),
        "Large Transfer Detected",
        r.Severity(),
    ).
    WithDescription("Transfer amount exceeds configured threshold of 1 token").
    WithMetadata("value", value.String()).
    WithMetadata("from", from).
    WithMetadata("to", to).
    WithMetadata("isMint", isMint).
    WithRef(asentric.NewExecutionRef(
        ctx.Tx().Hash.String(),
        ctx.Block().Number,
        0,
    )), nil
}
```

## Alert Format

### Console Output

```
[ALERT] large-transfer - Large Transfer Detected
  Severity: HIGH
  Rule: large-transfer
  Title: Large Transfer Detected
  Description: Transfer amount exceeds configured threshold
  Metadata:
    value: 2000000000000000000
    from: 0x1234...
    to: 0x5678...
    isMint: false
  Context:
    Chain: Mantle Sepolia (5003)
    Block: 12345678
    Tx: 0xabc123...
```

### Webhook JSON

```json
{
  "rule": "large-transfer",
  "severity": "HIGH",
  "title": "Large Transfer Detected",
  "description": "Transfer amount exceeds configured threshold",
  "timestamp": "2026-01-06T12:00:00Z",
  "metadata": {
    "value": "2000000000000000000",
    "from": "0x1234...",
    "to": "0x5678...",
    "isMint": false
  },
  "ref": {
    "txHash": "0xabc123...",
    "blockNumber": 12345678,
    "logIndex": 0
  },
  "network": {
    "name": "Mantle Sepolia",
    "chainId": 5003
  }
}
```

## Best Practices

### 1. Descriptive Titles

Use clear, actionable titles:

```go
// ✅ Good
"Large Transfer Detected"
"Role Change Detected"
"Contract Upgrade Detected"

// ❌ Bad
"Alert"
"Issue"
"Problem"
```

### 2. Detailed Descriptions

Include context in descriptions:

```go
WithDescription("Transfer of 2,000,000 USDC detected from vault address 0x...")
```

### 3. Rich Metadata

Include all relevant information:

```go
WithMetadata("value", value.String()).
WithMetadata("valueFormatted", formatToken(value, decimals)).
WithMetadata("from", from).
WithMetadata("to", to).
WithMetadata("threshold", threshold.String())
```

### 4. Appropriate Severity

Choose severity based on risk level:

```go
// Critical - Immediate action needed
asentric.SeverityCritical

// High - Significant risk
asentric.SeverityHigh

// Medium - Moderate risk
asentric.SeverityMedium
```

## Related Types

- [Rule Interface](/api-reference/rule) - Generates alerts
- [Engine](/api-reference/engine) - Collects alerts from rules
- [Alert Sinks](/guides/alert-sinks) - Deliver alerts

## Next Steps

- Learn [How to Write Rules](/guides/writing-rules)
- See [Alert Sinks Guide](/guides/alert-sinks)
- Check [Rule API](/api-reference/rule)
