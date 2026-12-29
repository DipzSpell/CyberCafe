import Keyboard from './Keyboard'

export default function Desk() {
  return (
    <div className="crt-desk" aria-hidden="true">
      <div className="desk-biskut">बिस्कुट</div>
      <div className="desk-cd" />
      <div className="desk-pad" />
      <div className="desk-ring" />
      <div className="desk-chai" />
      <Keyboard />
    </div>
  )
}
