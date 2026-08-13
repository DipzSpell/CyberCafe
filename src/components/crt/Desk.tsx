import Keyboard from './Keyboard'

export default function Desk() {
  return (
    <div className="crt-desk" aria-hidden="true">
      <div className="desk-ring" />
      <div className="desk-chai" />
      <Keyboard />
    </div>
  )
}
