import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { motion } from 'framer-motion';
import { Eye, EyeOff, Sparkles, Shield, PieChart } from 'lucide-react';

export default function LoginPage() {
  const { signIn, signUp, signInWithGoogle, user, loading: authLoading } = useAuth();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#050506] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-[#00FFaa]/20 border-t-[#00FFaa] rounded-full animate-spin" />
      </div>
    );
  }

  if (user) return <Navigate to="/dashboard" replace />;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    if (mode === 'register') {
      if (!fullName.trim()) {
        setError('Ingresa tu nombre completo');
        setLoading(false);
        return;
      }
      const result = await signUp(email, password, fullName);
      if (result.error) {
        setError(result.error);
      } else {
        setSuccess('Cuenta creada. Ya puedes iniciar sesion.');
        setMode('login');
      }
    } else {
      const result = await signIn(email, password);
      if (result.error) {
        setError(result.error);
      }
    }
    setLoading(false);
  };

  const features = [
    { icon: Sparkles, title: 'Control Total', desc: 'Gestiona multiples cuentas y visualiza tu balance en tiempo real.' },
    { icon: PieChart, title: 'Presupuestos Inteligentes', desc: 'Establece limites por categoria y recibe alertas automaticas.' },
    { icon: Shield, title: 'Seguro y Privado', desc: 'Tus datos financieros protegidos con encriptacion de nivel bancario.' },
  ];

  return (
    <div className="min-h-screen flex bg-[#050506]">
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-[#00FFaa]/5 via-transparent to-[#00FFaa]/3" />
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-[#00FFaa]/5 rounded-full blur-3xl" />
        <div className="relative z-10 flex flex-col justify-between p-12 w-full">
          <div>
            <div className="flex items-center gap-2.5 mb-2">
              <div className="w-9 h-9 rounded-xl bg-[#00FFaa] flex items-center justify-center">
                <Sparkles size={18} className="text-[#050506]" strokeWidth={2} />
              </div>
              <span className="text-xl font-semibold text-white">ZenFinance</span>
            </div>
            <p className="text-white/40 text-sm">Finanzas personales simplificadas</p>
          </div>

          <div className="space-y-7">
            {features.map((f, i) => (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, x: -30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 + i * 0.15, duration: 0.5 }}
                className="flex gap-4"
              >
                <div className="w-11 h-11 rounded-xl bg-white/[0.03] flex items-center justify-center shrink-0 border border-white/[0.05]">
                  <f.icon size={20} className="text-[#00FFaa]" strokeWidth={1.5} />
                </div>
                <div>
                  <h3 className="text-white font-medium mb-1">{f.title}</h3>
                  <p className="text-white/40 text-sm leading-relaxed">{f.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>

          <p className="text-white/20 text-xs">2026 ZenFinance. Todos los derechos reservados.</p>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center p-6 sm:p-12 bg-[#08080A]">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md"
        >
          <div className="lg:hidden flex items-center gap-2.5 mb-10">
            <div className="w-9 h-9 rounded-xl bg-[#00FFaa] flex items-center justify-center">
              <Sparkles size={18} className="text-[#050506]" strokeWidth={2} />
            </div>
            <span className="text-xl font-semibold text-white">ZenFinance</span>
          </div>

          <h1 className="text-2xl font-semibold text-white mb-2">
            {mode === 'login' ? 'Bienvenido de vuelta' : 'Crea tu cuenta'}
          </h1>
          <p className="text-white/40 mb-8">
            {mode === 'login' ? 'Ingresa tus credenciales para continuar' : 'Completa los datos para empezar'}
          </p>

          <button
            onClick={signInWithGoogle}
            className="w-full flex items-center justify-center gap-3 rounded-xl px-5 py-3.5 text-sm font-medium text-white transition-all bg-white/[0.03] border border-white/[0.05] hover:bg-white/[0.06] mb-7"
          >
            <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4"/>
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
            </svg>
            Continuar con Google
          </button>

          <div className="flex items-center gap-4 mb-7">
            <div className="flex-1 h-px bg-white/[0.05]" />
            <span className="text-[11px] text-white/25 uppercase tracking-wider">o con email</span>
            <div className="flex-1 h-px bg-white/[0.05]" />
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'register' && (
              <div>
                <label className="block text-[13px] font-medium text-white/50 mb-2">
                  Nombre completo
                </label>
                <input
                  type="text"
                  value={fullName}
                  onChange={e => setFullName(e.target.value)}
                  className="input-base"
                  placeholder="Juan Perez"
                />
              </div>
            )}

            <div>
              <label className="block text-[13px] font-medium text-white/50 mb-2">
                Correo electronico
              </label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="input-base"
                placeholder="tu@email.com"
                required
              />
            </div>

            <div>
              <label className="block text-[13px] font-medium text-white/50 mb-2">
                Contrasena
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  className="input-base pr-12"
                  placeholder="Min. 6 caracteres"
                  required
                  minLength={6}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60 transition-colors"
                >
                  {showPassword ? <EyeOff size={18} strokeWidth={1.5} /> : <Eye size={18} strokeWidth={1.5} />}
                </button>
              </div>
            </div>

            {error && (
              <p className="text-sm text-[#FF4D6A] bg-[#FF4D6A]/10 px-4 py-3 rounded-xl border border-[#FF4D6A]/20">
                {error}
              </p>
            )}

            {success && (
              <p className="text-sm text-[#00FFaa] bg-[#00FFaa]/10 px-4 py-3 rounded-xl border border-[#00FFaa]/20">
                {success}
              </p>
            )}

            <button type="submit" disabled={loading} className="btn-primary w-full py-3.5 mt-2">
              {loading ? (
                <div className="w-5 h-5 border-2 border-black/20 border-t-black rounded-full animate-spin" />
              ) : mode === 'login' ? 'Iniciar Sesion' : 'Crear Cuenta'}
            </button>
          </form>

          <p className="text-center text-sm text-white/40 mt-7">
            {mode === 'login' ? 'No tienes cuenta? ' : 'Ya tienes cuenta? '}
            <button
              onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError(''); setSuccess(''); }}
              className="text-[#00FFaa] font-medium hover:underline"
            >
              {mode === 'login' ? 'Registrate' : 'Inicia sesion'}
            </button>
          </p>
        </motion.div>
      </div>
    </div>
  );
}
