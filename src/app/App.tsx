import { AvatarGallery } from '../features/avatars/AvatarGallery'
import { ChatScreen } from '../features/chat/ChatScreen'
import { RECORDINGS } from '../features/chat/recordings'
import { createLiveSource } from '../shared/api/live'
import { createReplaySource } from '../shared/api/replay'
import './global.css'

// `npm run dev` asks the real API; `npm run dev:replay` and the published page play back
// recorded answers. Anything else (a test, a build without a mode) is the replay: it needs no
// server and can never reach one by mistake.
const live = import.meta.env.VITE_SOURCE === 'live'
const source = live ? createLiveSource() : createReplaySource(RECORDINGS)

export function App() {
  // The drawings of the avatars, for looking at them: the address of the app followed by #/avatars.
  if (window.location.hash === '#/avatars') return <AvatarGallery />
  return <ChatScreen source={source} recordings={live ? undefined : RECORDINGS} />
}
