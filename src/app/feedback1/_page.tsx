


// 'use client'
// import React, { useState, useEffect } from 'react';
// import { 
//   ChevronLeft, 
//   ChevronRight, 
//   Star, 
//   Heart, 
//   Zap, 
//   TrendingUp, 
//   DollarSign, 
//   MessageCircle,
//   Moon,
//   Sun,
//   CheckCircle2,
//   ArrowRight,
//   Sparkles
// } from 'lucide-react';

// // Enhanced form data structure
// interface FormData {
//   basicInfo: {
//     platform: string;
//   };
//   overallExperience: {
//     satisfaction: number;
//     signupReasons: string[];
//     signupReasonsOther: string;
//     frequency: string;
//   };
//   featureFeedback: {
//     mostUsedFeatures: string[];
//     mostUsedFeaturesOther: string;
//     needsImprovement: string;
//     missingFeature: string;
//     outputQuality: string;
//   };
//   pricingValue: {
//     valueForMoney: string;
//     payMoreForAdvanced: string;
//   };
//   resultsImpact: {
//     performanceImprovement: string;
//     successExample: string;
//   };
//   customerSatisfaction: {
//     npsScore: number;
//     loveMost: string;
//     frustrateMost: string;
//   };
//   future: {
//     nextFeatures: string;
//     make10xBetter: string;
//   };
//   followUp: {
//     allowContact: boolean;
//     preferredMethod: string;
//     email: string;
//   };
// }

// const initialFormData: FormData = {
//   basicInfo: { platform: '' },
//   overallExperience: { satisfaction: 7, signupReasons: [], signupReasonsOther: '', frequency: '' },
//   featureFeedback: { mostUsedFeatures: [], mostUsedFeaturesOther: '', needsImprovement: '', missingFeature: '', outputQuality: '' },
//   pricingValue: { valueForMoney: '', payMoreForAdvanced: '' },
//   resultsImpact: { performanceImprovement: '', successExample: '' },
//   customerSatisfaction: { npsScore: 7, loveMost: '', frustrateMost: '' },
//   future: { nextFeatures: '', make10xBetter: '' },
//   followUp: { allowContact: false, preferredMethod: '', email: '' }
// };

// const FeedbackForm = () => {
//   const [currentStep, setCurrentStep] = useState(1);
//   const [formData, setFormData] = useState<FormData>(initialFormData);
//   const [darkMode, setDarkMode] = useState(false);
//   const [isSubmitting, setIsSubmitting] = useState(false);
//   const [isComplete, setIsComplete] = useState(false);
//   const totalSteps = 7;

//   // Auto-save functionality
//   useEffect(() => {
//     const saved = localStorage.getItem('neamx-feedback-draft');
//     if (saved) {
//       try {
//         const parsed = JSON.parse(saved);
//         setFormData(parsed.formData || initialFormData);
//         setCurrentStep(parsed.currentStep || 1);
//       } catch (e) {
//         console.log('Could not restore saved form data');
//       }
//     }

//     // Dark mode detection
//     const isDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
//     setDarkMode(isDark);
//   }, []);

//   // Save draft on form changes
//   useEffect(() => {
//     const saveTimer = setTimeout(() => {
//       localStorage.setItem('neamx-feedback-draft', JSON.stringify({
//         formData,
//         currentStep
//       }));
//     }, 1000);

//     return () => clearTimeout(saveTimer);
//   }, [formData, currentStep]);

//   const updateFormData = <T extends keyof FormData, K extends keyof FormData[T]>(
//     section: T,
//     field: K,
//     value: FormData[T][K]
//   ) => {
//     setFormData(prev => ({
//       ...prev,
//       [section]: {
//         ...prev[section],
//         [field]: value
//       }
//     }));
//   };

//   const updateArrayField = <T extends keyof FormData>(
//     section: T,
//     field: keyof FormData[T],
//     value: string,
//     checked: boolean
//   ) => {
//     setFormData(prev => {
//       const currentArray = (prev[section][field] as string[]) || [];
//       if (checked) {
//         return {
//           ...prev,
//           [section]: {
//             ...prev[section],
//             [field]: [...currentArray, value] as FormData[T][keyof FormData[T]]
//           }
//         };
//       } else {
//         return {
//           ...prev,
//           [section]: {
//             ...prev[section],
//             [field]: currentArray.filter(item => item !== value) as FormData[T][keyof FormData[T]]
//           }
//         };
//       }
//     });
//   };

//   const nextStep = () => {
//     if (currentStep < totalSteps) setCurrentStep(currentStep + 1);
//   };

//   const prevStep = () => {
//     if (currentStep > 1) setCurrentStep(currentStep - 1);
//   };

//   const handleSubmit = async () => {
//     setIsSubmitting(true);
    
//     try {
//       // API call to submit feedback
//       const response = await fetch('/api/feedback', {
//         method: 'POST',
//         headers: {
//           'Content-Type': 'application/json',
//         },
//         body: JSON.stringify({
//           ...formData,
//           submittedAt: new Date().toISOString(),
//           userAgent: navigator.userAgent,
//           timestamp: Date.now()
//         }),
//       });

