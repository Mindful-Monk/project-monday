'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Star, Loader2, CheckCircle2 } from 'lucide-react';

const steps = [
  { id: 1, title: 'Rate Your Experience', type: 'rating', required: true },
  { id: 2, title: 'What Can We Improve?', type: 'choices', required: true },
  { id: 3, title: 'Any Additional Feedback?', type: 'text', required: false },
];

const choices = [
  'Speed of Service',
  'Ease of Use',
  'Customer Support',
  'Design & Experience',
  'Value for Money',
];

export default function FeedbackForm() {
  const [stepIndex, setStepIndex] = useState(0);
  const [rating, setRating] = useState(0);
  const [selectedChoices, setSelectedChoices] = useState<string[]>([]);
  const [feedback, setFeedback] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const currentStep = steps[stepIndex];

  const handleNext = () => {
    if (currentStep.required) {
      if (currentStep.type === 'rating' && rating === 0) return;
      if (currentStep.type === 'choices' && selectedChoices.length === 0) return;
    }
    if (stepIndex < steps.length - 1) {
      setStepIndex(stepIndex + 1);
    } else {
      handleSubmit();
    }
  };

  const handlePrev = () => {
    if (stepIndex > 0) setStepIndex(stepIndex - 1);
  };

  const toggleChoice = (choice: string) => {
    setSelectedChoices((prev) =>
      prev.includes(choice) ? prev.filter((c) => c !== choice) : [...prev, choice]
    );
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    // Simulate API
    setTimeout(() => {
      setSubmitting(false);
      setSubmitted(true);
    }, 1500);
  };

  return (
    <div className="max-w-lg mx-auto p-4 min-h-screen flex flex-col items-center justify-center">
      <div className="w-full bg-white/60 dark:bg-gray-900/60 backdrop-blur-lg rounded-2xl p-6 shadow-lg border border-white/20">
        {/* Sticky Header */}
        <div className="mb-4 sticky top-0 bg-transparent z-10">
          <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-100 flex items-center gap-2">
            Step {stepIndex + 1} of {steps.length}
          </h2>
          <div className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden mt-1">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${((stepIndex + 1) / steps.length) * 100}%` }}
              transition={{ duration: 0.4 }}
              className="h-full bg-gradient-to-r from-purple-500 to-blue-500"
            />
          </div>
        </div>

        <AnimatePresence mode="wait">
          {submitted ? (
            <motion.div
              key="success"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4 }}
              className="text-center py-12"
            >
              <CheckCircle2 className="mx-auto text-green-500 w-16 h-16 mb-4" />
              <h3 className="text-xl font-semibold mb-2">Thank You!</h3>
              <p className="text-gray-600 dark:text-gray-300">
                Your feedback helps us improve.
              </p>
            </motion.div>
          ) : (
            <motion.div
              key={currentStep.id}
              initial={{ x: 40, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -40, opacity: 0 }}
              transition={{ duration: 0.4 }}
            >
              <h3 className="text-xl font-bold mb-4">{currentStep.title}</h3>

              {/* Step Content */}
              {currentStep.type === 'rating' && (
                <div className="flex justify-center gap-2 mb-6">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <motion.button
                      key={star}
                      whileHover={{ scale: 1.2 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={() => setRating(star)}
                      className="focus:outline-none"
                    >
                      <Star
                        className={`w-10 h-10 ${
                          star <= rating
                            ? 'text-yellow-400 fill-yellow-400'
                            : 'text-gray-300'
                        }`}
                      />
                    </motion.button>
                  ))}
                </div>
              )}

              {currentStep.type === 'choices' && (
                <div className="grid grid-cols-1 gap-3">
                  {choices.map((choice) => (
                    <motion.button
                      key={choice}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => toggleChoice(choice)}
                      className={`p-3 rounded-xl border ${
                        selectedChoices.includes(choice)
                          ? 'bg-purple-500 text-white border-purple-500'
                          : 'bg-white/60 dark:bg-gray-800/60 border-gray-300 dark:border-gray-600'
                      }`}
                    >
                      {choice}
                    </motion.button>
                  ))}
                </div>
              )}

              {currentStep.type === 'text' && (
                <textarea
                  value={feedback}
                  onChange={(e) => setFeedback(e.target.value)}
                  placeholder="Share your thoughts..."
                  className="w-full p-3 rounded-xl border border-gray-300 dark:border-gray-600 bg-white/60 dark:bg-gray-800/60 focus:outline-none focus:ring-2 focus:ring-purple-400"
                  rows={4}
                />
              )}

              {/* Navigation */}
              <div className="flex justify-between gap-3 pt-6">
                <button
                  onClick={handlePrev}
                  className="flex-1 py-3 bg-gray-200 dark:bg-gray-700 rounded-xl hover:bg-gray-300 dark:hover:bg-gray-600 transition"
                  disabled={stepIndex === 0}
                >
                  Back
                </button>
                <button
                  onClick={handleNext}
                  disabled={submitting}
                  className="flex-1 py-3 bg-gradient-to-r from-purple-500 to-blue-500 text-white rounded-xl hover:shadow-lg transition flex items-center justify-center gap-2"
                >
                  {submitting && <Loader2 className="animate-spin w-4 h-4" />}
                  {stepIndex === steps.length - 1 ? 'Submit' : 'Next'}
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
