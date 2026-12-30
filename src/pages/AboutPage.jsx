import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import { educationTimeline, profileInfo } from '../data/portfolioData.js';
import ScrollHairline from '../components/ScrollHairline.jsx';
import LightsOutGame from '../components/LightsOutGame.jsx';

const OFF_TRACK_INTERESTS = [
  {
    index: '01',
    title: 'Motorsport & Formula 1',
    body: "I'm a huge F1 fan supporting Max Verstappen and Red Bull Racing — race strategy, tyre calls, and pit wall decisions are engineering under time pressure. Away from the track I'm a car person through and through, with a soft spot for BMW and clean automotive engineering."
  },
  {
    index: '02',
    title: 'Robotics & Arduino',
    body: 'I started tinkering with robots early on — from basic VEX bots to custom autonomous builds. Representing Robot Revolution at the state level and teaching myself Arduino opened the door to integrating sensors, actuators, and vision.'
  },
  {
    index: '03',
    title: 'Programming',
    body: 'I started coding at age 10 with Python and JavaScript. Since then, I have expanded my knowledge to Kotlin and Dart for mobile apps, C++ for game development, Go for local systems, and Arduino C++ for embedded hardware.'
  },
  {
    index: '04',
    title: 'Martial Arts',
    body: 'I trained in Karate at Moo Duk Kwan and earned my Red belt after more than two years of consistent practice, winning 2nd place in both Sparring and Form at state-level competition.'
  },
  {
    index: '05',
    title: 'Sports & Athletics',
    body: 'From roller skating and competitive swimming to soccer, I have trained and competed since age 7, earning medals at zonal and state levels while pushing my physical limits.'
  },
  {
    index: '06',
    title: 'Mental Mathematics',
    body: 'I completed all 10 levels of abacus training by age 11, unlocking fast mental calculation and pattern-recognition habits that carry straight into algorithms and debugging.'
  }
];