//       if (response.ok) {
//         setIsComplete(true);
//         localStorage.removeItem('neamx-feedback-draft');
//       } else {
//         throw new Error('Submission failed');
//       }
//     } catch (error) {
//       alert('There was an error submitting your feedback. Please try again.');
//       console.error('Submission error:', error);
//     } finally {
//       setIsSubmitting(false);
//     }
//   };

//   const getStepIcon = (step: number) => {
//     const icons = [
//       MessageCircle, Star, Zap, DollarSign, TrendingUp, Heart, Sparkles
//     ];
//     return icons[step - 1] || MessageCircle;
//   };

//   const isStepComplete = (step: number) => {
//     switch (step) {
//       case 1: return formData.basicInfo.platform.length > 0;
//       case 2: return formData.overallExperience.frequency.length > 0;
//       case 3: return formData.featureFeedback.outputQuality.length > 0;
//       case 4: return formData.pricingValue.valueForMoney.length > 0;
//       case 5: return formData.resultsImpact.performanceImprovement.length > 0;
//       case 6: return formData.customerSatisfaction.loveMost.length > 0;
//       case 7: return true;
//       default: return false;
//     }
//   };

//   const completedSteps = Array.from({ length: totalSteps }, (_, i) => i + 1)
//     .filter(step => isStepComplete(step)).length;

//   if (isComplete) {
//     return (
//       <div className={`min-h-screen transition-colors duration-300 ${
//         darkMode 
//           ? 'bg-gradient-to-br from-gray-900 via-purple-900 to-violet-900' 
//           : 'bg-gradient-to-br from-blue-50 via-white to-purple-50'
//       }`}>
//         <div className="container mx-auto px-4 py-16 flex items-center justify-center min-h-screen">
//           <div className={`max-w-md w-full text-center p-8 rounded-3xl shadow-2xl border ${
//             darkMode 
//               ? 'bg-gray-800 border-gray-700' 
//               : 'bg-white border-gray-100'
//           }`}>
//             <div className="w-20 h-20 mx-auto mb-6 bg-gradient-to-r from-purple-500 to-blue-500 rounded-full flex items-center justify-center">
//               <CheckCircle2 className="w-10 h-10 text-white" />
//             </div>
//             <h2 className={`text-2xl font-bold mb-4 ${darkMode ? 'text-white' : 'text-gray-900'}`}>
//               Thank you! 🚀
//             </h2>
//             <p className={`mb-6 ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>
//               Your feedback has been submitted successfully. We appreciate your time and insights!
//             </p>
//             <button
//               onClick={() => window.location.href = '/'}
//               className="bg-gradient-to-r from-purple-500 to-blue-500 text-white px-6 py-3 rounded-xl hover:shadow-lg transition-all duration-200 font-medium"
//             >
//               Back to NeamX
//             </button>
//           </div>
//         </div>
//       </div>
//     );
//   }

//   const renderStep = () => {
//     const StepIcon = getStepIcon(currentStep);
    
//     const stepContent = (() => {
//       switch (currentStep) {
//         case 1:
//           return (
//             <div className="space-y-6">
//               <div className="text-center">
//                 <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-r from-purple-500 to-blue-500 rounded-2xl flex items-center justify-center">
//                   <MessageCircle className="w-8 h-8 text-white" />
//                 </div>
//                 <h2 className={`text-2xl font-bold mb-2 ${darkMode ? 'text-white' : 'text-gray-900'}`}>
//                   Let's get started
//                 </h2>
//                 <p className={`${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
//                   Tell us about your content platform
//                 </p>
//               </div>
              
//               <div className="space-y-4">
//                 <label className={`block text-sm font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
//                   Your YouTube channel or platform where you use NeamX
//                 </label>
//                 <textarea
//                   placeholder="e.g., @YourChannelName, Instagram @handle, TikTok @username"
//                   value={formData.basicInfo.platform}
//                   onChange={(e) => updateFormData('basicInfo', 'platform', e.target.value)}
//                   className={`w-full p-4 rounded-xl border-2 transition-all duration-200 focus:outline-none focus:ring-4 focus:ring-purple-500/20 ${
//                     darkMode 
//                       ? 'bg-gray-800 border-gray-700 text-white placeholder-gray-500 focus:border-purple-500' 
//                       : 'bg-white border-gray-200 text-gray-900 placeholder-gray-400 focus:border-purple-500'
//                   }`}
//                   rows={3}
//                 />
//               </div>
//             </div>
//           );

//         case 2:
//           return (
//             <div className="space-y-6">
//               <div className="text-center">
//                 <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-r from-yellow-500 to-orange-500 rounded-2xl flex items-center justify-center">
//                   <Star className="w-8 h-8 text-white" />
//                 </div>
//                 <h2 className={`text-2xl font-bold mb-2 ${darkMode ? 'text-white' : 'text-gray-900'}`}>
//                   Your NeamX experience
//                 </h2>
//                 <p className={`${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
//                   How has it been so far?
//                 </p>
//               </div>

