# Runtime

The `Runtime` type orchestrates the entire Asentric system. It coordinates event sources, rule evaluation, and alert delivery.

## Type Definition

```go
type Runtime struct {
    config     *RuntimeConfig
    engine     *Engine
    source     EventSource
    sink       AlertSink
    dispatcher Dispatcher
    logger     Logger
}
```

## Constructor

### NewRuntime

```go
func NewRuntime(cfg *RuntimeConfig, engine *Engine) (*Runtime, error)
```

Creates a new runtime with configuration and engine. Components are injected via `With*` methods.

**Parameters:**
- `cfg` - Runtime configuration
- `engine` - Rule execution engine

**Returns:**
- `*Runtime` - Runtime instance
- `error` - Error if configuration is invalid

**Example:**
```go
config, _ := asentric.LoadConfig("config/asentric.yaml")
engine := asentric.NewEngine()
engine.RegisterRule(&MyRule{})

runtime, err := asentric.NewRuntime(config, engine)
if err != nil {
    log.Fatal(err)
}
```

## Methods

### WithLogger

```go
func (r *Runtime) WithLogger(logger Logger) *Runtime
```

Sets a custom logger. Returns self for method chaining.

**Example:**
```go
runtime.WithLogger(customLogger)
```

### WithEventSource

```go
func (r *Runtime) WithEventSource(source EventSource) *Runtime
```

Sets the event source. Returns self for method chaining.

**Example:**
```go
source := websocket.NewSource(config.Chain.RpcWs)
runtime.WithEventSource(source)
```

### WithAlertSink

```go
func (r *Runtime) WithAlertSink(sink AlertSink) *Runtime
```

Sets the alert sink. Returns self for method chaining.

**Example:**
```go
sink := webhook.NewSink(config.Sink.Url)
runtime.WithAlertSink(sink)
```

### WithDispatcher

```go
func (r *Runtime) WithDispatcher(d Dispatcher) *Runtime
```

Sets the dispatcher. Returns self for method chaining.

**Example:**
```go
dispatcher := dispatcher.New(engine, sink, contextBuilder)
runtime.WithDispatcher(dispatcher)
```

### Start

```go
func (r *Runtime) Start(ctx context.Context) error
```

Begins processing events. Blocks until context is cancelled or an error occurs.

**Parameters:**
- `ctx` - Context for cancellation

**Returns:**
- `error` - Error if runtime fails to start or stops unexpectedly

**Example:**
```go
ctx, cancel := signal.NotifyContext(context.Background(), os.Interrupt)
defer cancel()

if err := runtime.Start(ctx); err != nil {
    log.Fatal(err)
}
```

### Stop

```go
func (r *Runtime) Stop(ctx context.Context) error
```

Gracefully stops the runtime. Completes current processing before stopping.

**Parameters:**
- `ctx` - Context for cancellation

**Returns:**
- `error` - Error if stop fails

**Example:**
```go
ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
defer cancel()

if err := runtime.Stop(ctx); err != nil {
    log.Printf("Error stopping runtime: %v", err)
}
```

### IsRunning

```go
func (r *Runtime) IsRunning() bool
```

Returns the current running state of the runtime.

**Returns:**
- `bool` - `true` if runtime is running, `false` otherwise

## Complete Example

```go
package main

import (
    "context"
    "log"
    "os"
    "os/signal"
    
    "github.com/asentric/asentric/pkg/asentric"
    "my-project/rules"
)

func main() {
    // Load configuration
    config, err := asentric.LoadConfig("config/asentric.yaml")
    if err != nil {
        log.Fatal(err)
    }
    
    // Create engine and register rules
    engine := asentric.NewEngine()
    engine.RegisterRule(rules.NewLargeTransferRule())
    engine.RegisterRule(rules.NewRoleChangeRule())
    
    // Create runtime
    runtime, err := asentric.NewRuntime(config, engine)
    if err != nil {
        log.Fatal(err)
    }
    
    // Configure components (if needed)
    // runtime.WithEventSource(customSource)
    // runtime.WithAlertSink(customSink)
    
    // Start runtime
    ctx, cancel := signal.NotifyContext(context.Background(), os.Interrupt, os.Kill)
    defer cancel()
    
    log.Println("Starting runtime...")
    if err := runtime.Start(ctx); err != nil {
        log.Fatal(err)
    }
    
    log.Println("Runtime stopped")
}
```

## Runtime Lifecycle

1. **Initialization** - Load config, create engine, register rules
2. **Component Setup** - Configure event source, alert sink, dispatcher
3. **Start** - Begin event processing loop
4. **Processing** - Continuously process events and generate alerts
5. **Stop** - Gracefully shutdown on signal or error

## Error Handling

| Error Type | Handling |
|------------|----------|
| **Config Error** | Fatal, exit immediately |
| **Connection Error** | Retry with backoff |
| **Rule Error** | Log, continue processing |
| **Sink Error** | Log, optionally retry |

## Graceful Shutdown

The runtime handles graceful shutdown:

- Listens for `SIGINT` and `SIGTERM`
- Completes current event processing
- Closes connections gracefully
- Flushes pending alerts

## Related Types

- [Engine](/api-reference/engine) - Rule execution engine
- [Config](/guides/configuration) - Runtime configuration
- [EventSource](/api-reference/engine) - Event input interface
- [AlertSink](/guides/alert-sinks) - Alert output interface

## Next Steps

- Learn [Configuration Guide](/guides/configuration)
- See [Getting Started](/getting-started/quick-start)
- Check [Examples](/examples/simple-watcher)
