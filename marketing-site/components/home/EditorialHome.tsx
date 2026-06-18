"use client";

import { BfHeader, BfFooter } from "@/components/home/BfChrome";
import { SystemsHero, SystemsBand } from "@/components/home/SystemsHero";
import { EditorialMotion } from "@/components/home/EditorialMotion";
import { RoiCalc } from "@/components/home/RoiCalc";
import { Faq } from "@/components/home/Faq";
import { HOME_FAQS } from "@/lib/seo";
import "../../app/home.css";
import "../../app/home-systems.css";
import "../../app/home-editorial.css";

const FAQ_ITEMS = HOME_FAQS.map((f) => ({ q: f.q, a: f.a }));

export function EditorialHome() {
  return (
    <div className="bf-home systems-mode" suppressHydrationWarning>
      <script
        dangerouslySetInnerHTML={{
          __html:
            "try{if(!matchMedia('(prefers-reduced-motion: reduce)').matches)document.currentScript.parentElement.classList.add('anim')}catch(e){}",
        }}
      />
      <BfHeader />

      <main id="top">
        <SystemsHero />
        <SystemsBand />

        <section
          className="bf-section bf-calc"
          id="calculator"
          data-wayfinder-label="The cost"
        >
          <div className="bf-section-inner reveal center-head">
            <p className="eyebrow center">60-second estimate</p>
            <h2 className="display">
              How much is running solo <em data-follow-target>costing you?</em>
            </h2>
            <RoiCalc />
          </div>
        </section>

        <section
          className="bf-section bf-light"
          id="different"
          data-wayfinder-label="Why different"
        >
          <div className="bf-section-inner reveal">
            <p className="eyebrow">Why branded+Flow is different</p>
            <h2 className="display">
              Not a tool <em data-follow-target>you configure.</em>
            </h2>
            <p
              className="body-lg"
              style={{ marginTop: "24px", maxWidth: "62ch" }}
            >
              Every other AI product makes you set it up, train it, and babysit
              it. We build agentic systems around how your business runs — and
              keep them running.
            </p>
            <div className="bf-vs">
              <div className="bf-vs-col">
                <p className="bf-vs-head">Other AI tools</p>
                <ul>
                  <li>You set it up</li>
                  <li>You train it on your business</li>
                  <li>You monitor it</li>
                  <li>You fix it when it breaks</li>
                </ul>
              </div>
              <div className="bf-vs-col us">
                <p className="bf-vs-head">branded+Flow</p>
                <ul>
                  <li>We build it around how your business runs</li>
                  <li>We train it, in your voice</li>
                  <li>We watch it and tune it</li>
                  <li>You approve things in one Hub. That&apos;s it.</li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        <section
          className="bf-hub-show"
          id="hub"
          data-wayfinder-label="The Hub"
        >
          <div className="bf-hub-inner">
            <div className="bf-hub-copy reveal">
              <p className="eyebrow">The Hub</p>
              <h2 className="display">
                See every call, lead, and follow-up{" "}
                <em data-follow-target>in real time.</em>
              </h2>
              <p className="body-lg" style={{ marginTop: "24px" }}>
                Every system we run feeds one dashboard — calls, leads, job
                updates, approvals — on your phone or your desk.
              </p>
              <ul className="bf-hub-points">
                <li>Calls and leads, logged and prioritized</li>
                <li>The day&apos;s comms triaged into one list</li>
                <li>Approvals waiting for your one-tap yes</li>
              </ul>
            </div>
            <div className="bf-hub-frame reveal" data-d="2">
              <div className="bf-hub-bar" aria-hidden="true">
                <span />
                <span />
                <span />
              </div>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/hub/dashboard.png"
                alt="The branded+Flow Hub dashboard showing calls, leads, tasks and approvals."
                loading="lazy"
                width={1280}
                height={800}
              />
            </div>
          </div>
        </section>

        <section
          className="bf-section bf-light"
          id="founder"
          data-wayfinder-label="The founder"
        >
          <div className="founder-inner reveal">
            <div className="founder-visual">
              <div className="founder-img">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/founder/jen-cortez-walters.png"
                  alt="Jennifer Cortez-Walters, founder of branded+Flow"
                  className="founder-photo"
                  width={480}
                  height={600}
                />
              </div>
              <div className="founder-name">
                Jennifer
                <br />
                Cortez-Walters
              </div>
              <p className="founder-label">Founder · branded+Flow</p>
            </div>
            <div>
              <h2 className="founder-headline">
                I know that desk,{" "}
                <em data-follow-target>because I sat at it.</em>
              </h2>
              <p className="founder-para">
                I ran my family&apos;s glazing business. When COVID hit, I
                watched small shops carry the whole weight alone. branded+Flow
                is backup for the owners still showing up.
              </p>
              <blockquote className="founder-pull">
                We build practical agentic AI around how your business actually
                runs — calls answered, follow-up done, brand kept alive, and you
                finally see all of it in one place.
              </blockquote>
            </div>
          </div>
        </section>

        <section
          className="bf-section"
          id="process"
          data-wayfinder-label="The process"
        >
          <div className="bf-section-inner reveal">
            <p className="eyebrow">The process</p>
            <h2 className="display">
              We don&apos;t send pitch decks.{" "}
              <em data-follow-target>We get on a Zoom.</em>
            </h2>
            <div className="ed-process bf-steps">
              <div className="bf-step">
                <span className="bf-step-num">01</span>
                <h3>Thirty minutes on Zoom</h3>
                <p>
                  A direct conversation about where calls, follow-up, and admin
                  are slipping. No pitch. No deck.
                </p>
              </div>
              <div className="bf-step">
                <span className="bf-step-num">02</span>
                <h3>Agreement and intake</h3>
                <p>
                  You tell us how your business actually runs. Nothing starts
                  without it.
                </p>
              </div>
              <div className="bf-step">
                <span className="bf-step-num">03</span>
                <h3>We build your systems</h3>
                <p>
                  Front office through ongoing marketing — wired in your voice,
                  compliance done before anything goes live.
                </p>
              </div>
              <div className="bf-step">
                <span className="bf-step-num">04</span>
                <h3>We run it</h3>
                <p>
                  Ongoing tuning and management. You approve what matters with
                  one tap in the Hub.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section
          className="bf-section"
          id="objections"
          data-wayfinder-label="Straight answers"
        >
          <div className="bf-section-inner reveal center-head">
            <p className="eyebrow center">Before you ask</p>
            <h2 className="display">
              Straight <em data-follow-target>answers.</em>
            </h2>
            <Faq items={FAQ_ITEMS} />
          </div>
        </section>

        <section
          className="bf-section bf-light"
          id="pricing"
          data-wayfinder-label="Pricing"
        >
          <div className="bf-section-inner reveal">
            <div className="ed-price-teaser">
              <p className="eyebrow center">Pricing</p>
              <h2 className="display" style={{ marginBottom: "16px" }}>
                One bundle. <em data-follow-target>Priced on a call.</em>
              </h2>
              <p className="body-lg" style={{ margin: "0 auto 28px" }}>
                A managed retainer for the agentic systems your business needs.
                Start with one. Add more when you&apos;re ready.
              </p>
              <a href="/pricing" className="btn primary">
                See how pricing works
              </a>
            </div>
          </div>
        </section>

        <section
          className="bf-final"
          id="cta"
          data-wayfinder-label="First step"
        >
          <div className="final-inner reveal">
            <p className="eyebrow" style={{ justifyContent: "center" }}>
              The first step costs thirty minutes
            </p>
            <h2 className="final-headline">
              Find out which systems{" "}
              <em data-follow-target>your business needs.</em>
            </h2>
            <p className="final-sub">
              Thirty minutes on Zoom with the person who builds it. No pitch
              deck. No AI talk. No pressure.
            </p>
            <div className="final-ctas">
              <a href="/book" className="btn primary">
                Book a Zoom
              </a>
              <a href="/contact" className="btn outline">
                Free audit
              </a>
            </div>
          </div>
        </section>
      </main>

      <BfFooter />
      <EditorialMotion />
    </div>
  );
}
