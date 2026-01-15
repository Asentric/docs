---
pagination_next: concepts/architecture
---

# Overview

Asentric SDK is a **Blockchain Security Framework** for building real-time blockchain security monitoring systems. Inspired by [ponder.sh](https://ponder.sh), Asentric provides a complete toolkit that can be embedded or run standalone.

## What is Asentric?

Asentric is a Go SDK for building real-time blockchain security monitoring with custom detection rules. It enables developers to:

- Define monitoring targets via YAML configuration
- Write custom detection logic in Go
- Run self-hosted watchers
- Receive alerts via webhook or console in real-time

## Key Characteristics

| Characteristic | Description |
|----------------|-------------|
| **Framework-First** | SDK + CLI + Standalone Binary |
| **Real-time** | WebSocket-based event subscription |
| **Extensible** | Custom rules, sources, sinks |
| **Deterministic** | Same input → Same output |
| **Mantle-First** | Focus on Mantle, but portable to any EVM chain |

## Core Value Proposition

Asentric is **not** a SaaS platform or YAML-based rule engine. It is an SDK with a runtime pattern similar to Ponder.sh, designed for developers who want full control over their security monitoring infrastructure.

### What Asentric Provides

- ✅ **Pure Detection Rules** - Write detection logic as pure functions with no side effects
- ✅ **Real-time Monitoring** - WebSocket-based event streaming from any EVM chain
- ✅ **Deterministic Execution** - Same input always produces same output, enabling replay and testing
- ✅ **Zero Dependencies** - No external infrastructure required for basic usage
- ✅ **Flexible Alerting** - Console output for development, webhook for production
- ✅ **EVM Compatible** - Works with any EVM-compatible blockchain

## Problem Statement

Blockchain developers need monitoring systems that:

1. **Real-time** - Detect events as they happen
2. **Customizable** - Rules can be tailored to specific needs
3. **Embeddable** - Can be integrated into existing infrastructure
4. **Lightweight** - No heavy infrastructure required
5. **Quick Start** - Can run immediately with minimal setup

## User Experience Flows

### Flow 1: Simple User (Quick Start)
```bash
asentric init my-watcher
cd my-watcher
go run .
```

### Flow 2: Immediate Use (Standalone Binary)
```bash
./runtime-reference --config ./asentric.yaml
```

### Flow 3: Advanced User (Full Custom)
```go
package main

import "github.com/asentric/asentric/pkg/asentric"

func main() {
    engine := asentric.NewEngine()
    engine.RegisterRule(&MyAdvancedRule{})
    
    runtime, _ := asentric.NewRuntime(cfg, engine)
    runtime.WithEventSource(mySource).
            WithAlertSink(mySink).
            WithDispatcher(myDispatcher)
    
    runtime.Start(context.Background())
}
```

## Design Principles

| Principle | Description |
|-----------|-------------|
| **YAML for configuration** | Configuration is declarative, not logic |
| **Rules are code** | Detection logic written in Go, not config |
| **Deterministic engine** | Same input always produces same output |
| **Runtime handles I/O** | Side effects managed by runtime, not rules |
| **Zero dependencies** | No external infrastructure required for basic usage |
| **Single chain per project** | Focused monitoring, chain agnostic |

## Architecture Overview

```
[Blockchain]
     │
     │ WebSocket (eth_subscribe)
     ▼
┌─────────────┐
│ EventSource │  ← Subscribe to logs/events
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
                    │  AlertSink  │  ← Send to webhook
                    └─────────────┘
```

## Core Components

| Component | Package | Description |
|-----------|---------|-------------|
| **Engine** | `pkg/asentric` | Evaluates rules against context |
| **Rule** | `pkg/asentric` | Interface for detection logic |
| **Context** | `pkg/asentric` | Immutable data snapshot |
| **Event** | `pkg/asentric` | Blockchain event (struct) |
| **Alert** | `pkg/asentric` | Output from triggered rule |
| **EventSource** | `pkg/asentric` | Interface for event input |
| **AlertSink** | `pkg/asentric` | Interface for alert output |
| **Runtime** | `pkg/asentric` | Public orchestrator facade |

## Next Steps

- Learn about [Architecture](/concepts/architecture)
- Understand [Rules](/concepts/rules)
- Read [Getting Started Guide](/getting-started/quick-start)
