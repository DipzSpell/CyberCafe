import { useSession } from '../../../state/SessionContext'

export default function Orkut() {
  const { name } = useSession()

  return (
    <div>
      <div className="os-orkut-header">orkut</div>

      <div className="os-orkut-section">
        <div className="flex gap-2 p-2">
          <div className="os-avatar">no photo</div>
          <div className="min-w-0">
            <p className="text-[13px] font-bold">{name}</p>
            <p className="os-orkut-meta">male, single, here to make friends</p>
            <p className="mt-1">
              fans: <b>0</b>
            </p>
            <p>
              scraps: <b>3</b> &middot; testimonials: <b>1</b>
            </p>
          </div>
        </div>
      </div>

      <div className="os-orkut-section">
        <div className="os-orkut-section-title">testimonials (1)</div>
        <div className="os-orkut-row">
          <p className="italic">
            &ldquo;bahut acha ladka hai. time pe paise deta hai. sabse alag hai ye banda.&rdquo;
          </p>
          <p className="os-orkut-meta mt-1">&mdash; (name withheld), 3 Jan 2007</p>
        </div>
      </div>

      <div className="os-orkut-section">
        <div className="os-orkut-section-title">scrapbook (3)</div>
        <div className="os-orkut-row">
          <p className="font-bold">Pinky&#9829;s</p>
          <p>gm ji :-) hv a gr8 day!! reply must</p>
          <p className="os-orkut-meta">today, 9:04 am</p>
        </div>
        <div className="os-orkut-row">
          <p className="font-bold">RaHuL_c00L_87</p>
          <p>bhai plz vote 4 my frnd in best yaar contest... link niche hai (link expired)</p>
          <p className="os-orkut-meta">yesterday, 11:52 pm</p>
        </div>
        <div className="os-orkut-row">
          <p className="font-bold">???</p>
          <p>kaun ho aap? add kyu kiya? reply fast</p>
          <p className="os-orkut-meta">2 weeks ago</p>
        </div>
      </div>
    </div>
  )
}