export default function AboutPage() {
  const timelineRef = useRef(null);
  const shouldReduceMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: timelineRef,
    offset: ['start 0.78', 'end 0.55']
  });

  const lineScaleY = useTransform(scrollYProgress, [0, 1], [0, 1]);

  const email = profileInfo?.email || 'ayanshpaliwal2012@gmail.com';
  const github = profileInfo?.github || 'https://github.com/BMWareSPEEDY';

  return (
    <div className="page-shell about-page">
      {/* Driver Profile Header */}
      <section className="page-hero">
        <div className="grid-12">
          <div className="col-9 start-1">
            <h1 className="page-title">Ayansh Paliwal.</h1>
            <p className="page-lead">
              9th-grade student at The International School Bangalore (TISB) working at the
              intersection of autonomous robotics, machine learning, and systems engineering.
            </p>
          </div>
        </div>
      </section>

      {/* Portrait & Bio */}
      <section className="band about-bio-band" aria-label="Biography">
        <div className="grid-12 bio-grid">
          <figure className="col-5 start-1 bio-portrait-wrap">
            <div className="bio-portrait-frame">
              <img
                src={profileInfo?.portrait || '/assets/profile_picture_opt.webp'}
                alt={profileInfo?.portraitAlt || 'Ayansh Paliwal'}
                width={profileInfo?.portraitWidth || 1200}
                height={profileInfo?.portraitHeight || 900}
                loading="eager"
                decoding="async"
                className="bio-portrait-img"
              />
            </div>
            <figcaption className="mono-meta bio-portrait-caption">
              Bengaluru, India · TISB Grade 9
            </figcaption>
          </figure>

          <div className="col-6 start-7 bio-copy-col">
            <div className="bio-prose">
              <p>
                I am a high schooler focused on the intersection of robotics and machine learning,
                with a goal of contributing to open-source systems and building tools that solve
                real problems cleanly.
              </p>
              <p>
                My journey includes mastering all 10 levels of abacus by age 11, diving into
                programming across multiple languages since age 10, and leading teams in competitive
                robotics at WRO, MATE ROV, and IIT Kanpur Techkriti.
              </p>
              <p>
                I believe in continuous learning and sharing what I learn — both the builds that win
                and the prototypes that break along the way.
              </p>
            </div>

            <blockquote className="about-quote">
              <p>&ldquo;Code is like humor. When you have to explain it, it&rsquo;s bad.&rdquo;</p>
              <footer className="mono-meta">— Cory House</footer>
            </blockquote>

            <dl className="bio-meta-grid">
              <div className="bio-meta-item">
                <dt>School</dt>
                <dd>TISB, Bengaluru</dd>
              </div>
              <div className="bio-meta-item">
                <dt>Favorite Subjects</dt>
                <dd>CS · Math · Physics</dd>
              </div>
              <div className="bio-meta-item">
                <dt>Martial Arts</dt>
                <dd>Karate Red Belt</dd>
              </div>
              <div className="bio-meta-item">
                <dt>Motorsport</dt>
                <dd>Red Bull Racing · BMW</dd>
              </div>
            </dl>

            <div className="hairline-links">
              <a
                href={github}
                target="_blank"
                rel="noopener noreferrer"
                className="hairline-link-row"
              >
                <span>github.com/BMWareSPEEDY</span>
                <ArrowUpRight size={17} aria-hidden="true" />
              </a>
              <a href={`mailto:${email}`} className="hairline-link-row">
                <span>{email}</span>
                <ArrowUpRight size={17} aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 12-Column Education Timeline with Scroll-Linked Progress Line */}
      <section className="band timeline-band" aria-labelledby="education-heading">
        <div className="grid-12">
          <div className="col-8 start-1 section-head">
            <h2 id="education-heading" className="section-display">
              Education journey.
            </h2>
          </div>

          <div ref={timelineRef} className="col-10 start-1 timeline-wrap">
            <div className="timeline-track" aria-hidden="true">
              <motion.span
                className="timeline-track-fill"
                style={{ scaleY: shouldReduceMotion ? 1 : lineScaleY }}
              />
            </div>

            <ol className="timeline-list">
              {(educationTimeline || []).map((stop, idx) => (
                <li
                  key={`${stop.school}-${idx}`}
                  className={`timeline-entry${idx === (educationTimeline || []).length - 1 ? ' is-last' : ''}`}
                >
                  <span className="timeline-node" aria-hidden="true" />
                  <div className="timeline-meta mono tabular-nums">
                    <span className="timeline-grade">{stop.period || stop.grade}</span>
                    <span className="timeline-loc">{stop.location}</span>
                  </div>
                  <div className="timeline-body">
                    <h3 className="timeline-school">{stop.school}</h3>
                    <p className="timeline-desc">{stop.description}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* Off Track Interests */}
      <section className="band interests-band" aria-labelledby="offtrack-heading">
        <div className="grid-12">
          <div className="col-8 start-1 section-head">
            <h2 id="offtrack-heading" className="section-display">
              Skills &amp; interests.
            </h2>
          </div>

          <div className="col-12 start-1 interests-grid">
            {(profileInfo?.hobbies?.length
              ? profileInfo.hobbies.map((h, i) => ({
                  index: String(i + 1).padStart(2, '0'),
                  title: h.title,
                  body: h.description
                }))
              : OFF_TRACK_INTERESTS
            ).map((item) => (
              <div key={item.index} className="interest-row">
                <ScrollHairline />
                <div className="interest-row-inner">
                  <span className="mono-meta tabular-nums">{item.index}</span>
                  <h3 className="interest-title">{item.title}</h3>
                  <p className="interest-body">{item.body}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Lights Out Reaction Test */}
      <section className="band about-lights-band" aria-label="Lights Out Reaction Game">
        <div className="grid-12">
          <div className="col-8 start-1">
            <LightsOutGame />
          </div>
        </div>
      </section>
    </div>
  );
}