//               <div className="space-y-8">
//                 <div>
//                   <label className={`block text-sm font-medium mb-4 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
//                     Overall satisfaction: <span className="text-purple-500 font-bold">{formData.overallExperience.satisfaction}/10</span>
//                   </label>
//                   <div className="relative">
//                     <input
//                       type="range"
//                       min="1"
//                       max="10"
//                       value={formData.overallExperience.satisfaction}
//                       onChange={(e) => updateFormData('overallExperience', 'satisfaction', parseInt(e.target.value))}
//                       className="w-full h-3 bg-gray-200 rounded-lg appearance-none cursor-pointer dark:bg-gray-700 slider"
//                     />
//                     <div className="flex justify-between text-xs text-gray-500 mt-2">
//                       <span>Not satisfied</span>
//                       <span>Extremely satisfied</span>
//                     </div>
//                   </div>
//                 </div>

//                 <div>
//                   <label className={`block text-sm font-medium mb-3 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
//                     Why did you sign up? (Select all that apply)
//                   </label>
//                   <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
//                     {['YouTube thumbnails', 'Video titles', 'Script generation', 'Productivity', 'Content virality', 'Just exploring'].map((reason) => (
//                       <label key={reason} className={`flex items-center p-3 rounded-lg border-2 cursor-pointer transition-all duration-200 ${
//                         formData.overallExperience.signupReasons.includes(reason)
//                           ? 'border-purple-500 bg-purple-50 dark:bg-purple-900/20' 
//                           : darkMode 
//                             ? 'border-gray-700 hover:border-gray-600' 
//                             : 'border-gray-200 hover:border-gray-300'
//                       }`}>
//                         <input
//                           type="checkbox"
//                           checked={formData.overallExperience.signupReasons.includes(reason)}
//                           onChange={(e) => updateArrayField('overallExperience', 'signupReasons', reason, e.target.checked)}
//                           className="w-4 h-4 text-purple-600 bg-gray-100 border-gray-300 rounded focus:ring-purple-500"
//                         />
//                         <span className={`ml-3 text-sm ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>{reason}</span>
//                       </label>
//                     ))}
//                   </div>
//                 </div>

//                 <div>
//                   <label className={`block text-sm font-medium mb-3 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
//                     How often do you use NeamX?
//                   </label>
//                   <div className="space-y-2">
//                     {['Daily', 'A few times a week', 'Occasionally', 'Rarely', 'Just started'].map((freq) => (
//                       <label key={freq} className={`flex items-center p-3 rounded-lg border-2 cursor-pointer transition-all duration-200 ${
//                         formData.overallExperience.frequency === freq
//                           ? 'border-purple-500 bg-purple-50 dark:bg-purple-900/20' 
//                           : darkMode 
//                             ? 'border-gray-700 hover:border-gray-600' 
//                             : 'border-gray-200 hover:border-gray-300'
//                       }`}>
//                         <input
//                           type="radio"
//                           name="frequency"
//                           value={freq}
//                           checked={formData.overallExperience.frequency === freq}
//                           onChange={(e) => updateFormData('overallExperience', 'frequency', e.target.value)}
//                           className="w-4 h-4 text-purple-600 bg-gray-100 border-gray-300 focus:ring-purple-500"
//                         />
//                         <span className={`ml-3 text-sm ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>{freq}</span>
//                       </label>
//                     ))}
//                   </div>
//                 </div>
//               </div>
//             </div>
//           );

//         case 3:
//           return (
//             <div className="space-y-6">
//               <div className="text-center">
//                 <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-r from-purple-500 to-pink-500 rounded-2xl flex items-center justify-center">
//                   <Zap className="w-8 h-8 text-white" />
//                 </div>
//                 <h2 className={`text-2xl font-bold mb-2 ${darkMode ? 'text-white' : 'text-gray-900'}`}>
//                   Feature feedback
//                 </h2>
//                 <p className={`${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
//                   Which features work best for you?
//                 </p>
//               </div>

//               <div className="space-y-6">
//                 <div>
//                   <label className={`block text-sm font-medium mb-3 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
//                     Most used features (top 3)
//                   </label>
//                   <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
//                     {['Thumbnail Generator', 'Title Generator', 'Script Writer', 'AI Insights', 'Saved Projects', 'Version History'].map((feature) => (
//                       <label key={feature} className={`flex items-center p-3 rounded-lg border-2 cursor-pointer transition-all duration-200 ${
//                         formData.featureFeedback.mostUsedFeatures.includes(feature)
//                           ? 'border-purple-500 bg-purple-50 dark:bg-purple-900/20' 
//                           : darkMode 
//                             ? 'border-gray-700 hover:border-gray-600' 
//                             : 'border-gray-200 hover:border-gray-300'
//                       } ${
//                         formData.featureFeedback.mostUsedFeatures.length >= 3 && !formData.featureFeedback.mostUsedFeatures.includes(feature)
//                           ? 'opacity-50 cursor-not-allowed' 
//                           : ''
//                       }`}>
//                         <input
//                           type="checkbox"
//                           checked={formData.featureFeedback.mostUsedFeatures.includes(feature)}
//                           onChange={(e) => updateArrayField('featureFeedback', 'mostUsedFeatures', feature, e.target.checked)}
//                           disabled={formData.featureFeedback.mostUsedFeatures.length >= 3 && !formData.featureFeedback.mostUsedFeatures.includes(feature)}
//                           className="w-4 h-4 text-purple-600 bg-gray-100 border-gray-300 rounded focus:ring-purple-500"
//                         />
//                         <span className={`ml-3 text-sm ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>{feature}</span>
//                       </label>
//                     ))}
//                   </div>
//                 </div>

