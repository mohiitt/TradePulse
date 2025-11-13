import React from 'react';
import { useNavigate } from 'react-router-dom';

const LandingPage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white">
      {/* Hero Section */}
      <div className="container mx-auto px-4 py-16 md:py-24">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6">
            TradePulse: Real-time Stock Market Insights
          </h1>
          <p className="text-xl text-gray-600 mb-12">
            Monitor your favorite stocks in real-time, track historical performance, and make informed trading decisions with our powerful analytics tools.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <button
              onClick={() => navigate('/login')}
              className="px-8 py-3 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg text-lg transition-colors"
            >
              Sign In
            </button>
            <button
              onClick={() => navigate('/register')}
              className="px-8 py-3 bg-white hover:bg-gray-100 text-blue-600 border border-blue-600 font-medium rounded-lg text-lg transition-colors"
            >
              Create Account
            </button>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="bg-white py-16">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12">Powerful Features</h2>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                title: 'Real-time Data',
                description: 'Get live stock prices and updates with minimal latency.',
                icon: '⚡',
              },
              {
                title: 'Historical Analysis',
                description: 'View historical price data with interactive charts.',
                icon: '📊',
              },
              {
                title: 'Watchlists',
                description: 'Track your favorite stocks in personalized watchlists.',
                icon: '⭐',
              },
            ].map((feature, index) => (
              <div key={index} className="p-6 bg-gray-50 rounded-xl hover:shadow-md transition-shadow">
                <div className="text-4xl mb-4">{feature.icon}</div>
                <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
                <p className="text-gray-600">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Call to Action */}
      <div className="bg-blue-600 text-white py-16">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold mb-6">Ready to get started?</h2>
          <p className="text-xl mb-8 max-w-2xl mx-auto">
            Join thousands of traders who trust TradePulse for their market analysis needs.
          </p>
          <button
            onClick={() => navigate('/register')}
            className="px-8 py-3 bg-white text-blue-600 hover:bg-gray-100 font-medium rounded-lg text-lg transition-colors"
          >
            Create Free Account
          </button>
        </div>
      </div>
    </div>
  );
};

export default LandingPage;
