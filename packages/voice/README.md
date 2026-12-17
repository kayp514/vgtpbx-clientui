# @tern-secure/voice

Softphone for the calls app: SIP registration and calls over WebSocket with sip.js (VGT-116). Private for now.

| Path | What |
| --- | --- |
| `src/core` | sip.js user agent, registration, calls, network state. No React, no Next.js. |
| `src/nextjs/client` | `VoiceProvider`, `useVoice()`, `useCall()`. Client components. |
| `test` | Unit tests for the core with a mocked sip.js. |

Only `@tern-secure/voice/nextjs` is exported. The package renders no UI and reads no environment: the app passes credentials and shows errors.

```tsx
import { VoiceProvider, useVoice, useCall } from "@tern-secure/voice/nextjs";

<VoiceProvider
  getCredentials={() => ({ username, password, server, port, protocol: "tls", socket: "wss", domain })}
  onError={({ title, description }) => toast.error(title, { description })}
>
  {children}
</VoiceProvider>;

const { sipStatus, isRegistered } = useVoice();
const { makeCall, answer, reject, hangUp, mute, unmute, hold, resume, transfer, sendDTMF } = useCall();
```

`VoiceProvider` initializes and registers on mount (`autoConnect`, default true).

```bash
pnpm --filter @tern-secure/voice test        # vitest
pnpm --filter @tern-secure/voice typecheck
pnpm --filter @tern-secure/voice lint
```

Next: a server entry (`src/nextjs/server`) with the credentials route handler (VGT-104).
