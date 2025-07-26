import { useEffect } from 'react';

export default function BotpressChat() {
  useEffect(() => {
    // 1. Create the main injection script
    const injectScript = document.createElement('script');
    injectScript.src = 'https://cdn.botpress.cloud/webchat/v3.1/inject.js';
    injectScript.async = true;

    // 2. This function will run ONLY AFTER the main injectScript has loaded
    injectScript.onload = () => {
      const configScript = document.createElement('script');
      configScript.src = 'https://files.bpcontent.cloud/2025/07/24/01/20250724013954-D31U5JCK.js';
      configScript.defer = true;
      document.body.appendChild(configScript);
    };
    
    // 3. Add the main script to the page to start the process
    document.body.appendChild(injectScript);

    // Cleanup function to remove the scripts when the component unmounts
    return () => {
      const scripts = document.querySelectorAll('script[src*="botpress"], script[src*="bpcontent"]');
      scripts.forEach(s => s.parentElement.removeChild(s));
      
      const chatContainer = document.getElementById('botpress-webchat-container');
      if (chatContainer) {
        chatContainer.remove();
      }
    };
  }, []);

  return null; // This component doesn’t render anything visually
}