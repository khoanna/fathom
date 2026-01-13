"use client";

import { PACKAGE_ID, SERVER_OBJECT_ID } from "../constants/contract";
import { useCurrentAccount, useCurrentWallet, useSignAndExecuteTransaction, useSuiClient } from "@mysten/dapp-kit";
import { SealClient, SessionKey } from "@mysten/seal";
import { Transaction } from "@mysten/sui/transactions";
import { fromHex } from "@mysten/sui/utils";

export default function useSeal() {
  // Init Seal client
  const suiClient = useSuiClient();
  const sealClient = new SealClient({
    suiClient,
    serverConfigs: SERVER_OBJECT_ID.map((id) => ({
      objectId: id,
      weight: 1,
    })),
    verifyKeyServers: false,
  });

  // Get current account and wallet
  const { currentWallet } = useCurrentWallet();
  const currentAccount = useCurrentAccount();
  const address = currentAccount?.address || "";

  const { mutateAsync: signAndExecuteTransaction } = useSignAndExecuteTransaction();

  async function encrypt(input: Uint8Array) {
    const { encryptedObject: encryptedBytes, key: backupKey } = await sealClient.encrypt({
      id: PACKAGE_ID,
      packageId: PACKAGE_ID,
      data: input,
      threshold: 2,
    });

    // encryptedBytes is already a Uint8Array with Seal's internal structure
    // It includes metadata about key servers, so we can safely convert to base64
    console.log('Encrypted bytes:', encryptedBytes);
    console.log('Encrypted bytes length:', encryptedBytes.length);
    console.log('Backup key:', backupKey);
    
    // Return the full encrypted object as Uint8Array
    return encryptedBytes;
  }

  async function decrypt(encryptedBytes: Uint8Array, marketId: string, predictionId: string) {
    try {
      console.log('=== DECRYPT START ===');
      console.log('Input type:', encryptedBytes.constructor.name);
      console.log('Input length:', encryptedBytes?.length);
      console.log('Is Uint8Array:', encryptedBytes instanceof Uint8Array);
      
      if (!encryptedBytes || encryptedBytes.length === 0) {
        throw new Error('Invalid encrypted bytes provided');
      }

      // Ensure encryptedBytes is a Uint8Array
      if (!(encryptedBytes instanceof Uint8Array)) {
        throw new Error('Encrypted data must be a Uint8Array');
      }

      if (!marketId || !predictionId) {
        throw new Error('Market ID and Prediction ID are required for decryption');
      }

      console.log('Creating session key for address:', address);
      const sessionKey = await SessionKey.create({
        address: address,
        packageId: PACKAGE_ID,
        ttlMin: 10,
        suiClient: suiClient,
      });

      const message = sessionKey.getPersonalMessage();
      console.log('Session key created, getting signature...');

      const result = await currentWallet?.features["sui:signPersonalMessage"]?.signPersonalMessage({
        message,
        account: currentAccount!,
        chain: currentAccount?.chains[0],
      });

      if (!result?.signature) {
        throw new Error('Failed to get signature');
      }

      const signature = result.signature;
      console.log('Signature obtained');

      sessionKey.setPersonalMessageSignature(signature);

      // Always build a PTB with seal_approve for decryption
      // This validates ownership and provides authorization context
      console.log('Building seal_approve transaction...');
      const tx = new Transaction();

      tx.moveCall({
        target: `${PACKAGE_ID}::market::seal_approve`,
        arguments: [
          tx.pure.vector("u8", Array.from(fromHex(PACKAGE_ID))), 
          tx.object(marketId), 
          tx.object(predictionId),
        ],
      });

      const txBytes = await tx.build({
        client: suiClient,
        onlyTransactionKind: true,
      });
      console.log('seal_approve transaction built');

      console.log('Calling sealClient.decrypt...');
      console.log('Data for Seal:', {
        dataLength: encryptedBytes.length,
        hasSessionKey: !!sessionKey,
        hasTxBytes: !!txBytes
      });

      const decryptedBytes = await sealClient.decrypt({
        data: encryptedBytes,
        sessionKey,
        txBytes,
      });

      console.log('Seal decrypt returned:', decryptedBytes?.length, 'bytes');

      if (!decryptedBytes) {
        throw new Error('Decryption returned no data');
      }

      console.log('=== DECRYPT SUCCESS ===');
      return decryptedBytes;
    } catch (error: any) {
      console.error('=== DECRYPT ERROR ===');
      console.error('Error details:', error);
      console.error('Error stack:', error.stack);
      throw new Error(`Decryption failed: ${error.message || 'Unknown error'}`);
    }
  }
  return {
    encrypt,
    decrypt,
  };
}
