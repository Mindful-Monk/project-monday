'use client'
import { useState, useEffect } from 'react';
import { Clock, Flame, Zap } from 'lucide-react';

interface CountdownTimerProps {
  initialExpiryDate?: string;
  title?: string;
  subtitle?: string;
  variant?: 'default' | 'compact' | 'gradient' | 'neon';
  autoReset?: boolean;
  resetIntervalHours?: number;
  showIcon?: boolean;
  className?: string;
}

const CountdownTimer = ({
  initialExpiryDate = '2025-07-02T08:38:59',
  title = 'LIMITED TIME OFFER',
  subtitle = 'Upto 50% OFF ALL CREDITS 🔥',
  variant = 'default',
  autoReset = true,
  resetIntervalHours = 24,
  showIcon = true,
  className = ''
}: CountdownTimerProps) => {
  const [expiryDate, setExpiryDate] = useState(new Date(initialExpiryDate).getTime());
  const [timeLeft, setTimeLeft] = useState('');
  const [isActive, setIsActive] = useState(true);

  useEffect(() => {
    const interval = setInterval(() => {
      const now = new Date().getTime();
      const distance = expiryDate - now;

      if (distance <= 0) {
        if (autoReset) {
          // Reset timer by adding reset interval
          const newExpiryDate = expiryDate + (resetIntervalHours * 60 * 60 * 1000);
          setExpiryDate(newExpiryDate);
        } else {
          setIsActive(false);
          setTimeLeft('');
          clearInterval(interval);
        }
      } else {
        const days = Math.floor(distance / (1000 * 60 * 60 * 24));
        const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((distance % (1000 * 60)) / 1000);

        setTimeLeft(`${days}d ${hours}h ${minutes}m ${seconds}s`);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [expiryDate, autoReset, resetIntervalHours]);

  if (!isActive || !timeLeft) return null;

  const getVariantStyles = () => {
    switch (variant) {
      case 'compact':
        return {
          container: 'bg-red-600 text-white rounded-lg p-3 shadow-lg',
          title: 'text-sm font-bold',
          subtitle: 'text-lg font-extrabold',
          timer: 'bg-black/20 px-2 py-1 rounded text-sm font-mono'
        };

      case 'gradient':
        return {
          container: 'bg-gradient-to-r from-purple-600 via-pink-600 to-red-600 text-white rounded-2xl p-6 shadow-2xl',
          title: 'text-lg font-bold',
          subtitle: 'text-2xl font-extrabold mb-2',
          timer: 'bg-black/30 px-4 py-2 rounded-lg font-mono text-lg'
        };

      case 'neon':
        return {
          container: 'bg-black border-2 border-cyan-400 text-cyan-400 rounded-xl p-4 shadow-2xl shadow-cyan-400/20',
          title: 'text-lg font-bold text-cyan-300',
          subtitle: 'text-2xl font-extrabold text-white mb-2',
          timer: 'bg-cyan-400/20 border border-cyan-400 px-4 py-2 rounded-lg font-mono text-lg text-cyan-300'
        };

      default:
        return {
          container: '',
          title: 'text-lg font-bold',
          subtitle: 'text-2xl font-extrabold mb-1',
          timer: 'bg-black/20 px-3 py-1 rounded-lg font-mono'
        };
    }
  };

  const styles = getVariantStyles();

  return (


    <div className="text-center font-bold dark:border-slate-700/50">
      <div className="relative overflow-hidden rounded-3xl bg-white/40 dark:bg-slate-800/40 backdrop-blur-lg border border-white/30 dark:border-slate-700/30 py-12 lg:py-16 shadow-2xl">
        {/* Background Pattern */}
        <div className="absolute inset-0 bg-gradient-to-br from-purple-500/10 via-blue-500/10 to-indigo-500/10 dark:from-purple-400/10 dark:via-blue-400/10 dark:to-indigo-400/10" />

        <div className="relative z-10">
          <div className="text-sm flex items-center justify-center gap-2 lg:text-base font-bold text-gray-900 dark:text-white mb-3">
            <Clock className="h-5 w-5 dark:stroke-white  stroke-black animate-pulse" />
            {title}
          </div>
          <p className="md:text-2xl text-gray-900 dark:text-white mb-5 md:max-w-2xl mx-auto">
            {subtitle}
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <div className="flex text-gray-900 dark:text-white items-center justify-center gap-2 text-base font-semibold">
              <span>Ends in:</span>
              <div className={styles.timer}>
                {timeLeft}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

  );
};

// Example usage component
// const TimerExamples = () => {
//   return (
//     <div className="min-h-screen bg-slate-900 p-8 space-y-8">
{/* <h1 className="text-3xl font-bold text-white text-center mb-8">
        Countdown Timer Variants
      </h1>
       */}
{/* Default Variant */ }
{/* <div>
        <h2 className="text-xl font-semibold text-white mb-4">Default Variant</h2>
        <CountdownTimer />
      </div> */}

{/* Compact Variant
      <div>
        <h2 className="text-xl font-semibold text-white mb-4">Compact Variant</h2>
        <CountdownTimer 
          variant="compact"
          title="FLASH SALE"
          subtitle="⚡ 30% OFF"
        />
      </div> */}

{/* Gradient Variant */ }
{/* <div>
        <h2 className="text-xl font-semibold text-white mb-4">Gradient Variant</h2>
        <CountdownTimer 
          variant="gradient"
          title="MEGA SALE"
          subtitle="💎 70% OFF PREMIUM"
        />
      </div> */}

{/* Neon Variant */ }
{/* <div>
        <h2 className="text-xl font-semib[text-white mb-4">Neon Variant</h2>
        <CountdownTimer 
          variant="neon"
          title="CYBER SALE"
          subtitle="🤖 AI POWERED DEALS"
        />
      </div> */}

{/* Custom Usage */ }
{/* <div>
        <h2 className="text-xl font-semibold text-white mb-4">Custom Configuration</h2>
        <CountdownTimer 
          variant="compact"
          title="EARLY BIRD"
          subtitle="🐦 Get 25% Off"
          initialExpiryDate="2025-12-31T23:59:59"
          autoReset={false}
          showIcon={false}
          className="max-w-md mx-auto"
        />
      </div> */}
//     </div>
//   );
// };

export default CountdownTimer;