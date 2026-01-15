---
pagination_next: api-reference/rule
---

# Engine

The `Engine` is the core component of Asentric SDK. It orchestrates rule evaluation and manages the rule lifecycle.

## Type Definition

```go
type Engine struct {
    // internal state
}
```

## Constructor

```go
func NewEngine() *Engine
```

Creates a new Engine instance with an empty rule registry.

## Methods

### RegisterRule

```go
func (e *Engine) RegisterRule(rule Rule) error
```

Registers a rule into the engine. Rules are executed in registration order (deterministic).

**Parameters:**
- `rule` - Rule implementing the `Rule` interface

**Returns:**
- `error` - Returns error if rule is nil

**Example:**
```go
engine := asentric.NewEngine()
engine.RegisterRule(&LargeTransferRule{})
engine.RegisterRule(&RoleChangeRule{})
```

### Evaluate

```go
func (e *Engine) Evaluate(ctx Context) ([]*Alert, error)
```

Evaluates all registered rules against the provided context. Returns zero or more alerts from rules that detected issues.

**Parameters:**
- `ctx` - Execution context with transaction and log data

**Returns:**
- `[]*Alert` - Slice of alerts from triggered rules
- `error` - Returns error if evaluation fails (e.g., rule panic)

**Example:**
```go
ctx := buildContext(event)
alerts, err := engine.Evaluate(ctx)
if err != nil {
    log.Printf("evaluation error: %v", err)
}

for _, alert := range alerts {
    fmt.Printf("Alert: %s - %s\n", alert.Rule, alert.Title)
}
```

## Behavior

### Execution Order

Rules are executed **sequentially** in the order they were registered:

```go
engine.RegisterRule(&Rule1{})  // Executed first
engine.RegisterRule(&Rule2{})  // Executed second
engine.RegisterRule(&Rule3{})  // Executed third
```

### Deterministic Execution

The engine is deterministic - same input always produces same output:
- Same context → Same alerts
- No randomness
- No external dependencies

### Stateless

The engine is stateless:
- No per-event state storage
- Each `Evaluate()` call is independent
- No state between evaluations

### Error Handling

- **Rule errors** - Logged, processing continues to next rule
- **Rule panics** - Recovered, `ErrRulePanic` returned, processing continues
- **Multiple alerts** - All triggered rules generate alerts

### No I/O

The engine performs no I/O operations:
- No network calls
- No file access
- No database queries
- Pure computation only

## Usage Example

```go
package main

import (
    "log"
    "github.com/asentric/asentric/pkg/asentric"
    "my-project/rules"
)

func main() {
    // Create engine
    engine := asentric.NewEngine()
    
    // Register rules
    if err := engine.RegisterRule(rules.NewLargeTransferRule()); err != nil {
        log.Fatal(err)
    }
    
    if err := engine.RegisterRule(rules.NewRoleChangeRule()); err != nil {
        log.Fatal(err)
    }
    
    // Evaluate context
    ctx := buildContext(event)
    alerts, err := engine.Evaluate(ctx)
    if err != nil {
        log.Printf("Error: %v", err)
    }
    
    // Process alerts
    for _, alert := range alerts {
        log.Printf("Alert: %s", alert.Title)
    }
}
```

## Engine Invariants

The engine maintains these invariants:

- ✅ **Stateless** - No per-event state
- ✅ **Deterministic** - Same input → Same output
- ✅ **Single-threaded** - Not concurrency-safe
- ✅ **No I/O** - Pure computation
- ✅ **Panic recovery** - Returns `ErrRulePanic` on panic

## Related Types

- [Rule Interface](/api-reference/rule) - Rule interface definition
- [Context Interface](/api-reference/context) - Execution context
- [Alert](/api-reference/alert) - Alert structure

## Next Steps

- Learn about [Rule Interface](/api-reference/rule)
- See [Writing Rules Guide](/guides/writing-rules)
- Check [Context API](/api-reference/context)
