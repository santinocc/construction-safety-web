import { MOODS } from '../chat/mood'
import { Avatar } from './Avatar'
import { SPECIES } from './species'
import './gallery.css'

// Every animal in every mood, side by side. For looking at the drawings while working on them,
// and for the demo GIF. Opened with #/avatars after the address of the app.
export function AvatarGallery() {
  return (
    <main className="gallery">
      <h1>Avatars</h1>
      <table>
        <thead>
          <tr>
            <th scope="col">Mood</th>
            {SPECIES.map((species) => (
              <th key={species} scope="col">
                {species}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {MOODS.map((mood) => (
            <tr key={mood}>
              <th scope="row">{mood}</th>
              {SPECIES.map((species) => (
                <td key={species}>
                  <Avatar species={species} mood={mood} size={110} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </main>
  )
}