//                 <div>
//                   <label className={`block text-sm font-medium mb-3 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
//                     Output quality rating
//                   </label>
//                   <div className="space-y-2">
//                     {['Excellent', 'Good', 'Decent', 'Needs improvement', 'Poor'].map((quality) => (
//                       <label key={quality} className={`flex items-center p-3 rounded-lg border-2 cursor-pointer transition-all duration-200 ${
//                         formData.featureFeedback.outputQuality === quality
//                           ? 'border-purple-500 bg-purple-50 dark:bg-purple-900/20' 
//                           : darkMode 
//                             ? 'border-gray-700 hover:border-gray-600' 
//                             : 'border-gray-200 hover:border-gray-300'
//                       }`}>
//                         <input
//                           type="radio"
//                           name="outputQuality"
//                           value={quality}
//                           checked={formData.featureFeedback.outputQuality === quality}
//                           onChange={(e) => updateFormData('featureFeedback', 'outputQuality', e.target.value)}
//                           className="w-4 h-4 text-purple-600 bg-gray-100 border-gray-300 focus:ring-purple-500"
//                         />
//                         <span className={`ml-3 text-sm ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>{quality}</span>
//                       </label>
//                     ))}
//                   </div>
//                 </div>
//               </div>
//             </div>
//           );

//         case 4:
//           return (
//             <div className="space-y-6">
//               <div className="text-center">
//                 <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-r from-green-500 to-emerald-500 rounded-2xl flex items-center justify-center">
//                   <DollarSign className="w-8 h-8 text-white" />
//                 </div>
//                 <h2 className={`text-2xl font-bold mb-2 ${darkMode ? 'text-white' : 'text-gray-900'}`}>
//                   Pricing & value
//                 </h2>
//                 <p className={`${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
//                   How do you feel about our pricing?
//                 </p>
//               </div>

//               <div className="space-y-6">
//                 <div>
//                   <label className={`block text-sm font-medium mb-3 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
//                     Value for money
//                   </label>
//                   <div className="space-y-2">
//                     {['Excellent value', 'Fair pricing', 'Slightly expensive', 'Too expensive', 'I\'m on free plan'].map((option) => (
//                       <label key={option} className={`flex items-center p-3 rounded-lg border-2 cursor-pointer transition-all duration-200 ${
//                         formData.pricingValue.valueForMoney === option
//                           ? 'border-purple-500 bg-purple-50 dark:bg-purple-900/20' 
//                           : darkMode 
//                             ? 'border-gray-700 hover:border-gray-600' 
//                             : 'border-gray-200 hover:border-gray-300'
//                       }`}>
//                         <input
//                           type="radio"
//                           name="valueForMoney"
//                           value={option}
//                           checked={formData.pricingValue.valueForMoney === option}
//                           onChange={(e) => updateFormData('pricingValue', 'valueForMoney', e.target.value)}
//                           className="w-4 h-4 text-purple-600 bg-gray-100 border-gray-300 focus:ring-purple-500"
//                         />
//                         <span className={`ml-3 text-sm ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>{option}</span>
//                       </label>
//                     ))}
//                   </div>
//                 </div>

//                 <div>
//                   <label className={`block text-sm font-medium mb-3 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
//                     Pay more for premium features?
//                   </label>
//                   <div className="space-y-2">
//                     {['Yes, definitely', 'Maybe, depends on features', 'No, current price is enough', 'No, too expensive already'].map((option) => (
//                       <label key={option} className={`flex items-center p-3 rounded-lg border-2 cursor-pointer transition-all duration-200 ${
//                         formData.pricingValue.payMoreForAdvanced === option
//                           ? 'border-purple-500 bg-purple-50 dark:bg-purple-900/20' 
//                           : darkMode 
//                             ? 'border-gray-700 hover:border-gray-600' 
//                             : 'border-gray-200 hover:border-gray-300'
//                       }`}>
//                         <input
//                           type="radio"
//                           name="payMoreForAdvanced"
//                           value={option}
//                           checked={formData.pricingValue.payMoreForAdvanced === option}
//                           onChange={(e) => updateFormData('pricingValue', 'payMoreForAdvanced', e.target.value)}
//                           className="w-4 h-4 text-purple-600 bg-gray-100 border-gray-300 focus:ring-purple-500"
//                         />
//                         <span className={`ml-3 text-sm ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>{option}</span>
//                       </label>
//                     ))}
//                   </div>
//                 </div>
//               </div>
//             </div>
//           );

