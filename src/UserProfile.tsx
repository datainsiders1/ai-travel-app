import { useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "../convex/_generated/api";
import { toast } from "sonner";

export function UserProfile() {
  const loggedInUser = useQuery(api.auth.loggedInUser);
  const createProfile = useMutation(api.recommendations.createUserProfile);
  
  const [name, setName] = useState("");
  const [travelPreferences, setTravelPreferences] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const availablePreferences = [
    "Budget Travel",
    "Luxury Travel", 
    "Adventure Travel",
    "Cultural Experiences",
    "Food & Dining",
    "Business Travel",
    "Family Travel",
    "Solo Travel",
    "Photography",
    "Nightlife",
    "Shopping",
    "Nature & Outdoors"
  ];

  const handlePreferenceToggle = (preference: string) => {
    setTravelPreferences(prev => 
      prev.includes(preference) 
        ? prev.filter(p => p !== preference)
        : [...prev, preference]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error("Please enter your name");
      return;
    }

    setIsSubmitting(true);
    try {
      await createProfile({
        name: name.trim(),
        email: loggedInUser?.email || "",
        travelPreferences,
      });
      toast.success("Profile created successfully!");
    } catch (error) {
      toast.error("Failed to create profile");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto py-8">
      <div className="bg-white rounded-2xl shadow-lg p-8">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-2">Complete Your Profile</h2>
          <p className="text-gray-600">Help us personalize your travel app recommendations</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
              Full Name
            </label>
            <input
              type="text"
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
              placeholder="Enter your full name"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Travel Preferences (Optional)
            </label>
            <div className="grid grid-cols-2 gap-3">
              {availablePreferences.map((preference) => (
                <label
                  key={preference}
                  className="flex items-center space-x-3 cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={travelPreferences.includes(preference)}
                    onChange={() => handlePreferenceToggle(preference)}
                    className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                  />
                  <span className="text-sm text-gray-700">{preference}</span>
                </label>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-3 px-6 rounded-lg font-semibold hover:from-blue-700 hover:to-indigo-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSubmitting ? "Creating Profile..." : "Complete Setup"}
          </button>
        </form>
      </div>
    </div>
  );
}
