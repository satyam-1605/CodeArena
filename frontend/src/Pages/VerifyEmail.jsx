import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router';
import axiosClient from '../utils/axiosClient';
import { Loader2, CheckCircle2, XCircle, Code2, ArrowRight } from 'lucide-react';

function VerifyEmail() {
  const { token } = useParams();
  const navigate = useNavigate();
  const [status, setStatus] = useState('verifying');
  const [message, setMessage] = useState('');

  useEffect(() => {
    const verify = async () => {
      try {
        const { data } = await axiosClient.get(`/user/verify-email/${token}`);
        setStatus('success');
        setMessage(data.message || 'Email verified!');
      } catch (err) {
        setStatus('error');
        setMessage(err.response?.data?.message || 'Verification failed');
      }
    };
    verify();
  }, [token]);

  return (
    <div className="relative w-full min-h-screen flex items-center justify-center p-4 font-inter overflow-hidden" style={{ background: '#0a0a0f' }}>
      <div className="absolute w-[500px] h-[500px] rounded-full opacity-15 blur-[120px] -top-20 -left-20" style={{ background: 'radial-gradient(circle, #3b82f6 0%, transparent 70%)' }} />
      <div className="absolute w-[400px] h-[400px] rounded-full opacity-10 blur-[100px] -bottom-20 -right-20" style={{ background: 'radial-gradient(circle, #8b5cf6 0%, transparent 70%)' }} />

      <div className="relative z-10 w-full max-w-md">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 mb-3">
            <Code2 className="w-8 h-8 text-[#6366f1]" />
            <span className="text-2xl font-bold gradient-text">CodeArena</span>
          </Link>
        </div>

        <div className="glass rounded-2xl p-8 text-center">
          {status === 'verifying' && (
            <>
              <Loader2 className="w-14 h-14 text-[#6366f1] mx-auto mb-5 animate-spin" />
              <h2 className="text-xl font-bold text-[#f0f0f5] mb-2">Verifying your email...</h2>
              <p className="text-sm text-[#8888a0]">Please wait a moment.</p>
            </>
          )}

          {status === 'success' && (
            <>
              <div className="w-14 h-14 mx-auto mb-5 rounded-2xl flex items-center justify-center"
                style={{ background: 'rgba(34,197,94,0.15)', border: '1px solid rgba(34,197,94,0.3)' }}>
                <CheckCircle2 className="w-7 h-7 text-[#22c55e]" />
              </div>
              <h2 className="text-xl font-bold text-[#f0f0f5] mb-2">Email Verified!</h2>
              <p className="text-sm text-[#8888a0] mb-6">{message} You can now log in to your account.</p>
              <button onClick={() => navigate('/login')}
                className="btn-shimmer w-full py-3 rounded-xl text-sm font-semibold text-white shadow-lg shadow-indigo-500/20 flex items-center justify-center gap-2"
                style={{ background: 'linear-gradient(135deg, #3b82f6, #6366f1)' }}>
                Go to Login <ArrowRight size={16} />
              </button>
            </>
          )}

          {status === 'error' && (
            <>
              <div className="w-14 h-14 mx-auto mb-5 rounded-2xl flex items-center justify-center"
                style={{ background: 'rgba(239,68,68,0.15)', border: '1px solid rgba(239,68,68,0.3)' }}>
                <XCircle className="w-7 h-7 text-[#ef4444]" />
              </div>
              <h2 className="text-xl font-bold text-[#f0f0f5] mb-2">Verification Failed</h2>
              <p className="text-sm text-[#8888a0] mb-6">{message}</p>
              <div className="flex gap-3">
                <button onClick={() => navigate('/signup')}
                  className="flex-1 py-3 rounded-xl text-sm font-medium text-[#8888a0] transition-colors"
                  style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
                  Sign Up Again
                </button>
                <button onClick={() => navigate('/login')}
                  className="flex-1 py-3 rounded-xl text-sm font-semibold text-white"
                  style={{ background: 'linear-gradient(135deg, #3b82f6, #6366f1)' }}>
                  Try Login
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default VerifyEmail;
