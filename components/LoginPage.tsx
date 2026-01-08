
import React, { useState, useRef } from 'react';

interface LoginPageProps {
  onLoginSuccess: (user: { name?: string, email?: string }) => void;
  onBack: () => void;
}

type LoginMethod = 'google' | 'phone' | 'email';
type LoginStep = 'method' | 'input' | 'password' | 'otp';

const LoginPage: React.FC<LoginPageProps> = ({ onLoginSuccess, onBack }) => {
  const [method, setMethod] = useState<LoginMethod | null>(null);
  const [step, setStep] = useState<LoginStep>('method');
  const [inputValue, setInputValue] = useState('');
  const [passwordValue, setPasswordValue] = useState('');
  const [otpValue, setOtpValue] = useState(['', '', '', '']);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const otpRefs = useRef<(HTMLInputElement | null)[]>([]);

  const validateInput = () => {
    setError(null);
    if (method === 'email' || method === 'google') {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(inputValue)) {
        setError("Please enter a valid email address.");
        return false;
      }
    } else if (method === 'phone') {
      const phoneRegex = /^\d{10}$/;
      if (!phoneRegex.test(inputValue)) {
        setError("Please enter a valid 10-digit phone number.");
        return false;
      }
    }
    return true;
  };

  const handleNext = () => {
    if (!validateInput()) return;

    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      if (method === 'google') {
        setStep('password');
      } else {
        setStep('otp');
      }
    }, 1500);
  };

  const handleFinalSubmit = () => {
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      onLoginSuccess({ 
        name: method === 'google' ? inputValue.split('@')[0] : 'Gully Player',
        email: (method === 'email' || method === 'google') ? inputValue : undefined
      });
    }, 2000);
  };

  const handleOtpChange = (index: number, value: string) => {
    if (value.length > 1) return;
    const newOtp = [...otpValue];
    newOtp[index] = value;
    setOtpValue(newOtp);

    if (value && index < 3) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && !otpValue[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  };

  const reset = () => {
    setMethod(null);
    setStep('method');
    setInputValue('');
    setPasswordValue('');
    setOtpValue(['', '', '', '']);
    setError(null);
  };

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="w-full max-w-md bg-white rounded-[40px] shadow-2xl overflow-hidden border border-slate-100">
        <div className="bg-indigo-700 p-10 text-white text-center relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-10">
            <i className="fas fa-lock text-9xl"></i>
          </div>
          <h2 className="text-3xl font-black italic uppercase tracking-tighter mb-2">Gully Login</h2>
          <p className="text-indigo-200 text-sm font-bold uppercase tracking-widest opacity-80">Welcome Back Pro!</p>
        </div>

        <div className="p-10 space-y-8">
          {step === 'method' && (
            <div className="space-y-4">
              <button 
                onClick={() => { setMethod('google'); setStep('input'); }}
                className="w-full flex items-center justify-between p-5 rounded-2xl border-2 border-slate-100 hover:border-indigo-500 hover:bg-indigo-50 transition-all group"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-white shadow-sm rounded-full flex items-center justify-center border border-slate-100">
                    <i className="fab fa-google text-indigo-600 text-xl"></i>
                  </div>
                  <span className="font-black text-slate-800 text-lg uppercase italic">Google Account</span>
                </div>
                <i className="fas fa-chevron-right text-slate-300 group-hover:text-indigo-600 transition-colors"></i>
              </button>

              <button 
                onClick={() => { setMethod('phone'); setStep('input'); }}
                className="w-full flex items-center justify-between p-5 rounded-2xl border-2 border-slate-100 hover:border-indigo-500 hover:bg-indigo-50 transition-all group"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-indigo-100 rounded-full flex items-center justify-center">
                    <i className="fas fa-phone text-indigo-600 text-xl"></i>
                  </div>
                  <span className="font-black text-slate-800 text-lg uppercase italic">Phone Number</span>
                </div>
                <i className="fas fa-chevron-right text-slate-300 group-hover:text-indigo-600 transition-colors"></i>
              </button>

              <button 
                onClick={() => { setMethod('email'); setStep('input'); }}
                className="w-full flex items-center justify-between p-5 rounded-2xl border-2 border-slate-100 hover:border-indigo-500 hover:bg-indigo-50 transition-all group"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center">
                    <i className="fas fa-envelope text-slate-600 text-xl"></i>
                  </div>
                  <span className="font-black text-slate-800 text-lg uppercase italic">Email Address</span>
                </div>
                <i className="fas fa-chevron-right text-slate-300 group-hover:text-indigo-600 transition-colors"></i>
              </button>
            </div>
          )}

          {step === 'input' && (
            <div className="space-y-6 animate-in slide-in-from-right-4 duration-300">
              <div className="text-center space-y-2">
                <div className="w-20 h-20 bg-indigo-50 rounded-full flex items-center justify-center text-indigo-600 text-4xl mx-auto border-2 border-indigo-100">
                  <i className={`fas ${method === 'google' ? 'fa-at' : method === 'phone' ? 'fa-mobile-screen' : 'fa-envelope-open'}`}></i>
                </div>
                <h3 className="text-xl font-black text-slate-800 uppercase italic">
                  {method === 'google' ? 'Enter Google Email' : method === 'phone' ? 'Phone Number' : 'Email ID'}
                </h3>
              </div>

              <div className="space-y-4">
                <div className="relative">
                  <input 
                    type={method === 'phone' ? 'tel' : 'text'}
                    placeholder={method === 'phone' ? '9876543210' : 'name@example.com'}
                    className={`w-full p-4 bg-slate-50 border-2 rounded-2xl outline-none font-bold text-lg text-center transition-all ${error ? 'border-rose-300 focus:border-rose-500' : 'border-transparent focus:border-indigo-500 focus:bg-white'}`}
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                  />
                  {error && <p className="text-rose-500 text-[10px] font-bold mt-2 text-center uppercase tracking-widest">{error}</p>}
                </div>

                <button 
                  onClick={handleNext}
                  disabled={isLoading || !inputValue}
                  className="w-full bg-slate-900 text-white font-black py-4 rounded-2xl text-xl shadow-xl hover:bg-black transition-all transform active:scale-95 flex items-center justify-center gap-3 disabled:opacity-50"
                >
                  {isLoading ? (
                    <>
                      <i className="fas fa-circle-notch fa-spin"></i>
                      VALIDATING...
                    </>
                  ) : (
                    <>
                      {method === 'google' ? 'CONTINUE' : 'SEND OTP'}
                      <i className="fas fa-arrow-right"></i>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

          {step === 'password' && (
            <div className="space-y-6 animate-in slide-in-from-right-4 duration-300">
              <div className="text-center space-y-2">
                <div className="w-20 h-20 bg-amber-50 rounded-full flex items-center justify-center text-amber-600 text-4xl mx-auto border-2 border-amber-100">
                  <i className="fas fa-key"></i>
                </div>
                <h3 className="text-xl font-black text-slate-800 uppercase italic">Google Password</h3>
                <p className="text-slate-400 text-xs font-bold tracking-widest">{inputValue}</p>
              </div>

              <div className="space-y-4">
                <input 
                  type="password"
                  placeholder="••••••••"
                  className="w-full p-4 bg-slate-50 border-2 border-transparent focus:border-indigo-500 focus:bg-white rounded-2xl outline-none font-bold text-lg text-center transition-all"
                  value={passwordValue}
                  onChange={(e) => setPasswordValue(e.target.value)}
                />

                <button 
                  onClick={handleFinalSubmit}
                  disabled={isLoading || !passwordValue}
                  className="w-full bg-indigo-600 text-white font-black py-4 rounded-2xl text-xl shadow-xl hover:bg-indigo-700 transition-all transform active:scale-95 flex items-center justify-center gap-3 disabled:opacity-50"
                >
                  {isLoading ? (
                    <i className="fas fa-circle-notch fa-spin"></i>
                  ) : (
                    <>
                      SIGN IN
                      <i className="fas fa-shield-check"></i>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

          {step === 'otp' && (
            <div className="space-y-6 animate-in slide-in-from-right-4 duration-300">
              <div className="text-center space-y-2">
                <div className="w-20 h-20 bg-green-50 rounded-full flex items-center justify-center text-green-600 text-4xl mx-auto border-2 border-green-100">
                  <i className="fas fa-shield-halved"></i>
                </div>
                <h3 className="text-xl font-black text-slate-800 uppercase italic">OTP Verification</h3>
                <p className="text-slate-400 text-xs font-bold tracking-widest">SENT TO: {inputValue}</p>
              </div>

              <div className="space-y-8">
                <div className="flex justify-center gap-3">
                  {otpValue.map((digit, idx) => (
                    <input 
                      key={idx}
                      ref={el => otpRefs.current[idx] = el}
                      type="text"
                      maxLength={1}
                      className="w-14 h-16 bg-slate-50 border-2 border-transparent focus:border-indigo-500 focus:bg-white rounded-xl text-center text-2xl font-black outline-none transition-all"
                      value={digit}
                      onChange={(e) => handleOtpChange(idx, e.target.value)}
                      onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                    />
                  ))}
                </div>

                <button 
                  onClick={handleFinalSubmit}
                  disabled={isLoading || otpValue.some(v => !v)}
                  className="w-full bg-green-600 text-white font-black py-4 rounded-2xl text-xl shadow-xl hover:bg-green-700 transition-all transform active:scale-95 flex items-center justify-center gap-3 disabled:opacity-50"
                >
                  {isLoading ? (
                    <i className="fas fa-circle-notch fa-spin"></i>
                  ) : (
                    <>
                      VERIFY & LOGIN
                      <i className="fas fa-check-double"></i>
                    </>
                  )}
                </button>

                <p className="text-center text-slate-400 text-xs font-bold uppercase tracking-widest">
                  Didn't get it? <button className="text-indigo-600 hover:underline">Resend OTP</button>
                </p>
              </div>
            </div>
          )}
        </div>

        <div className="p-6 bg-slate-50 border-t border-slate-100 flex justify-center">
          {step === 'method' ? (
            <button 
              onClick={onBack}
              className="text-slate-400 font-black text-xs uppercase tracking-[0.2em] hover:text-slate-600 transition"
            >
              Cancel Login
            </button>
          ) : (
            <button 
              onClick={reset}
              className="text-slate-400 font-black text-xs uppercase tracking-[0.2em] hover:text-indigo-600 transition flex items-center gap-2"
            >
              <i className="fas fa-arrow-left"></i> Change Method
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