//         case 5:
//           return (
//             <div className="space-y-6">
//               <div className="text-center">
//                 <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-2xl flex items-center justify-center">
//                   <TrendingUp className="w-8 h-8 text-white" />
//                 </div>
//                 <h2 className={`text-2xl font-bold mb-2 ${darkMode ? 'text-white' : 'text-gray-900'}`}>
//                   Results & impact
//                 </h2>
//                 <p className={`${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
//                   How has NeamX helped your content?
//                 </p>
//               </div>

//               <div className="space-y-6">
//                 <div>
//                   <label className={`block text-sm font-medium mb-3 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
//                     Content performance improvement
//                   </label>
//                   <div className="space-y-2">
//                     {['Significant improvement', 'Some improvement', 'No noticeable change', 'Haven\'t measured yet', 'Performance decreased'].map((option) => (
//                       <label key={option} className={`flex items-center p-3 rounded-lg border-2 cursor-pointer transition-all duration-200 ${
//                         formData.resultsImpact.performanceImprovement === option
//                           ? 'border-purple-500 bg-purple-50 dark:bg-purple-900/20' 
//                           : darkMode 
//                             ? 'border-gray-700 hover:border-gray-600' 
//                             : 'border-gray-200 hover:border-gray-300'
//                       }`}>
//                         <input
//                           type="radio"
//                           name="performanceImprovement"
//                           value={option}
//                           checked={formData.resultsImpact.performanceImprovement === option}
//                           onChange={(e) => updateFormData('resultsImpact', 'performanceImprovement', e.target.value)}
//                           className="w-4 h-4 text-purple-600 bg-gray-100 border-gray-300 focus:ring-purple-500"
//                         />
//                         <span className={`ml-3 text-sm ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>{option}</span>
//                       </label>
//                     ))}
//                   </div>
//                 </div>

//                 <div>
//                   <label className={`block text-sm font-medium mb-2 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
//                     Success story (optional)
//                   </label>
//                   <textarea
//                     placeholder="Share any specific wins, metrics improvements, or success stories..."
//                     value={formData.resultsImpact.successExample}
//                     onChange={(e) => updateFormData('resultsImpact', 'successExample', e.target.value)}
//                     className={`w-full p-4 rounded-xl border-2 transition-all duration-200 focus:outline-none focus:ring-4 focus:ring-purple-500/20 ${
//                       darkMode 
//                         ? 'bg-gray-800 border-gray-700 text-white placeholder-gray-500 focus:border-purple-500' 
//                         : 'bg-white border-gray-200 text-gray-900 placeholder-gray-400 focus:border-purple-500'
//                     }`}
//                     rows={4}
//                   />
//                 </div>
//               </div>
//             </div>
//           );

//         case 6:
//           return (
//             <div className="space-y-6">
//               <div className="text-center">
//                 <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-r from-red-500 to-pink-500 rounded-2xl flex items-center justify-center">
//                   <Heart className="w-8 h-8 text-white" />
//                 </div>
//                 <h2 className={`text-2xl font-bold mb-2 ${darkMode ? 'text-white' : 'text-gray-900'}`}>
//                   What's your take?
//                 </h2>
//                 <p className={`${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
//                   Your honest feedback matters most
//                 </p>
//               </div>

//               <div className="space-y-6">
//                 <div>
//                   <label className={`block text-sm font-medium mb-4 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
//                     Recommendation likelihood: <span className="text-purple-500 font-bold">{formData.customerSatisfaction.npsScore}/10</span>
//                   </label>
//                   <div className="relative">
//                     <input
//                       type="range"
//                       min="0"
//                       max="10"
//                       value={formData.customerSatisfaction.npsScore}
//                       onChange={(e) => updateFormData('customerSatisfaction', 'npsScore', parseInt(e.target.value))}
//                       className="w-full h-3 bg-gray-200 rounded-lg appearance-none cursor-pointer dark:bg-gray-700 slider"
//                     />
//                     <div className="flex justify-between text-xs text-gray-500 mt-2">
//                       <span>Not likely</span>
//                       <span>Very likely</span>
//                     </div>
//                   </div>
//                 </div>

//                 <div>
//                   <label className={`block text-sm font-medium mb-2 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
//                     What do you love most about NeamX?
//                   </label>
//                   <textarea
//                     placeholder="Tell us what makes you happy about using NeamX..."
//                     value={formData.customerSatisfaction.loveMost}
//                     onChange={(e) => updateFormData('customerSatisfaction', 'loveMost', e.target.value)}
//                     className={`w-full p-4 rounded-xl border-2 transition-all duration-200 focus:outline-none focus:ring-4 focus:ring-purple-500/20 ${
//                       darkMode 
//                         ? 'bg-gray-800 border-gray-700 text-white placeholder-gray-500 focus:border-purple-500' 
//                         : 'bg-white border-gray-200 text-gray-900 placeholder-gray-400 focus:border-purple-500'
//                     }`}
//                     rows={3}
//                   />
//                 </div>

