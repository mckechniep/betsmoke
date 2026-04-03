// ============================================
// HOME PAGE
// ============================================
// Shows different content based on authentication:
// - Non-authenticated: Marketing landing page with features & CTA
// - Authenticated: Dashboard with quick links and Premier League standings
// ============================================

import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { dataApi } from '../api/client';
import LeagueStandings from '../components/LeagueStandings';
import AppIcon from '../components/AppIcon';
import heroVideoDark from '../assets/betsmoke-hero-loop.mp4';
import heroVideoLight from '../assets/betsmoke-hero-loop-light.mp4';
import aiBrainBlue from '../assets/icons8-artificial-intelligence-brain-100.png';
import aiBrainDarkBlue from '../assets/icons8-artificial-intelligence-brain-100-darker-blue.png';


// Premier League ID in SportsMonks
const PREMIER_LEAGUE_ID = 8;

// ============================================
// LANDING PAGE (Non-Authenticated Users)
// ============================================
const LandingPage = () => {
  const { theme } = useTheme();
  // State for Premier League logo
  const [plLogo, setPlLogo] = useState(null);

  // Fetch Premier League logo on mount
  useEffect(() => {
    const fetchLogo = async () => {
      try {
        const data = await dataApi.getLeague(PREMIER_LEAGUE_ID);
        setPlLogo(data.league?.image_path || null);
      } catch (err) {
        console.error('Failed to fetch Premier League logo:', err);
      }
    };
    fetchLogo();
  }, []);

  return (
    <div className="space-y-12 bg-[var(--bg-primary)] -mx-4 px-4 -my-6 py-6 min-h-screen text-[var(--text-primary)]">
      {/* Hero Section */}
      <div className="rounded-lg mx-2 md:mx-0">
        {/* Hero Logo — radial fade mask so edges blend into page background */}
        <div className="flex justify-center">
          <div
            className="w-full md:max-w-xl"
            style={{
              WebkitMaskImage: 'radial-gradient(ellipse 55% 50% at center, black 20%, transparent 85%)',
              maskImage: 'radial-gradient(ellipse 55% 50% at center, black 20%, transparent 85%)',
            }}
          >
            <video
              src={theme === 'light' ? heroVideoLight : heroVideoDark}
              autoPlay
              muted
              loop
              playsInline
              className="w-full"
            />
          </div>
        </div>
        {/* Text and navigation below the logo */}
        <div className="glass py-8 mt-6">
          <div className="grid md:grid-cols-3 gap-4 px-6 max-w-4xl mx-auto">
            <Link
              to="/fixtures"
              className="glass p-5 hover:border-[var(--accent)] transition-all text-center"
            >
              <AppIcon name="calendar" size="xl" className="text-[var(--accent)] mb-2 mx-auto" />
              <h3
                className="text-lg font-semibold text-[var(--text-primary)] mb-1"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                Fixtures
              </h3>
              <p className="text-sm text-[var(--text-secondary)]">
                Browse upcoming and past matches with scores, lineups, stats, odds, and AI predictions.
              </p>
            </Link>
            <Link
              to="/teams"
              className="glass p-5 hover:border-[var(--accent)] transition-all text-center"
            >
              <AppIcon name="team" size="xl" className="text-[var(--accent)] mb-2 mx-auto" />
              <h3
                className="text-lg font-semibold text-[var(--text-primary)] mb-1"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                Teams
              </h3>
              <p className="text-sm text-[var(--text-secondary)]">
                Search any Premier League team for squads, form, head-to-head records, and season stats.
              </p>
            </Link>
            <Link
              to="/competitions"
              className="glass p-5 hover:border-[var(--accent)] transition-all text-center"
            >
              <AppIcon name="trophy" size="xl" className="text-[var(--accent)] mb-2 mx-auto" />
              <h3
                className="text-lg font-semibold text-[var(--text-primary)] mb-1"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                Competitions
              </h3>
              <p className="text-sm text-[var(--text-secondary)]">
                League tables, top scorers, and standings across the Premier League, FA Cup, and Carabao Cup.
              </p>
            </Link>
          </div>
          <p className="text-sm text-[var(--text-muted)] text-center mt-6 px-4">
            No account needed to browse. Sign up only if you want to save personal research notes.
          </p>
        </div>
      </div>

      {/* AI Predictions Highlight */}
      <div className="glass mx-2 px-6 py-8">
        <div className="max-w-4xl mx-auto flex flex-col md:flex-row items-center gap-6">
          <img
            src={theme === 'light' ? aiBrainDarkBlue : aiBrainBlue}
            alt="AI Predictions"
            className="w-16 h-16 object-contain"
          />
          <div className="flex-1 text-center md:text-left">
            <h2 className="text-2xl font-bold text-[var(--text-primary)] mb-2">
              Powered by State-of-the-Art AI Predictions
            </h2>
            <p className="text-[var(--text-secondary)] mb-4">
              Our machine learning models analyze thousands of data points to generate match predictions
              with full transparency on model performance and accuracy metrics.
            </p>
            <div className="flex flex-wrap justify-center md:justify-start gap-4 text-sm">
              <span className="bg-[var(--bg-tertiary)] text-[var(--text-secondary)] px-3 py-1 rounded-full">Match Results</span>
              <span className="bg-[var(--bg-tertiary)] text-[var(--text-secondary)] px-3 py-1 rounded-full">Over/Under Goals</span>
              <span className="bg-[var(--bg-tertiary)] text-[var(--text-secondary)] px-3 py-1 rounded-full">Both Teams to Score</span>
              <span className="bg-[var(--bg-tertiary)] text-[var(--text-secondary)] px-3 py-1 rounded-full">Correct Score</span>
            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="py-8">
        <h2 className="text-3xl font-bold text-[var(--text-primary)] text-center mb-8">
          Tools for Disciplined Betting
        </h2>
        <div className="grid md:grid-cols-3 gap-8">
          {/* Feature 1 - Links to fixtures */}
          <Link to="/fixtures" className="glass p-6 border-t-4 border-[var(--accent)] hover:border-[var(--accent-hover)] transition-all">
            <AppIcon name="stats" size="3xl" className="text-[var(--accent)] mb-4" />
            <h3
              className="text-xl font-semibold text-[var(--text-primary)] mb-2"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Live & Historical Data
            </h3>
            <p className="text-[var(--text-secondary)]">
              Real-time scores and historical fixtures, statistics, and trends from
              the Premier League, FA Cup, and Carabao Cup.
            </p>
          </Link>

          {/* Feature 2 - Links to register (notes require auth) */}
          <Link to="/register" className="glass p-6 border-t-4 border-[var(--accent)] hover:border-[var(--accent-hover)] transition-all">
            <AppIcon name="notes" size="3xl" className="text-[var(--accent)] mb-4" />
            <h3
              className="text-xl font-semibold text-[var(--text-primary)] mb-2"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Research Journal
            </h3>
            <p className="text-[var(--text-secondary)]">
              Keep notes on teams, fixtures, and trends. Build your own database
              of insights to inform future bets.
            </p>
          </Link>

          {/* Feature 3 - Links to fixtures (odds are on fixture detail) */}
          <Link to="/fixtures" className="glass p-6 border-t-4 border-[var(--accent)] hover:border-[var(--accent-hover)] transition-all">
            <AppIcon name="money" size="3xl" className="text-[var(--accent)] mb-4" />
            <h3
              className="text-xl font-semibold text-[var(--text-primary)] mb-2"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Odds Comparison
            </h3>
            <p className="text-[var(--text-secondary)]">
              Compare pre-match odds across multiple bookmakers to find
              the best value for your bets.
            </p>
          </Link>
        </div>
      </div>

      {/* Data Section */}
      <div className="glass py-8 mx-2 px-4">
        <h2 className="text-3xl font-bold text-[var(--text-primary)] text-center mb-8">
          Comprehensive Football Data
        </h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-4xl mx-auto">
          <div className="text-center">
            <div className="text-4xl font-bold text-[var(--accent)] mb-2">H2H</div>
            <p className="text-[var(--text-muted)]">Head-to-head history</p>
          </div>
          <div className="text-center">
            <div className="text-4xl font-bold text-[var(--accent)] mb-2">ODDS</div>
            <p className="text-[var(--text-muted)]">Pre-match betting odds</p>
          </div>
          <div className="text-center">
            <div className="text-4xl font-bold text-[var(--accent)] mb-2">STATS</div>
            <p className="text-[var(--text-muted)]">Team & player statistics</p>
          </div>
          <div className="text-center">
            <div className="text-4xl font-bold text-[var(--accent)] mb-2">FORM</div>
            <p className="text-[var(--text-muted)]">Recent form & trends</p>
          </div>
        </div>
      </div>

      {/* Premier League Standings - Live data preview for anonymous users */}
      <div className="glass mx-2 px-4 py-8">
        <LeagueStandings
          leagueId={PREMIER_LEAGUE_ID}
          leagueName="Premier League"
          leagueLogo={plLogo}
          showZones={true}
        />
      </div>

      {/* CTA Section */}
      <div className="text-center py-12">
        <h2 className="text-3xl font-bold text-[var(--text-primary)] mb-4">
          Ready to Start Your Research?
        </h2>
        <p className="text-xl text-[var(--text-secondary)] mb-8 max-w-xl mx-auto">
          Join BetSmoke and take a disciplined approach to your betting research.
        </p>
        <Link
          to="/register"
          className="btn btn-primary px-8 py-3 text-lg font-semibold"
        >
          Sign Up
        </Link>
      </div>

      {/* Footer Note */}
      <div className="text-center text-sm text-[var(--text-muted)] py-4 border-t border-[var(--glass-border)]">
        <p>
          BetSmoke is a research tool only. We do not place bets or process payments.
        </p>
      </div>
    </div>
  );
};

