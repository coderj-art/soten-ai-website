import Image from "next/image";
import Booking from "@/components/Booking";
import Motion from "@/components/Motion";
import Stage from "@/components/Stage";
import TweaksLoader from "@/components/TweaksLoader";
import { BOOKING_URL, CTA } from "@/lib/site";

const before = ["Consultant locations on a whiteboard", "No pipeline", "Notes and voice notes getting lost", "Most of it in the owner's head"];
const after = ["Consultant tracking, with history", "A pipeline", "Notes and voice notes in one place", "An AI layer they can ask questions"];

const steps = [
  { frame: "001", title: "Learn how your business works", detail: "What you sell, who does what, how a job moves through the business." },
  { frame: "035", title: "Get the records in order", detail: "We check what you already keep and what we can use. We tell you what's missing before anything depends on it." },
  { frame: "051", title: "Give your team a place to ask", detail: "Built on that knowledge and those records." },
  { frame: "081", title: "Fix the first job", detail: "The one taking the most time. More can be built on the same base later." },
];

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
          <div className="layer-study">
            <div className="plates" aria-hidden="true">
              <div className="plate terrain">
                <Image src="/wipe/clear.webp" alt="" fill sizes="(min-width: 900px) 36vw, 75vw" />
              </div>
              <div className="plate grid" />
              <div className="plate lens" />
            </div>
            <ol className="layers">
              <li><h3>What your business knows</h3><p>Your services, how jobs run, who does what. The things people usually have to ask you.</p></li>
              <li><h3>The records behind the work</h3><p>Brought into one place and checked. The AI reads from these records.</p></li>
              <li><h3>One job made easier</h3><p>A system built around the job that piles up the most.</p></li>
            </ol>
          </div>
          <p className="lede">So your team finds more answers without you. And you spend less of your day holding it all together.</p>
        </section>

        <section id="how" className="how passage" aria-labelledby="how-h">
          <div className="passage-stage">
            <h2 id="how-h">Foundations first. Then the bottleneck.</h2>
            <ol className="climb">
              {steps.map(({ frame, title, detail }, i) => (
                <li key={frame}>
                  <div className="exposure" aria-hidden="true">
                    <Image src={`/sky/f${frame}.webp`} alt="" fill sizes="(min-width: 900px) 72vw, 100vw" />
                    <span className="step">{i + 1}</span>
                  </div>
                  <div className="caption">
                    <h3>{title}</h3>
                    <p>{detail}</p>
                  </div>
                </li>
              ))}
            </ol>
            <div className="reel-progress" aria-hidden="true"><span /></div>
          </div>
        </section>

        <section id="work" className="work" aria-labelledby="work-h">
          <h2 id="work-h">From a whiteboard to one system.</h2>
          <p className="lede">A project management firm kept track of its people on a whiteboard. Most of it lived in the owner&apos;s head. We built them one system.</p>
          <div className="comparison passage">
            <div className="passage-stage">
              <div className="swap">
                {[{ title: "Before", items: before, photo: "storm" }, { title: "After", items: after, photo: "clear" }].map(({ title, items, photo }) => (
                  <div className={`side ${photo}`} key={title}>
                    <Image src={`/wipe/${photo}.webp`} alt="" fill sizes="100vw" />
                    <div className="case-copy">
                      <h3>{title}</h3>
                      <ul>{items.map((item) => <li key={item}>{item}</li>)}</ul>
                    </div>
                  </div>
                ))}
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
          <div className="yours">
            <h3>Built for your business. Handed over to you.</h3>
            <p>You talk directly to the person building it. At the end, we hand over the code. It&apos;s yours.</p>
            <p>Monthly support is there afterwards if you want it. Once the base is in, you can add more on top, like replying to new leads or finding more.</p>
          </div>
        </section>

        <section className="faq" aria-labelledby="faq-h">
          <h2 id="faq-h">Questions</h2>
          <dl>
            <div><span className="rule" aria-hidden="true" /><dt>Is this for a business like mine?</dt><dd>If your team keeps needing you to find things or keep jobs moving, it&apos;s worth a call.</dd></div>
            <div><span className="rule" aria-hidden="true" /><dt>What if our records are a mess?</dt><dd>That&apos;s fine. We check what&apos;s there and what needs sorting. What you have shapes what we can build.</dd></div>
            <div><span className="rule" aria-hidden="true" /><dt>Will it work with the tools we already use?</dt><dd>It depends on the tools and the information you need. Tell us what you use on the call and we&apos;ll say what needs checking.</dd></div>
            <div><span className="rule" aria-hidden="true" /><dt>What does it cost?</dt><dd>The Diagnostic is £1,500 for one week. The build is quoted after, with the £1,500 taken off if you go ahead. Monthly support is there if you want it.</dd></div>
            <div><span className="rule" aria-hidden="true" /><dt>Who builds it?</dt><dd>You work directly with the person building it.</dd></div>
          </dl>
        </section>

        <section id="book" className="book" aria-labelledby="book-h">
          <div className="intro">
            <h2 id="book-h">What keeps coming back to you?</h2>
            <p>A question your team should be able to answer. A job that eats your week.</p>
            <p>Bring it to a 30-minute call. We&apos;ll start there.</p>
            <div className="book-view" aria-hidden="true">
              <Image src="/wipe/clear.webp" alt="" fill sizes="(min-width: 1100px) 38vw, 90vw" />
            </div>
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