//                 <div>
//                   <label className={`block text-sm font-medium mb-2 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
//                     What frustrates you most? (optional)
//                   </label>
//                   <textarea
//                     placeholder="Help us understand your pain points..."
//                     value={formData.customerSatisfaction.frustrateMost}
//                     onChange={(e) => updateFormData('customerSatisfaction', 'frustrateMost', e.target.value)}
//                     className={`w-full p-4 rounded-xl border-2 transition-all duration-200 focus:outline-none focus:ring-4 focus:ring-purple-500/20 ${
//                       darkMode 
//                         ? 'bg-gray-800 border-gray-700 text-white placeholder-gray-500 focus:border-purple-500' 
//                         : 'bg-white border-gray-200 text-gray-900 placeholder-gray-400 focus:border-purple-500'
//                     }`}
//                     rows={3}
//                   />
//                 </div>
//               </div>
//             </div>
//           );

//         case 7:
//           return (
//             <div className="space-y-6">
//               <div className="text-center">
//                 <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-2xl flex items-center justify-center">
//                   <Sparkles className="w-8 h-8 text-white" />
//                 </div>
//                 <h2 className={`text-2xl font-bold mb-2 ${darkMode ? 'text-white' : 'text-gray-900'}`}>
//                   Shape the future
//                 </h2>
//                 <p className={`${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
//                   Help us build what you need next
//                 </p>
//               </div>

//               <div className="space-y-6">
//                 <div>
//                   <label className={`block text-sm font-medium mb-2 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
//                     What should we build next?
//                   </label>
//                   <textarea
//                     placeholder="New features, integrations, tools - share your ideas..."
//                     value={formData.future.nextFeatures}
//                     onChange={(e) => updateFormData('future', 'nextFeatures', e.target.value)}
//                     className={`w-full p-4 rounded-xl border-2 transition-all duration-200 focus:outline-none focus:ring-4 focus:ring-purple-500/20 ${
//                       darkMode 
//                         ? 'bg-gray-800 border-gray-700 text-white placeholder-gray-500 focus:border-purple-500' 
//                         : 'bg-white border-gray-200 text-gray-900 placeholder-gray-400 focus:border-purple-500'
//                     }`}
//                     rows={4}
//                   />
//                 </div>

//                 <div>
//                   <label className={`block text-sm font-medium mb-2 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
//                     How can we make NeamX 10x better for you?
//                   </label>
//                   <textarea
//                     placeholder="Dream big - what would make NeamX absolutely amazing?"
//                     value={formData.future.make10xBetter}
//                     onChange={(e) => updateFormData('future', 'make10xBetter', e.target.value)}
//                     className={`w-full p-4 rounded-xl border-2 transition-all duration-200 focus:outline-none focus:ring-4 focus:ring-purple-500/20 ${
//                       darkMode 
//                         ? 'bg-gray-800 border-gray-700 text-white placeholder-gray-500 focus:border-purple-500' 
//                         : 'bg-white border-gray-200 text-gray-900 placeholder-gray-400 focus:border-purple-500'
//                     }`}
//                     rows={4}
//                   />
//                 </div>

//                 <div className={`p-6 rounded-xl border-2 ${
//                   darkMode ? 'border-gray-700 bg-gray-800' : 'border-gray-200 bg-gray-50'
//                 }`}>
//                   <h3 className={`text-lg font-medium mb-4 ${darkMode ? 'text-white' : 'text-gray-900'}`}>
//                     Follow-up (Optional)
//                   </h3>
//                   <div className="space-y-4">
//                     <label className={`flex items-center space-x-3 cursor-pointer`}>
//                       <input
//                         type="checkbox"
//                         checked={formData.followUp.allowContact}
//                         onChange={(e) => updateFormData('followUp', 'allowContact', e.target.checked)}
//                         className="w-4 h-4 text-purple-600 bg-gray-100 border-gray-300 rounded focus:ring-purple-500"
//                       />
//                       <span className={`text-sm ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
//                         Can we contact you for follow-up questions or beta testing?
//                       </span>
//                     </label>

//                     {formData.followUp.allowContact && (
//                       <div className="space-y-3 pl-7">
//                         <input
//                           type="email"
//                           placeholder="your.email@example.com"
//                           value={formData.followUp.email}
//                           onChange={(e) => updateFormData('followUp', 'email', e.target.value)}
//                           className={`w-full p-3 rounded-lg border-2 transition-all duration-200 focus:outline-none focus:ring-4 focus:ring-purple-500/20 ${
//                             darkMode 
//                               ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-500 focus:border-purple-500' 
//                               : 'bg-white border-gray-300 text-gray-900 placeholder-gray-400 focus:border-purple-500'
//                           }`}
//                         />
//                         <div className="space-y-2">
//                           <p className={`text-sm font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
//                             Preferred contact method:
//                           </p>
//                           {['Email', 'Twitter', 'WhatsApp', 'Other'].map((method) => (
//                             <label key={method} className={`flex items-center space-x-2 cursor-pointer`}>
//                               <input
//                                 type="radio"
//                                 name="preferredMethod"
//                                 value={method}
//                                 checked={formData.followUp.preferredMethod === method}
//                                 onChange={(e) => updateFormData('followUp', 'preferredMethod', e.target.value)}
//                                 className="w-4 h-4 text-purple-600 bg-gray-100 border-gray-300 focus:ring-purple-500"
//                               />
//                               <span className={`text-sm ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>{method}</span>
//                             </label>
//                           ))}
//                         </div>
//                       </div>
//                     )}
//                   </div>
//                 </div>
//               </div>
//             </div>
//           );

