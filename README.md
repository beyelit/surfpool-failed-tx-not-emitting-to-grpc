# Surfpool Yellowstone gRPC – failed transactions are not emitted

## Setup

### Build & start Surfpool
Surfpool is installed with `git clone https://github.com/txtx/surfpool.git` and built with `cargo surfpool-install`. Place the provided `yellowstone-config.json` into the Surfpool directory.
Start Surfpool with the Yellowstone gRPC plugin:
`surfpool start --geyser-plugin-config yellowstone-config.json`. 
You must change `libpath` to point to your own local build/install
of the Yellowstone plugin on your system  

## JS setup

-  `cd js`
- `npm install`

The .env already contains localhost and ports, but can be changed.

A generated keypair is already provided.
  

## What the scripts do

### listen_grpc.js
A minimal Yellowstone gRPC subscriber.
- Connects to Surfpool gRPC
- Writes **all received messages raw** into `LOG.txt`
- There is no parsing or post-processing.

Run it with `node listen_grpc.js`
  

### send_successful_tx.js

Sends a **successful** transaction:
- Requests a 1 SOL airdrop
- Sends a `SystemProgram.transfer`
- Transaction is confirmed on-chain

Run it with `node send_successful_tx.js` while listen_grpc.js is running

 You should see the LOG.txt being filled with the transaction.

### send_failed_tx.js

Sends a transaction that is expected to **fail on-chain**:
- Uses the same local keypair
- Attempts to transfer more lamports than available
- Uses `skipPreflight: true` to ensure the transaction is actually sent
- The transaction appears on-chain as failed

Run it with `node send_failed_tx.js` while listen_grpc.js is running

The transaction fails on-chain, but **`listen_grpc.js` does not receive it**.
Nothing is written to `LOG.txt`.
  

### The problem

- gRPC connection is alive
- Successful transactions are emitted and received
- Failed transactions exist on-chain
- Failed transactions are not emitted over Yellowstone gRPC

This happens even without account filters and with a minimal subscriber. Even when setting `failed: true` in stream.write