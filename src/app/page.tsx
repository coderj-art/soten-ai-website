import Image from "next/image";
import Booking from "@/components/Booking";
import Motion from "@/components/Motion";
import Process from "@/components/Process";
import Stage from "@/components/Stage";
import { Chip } from "@/components/Tools";
import TweaksLoader from "@/components/TweaksLoader";
import { BOOKING_URL, CTA } from "@/lib/site";

const before = ["Who's working where, on a whiteboard", "No pipeline", "Notes and voice notes getting lost", "Most of it in the owner's head"];
const after = ["Who's working where, with history", "A pipeline", "Notes and voice notes in one place", "An AI layer they can ask questions"];

const likes = [
  { photo: "ecom", name: "Ecom brand", alt: "Hands sealing a parcel at a packing bench" },
  { photo: "recruitment", name: "Recruitment company", alt: "A desk with a headset, notebook and printed CVs" },
  { photo: "software", name: "Software company", alt: "Two people at a desk with code on their screens" },
  { photo: "trades", name: "Trades business", alt: "A work van with its back doors open and tools racked inside" },
];
const tools = ["whatsapp", "gmail", "slack", "excel", "drive", "outlook"] as const;

export default function Home() {
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <header className="nav">
        <a className="brand" href="#main" aria-label="Sōten, back to top">Sōten</a>
        <nav aria-label="Main">
          <a href="#how">How it works</a>
          <a href="#work">Past work</a>
          <a href="#price">Pricing</a>
        </nav>
        <a className="btn small" href="#book">{CTA}</a>
      </header>
      <main id="main">
        <Stage />

        <section id="build" className="build" aria-labelledby="build-h">
          <h2 id="build-h">One place to find answers. One job fixed first.</h2>
          <p className="lede">We call it an AI operating system. In plain words, it&apos;s three things:</p>
          <ol className="layers">
            <li>
              <div><h3>What your business knows</h3><p>Your services, how jobs run, who does what. The things people usually have to ask you.</p></div>
              <div className="slab" aria-hidden="true"><Chip label="Whiteboard" /><Chip tool="whatsapp" /><Chip label="Notes app" /></div>
            </li>
            <li>
              <div><h3>The records behind the work</h3><p>Brought into one place and checked. The AI reads from these records.</p></div>
              <div className="slab" aria-hidden="true"><Chip tool="excel" /><Chip tool="gmail" /><Chip tool="outlook" /><Chip tool="drive" /><Chip tool="slack" /></div>
            </li>
            <li>
              <div><h3>One job made easier</h3><p>A system built around the job that piles up the most.</p></div>
              <div className="slab" aria-hidden="true"><span className="chip job"><i />One job</span></div>
            </li>
          </ol>
          <p className="lede">So your team finds more answers without you. And you spend less of your day holding it all together.</p>
        </section>

        <section id="how" className="how passage" aria-labelledby="how-h">
          <div className="passage-stage">
            <h2 id="how-h">Foundations first. Then the bottleneck.</h2>
            <Process />
            <div className="reel-progress" aria-hidden="true"><span /></div>
          </div>
        </section>

        <section id="work" className="work" aria-labelledby="work-h">
          <h2 id="work-h">From a whiteboard to one system.</h2>
          <p className="lede">A growing business kept track of its people on a whiteboard. Most of it lived in the owner&apos;s head. We built them one system.</p>
          <div className="comparison passage">
            <div className="passage-stage">
              <div className="swap">
                <div className="side storm">
                  <Image className="wide" src="/v4/before-wide.webp" alt="" fill sizes="100vw" />
                  <Image className="tall" src="/v4/before-tall.webp" alt="" fill sizes="100vw" />
                  <div className="case-copy">
                    <h3>Before</h3>
                    <ul>{before.map((item) => <li key={item}>{item}</li>)}</ul>
                  </div>
                </div>
                <ol className="weeks" aria-hidden="true">
                  <li>Week</li>
                  {[0, 1, 2, 3, 4].map((week) => <li key={week}>{week}</li>)}
                </ol>
                <div className="side clear">
                  <div className="system" aria-hidden="true">
                    <div>
                      <b>Who&apos;s working where</b>
                      <p>Sam <span>Site B · Tue</span></p>
                      <p>Priya <span>Off Fri</span></p>
                    </div>
                    <div>
                      <b>Pipeline</b>
                      <p>New <i style={{ width: "34%" }} /></p>
                      <p>Quoted <i style={{ width: "52%" }} /></p>
                      <p>Won <i style={{ width: "20%" }} /></p>
                    </div>
                    <div>
                      <b>Notes and voice notes</b>
                      <p>All in one place</p>
                      <p className="voice"><i /><i /><i /><i /><i /><i /><i /><i /><i /> 0:42</p>
                    </div>
                    <div>
                      <b>Ask</b>
                      <p className="field">Who&apos;s free Thursday?</p>
                    </div>
                  </div>
                  <div className="case-copy">
                    <h3>After</h3>
                    <ul>{after.map((item) => <li key={item}>{item}</li>)}</ul>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <p className="result">It took about four weeks. Things stopped getting lost.</p>
          <div className="acts">
            <a className="btn" href="#book">{CTA}</a>
            <span className="why">Tell us what keeps getting lost in yours.</span>
          </div>
        </section>

        <section id="price" className="price" aria-labelledby="price-h">
          <h2 id="price-h">Work out what to build before you pay for a build.</h2>
          <span className="rule" aria-hidden="true" />
          <div className="diag">
            <h3>The Diagnostic</h3>
            <p className="fig">£1,500 <span>one week</span><i aria-hidden="true" /></p>
            <p>We look at your records and how work moves through your business. Then we pick the first job to fix.</p>
            <p>The build is quoted after the Diagnostic. If you go ahead, the £1,500 comes off the build price.</p>
            <div className="acts">
              <a className="btn" href="#book">{CTA}</a>
              <span className="why">Start with the job that keeps landing back on your desk.</span>
            </div>
          </div>
          <div className="gets">
            <h3>What you get</h3>
            <ul>
              <li>
                <svg viewBox="0 0 48 48" aria-hidden="true"><path d="M12 5h18l8 8v30H12z" /><path d="M30 5v8h8M18 22h14M18 29h14M18 36h8" /></svg>
                Report on how work moves
              </li>
              <li>
                <svg viewBox="0 0 48 48" aria-hidden="true"><path d="M8 6v34h34" /><circle cx="18" cy="30" r="2.5" /><circle cx="25" cy="24" r="2.5" /><circle cx="21" cy="19" r="2.5" /><circle className="hot" cx="36" cy="12" r="4" /></svg>
                Opportunity chart
              </li>
              <li>
                <svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="17" /><circle cx="24" cy="24" r="9" /><circle className="hot" cx="24" cy="24" r="3" /></svg>
                The first job to fix
              </li>
              <li>
                <span className="days" aria-hidden="true"><i /><i /><i /><i /><i /></span>
                One week
              </li>
            </ul>
          </div>
          <div className="yours">
            <h3>Built for your business. Handed over to you.</h3>
            <p>You talk directly to the person building it. At the end, we hand over the code. It&apos;s yours.</p>
            <p>Monthly support is there afterwards if you want it. Once the base is in, you can add more on top, like replying to new leads or finding more.</p>
          </div>
        </section>

        <section className="faq" aria-labelledby="faq-h">
          <h2 id="faq-h">Questions</h2>
          <ul className="like">
            {likes.map(({ photo, name, alt }) => (
              <li key={photo}>
                <figure>
                  <div><Image src={`/v4/biz-${photo}.webp`} alt={alt} fill sizes="(min-width: 760px) 22vw, 45vw" /></div>
                  <figcaption>{name}</figcaption>
                </figure>
              </li>
            ))}
          </ul>
          <dl>
            <div><span className="rule" aria-hidden="true" /><dt>Is this for a business like mine?</dt><dd>If your team keeps needing you to find things or keep jobs moving, it&apos;s worth a call.</dd></div>
            <div><span className="rule" aria-hidden="true" /><dt>What if our records are a mess?</dt><dd>That&apos;s fine. We check what&apos;s there and what needs sorting. What you have shapes what we can build.</dd></div>
            <div><span className="rule" aria-hidden="true" /><dt>Will it work with the tools we already use?</dt><dd>It depends on the tools and the information you need. Tell us what you use on the call and we&apos;ll say what needs checking.
              <div className="toolrow" aria-hidden="true">
                <div>{[...tools, ...tools].map((tool, i) => <Chip tool={tool} key={i} />)}</div>
              </div>
            </dd></div>
            <div><span className="rule" aria-hidden="true" /><dt>What does it cost?</dt><dd>The Diagnostic is £1,500 for one week. The build is quoted after, with the £1,500 taken off if you go ahead. Monthly support is there if you want it.</dd></div>
            <div><span className="rule" aria-hidden="true" /><dt>Who builds it?</dt><dd>You work directly with the person building it.</dd></div>
          </dl>
        </section>

        <section id="book" className="book" aria-labelledby="book-h">
          <div className="intro">
            <h2 id="book-h">What keeps coming back to you?</h2>
            <p>A question your team should be able to answer. A job that eats your week.</p>
            <p>Bring it to a 30-minute call. We&apos;ll start there.</p>
          </div>
          <Booking />
        </section>
      </main>
      <footer>
        <span>Sōten</span>
        <a href="/privacy">Privacy</a>
        <a href={BOOKING_URL}>{CTA} on Cal.com</a>
        <span>© {new Date().getFullYear()}</span>
      </footer>
      <Motion />
      <TweaksLoader />
    </>
  );
}
