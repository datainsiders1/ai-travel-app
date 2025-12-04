import { useState } from "react";
import { useAction, useMutation, useQuery } from "convex/react";
import { api } from "../convex/_generated/api";
import { toast } from "sonner";

interface App {
  name: string;
  category: string;
  description: string;
  downloadLink: string;
  rating: number;
}

export function TravelAppTool() {
  const generateRecommendations = useAction(api.recommendations.generateRecommendations);
  const saveRecommendation = useMutation(api.recommendations.saveRecommendation);
  const userRecommendations = useQuery(api.recommendations.getUserRecommendations);
  const userProfile = useQuery(api.recommendations.getUserProfile);

  const [country, setCountry] = useState("");
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [apps, setApps] = useState<App[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [showOtherInput, setShowOtherInput] = useState(false);
  const [customCategory, setCustomCategory] = useState("");

  const categories = [
    "Transportation",
    "Food Delivery", 
    "Navigation",
    "Translation",
    "Currency Exchange",
    "Weather",
    "Accommodation",
    "Local Events",
    "Emergency Services",
    "Shopping",
    "Banking",
    "Communication"
  ];

  const handleCategoryToggle = (category: string) => {
    if (category === "Other") {
      setShowOtherInput(!showOtherInput);
      return;
    }
    setSelectedCategories(prev =>
      prev.includes(category)
        ? prev.filter(c => c !== category)
        : [...prev, category]
    );
  };

  const handleAddCustomCategory = () => {
    if (customCategory.trim() && !selectedCategories.includes(customCategory.trim())) {
      setSelectedCategories(prev => [...prev, customCategory.trim()]);
      setCustomCategory("");
    }
  };

  const handleRemoveCategory = (category: string) => {
    setSelectedCategories(prev => prev.filter(c => c !== category));
  };

  const handleGenerate = async () => {
    if (!country.trim()) {
      toast.error("Please enter a country name");
      return;
    }

    setIsLoading(true);
    try {
      const recommendations = await generateRecommendations({
        country: country.trim(),
        categories: selectedCategories,
      });
      
      setApps(recommendations);
      
      // Save to history
      await saveRecommendation({
        country: country.trim(),
        categories: selectedCategories,
        apps: recommendations,
      });
      
      toast.success(`Found ${recommendations.length} app recommendations for ${country}!`);
    } catch (error) {
      toast.error("Failed to generate recommendations. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const getRatingStars = (rating: number) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 !== 0;
    
    for (let i = 0; i < fullStars; i++) {
      stars.push("⭐");
    }
    if (hasHalfStar) {
      stars.push("⭐");
    }
    
    return stars.join("") + ` (${rating})`;
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent mb-2">
          AI Travel App Recommendations
        </h1>
        <p className="text-gray-600">
          Welcome back, {userProfile?.name}! Discover the best apps for your next destination.
        </p>
      </div>

      {/* Main Tool */}
      <div className="bg-white rounded-2xl shadow-lg p-8">
        <div className="grid md:grid-cols-2 gap-8">
          {/* Input Section */}
          <div className="space-y-6">
            <div>
              <label htmlFor="country" className="block text-sm font-medium text-gray-700 mb-2">
                Destination Country
              </label>
              <input
                type="text"
                id="country"
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                placeholder="e.g., Japan, France, Thailand..."
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                App Categories (Optional - leave empty for all categories)
              </label>
              <div className="grid grid-cols-2 gap-2 max-h-48 overflow-y-auto mb-3">
                {categories.map((category) => (
                  <label
                    key={category}
                    className="flex items-center space-x-2 cursor-pointer hover:bg-gray-50 p-2 rounded"
                  >
                    <input
                      type="checkbox"
                      checked={selectedCategories.includes(category)}
                      onChange={() => handleCategoryToggle(category)}
                      className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                    />
                    <span className="text-sm text-gray-700">{category}</span>
                  </label>
                ))}
                <label
                  className="flex items-center space-x-2 cursor-pointer hover:bg-gray-50 p-2 rounded"
                >
                  <input
                    type="checkbox"
                    checked={showOtherInput}
                    onChange={() => handleCategoryToggle("Other")}
                    className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                  />
                  <span className="text-sm text-gray-700">Other</span>
                </label>
              </div>

              {showOtherInput && (
                <div className="space-y-2">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={customCategory}
                      onChange={(e) => setCustomCategory(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && handleAddCustomCategory()}
                      placeholder="Enter custom category..."
                      className="flex-1 px-3 py-2 text-sm rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                    />
                    <button
                      onClick={handleAddCustomCategory}
                      className="px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition-colors"
                    >
                      Add
                    </button>
                  </div>
                  {selectedCategories.filter(cat => !categories.includes(cat)).length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {selectedCategories.filter(cat => !categories.includes(cat)).map((category) => (
                        <span
                          key={category}
                          className="inline-flex items-center gap-1 px-3 py-1 bg-blue-100 text-blue-800 text-sm rounded-full"
                        >
                          {category}
                          <button
                            onClick={() => handleRemoveCategory(category)}
                            className="hover:text-blue-900"
                          >
                            ×
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            <button
              onClick={handleGenerate}
              disabled={isLoading}
              className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-3 px-6 rounded-lg font-semibold hover:from-blue-700 hover:to-indigo-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? "Generating Recommendations..." : "Get App Recommendations"}
            </button>
          </div>

          {/* History Toggle */}
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-semibold text-gray-900">
                {showHistory ? "Recent Searches" : "Results"}
              </h3>
              <button
                onClick={() => setShowHistory(!showHistory)}
                className="text-blue-600 hover:text-blue-700 font-medium"
              >
                {showHistory ? "Show Current" : "View History"}
              </button>
            </div>

            <div className="bg-gray-50 rounded-lg p-4 max-h-96 overflow-y-auto">
              {showHistory ? (
                <div className="space-y-3">
                  {userRecommendations?.map((rec) => (
                    <div
                      key={rec._id}
                      className="bg-white p-3 rounded-lg cursor-pointer hover:shadow-md transition-shadow"
                      onClick={() => {
                        setCountry(rec.country);
                        setSelectedCategories(rec.categories);
                        setApps(rec.apps);
                        setShowHistory(false);
                      }}
                    >
                      <div className="font-medium text-gray-900">{rec.country}</div>
                      <div className="text-sm text-gray-600">
                        {rec.apps.length} apps • {new Date(rec._creationTime).toLocaleDateString()}
                      </div>
                    </div>
                  ))}
                  {(!userRecommendations || userRecommendations.length === 0) && (
                    <p className="text-gray-500 text-center py-4">No search history yet</p>
                  )}
                </div>
              ) : (
                <div className="space-y-3">
                  {apps.length === 0 ? (
                    <p className="text-gray-500 text-center py-8">
                      Enter a country and click "Get App Recommendations" to see results
                    </p>
                  ) : (
                    <p className="text-sm text-gray-600 mb-4">
                      Found {apps.length} recommended apps for {country}
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Results Grid */}
      {apps.length > 0 && !showHistory && (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {apps.map((app, index) => (
            <div key={index} className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-shadow">
              <div className="flex justify-between items-start mb-3">
                <h3 className="font-bold text-lg text-gray-900">{app.name}</h3>
                <span className="bg-blue-100 text-blue-800 text-xs font-medium px-2 py-1 rounded-full">
                  {app.category}
                </span>
              </div>
              
              <p className="text-gray-600 text-sm mb-4 leading-relaxed">
                {app.description}
              </p>
              
              <div className="flex justify-between items-center">
                <div className="text-sm text-yellow-600 font-medium">
                  {getRatingStars(app.rating)}
                </div>
                <a
                  href={app.downloadLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-gradient-to-r from-green-500 to-green-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:from-green-600 hover:to-green-700 transition-all"
                >
                  Download
                </a>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