//         default:
//           return null;
//       }
//     })();

//     return stepContent;
//   };

//   return (
//     <>
//       {/* SEO Meta Tags */}
//       <head>
//         <title>NeamX Feedback - Help Us Improve Your Thumbnail Creation Experience</title>
//         <meta name="description" content="Share your experience with NeamX thumbnail maker. Help us improve the most popular AI-powered thumbnail generator for YouTube creators. Your feedback shapes our future." />
//         <meta name="keywords" content="NeamX feedback, thumbnail maker feedback, YouTube thumbnail generator, content creator tools, AI thumbnail creator" />
//         <meta property="og:title" content="NeamX Feedback - Shape the Future of Thumbnail Creation" />
//         <meta property="og:description" content="Share your NeamX experience and help us build better tools for content creators. Quick 2-minute feedback form." />
//         <meta property="og:type" content="website" />
//         <meta property="og:url" content="https://neamx.com/feedback" />
//         <meta name="twitter:card" content="summary_large_image" />
//         <meta name="twitter:title" content="NeamX Feedback - Help Us Improve" />
//         <meta name="twitter:description" content="Quick feedback to help us make NeamX even better for content creators" />
//         <link rel="canonical" href="https://neamx.com/feedback" />
//         <meta name="viewport" content="width=device-width, initial-scale=1.0" />
//       </head>

//       <div className={`min-h-screen transition-all duration-500 ${
//         darkMode 
//           ? 'bg-gradient-to-br from-gray-900 via-purple-900 to-violet-900' 
//           : 'bg-gradient-to-br from-blue-50 via-white to-purple-50'
//       }`}>
//         {/* Header with NeamX branding */}
//         <header className="px-4 py-6">
//           <div className="max-w-4xl mx-auto flex items-center justify-between">
//             <div className="flex items-center space-x-3">
//               <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-blue-500 rounded-xl flex items-center justify-center">
//                 <span className="text-white font-bold text-lg">N</span>
//               </div>
//               <div>
//                 <h1 className={`text-xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>
//                   Neam<span className="bg-gradient-to-r from-purple-500 to-blue-500 bg-clip-text text-transparent">X</span>
//                 </h1>
//                 <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
//                   Feedback Form
//                 </p>
//               </div>
//             </div>
//             <button
//               onClick={() => setDarkMode(!darkMode)}
//               className={`p-2 rounded-lg transition-all duration-200 ${
//                 darkMode ? 'bg-gray-800 text-yellow-400 hover:bg-gray-700' : 'bg-white text-gray-600 hover:bg-gray-50'
//               }`}
//               aria-label="Toggle dark mode"
//             >
//               {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
//             </button>
//           </div>
//         </header>

//         {/* Main Content */}
//         <main className="px-4 pb-8">
//           <div className="max-w-2xl mx-auto">
//             {/* Progress Header */}
//             <div className={`mb-8 p-6 rounded-2xl shadow-lg border ${
//               darkMode 
//                 ? 'bg-gray-800/80 backdrop-blur-sm border-gray-700' 
//                 : 'bg-white/80 backdrop-blur-sm border-gray-100'
//             }`}>
//               <div className="flex items-center justify-between mb-4">
//                 <div>
//                   <h2 className={`text-lg font-semibold ${darkMode ? 'text-white' : 'text-gray-900'}`}>
//                     Step {currentStep} of {totalSteps}
//                   </h2>
//                   <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
//                     {completedSteps} completed • ~{Math.max(1, (totalSteps - currentStep + 1) * 0.5)} min left
//                   </p>
//                 </div>
//                 <div className={`text-2xl font-bold ${darkMode ? 'text-purple-400' : 'text-purple-600'}`}>
//                   {Math.round((currentStep / totalSteps) * 100)}%
//                 </div>
//               </div>
              
//               {/* Progress Bar */}
//               <div className={`w-full bg-gray-200 rounded-full h-2 ${darkMode ? 'bg-gray-700' : ''}`}>
//                 <div 
//                   className="bg-gradient-to-r from-purple-500 to-blue-500 h-2 rounded-full transition-all duration-500 ease-out"
//                   style={{ width: `${(currentStep / totalSteps) * 100}%` }}
//                 />
//               </div>
              
