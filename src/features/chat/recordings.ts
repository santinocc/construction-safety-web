import { parseRecordings } from '../../shared/api/recordings'
import type { Recording } from '../../shared/api/replay'
import raw from './recordings.json'

// The recorded answers of the replay demo. The file is made by scripts/record.mjs from answers
// really given by the assistant, never written by hand, and it is checked when the app starts.
export const RECORDINGS: readonly Recording[] = parseRecordings(raw)
