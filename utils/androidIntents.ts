
export const executeAndroidIntent = (action: string, payload: string): boolean => {
  // Helper to open links
  const openUri = (uri: string) => {
    const link = document.createElement('a');
    link.href = uri;
    link.target = '_blank'; // Try to open in new tab/app
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  console.log(`Executing Intent: ${action} -> ${payload}`);

  switch (action.toLowerCase()) {
    case 'call':
      // Payload should be a number. If name, we can't resolve contacts in web easily, 
      // so we prompt dialer.
      const number = payload.replace(/[^0-9+]/g, '');
      window.location.href = `tel:${number}`;
      return true;

    case 'whatsapp':
      // Payload might be message or empty.
      // Format: https://wa.me/?text=Hello
      window.location.href = `https://wa.me/?text=${encodeURIComponent(payload)}`;
      return true;

    case 'open_app':
      const app = payload.toLowerCase();
      if (app.includes('youtube')) {
        // Try native first, then web
        const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
        if (isMobile) {
             window.location.href = 'vnd.youtube://';
             setTimeout(() => { window.location.href = 'https://www.youtube.com'; }, 1000);
        } else {
            window.open('https://www.youtube.com', '_blank');
        }
      } else if (app.includes('whatsapp')) {
        window.location.href = 'whatsapp://';
      } else if (app.includes('instagram')) {
        window.location.href = 'instagram://app';
         setTimeout(() => { window.location.href = 'https://www.instagram.com'; }, 1000);
      } else if (app.includes('chrome') || app.includes('browser')) {
        window.open('https://google.com', '_blank');
      } else if (app.includes('camera')) {
        // Web cannot open native camera app directly for taking photo outside browser usually,
        // but inputs can trigger it. We'll try a common intent or fallback.
        alert("Camera access requires user interaction on web. Opening file picker...");
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = 'image/*';
        input.capture = 'environment';
        input.click();
      } else if (app.includes('settings')) {
        // Android specific settings intent
        window.location.href = 'intent:#Intent;action=android.settings.SETTINGS;end';
      } else if (app.includes('dialer') || app.includes('phone')) {
        window.location.href = 'tel:';
      } else {
        // Fallback search
        window.open(`https://play.google.com/store/search?q=${payload}`, '_blank');
      }
      return true;

    case 'alarm':
       // Payload: "07:00" or similar.
       // Web cannot set native alarms silently. We use the intent URI.
       // intent:#Intent;action=android.intent.action.SET_ALARM;i.hour=7;i.minutes=0;end
       try {
         const [timePart] = payload.split(' ');
         const [hours, minutes] = timePart.split(':').map(Number);
         if (!isNaN(hours) && !isNaN(minutes)) {
            const intentUri = `intent:#Intent;action=android.intent.action.SET_ALARM;i.hour=${hours};i.minutes=${minutes};B.skipUi=true;end`;
            window.location.href = intentUri;
         } else {
             console.warn("Invalid time format for alarm");
         }
       } catch (e) {
           console.error("Alarm error", e);
       }
       return true;

    default:
      return false;
  }
};