//               {/* Step indicators */}
//               <div className="flex justify-between mt-4">
//                 {Array.from({ length: totalSteps }, (_, i) => i + 1).map((step) => {
//                   const StepIcon = getStepIcon(step);
//                   return (
//                     <div
//                       key={step}
//                       className={`flex items-center justify-center w-8 h-8 rounded-full transition-all duration-300 ${
//                         step < currentStep 
//                           ? 'bg-green-500 text-white' 
//                           : step === currentStep 
//                             ? 'bg-gradient-to-r from-purple-500 to-blue-500 text-white' 
//                             : darkMode 
//                               ? 'bg-gray-700 text-gray-500' 
//                               : 'bg-gray-200 text-gray-400'
//                       }`}
//                     >
//                       {step < currentStep ? (
//                         <CheckCircle2 className="w-4 h-4" />
//                       ) : (
//                         <StepIcon className="w-4 h-4" />
//                       )}
//                     </div>
//                   );
//                 })}
//               </div>
//             </div>

//             {/* Form Content */}
//             <div className={`p-8 rounded-2xl shadow-xl border ${
//               darkMode 
//                 ? 'bg-gray-800/80 backdrop-blur-sm border-gray-700' 
//                 : 'bg-white/90 backdrop-blur-sm border-gray-100'
//             }`}>
//               {renderStep()}

//               {/* Navigation */}
//               <div className="flex items-center justify-between mt-8 pt-6 border-t border-gray-200 dark:border-gray-700">
//                 <button
//                   onClick={prevStep}
//                   disabled={currentStep === 1}
//                   className={`flex items-center space-x-2 px-6 py-3 rounded-xl font-medium transition-all duration-200 ${
//                     currentStep === 1
//                       ? 'opacity-50 cursor-not-allowed'
//                       : darkMode
//                         ? 'text-gray-300 hover:text-white hover:bg-gray-700'
//                         : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
//                   }`}
//                 >
//                   <ChevronLeft className="w-4 h-4" />
//                   <span>Previous</span>
//                 </button>

//                 {currentStep === totalSteps ? (
//                   <button
//                     onClick={handleSubmit}
//                     disabled={isSubmitting}
//                     className="flex items-center space-x-2 px-8 py-3 bg-gradient-to-r from-purple-500 to-blue-500 text-white rounded-xl font-medium hover:shadow-lg hover:scale-105 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
//                   >
//                     {isSubmitting ? (
//                       <>
//                         <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
//                         <span>Submitting...</span>
//                       </>
//                     ) : (
//                       <>
//                         <span>Submit Feedback</span>
//                         <Heart className="w-4 h-4" />
//                       </>
//                     )}
//                   </button>
//                 ) : (
//                   <button
//                     onClick={nextStep}
//                     className="flex items-center space-x-2 px-8 py-3 bg-gradient-to-r from-purple-500 to-blue-500 text-white rounded-xl font-medium hover:shadow-lg hover:scale-105 transition-all duration-200"
//                   >
//                     <span>Next Step</span>
//                     <ArrowRight className="w-4 h-4" />
//                   </button>
//                 )}
//               </div>
//             </div>

//             {/* Trust indicators */}
//             <div className="mt-8 text-center">
//               <div className={`inline-flex items-center space-x-2 px-4 py-2 rounded-full ${
//                 darkMode ? 'bg-gray-800 text-gray-300' : 'bg-white text-gray-600'
//               } shadow-sm`}>
//                 <div className="flex space-x-1">
//                   {[...Array(5)].map((_, i) => (
//                     <Star key={i} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
//                   ))}
//                 </div>
//                 <span className="text-sm">Trusted by 400k+ creators</span>
//               </div>
//             </div>
//           </div>
//         </main>
//       </div>

//       {/* Custom CSS for sliders */}
//       <style jsx>{`
//         .slider::-webkit-slider-thumb {
//           appearance: none;
//           width: 20px;
//           height: 20px;
//           border-radius: 50%;
//           background: linear-gradient(135deg, #8B5CF6, #3B82F6);
//           cursor: pointer;
//           box-shadow: 0 2px 6px rgba(139, 92, 246, 0.3);
//         }
        
//         .slider::-moz-range-thumb {
//           width: 20px;
//           height: 20px;
//           border-radius: 50%;
//           background: linear-gradient(135deg, #8B5CF6, #3B82F6);
//           cursor: pointer;
//           border: none;
//           box-shadow: 0 2px 6px rgba(139, 92, 246, 0.3);
//         }
        
//         .slider::-webkit-slider-track {
//           background: linear-gradient(to right, #8B5CF6, #3B82F6);
//           height: 6px;
//           border-radius: 3px;
//         }
        
//         .slider::-moz-range-track {
//           background: linear-gradient(to right, #8B5CF6, #3B82F6);
//           height: 6px;
//           border-radius: 3px;
//           border: none;
//         }
//       `}</style>
//     </>
//   );
// };

// export default FeedbackForm;

import React from 'react'

const page = () => {
  return (
    <div>page</div>
  )
}

export default page