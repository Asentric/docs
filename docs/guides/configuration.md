# Configuration

Asentric SDK uses YAML-based configuration files to define runtime settings, chain connections, and monitoring targets.

## Configuration Files

Your project has two main configuration files:

| File | Purpose |
|------|---------|
| `config/asentric.yaml` | Runtime configuration (chain, source, sink) |
| `config/registry.yaml` | Target contracts to monitor |

## asentric.yaml

The main runtime configuration file:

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
  type: "console"      # Options: console, webhook
  url: ""              # Required if type is webhook

debug: true
```

### Chain Configuration

```yaml
chain:
  id: 5003                    # Chain ID (required)
  name: "Mantle Sepolia"      # Network name for alerts (required)
  rpcUrl: "https://..."      # HTTP RPC endpoint (optional)
  rpcWs: "wss://..."         # WebSocket RPC endpoint (required)
```

**Supported Networks:**

| Network | Chain ID | WebSocket RPC |
|---------|----------|---------------|
| Mantle Sepolia (default) | 5003 | `wss://mantle-sepolia.drpc.org` |
| Base Sepolia | 84532 | `wss://base-sepolia.drpc.org` |
| Ethereum Sepolia | 11155111 | `wss://eth-sepolia.drpc.org` |
| Mantle Mainnet | 5000 | `wss://rpc.mantle.xyz` |

### Source Configuration

```yaml
source:
  type: "websocket"           # Currently only websocket supported
  url: "wss://..."            # WebSocket RPC endpoint (required)
```

The source defines how events are ingested from the blockchain. Currently, only WebSocket is supported.

### Sink Configuration

```yaml
sink:
  type: "console"              # Options: console, webhook
  url: ""                      # Required if type is webhook
```

**Sink Types:**

- **console** - Prints alerts to stdout (development)
- **webhook** - Sends alerts via HTTP POST (production)

For webhook sink:

```yaml
sink:
  type: "webhook"
  url: "https://your-webhook.com/alerts"
```

### Debug Mode

```yaml
debug: true                   # Enable debug logging
```

When enabled, provides verbose logging for troubleshooting.

## registry.yaml

Defines target contracts to monitor:

```yaml
targets:
  - address: "0xE592427A0AEce92De3Edee1F18E0157C05861564"
    name: "Uniswap V3 Router"
    abi_path: "abi/uniswap_v3.json"
    
  - address: "0x..."
    name: "My Protocol Vault"
    abi_path: "abi/vault.json"
```

### Target Fields

| Field | Required | Description |
|-------|----------|-------------|
| `address` | ✅ Yes | Contract address (0x...) |
| `name` | ✅ Yes | Contract name for alerts |
| `abi_path` | ✅ Yes | Path to ABI JSON file (relative to project root) |

### ABI Files

ABI files are JSON files containing contract interface definitions. Place them in the `abi/` directory:

```
abi/
├── erc20.json
├── vault.json
└── proxy.json
```

You can get ABI files from:
- Etherscan/Block explorers
- Contract repositories
- Remix IDE exports

## Configuration Reference

### asentric.yaml Fields

| Field | Required | Default | Description |
|-------|----------|---------|-------------|
| `version` | ✅ Yes | - | Configuration version |
| `chain.id` | ✅ Yes | - | Chain ID |
| `chain.name` | ✅ Yes | - | Network name |
| `chain.rpcUrl` | ❌ No | - | HTTP RPC endpoint |
| `chain.rpcWs` | ✅ Yes | - | WebSocket RPC endpoint |
| `source.type` | ✅ Yes | - | Source type (websocket) |
| `source.url` | ✅ Yes | - | Source URL |
| `sink.type` | ✅ Yes | - | Sink type (console/webhook) |
| `sink.url` | ⚠️ Conditional | - | Required if sink.type is webhook |
| `debug` | ❌ No | false | Enable debug logging |

### registry.yaml Fields

| Field | Required | Description |
|-------|----------|-------------|
| `targets` | ✅ Yes | Array of target contracts |
| `targets[].address` | ✅ Yes | Contract address |
| `targets[].name` | ✅ Yes | Contract name |
| `targets[].abi_path` | ✅ Yes | Path to ABI file |

## Environment Variables

You can override configuration using environment variables:

```bash
# Chain configuration
export ASENTRIC_CHAIN_ID=5003
export ASENTRIC_CHAIN_NAME="Mantle Sepolia"
export ASENTRIC_CHAIN_RPC_WS="wss://mantle-sepolia.drpc.org"

# Sink configuration
export ASENTRIC_SINK_TYPE="webhook"
export ASENTRIC_SINK_URL="https://your-webhook.com/alerts"

# Debug
export ASENTRIC_DEBUG=true
```

## Loading Configuration

Configuration is automatically loaded when you create a runtime:

```go
import "github.com/asentric/asentric/pkg/asentric"

// Load from config/asentric.yaml
config, err := asentric.LoadConfig("config/asentric.yaml")
if err != nil {
    log.Fatal(err)
}
```

## Validation

Configuration is validated at startup. Common errors:

- **Missing required fields** - Check all required fields are present
- **Invalid chain ID** - Ensure chain ID matches network
- **Invalid WebSocket URL** - Check URL format and accessibility
- **Missing ABI files** - Ensure ABI files exist at specified paths

## Best Practices

1. **Use version control** - Commit configuration files (but not secrets)
2. **Environment-specific configs** - Use different configs for dev/prod
3. **Validate early** - Check configuration before starting runtime
4. **Document defaults** - Comment non-obvious configuration choices

## Next Steps

- Learn about [Alert Sinks](/guides/alert-sinks)
- See [Writing Rules](/guides/writing-rules)
- Check [API Reference](/api-reference/runtime)
