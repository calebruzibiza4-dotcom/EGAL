import { Link } from 'react-router-dom';

function Home() {
  return (
    <section className="page-home">
      <div className="hero-panel">
        <h2>Report Inequality. Find Your Resolution.</h2>
        <p>
          A secure, confidential platform that connects your report with experts and advocates.
          Every submission is built for privacy, transparency, and impact.
        </p>
        <div className="hero-actions">
          <Link className="btn primary" to="/report">Start a Report</Link>
          <Link className="btn secondary" to="/reports">Browse Cases</Link>
        </div>
      </div>

      <div className="feature-grid">
        <article>
          <h3>Secure & Anonymous</h3>
          <p>Protection for every report and a privacy-first submission flow.</p>
        </article>
        <article>
          <h3>Expert Support</h3>
          <p>Cases are reviewed by our admin team with equity and justice in mind.</p>
        </article>
        <article>
          <h3>Real-time Tracking</h3>
          <p>Get a tracking code so you can follow the status of your report.</p>
        </article>
        <article>
          <h3>Community Resources</h3>
          <p>Access legal, counseling, and advocacy resources when you need them most.</p>
        </article>
      </div>
    </section>
  );
}

export default Home;