// ============================================
// DASHBOARD (Authenticated Users)
// ============================================
const Dashboard = () => {
  // State for Premier League logo
  const [plLogo, setPlLogo] = useState(null);

  // Fetch Premier League logo on mount
  useEffect(() => {
    const fetchLogo = async () => {
      try {
        const data = await dataApi.getLeague(PREMIER_LEAGUE_ID);
        setPlLogo(data.league?.image_path || null);
      } catch (err) {
        console.error('Failed to fetch Premier League logo:', err);
      }
    };
    fetchLogo();
  }, []);

  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      <div className="text-center py-6">
        <h1 className="text-3xl font-bold text-[var(--text-primary)] mb-2">
          Welcome to BetSmoke
        </h1>
        <p className="text-[var(--text-muted)]">
          Your betting research terminal is ready.
        </p>
      </div>

      {/* Quick Links */}
      <div className="grid md:grid-cols-4 gap-4">
        <Link
          to="/fixtures"
          className="group glass block p-4 border-transparent
                     hover:border-[var(--accent)] hover:shadow-xl
                     transition-all duration-200 text-center cursor-pointer"
        >
          <AppIcon name="calendar" size="xl" className="text-[var(--text-muted)] group-hover:text-[var(--accent-hover)] mb-2 mx-auto transition-colors" />
          <h2
            className="text-lg font-semibold text-[var(--text-primary)]"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Fixtures
          </h2>
          <p className="text-sm text-[var(--text-muted)]">View matches</p>
        </Link>

        <Link
          to="/teams"
          className="group glass block p-4 border-transparent
                     hover:border-[var(--accent)] hover:shadow-xl
                     transition-all duration-200 text-center cursor-pointer"
        >
          <AppIcon name="team" size="xl" className="text-[var(--text-muted)] group-hover:text-[var(--accent-hover)] mb-2 mx-auto transition-colors" />
          <h2
            className="text-lg font-semibold text-[var(--text-primary)]"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Teams
          </h2>
          <p className="text-sm text-[var(--text-muted)]">Search teams</p>
        </Link>

        <Link
          to="/competitions"
          className="group glass block p-4 border-transparent
                     hover:border-[var(--accent)] hover:shadow-xl
                     transition-all duration-200 text-center cursor-pointer"
        >
          <AppIcon name="trophy" size="xl" className="text-[var(--text-muted)] group-hover:text-[var(--accent-hover)] mb-2 mx-auto transition-colors" />
          <h2
            className="text-lg font-semibold text-[var(--text-primary)]"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Competitions
          </h2>
          <p className="text-sm text-[var(--text-muted)]">Standings & cups</p>
        </Link>

        <Link
          to="/notes"
          className="group glass block p-4 border-transparent
                     hover:border-[var(--accent)] hover:shadow-xl
                     transition-all duration-200 text-center cursor-pointer"
        >
          <AppIcon name="notes" size="xl" className="text-[var(--text-muted)] group-hover:text-[var(--accent-hover)] mb-2 mx-auto transition-colors" />
          <h2
            className="text-lg font-semibold text-[var(--text-primary)]"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Notes
          </h2>
          <p className="text-sm text-[var(--text-muted)]">Your journal</p>
        </Link>
      </div>

      {/* Premier League Standings */}
      <LeagueStandings
        leagueId={PREMIER_LEAGUE_ID}
        leagueName="Premier League"
        leagueLogo={plLogo}
        showZones={true}
      />
    </div>
  );
};

// ============================================
// HOME COMPONENT (Router)
// ============================================
const Home = () => {
  const { isAuthenticated } = useAuth();

  // Show landing page for non-authenticated users
  // Show dashboard for authenticated users
  return isAuthenticated ? <Dashboard /> : <LandingPage />;
};

export default Home;
