// send_failed.js
import fs from "fs";
import {
  Connection,
  Keypair,
  SystemProgram,
  Transaction,
  LAMPORTS_PER_SOL,
} from "@solana/web3.js";

import "dotenv/config";

function loadKeypair(path = "./keypair.json") {
  const raw = fs.readFileSync(path, "utf8");
  const arr = JSON.parse(raw);
  return Keypair.fromSecretKey(Uint8Array.from(arr));
}

const RPC = process.env.RPC_URL;
if (!RPC) {
  console.error("Missing RPC_URL");
  process.exit(1);
}

(async () => {
  const connection = new Connection(RPC, "confirmed");
  const payer = loadKeypair();

  const airdropSig = await connection.requestAirdrop(
    payer.publicKey,
    1 * LAMPORTS_PER_SOL
  );
  await connection.confirmTransaction(airdropSig, "confirmed");

  const balance = await connection.getBalance(payer.publicKey);
  console.log("Balance:", balance);

  const recipient = Keypair.generate().publicKey;

  // absichtlich mehr als Balance
  const lamportsToSend = balance + 10_000;

  const tx = new Transaction().add(
    SystemProgram.transfer({
      fromPubkey: payer.publicKey,
      toPubkey: recipient,
      lamports: lamportsToSend,
    })
  );

  const sig = await connection.sendTransaction(tx, [payer], {
    skipPreflight: true,
    maxRetries: 0,
  });

  console.log("FAILED tx signature:", sig);
})();
