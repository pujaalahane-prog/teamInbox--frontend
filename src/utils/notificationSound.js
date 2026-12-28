// Store one shared AudioContext for notification sounds
let audioContext = null;

// Enable audio after the employee clicks the sound button
export const enableNotificationSound = async () => {
  try {
    // Support standard and WebKit AudioContext
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;

    if (!AudioContextClass) {
      throw new Error("Web Audio API is not supported.");
    }

    // Create the audio context only once
    if (!audioContext) {
      audioContext = new AudioContextClass();
    }

    // Resume audio playback after user interaction
    if (audioContext.state === "suspended") {
      await audioContext.resume();
    }

    return audioContext.state === "running";
  } catch (error) {
    console.error("Notification Sound Enable Error:", error);
    return false;
  }
};

// Play a short two-tone notification sound
export const playNotificationSound = () => {
  // Do not play if audio has not been enabled
  if (!audioContext || audioContext.state !== "running") {
    return;
  }

  // Play two tones for a WhatsApp-style notification effect
  const tones = [
    { frequency: 880, delay: 0 },
    { frequency: 1174, delay: 0.16 },
  ];

  tones.forEach(({ frequency, delay }) => {
    // Create an oscillator for the notification tone
    const oscillator = audioContext.createOscillator();

    // Control the notification volume
    const gain = audioContext.createGain();

    const startTime = audioContext.currentTime + delay;

    // Set a soft sine-wave notification tone
    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(frequency, startTime);

    // Create a smooth volume fade-in and fade-out
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.exponentialRampToValueAtTime(0.15, startTime + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.22);

    // Connect the sound nodes
    oscillator.connect(gain);
    gain.connect(audioContext.destination);

    // Play and stop the notification tone
    oscillator.start(startTime);
    oscillator.stop(startTime + 0.23);
  });
};
