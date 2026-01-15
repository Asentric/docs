---
pagination_next: getting-started/quick-start
---

# Installation

Asentric SDK is a framework for real-time blockchain security monitoring that enables developers to build security monitoring systems with custom detection rules.

## Prerequisites

Before installing Asentric SDK, ensure you have:

- **Go 1.22 or higher** - Asentric SDK is written in Go
- **WebSocket RPC access** - For blockchain connections (Mantle, Base, Ethereum, etc.)
- **Git** - For cloning repository or installing via go install

## Install CLI

Install Asentric CLI using Go:

```bash
go install github.com/asentric/asentric/cmd/asentric@latest
```

Verify installation:

```bash
asentric version
```

## Install SDK as Dependency

If you want to use Asentric SDK in your Go project:

```bash
go get github.com/asentric/asentric/pkg/asentric
```

## Initial Setup

After installation, you can create a new project:

```bash
asentric init my-watcher
cd my-watcher
go mod tidy
```

This will create a ready-to-use project structure with default configuration for Mantle Sepolia.

## Verify Installation

Run the following commands to ensure everything is installed correctly:

```bash
# Check CLI version
asentric version

# Check Go version
go version

# Test connection (optional)
go run cmd/watcher/main.go
```

## Next Steps

After installation is complete, proceed to [Quick Start](/getting-started/quick-start) to begin your first project.
