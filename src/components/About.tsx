import type { ArticleProps } from '../types';

const About = ({ article, articleTimeout, close }: ArticleProps) => {
  return (
    <article
      id="about"
      className={`${article === 'about' ? 'active' : ''} ${
        articleTimeout ? 'timeout' : ''
      }`}
      style={{ display: 'none' }}
    >
      {close}
      <h2 className="major">About</h2>
      <p>
        I started programming in 7th grade, on a graphing calculator. First came
        math tools for Algebra, then text-based games that I passed around to
        classmates.
      </p>
      <p>
        That turned into a Computer Science degree from the University of Texas
        at Austin, where I found out that what I enjoy most is building
        products.
      </p>
      <p>
        My first job, in 2014, was at Vrbo, then called HomeAway. I started full
        stack and moved toward the backend, building high-throughput Java APIs
        and owning the service behind all the machine-translated text on the
        site. I also acted as engineering manager and scrum master for an
        offshore team of four, and led DevJr, a group for junior developers with
        monthly talks on tech and careers. That's where I learned how much I
        like mentoring.
      </p>
      <p>
        At Cvent I went back to full stack, working on a drag-and-drop website
        builder and on newer React and TypeScript apps running on AWS. I had
        more say in where the product went, and I got to mentor developers on my
        own team.
      </p>
      <p>
        I joined ZenBusiness as a Senior Engineer focused on the front end, and
        was promoted to Staff. I was tech lead for a team of 11, then for a team
        of six when it split, and later became the people manager for five
        engineers. Along the way I designed new services, wrote the one-pagers
        behind them, and helped shape the roadmap. The onboarding docs I wrote
        were used as engineering grew from 20 people to 100.
      </p>
      <p>
        At Trove I worked across the stack on warehouse software for resale,
        which gives used products a second life. That covered the warehouse
        management system, the device software staff use to scan, pick and ship
        goods, admin tools for moving items between warehouses, and online
        storefronts for used goods.
      </p>
      <p>
        Then my wife and I made a move we'd been planning for years, from Austin
        to Munich. So far, Bavaria has meant a lot of hiking, a lot of
        paperwork, and steadily better German.
      </p>
      <p>
        Now I'm at Tanso, building ESG reporting software for industrial
        companies. I own the direction of what I build as well as the technical
        decisions, and I write RFCs to get feedback and explain the why. I
        pushed for engineers to meet with product and design early, before a
        blind spot turns into a problem, and for projects to set time aside for
        tech debt. I also work on how we use AI to write code: agent
        orchestration, shared skills, and the guardrails that keep quality up.
        It's a new version of my favorite part of the job, helping the engineers
        around me do better work.
      </p>
    </article>
  );
};

export default About;
