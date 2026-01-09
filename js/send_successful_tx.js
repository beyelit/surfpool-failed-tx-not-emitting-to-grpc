// send_success.js
import {
  Connection,
  Keypair,
  SystemProgram,
  Transaction,
  LAMPORTS_PER_SOL,
} from "@solana/web3.js";
import "dotenv/config";
import fs from "fs";

//9WKgVWAHsB6oXM9xJ5udMLkh8BED2SXom8P9CLHoi1ro

const RPC_URL = process.env.RPC_URL;
if (!RPC_URL) {
  console.error("Missing RPC_URL env var (e.g. http://127.0.0.1:8899)");
  process.exit(1);
}

function loadKeypair(path = "./keypair.json") {
  const raw = fs.readFileSync(path, "utf8");
  const arr = JSON.parse(raw);
  return Keypair.fromSecretKey(Uint8Array.from(arr));
}

(async () => {
  const connection = new Connection(RPC_URL, "confirmed");
  const payer = loadKeypair();

  const airdropSig = await connection.requestAirdrop(
    payer.publicKey,
    1 * LAMPORTS_PER_SOL
  );
  await connection.confirmTransaction(airdropSig, "confirmed");

  const recipient = Keypair.generate().publicKey;

  const tx = new Transaction().add(
    SystemProgram.transfer({
      fromPubkey: payer.publicKey,
      toPubkey: recipient,
      lamports: 10_000,
    })
  );

  const sig = await connection.sendTransaction(tx, [payer], {
    skipPreflight: false,
  });

  console.log("SUCCESS tx signature:", sig);
})();
