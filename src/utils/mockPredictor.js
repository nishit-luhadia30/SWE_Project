// Mock predictor for when external API is unavailable
export function getMockPrediction(formData) {
  // Simple mock calculation based on area
  // In reality, this would be much more complex
  const baseProduction = parseFloat(formData.area) * 2.5;
  
  // Add some variation based on crop type
  const cropMultipliers = {
    'rice': 1.2,
    'wheat': 1.0,
    'cotton': 0.8,
    'sugarcane': 1.5,
    'maize': 1.1,
  };
  
  const cropName = formData.crop.toLowerCase();
  let multiplier = 1.0;
  
  for (const [crop, mult] of Object.entries(cropMultipliers)) {
    if (cropName.includes(crop)) {
      multiplier = mult;
      break;
    }
  }
  
  // Add some randomness
  const randomFactor = 0.9 + Math.random() * 0.2; // 0.9 to 1.1
  
  const production = baseProduction * multiplier * randomFactor;
  
  return {
    predicted_production: production,
    note: 'This is a mock prediction. The external API is unavailable.'
  };
}
