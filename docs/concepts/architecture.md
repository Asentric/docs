# Architecture

This document describes the architecture of Asentric SDK, including design principles, component relationships, and data flow.

## Architectural Principles

### Core Principles

| Principle | Description |
|-----------|-------------|
| **Stateless Engine** | Engine does not store state between evaluations |
| **Deterministic** | Same Context → Same Alerts |
| **Immutable Context** | Context is read-only, cannot be modified |
| **Clear Separation** | `pkg/` public, `internal/` private |
| **Infrastructure-Agnostic Core** | Core does not depend on Redis, HTTP, etc |

### Non-Goals

- ❌ Persistent state management
- ❌ Distributed coordination
- ❌ Historical data querying
- ❌ Multi-tenant isolation

## High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         ASENTRIC                                 │
│                   (Blockchain Security Framework)                │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│   ┌─────────────────┐    ┌─────────────────┐                    │
│   │ cmd/asentric    │    │ cmd/runtime-ref │                    │
│   │ (CLI Tool)      │    │ (Standalone Bin)│                    │
│   │ - init          │    │ - Ready-to-run  │                    │
│   │ - version       │    │                 │                    │
│   └─────────────────┘    └─────────────────┘                    │
│           │                      │                               │
│           │ uses                 │ uses                          │
│           ▼                      ▼                               │
│   ┌─────────────────────────────────────────────────────────┐   │
│   │                    pkg/asentric                          │   │
│   │                  (Public Framework API)                  │   │
│   │  Engine, Rule, Context, Event, Alert, Runtime, Config    │   │
│   └─────────────────────────────────────────────────────────┘   │
│                              │                                   │
│                              │ implements                        │
│                              ▼                                   │
│   ┌─────────────────────────────────────────────────────────┐   │
│   │                      internal/                           │   │
│   │              (Private Implementations)                   │   │
│   │  runtime, dispatcher, context, source, sink, abi, etc   │   │
│   └─────────────────────────────────────────────────────────┘   │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

## Two Runtime Model

Asentric has **two independent Runtimes**:

| Component | Purpose |
|-----------|---------|
| `pkg/asentric/Runtime` | Public API for advanced users |
| `internal/runtime/Runtime` | Internal event loop for standalone binary |

This enables flexibility:
- Advanced users can custom wire via `pkg/asentric/Runtime`
- Simple users can directly run `cmd/runtime-reference`

### Public Runtime (pkg/asentric/Runtime)

**Purpose:** Public API facade for advanced users who want custom integration.

```go
// Advanced user - full control
engine := asentric.NewEngine()
engine.RegisterRule(&MyRule{})

runtime, _ := asentric.NewRuntime(cfg, engine)
runtime.WithEventSource(mySource).
        WithAlertSink(mySink).
        WithDispatcher(myDispatcher)

runtime.Start(ctx)
```

**Characteristics:**
- User-facing API
- Dependency injection via `With*` methods
- Validation of all components
- Used by templates/examples

### Internal Runtime (internal/runtime/Runtime)

**Purpose:** Internal event loop implementation, used by `cmd/runtime-reference`.

```go
// internal/runtime/runtime.go
type Runtime struct {
    Source     asentric.EventSource
    Dispatcher asentric.Dispatcher
}

func (r *Runtime) Start(ctx context.Context) error {
    events, _ := r.Source.Start(ctx)
    for event := range events {
        r.Dispatcher.Dispatch(ctx, event)
    }
}
```

**Characteristics:**
- Low-level event loop
- No dependency injection ceremony
- Used internally by standalone binary
- Not exposed to users

## Data Flow

```
[Blockchain]
     │
     │ WebSocket subscription (eth_subscribe)
     ▼
┌─────────────┐
│ EventSource │  ← internal/source/websocket.go
└─────────────┘
     │
     │ chan Event
     ▼
┌─────────────┐
│   Runtime   │  ← pkg/asentric or internal/runtime
└─────────────┘
     │
     │ Event
     ▼
┌─────────────┐     ┌─────────────────┐
│ Dispatcher  │ ──► │ ContextBuilder  │
└─────────────┘     └─────────────────┘
     │                      │
     │                      │ Context
     │                      ▼
     │              ┌─────────────┐
     └────────────► │   Engine    │
                    └─────────────┘
                           │
           ┌───────────────┼───────────────┐
           ▼               ▼               ▼
      [Rule 1]        [Rule 2]        [Rule N]
           │               │               │
           └───────────────┼───────────────┘
                           │
                           │ Alerts
                           ▼
                    ┌─────────────┐
                    │  AlertSink  │  ← internal/sink/webhook.go
                    └─────────────┘
                           │
                           ▼
                    [Destinations]
```

## Import Rules

```
✅ internal/ → pkg/       (implementations import interfaces)
✅ cmd/ → pkg/            (binaries use public API)
✅ cmd/ → internal/       (binaries can use internal implementations)
❌ pkg/ → internal/       (NEVER - keep pkg pure)
```

### Rationale

- `internal/` implements interfaces defined in `pkg/`
- `cmd/` wires everything together
- `pkg/` is the stable public API, never depends on implementation

## Component Details

### Public Components (pkg/asentric)

| Component | Responsibility |
|-----------|----------------|
| **Engine** | Evaluate rules, manage rule lifecycle |
| **Rule** | Interface: `Name()`, `Severity()`, `Evaluate()` |
| **Context** | Interface: `ChainID()`, `Tx()`, `Block()`, `Logs()`, `ABI()` |
| **Event** | Struct: `ChainID`, `BlockNumber`, `TxHash`, `Payload` |
| **Alert** | Struct with builder pattern |
| **Severity** | String type: `CRITICAL`, `HIGH`, `MEDIUM`, `LOW`, `INFO` |
| **EventSource** | Interface: `Start()`, `Stop()` |
| **AlertSink** | Interface: `Emit()` |
| **Dispatcher** | Interface: `Dispatch()` |
| **Runtime** | Public facade for custom integrations |
| **Config** | YAML-based configuration |

### Internal Components (internal/)

| Package | Responsibility |
|---------|----------------|
| **runtime/** | Event loop implementation |
| **dispatcher/** | Event → Context → Engine |
| **context/** | Context builder implementation |
| **source/** | EventSource implementations (WebSocket) |
| **sink/** | AlertSink implementations (Webhook) |
| **abi/** | ABI loading and decoding |
| **chain/** | op-geth client wrapper |
| **adapter/** | Type conversion (raw → domain) |
| **testutils/** | Mock components for testing |

## Error Handling Strategy

| Error Type | Handling |
|------------|----------|
| **Config Error** | Fatal, exit |
| **Connection Error** | Retry with backoff |
| **Rule Error** | Log, continue processing |
| **Rule Panic** | Recover, log, continue |
| **Sink Error** | Log, optionally retry |

## Key Design Decisions

### Interface-Based Design

All external dependencies go through interfaces:

```go
type EventSource interface {
    Start(ctx context.Context) (<-chan Event, error)
    Stop() error
}

type AlertSink interface {
    Emit(ctx context.Context, evalCtx Context, alert *Alert) error
}
```

### Panic Recovery in Engine

```go
func (e *Engine) executeRule(ctx Context, rule Rule) (alert *Alert, err error) {
    defer func() {
        if r := recover(); r != nil {
            err = ErrRulePanic
        }
    }()
    return rule.Evaluate(ctx)
}
```

## Next Steps

- Learn about [Rules](/concepts/rules)
- Read [API Reference](/api-reference/engine)
- See [Writing Rules Guide](/guides/writing-rules)
