import type { RegisterStyle, SpeakerRole } from '../data/learningContent';

export class TTSServiceError extends Error {
  public readonly details?: string;

  constructor(message: string, details?: string) {
    super(message);
    this.name = 'TTSServiceError';
    this.details = details;
  }
}

const clientAudioCache = new Map<string, string>();
const clientInFlight = new Map<string, Promise<string>>();

export async function fetchNeuralSpeechUrl(
  speaker: SpeakerRole,
  text: string,
  register: RegisterStyle = 'formal'
): Promise<string> {
  const key = `${speaker}::${register}::${text}`;
  const cached = clientAudioCache.get(key);
  if (cached) {
    return cached;
  }

  const pending = clientInFlight.get(key);
  if (pending) {
    return pending;
  }

  const requestPromise = (async () => {
    let response: Response;
    try {
      response = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ speaker, text, register }),
      });
    } catch (networkErr) {
      throw new TTSServiceError(
        'Could not reach the British neural voice server. Please verify the server is running and try again.',
        networkErr instanceof Error ? networkErr.message : undefined
      );
    }

    if (!response.ok) {
      let errorMessage =
        'Unable to generate British neural voice audio right now.';
      let details: string | undefined;

      try {
        const json = (await response.json()) as {
          error?: string;
          details?: string;
        };
        if (json.error) errorMessage = json.error;
        if (json.details) details = json.details;
      } catch {
        // Ignore non-JSON error body
      }

      throw new TTSServiceError(errorMessage, details);
    }

    const blob = await response.blob();
    if (!blob || blob.size === 0) {
      throw new TTSServiceError(
        'Received empty audio from the British neural voice service.'
      );
    }

    const objectUrl = URL.createObjectURL(blob);
    clientAudioCache.set(key, objectUrl);
    return objectUrl;
  })().finally(() => {
    clientInFlight.delete(key);
  });

  clientInFlight.set(key, requestPromise);
  return requestPromise;
}

export function getAudioDuration(url: string): Promise<number> {
  return new Promise((resolve) => {
    const audio = new Audio();
    const cleanup = () => {
      audio.removeEventListener('loadedmetadata', onLoaded);
      audio.removeEventListener('error', onError);
    };
    const onLoaded = () => {
      const duration = Number.isFinite(audio.duration) ? audio.duration : 2.5;
      cleanup();
      resolve(duration);
    };
    const onError = () => {
      cleanup();
      resolve(2.5);
    };
    audio.addEventListener('loadedmetadata', onLoaded);
    audio.addEventListener('error', onError);
    audio.src = url;
  });
}

export function formatSeconds(totalSeconds: number): string {
  if (!Number.isFinite(totalSeconds) || totalSeconds < 0) return '00:00';
  const rounded = Math.floor(totalSeconds);
  const mins = Math.floor(rounded / 60);
  const secs = rounded % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}
