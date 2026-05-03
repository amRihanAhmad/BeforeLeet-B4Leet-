import { NavLink } from 'react-router';
import { useSelector } from 'react-redux';
import { Code2, Zap, Trophy, Users, ChevronRight, Terminal, Brain, Rocket } from 'lucide-react';
import Navbar from '../components/Navbar';

function Landing() {
  const { isAuthenticated } = useSelector((state) => state.auth);
  const features = [
    {
      icon: <Terminal className="h-8 w-8" />,
      title: 'Multi-Language Support',
      description: 'Practice in C++, Java, or JavaScript with our powerful code editor',
      gradient: 'from-blue-500 to-cyan-500'
    },
    {
      icon: <Zap className="h-8 w-8" />,
      title: 'Instant Feedback',
      description: 'Get real-time results with our fast Judge0-powered evaluation system',
      gradient: 'from-yellow-500 to-orange-500'
    },
    {
      icon: <Brain className="h-8 w-8" />,
      title: 'AI Assistant',
      description: 'Stuck on a problem? Get hints and explanations from our AI helper',
      gradient: 'from-purple-500 to-pink-500'
    },
    {
      icon: <Trophy className="h-8 w-8" />,
      title: 'Track Progress',
      description: 'Monitor your journey with detailed statistics and solved problem history',
      gradient: 'from-green-500 to-emerald-500'
    }
  ];

  const stats = [
    { value: '100+', label: 'Coding Problems' },
    { value: '3', label: 'Languages' },
    { value: '24/7', label: 'AI Support' },
    { value: '100%', label: 'Free' }
  ];

  return (
    <div className="min-h-screen bg-base-200 overflow-hidden">
      <Navbar />

      {/* Hero Section */}
      <section className="hero min-h-[85vh] bg-base-200 relative">
        {/* Background decoration */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-primary/20 rounded-full blur-3xl"></div>
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-secondary/20 rounded-full blur-3xl"></div>
        </div>

        <div className="hero-content text-center relative z-10">
          <div className="max-w-3xl">
            <div className="flex justify-center mb-8">
              <div className="badge badge-primary badge-lg gap-2 p-4 shadow-[0_4px_20px_-4px_rgba(99,102,241,0.5)] border-0 bg-gradient-to-r from-primary to-secondary">
                <Rocket className="h-4 w-4" />
                Start your coding journey today
              </div>
            </div>

            {/* 3D Logo */}
            <div className="flex justify-center mb-6">
              <div className="relative">
                <div className="absolute inset-0 bg-primary/30 rounded-2xl blur-xl transform rotate-6"></div>
                <div className="relative bg-gradient-to-br from-primary to-secondary p-6 rounded-2xl shadow-[0_20px_50px_-12px_rgba(99,102,241,0.4)] transform hover:scale-105 transition-transform duration-300">
                  <Code2 className="h-16 w-16 text-white" />
                </div>
              </div>
            </div>

            <h1 className="text-5xl md:text-6xl font-bold leading-tight mb-2">
              Master <span className="bg-gradient-to-r from-primary to-purple-500 bg-clip-text text-transparent">Data Structures</span>
            </h1>
            <h1 className="text-5xl md:text-6xl font-bold leading-tight">
              & <span className="bg-gradient-to-r from-secondary to-pink-500 bg-clip-text text-transparent">Algorithms</span>
            </h1>

            <p className="py-6 text-lg text-base-content/70 max-w-2xl mx-auto">
              Practice coding problems, sharpen your skills, and prepare for technical interviews
              with our interactive online judge platform.
            </p>

            <div className="flex flex-wrap gap-4 justify-center">
              {isAuthenticated ? (
                <NavLink
                  to="/problems"
                  className="btn btn-primary btn-lg gap-2 shadow-[0_10px_40px_-10px_rgba(99,102,241,0.5)] hover:shadow-[0_15px_50px_-10px_rgba(99,102,241,0.6)] hover:-translate-y-1 transition-all duration-300 border-0 bg-gradient-to-r from-primary to-purple-600"
                >
                  Continue Solving
                  <ChevronRight className="h-5 w-5" />
                </NavLink>
              ) : (
                <>
                  <NavLink
                    to="/signup"
                    className="btn btn-primary btn-lg gap-2 shadow-[0_10px_40px_-10px_rgba(99,102,241,0.5)] hover:shadow-[0_15px_50px_-10px_rgba(99,102,241,0.6)] hover:-translate-y-1 transition-all duration-300 border-0 bg-gradient-to-r from-primary to-purple-600"
                  >
                    Get Started Free
                    <ChevronRight className="h-5 w-5" />
                  </NavLink>
                  <NavLink
                    to="/problems"
                    className="btn btn-outline btn-lg gap-2 hover:shadow-[0_10px_40px_-10px_rgba(0,0,0,0.3)] hover:-translate-y-1 transition-all duration-300"
                  >
                    <Code2 className="h-5 w-5" />
                    Browse Problems
                  </NavLink>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-base-100 relative">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <div
                key={index}
                className="text-center p-6 rounded-2xl bg-base-200/50 shadow-[0_4px_20px_-4px_rgba(0,0,0,0.1)] hover:shadow-[0_8px_30px_-4px_rgba(0,0,0,0.15)] hover:-translate-y-1 transition-all duration-300"
              >
                <div className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                  {stat.value}
                </div>
                <div className="text-base-content/60 mt-2 font-medium">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-base-200 relative">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Everything you need to{' '}
              <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">excel</span>
            </h2>
            <p className="text-base-content/60 max-w-xl mx-auto">
              Our platform provides all the tools you need to become a better programmer
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, index) => (
              <div
                key={index}
                className="group card bg-base-100 shadow-[0_4px_20px_-4px_rgba(0,0,0,0.15)] hover:shadow-[0_20px_50px_-12px_rgba(0,0,0,0.25)] transition-all duration-500 hover:-translate-y-2 border border-base-300 overflow-hidden"
              >
                <div className="card-body items-center text-center relative">
                  {/* Gradient overlay on hover */}
                  <div className={`absolute inset-0 bg-gradient-to-br ${feature.gradient} opacity-0 group-hover:opacity-5 transition-opacity duration-500`}></div>

                  {/* Icon with 3D effect */}
                  <div className={`relative mb-4 p-4 rounded-xl bg-gradient-to-br ${feature.gradient} shadow-lg transform group-hover:scale-110 group-hover:rotate-3 transition-all duration-300`}>
                    <div className="text-white">{feature.icon}</div>
                  </div>

                  <h3 className="card-title text-lg">{feature.title}</h3>
                  <p className="text-base-content/60 text-sm">{feature.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 relative overflow-hidden">
        {/* 3D Background */}
        <div className="absolute inset-0 bg-gradient-to-br from-primary via-purple-600 to-secondary"></div>
        <div className="absolute inset-0 opacity-10">
          <div className="absolute inset-0" style={{
            backgroundImage: `radial-gradient(circle at 2px 2px, white 1px, transparent 0)`,
            backgroundSize: '32px 32px'
          }}></div>
        </div>

        <div className="container mx-auto px-4 text-center relative z-10">
          <h2 className="text-3xl md:text-5xl font-bold mb-4 text-white drop-shadow-lg">
            {isAuthenticated ? 'Keep up the momentum!' : 'Ready to start coding?'}
          </h2>
          <p className="mb-8 text-white/90 max-w-xl mx-auto text-lg">
            {isAuthenticated
              ? 'Continue your coding journey and tackle more challenges. Every problem solved brings you closer to mastery.'
              : 'Join our community of developers and start solving problems today. Track your progress and improve your skills.'}
          </p>
          <NavLink
            to={isAuthenticated ? '/problems' : '/signup'}
            className="btn btn-lg gap-2 bg-white text-primary hover:bg-white/90 border-0 shadow-[0_10px_40px_-10px_rgba(0,0,0,0.3)] hover:shadow-[0_15px_50px_-10px_rgba(0,0,0,0.4)] hover:-translate-y-1 transition-all duration-300"
          >
            {isAuthenticated ? (
              <>
                <Trophy className="h-5 w-5" />
                Go to Problems
              </>
            ) : (
              <>
                <Users className="h-5 w-5" />
                Create Free Account
              </>
            )}
          </NavLink>
        </div>
      </section>

      {/* Footer */}
      <footer className="footer footer-center p-10 bg-base-300 text-base-content">
        <aside>
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 rounded-lg bg-gradient-to-br from-primary to-secondary shadow-lg">
              <Code2 className="h-6 w-6 text-white" />
            </div>
            <span className="text-xl font-bold">B4Leet</span>
          </div>
          <p className="text-base-content/60">
            Practice. Learn. Succeed.
          </p>
          <p className="text-sm text-base-content/40 mt-4">
            Built with React, Express, and MongoDB
          </p>
        </aside>
      </footer>
    </div>
  );
}

export default Landing;
