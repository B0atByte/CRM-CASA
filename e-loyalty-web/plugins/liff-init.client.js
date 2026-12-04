// import NPM version LIFF JS SDK
import liff from '@line/liff';

let initPromise = null;

export default (context, inject) => {
  // You can access liff object as this.$liff by inject()
  inject('liff', liff);

  // ฟังก์ชันสำหรับส่ง Log ไปยัง Server (Docker logs)
  const sendRemoteLog = function(message) {
    if (process.client) {
      fetch('/remote-log', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: message })
      }).catch(function() {});
    }
  }

  inject('remoteLog', sendRemoteLog);

  // Singleton pattern to ensure liff.init is only called once
  if (initPromise) {
    inject('liffInit', initPromise);
    return;
  }

  const liffId = context.$config.LINE_LIFF_ID || context.env.LINE_LIFF_ID;

  async function initializeWithRetry(maxRetries = 3) {
    for (let i = 0; i < maxRetries; i++) {
      try {
        sendRemoteLog(`[LIFF] Init Attempt ${i + 1} for ID: ${liffId}`);
        
        // Timeout for each individual attempt
        const attemptTimeout = new Promise((_, reject) => 
          setTimeout(() => reject(new Error('timeout')), 10000)
        );

        await Promise.race([
          liff.init({ liffId: liffId }),
          attemptTimeout
        ]);

        sendRemoteLog('[LIFF] Init Success');
        return { success: true };
      } catch (error) {
        sendRemoteLog(`[LIFF] Init Error (Attempt ${i + 1}): ${error.message}`);
        
        if (i === maxRetries - 1) {
          return { liffInitError: error.message };
        }
        
        // Wait before next retry (exponential backoff)
        await new Promise(resolve => setTimeout(resolve, 1500 * (i + 1)));
      }
    }
  }

  initPromise = initializeWithRetry();
  inject('liffInit', initPromise);
}