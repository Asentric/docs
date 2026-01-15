# Context

The `Context` interface provides read-only access to transaction data, block information, and event logs. Rules use context to evaluate blockchain events.

## Interface Definition

```go
type Context interface {
    // ChainID returns the chain identifier
    ChainID() domain.ChainID
    
    // Tx returns transaction data
    Tx() domain.Transaction
    
    // Block returns block metadata
    Block() domain.Block
    
    // Logs returns all logs in the transaction
    Logs() []domain.Log
    
    // ABI returns the ABI registry for log decoding
    ABI() domain.ABIRegistry
}
```

## Methods

### ChainID

```go
ChainID() domain.ChainID
```

Returns the blockchain chain identifier (e.g., 5003 for Mantle Sepolia).

**Example:**
```go
chainID := ctx.ChainID()
if chainID == 5003 {
    // Mantle Sepolia
}
```

### Tx

```go
Tx() domain.Transaction
```

Returns the transaction data associated with the event.

**Transaction Fields:**
- `Hash` - Transaction hash
- `From` - Sender address
- `To` - Recipient address (empty for contract creation)
- `Value()` - Transaction value in wei (*big.Int)
- `Nonce` - Transaction nonce
- `GasLimit` - Gas limit
- `GasUsed` - Gas used
- `Status` - Transaction status (true = success)

**Example:**
```go
tx := ctx.Tx()
value := tx.Value()
if value.Cmp(threshold) > 0 {
    // Large value transaction
}
```

### Block

```go
Block() domain.Block
```

Returns block metadata for the transaction.

**Block Fields:**
- `Number` - Block number
- `Hash` - Block hash
- `Timestamp` - Block timestamp
- `GasLimit` - Block gas limit
- `GasUsed` - Block gas used

**Example:**
```go
block := ctx.Block()
fmt.Printf("Block: %d, Timestamp: %d\n", block.Number, block.Timestamp)
```

### Logs

```go
Logs() []domain.Log
```

Returns all event logs in the transaction.

**Log Structure:**
```go
type Log struct {
    Address     Address
    LogIndex    uint64
    TxHash      Hash
    TxIndex     uint64
    BlockNumber uint64
    BlockHash   Hash
    Event       Event  // Decoded event
}

type Event struct {
    Name   string
    Fields map[string]interface{}
}
```

**Example:**
```go
for _, log := range ctx.Logs() {
    if log.Event.Name == "Transfer" {
        value := utils.GetFieldBigInt(log.Event.Fields, "value")
        from := utils.GetFieldString(log.Event.Fields, "from")
        to := utils.GetFieldString(log.Event.Fields, "to")
        // Process transfer
    }
}
```

### ABI

```go
ABI() domain.ABIRegistry
```

Returns the ABI registry for accessing contract ABIs and decoding events.

**Example:**
```go
abi := ctx.ABI()
method, ok := abi.GetMethod(address, selector)
if ok {
    // Method found
}
```

## Context Invariants

Context maintains these invariants:

- ✅ **Immutable** - Read-only, cannot be modified
- ✅ **Created from Event** - Built from blockchain event
- ✅ **Complete snapshot** - No lazy loading, all data available

## Usage in Rules

### Accessing Transaction Data

```go
func (r *MyRule) Evaluate(ctx asentric.Context) (*asentric.Alert, error) {
    tx := ctx.Tx()
    
    // Check transaction value
    if tx.Value().Cmp(threshold) > 0 {
        return alert, nil
    }
    
    // Check addresses
    if tx.From == suspiciousAddress {
        return alert, nil
    }
    
    return nil, nil
}
```

### Accessing Event Logs

```go
func (r *MyRule) Evaluate(ctx asentric.Context) (*asentric.Alert, error) {
    for _, log := range ctx.Logs() {
        if log.Event.Name == "RoleGranted" {
            role := utils.GetFieldBytes32(log.Event.Fields, "role")
            account := utils.GetFieldAddress(log.Event.Fields, "account")
            // Process role grant
        }
    }
    return nil, nil
}
```

### Accessing Block Data

```go
func (r *MyRule) Evaluate(ctx asentric.Context) (*asentric.Alert, error) {
    block := ctx.Block()
    
    // Check block number
    if block.Number > targetBlock {
        return alert, nil
    }
    
    // Check timestamp
    if block.Timestamp > cutoffTime {
        return alert, nil
    }
    
    return nil, nil
}
```

## Domain Types

### Transaction

```go
type Transaction struct {
    Hash     Hash
    From     Address
    To       Address
    Value()  *big.Int
    Nonce    uint64
    GasLimit uint64
    GasUsed  uint64
    Status   bool
    // ... more fields
}
```

### Block

```go
type Block struct {
    Number    uint64
    Hash      Hash
    Timestamp uint64
    GasLimit  uint64
    GasUsed   uint64
    // ... more fields
}
```

### Log

```go
type Log struct {
    Address     Address
    LogIndex    uint64
    TxHash      Hash
    BlockNumber uint64
    Event       Event
}

type Event struct {
    Name   string
    Fields map[string]interface{}
}
```

## Utility Functions

Use utility functions to extract fields from event data:

```go
import "github.com/asentric/asentric/pkg/utils"

// Extract string field
value := utils.GetFieldString(fields, "from")

// Extract big.Int field
amount := utils.GetFieldBigInt(fields, "value")

// Extract address field
address := utils.GetFieldAddress(fields, "to")

// Check if address is zero
isMint := utils.IsZeroAddress(from)
```

## Related Types

- [Rule Interface](/api-reference/rule) - Uses context for evaluation
- [Engine](/api-reference/engine) - Provides context to rules
- [Alert](/api-reference/alert) - Generated from context analysis

## Next Steps

- Learn [How to Write Rules](/guides/writing-rules)
- See [Rule API](/api-reference/rule)
- Check [Alert API](/api-reference/alert)
