import { Link } from 'react-router-dom';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50">
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <h1 className="text-2xl font-bold text-green-600">FedCrop</h1>
            <Link 
              to="/login" 
              className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700"
            >
              Login
            </Link>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center mb-16">
          <h2 className="text-5xl font-bold text-gray-900 mb-6">
            Federated Learning for Crop Production
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Predict crop production while keeping your data private. 
            Train AI models locally on your device and contribute to a global model.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8 mb-16">
          <div className="bg-white p-8 rounded-xl shadow-lg">
            <div className="text-4xl mb-4">🔒</div>
            <h3 className="text-xl font-bold mb-3">Privacy First</h3>
            <p className="text-gray-600">
              Your data never leaves your device. Only model updates are shared, 
              ensuring complete privacy.
            </p>
          </div>

          <div className="bg-white p-8 rounded-xl shadow-lg">
            <div className="text-4xl mb-4">🌾</div>
            <h3 className="text-xl font-bold mb-3">Accurate Predictions</h3>
            <p className="text-gray-600">
              Get production predictions based on state, district, season, crop, and area 
              using advanced ML models.
            </p>
          </div>

          <div className="bg-white p-8 rounded-xl shadow-lg">
            <div className="text-4xl mb-4">🤝</div>
            <h3 className="text-xl font-bold mb-3">Collaborative Learning</h3>
            <p className="text-gray-600">
              Contribute to a global model that improves with every farmer's participation, 
              without sharing raw data.
            </p>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-8 mb-16">
          <h3 className="text-2xl font-bold mb-6">How Federated Learning Works</h3>
          <div className="space-y-4">
            <div className="flex items-start">
              <div className="bg-green-100 text-green-600 rounded-full w-8 h-8 flex items-center justify-center font-bold mr-4 flex-shrink-0">1</div>
              <div>
                <h4 className="font-bold mb-1">Download Global Model</h4>
                <p className="text-gray-600">Get the latest model weights from the server</p>
              </div>
            </div>
            <div className="flex items-start">
              <div className="bg-green-100 text-green-600 rounded-full w-8 h-8 flex items-center justify-center font-bold mr-4 flex-shrink-0">2</div>
              <div>
                <h4 className="font-bold mb-1">Train Locally</h4>
                <p className="text-gray-600">Train the model on your device using your historical data</p>
              </div>
            </div>
            <div className="flex items-start">
              <div className="bg-green-100 text-green-600 rounded-full w-8 h-8 flex items-center justify-center font-bold mr-4 flex-shrink-0">3</div>
              <div>
                <h4 className="font-bold mb-1">Send Updates Only</h4>
                <p className="text-gray-600">Share only the weight changes, not your raw data</p>
              </div>
            </div>
            <div className="flex items-start">
              <div className="bg-green-100 text-green-600 rounded-full w-8 h-8 flex items-center justify-center font-bold mr-4 flex-shrink-0">4</div>
              <div>
                <h4 className="font-bold mb-1">Global Aggregation</h4>
                <p className="text-gray-600">Server combines all updates to improve the global model</p>
              </div>
            </div>
          </div>
        </div>

        <div className="text-center">
          <Link 
            to="/login" 
            className="bg-green-600 text-white px-8 py-4 rounded-lg text-lg font-semibold hover:bg-green-700 inline-block"
          >
            Get Started Now
          </Link>
        </div>
      </div>
    </div>
  );
}
