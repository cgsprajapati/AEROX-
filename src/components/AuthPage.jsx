import { useEffect, useState } from 'react';

// DEMO: OTP screen par j dekhay chhe. Sacha OTP / Google / Facebook mate backend joiye.
const read = () => {
  try { return JSON.parse(localStorage.getItem('aerox_profiles')) || {}; } catch { return {}; }
};
const input = { width: '100%', boxSizing: 'border-box', padding: '8px 10px', marginTop: '3px', border: '1px solid #c8ced9', borderRadius: '6px', font: 'inherit', background: '#fff', color: '#222' };
const label = { fontSize: '13px', fontWeight: 600 };
const row = { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '12px' };
const main = { flexShrink: 0, padding: '11px', background: '#222', color: '#fff', border: 0, borderRadius: '6px', fontWeight: 700, textTransform: 'uppercase', cursor: 'pointer' };
const link = { background: 'none', border: 0, padding: 0, color: '#222', textDecoration: 'underline', cursor: 'pointer' };
const newOtp = () => String(Math.floor(1000 + Math.random() * 9000));

export default function AuthPage({ photo, initialMode = 'login', onClose, onDone }) {
  const [mode, setMode] = useState(initialMode);
  const [f, setF] = useState({ first: '', last: '', phone: '', email: '', dob: '', password: '', gender: 'Male' });
  const [sent, setSent] = useState('');
  const [otp, setOtp] = useState('');
  const [wait, setWait] = useState(0);
  const [msg, setMsg] = useState('');
  const signup = mode === 'signup';

  useEffect(() => {
    if (wait <= 0) return undefined;
    const t = setTimeout(() => setWait(wait - 1), 1000);
    return () => clearTimeout(t);
  }, [wait]);

  const send = () => { setSent(newOtp()); setOtp(''); setWait(30); setMsg(''); };

  const submit = (e) => {
    e.preventDefault();
    if (!sent) return send();
    if (otp !== sent) return setMsg('Wrong OTP. Try again.');
    const all = read();
    if (signup) {
      all[f.phone] = { name: `${f.first} ${f.last}`.trim(), email: f.email, dob: f.dob, gender: f.gender };
      localStorage.setItem('aerox_profiles', JSON.stringify(all)); // password save nathi karta
    }
    const saved = all[f.phone] || {};
    onDone({ name: saved.name || 'Member', email: saved.email || 'Not added', phone: f.phone });
    return undefined;
  };

  const field = (key, title, type = 'text', extra = {}) => (
    <label style={label}>
      {title}
      <input type={type} required value={f[key]} onChange={(e) => {
        if (key === 'phone') setSent('');
        setF({ ...f, [key]: key === 'phone' ? e.target.value.replace(/\D/g, '') : e.target.value });
      }} style={signup ? input : { ...input, padding: '14px 12px' }} {...extra} />
    </label>
  );

  return (
    <div data-public style={{ position: 'fixed', inset: 0, zIndex: 200, overflowY: 'auto', display: 'flex', padding: '24px 16px', background: 'rgba(0,0,0,.45)', backdropFilter: 'blur(10px)', WebkitBackdropFilter: 'blur(10px)' }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', width: '100%', maxWidth: '760px', height: 'min(540px, calc(100vh - 48px))', margin: 'auto', background: '#fff', color: '#222', borderRadius: '14px', overflow: 'hidden', textAlign: 'left' }}>
        <div style={{ position: 'relative', flex: '1 1 280px', minHeight: '240px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: '32px', color: '#fff', background: `linear-gradient(rgba(0,0,0,.05), rgba(0,0,0,.8)), url(${photo}) center / cover` }}>
          <strong style={{ fontSize: '28px', letterSpacing: '6px' }}>AEROX</strong>
          <div style={{ fontSize: '32px', fontWeight: 700 }}>Dress well.<br />Live better.</div>
        </div>

        <form onSubmit={submit} style={{ position: 'relative', flex: '1 1 300px', minHeight: 0, maxHeight: '100%', overflowY: 'auto', boxSizing: 'border-box', display: 'flex', flexDirection: 'column', gap: signup ? '7px' : '22px', padding: '16px 24px', justifyContent: 'safe center' }}>
          <button type="button" aria-label="Close" onClick={onClose} style={{ position: 'absolute', top: '12px', right: '12px', width: '34px', height: '34px', borderRadius: '50%', border: 0, background: '#f3f4f6', color: '#222', fontSize: '22px', lineHeight: 1, cursor: 'pointer' }}>×</button>
          <h2 style={{ margin: 0 }}>{signup ? 'Looks like you are new' : 'Welcome back'}</h2>

          {!sent && (
            <>
              {signup && (
                <div style={row}>
                  {field('first', 'First name')}
                  {field('last', 'Last name (optional)', 'text', { required: false })}
                </div>
              )}
              {field('phone', 'Mobile number (+91)', 'tel', { pattern: '[6-9][0-9]{9}', maxLength: 10, inputMode: 'numeric', placeholder: '10-digit number' })}
              {signup && (
                <div style={row}>
                  {field('email', 'Email ID', 'email')}
                  {field('dob', 'Date of birth (optional)', 'date', { required: false })}
                </div>
              )}
              {field('password', 'Password', 'password', { minLength: 6, placeholder: 'At least 6 characters' })}
              {signup && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', fontSize: '14px' }}>
                  <strong>Gender</strong>
                  {['Male', 'Female', 'Other'].map((g) => (
                    <label key={g}><input type="radio" name="gender" checked={f.gender === g} onChange={() => setF({ ...f, gender: g })} /> {g}</label>
                  ))}
                </div>
              )}
              <button type="submit" style={signup ? main : { ...main, padding: '15px' }}>{signup ? 'Create account' : 'Verify and login'}</button>

              <div style={{ textAlign: 'center', fontSize: '13px', color: '#666' }}>Or continue with</div>
              <div style={{ display: 'flex', justifyContent: 'center', gap: '16px' }}>
                {['Google', 'Facebook'].map((name) => (
                  <button key={name} type="button" title={name} aria-label={`Continue with ${name}`} onClick={() => setMsg(`${name} login is not set up yet.`)} style={{ width: '42px', height: '42px', borderRadius: '50%', border: '1px solid #c8ced9', background: '#fff', color: '#222', fontWeight: 700, cursor: 'pointer' }}>
                    <img src={`${process.env.PUBLIC_URL}/${name === 'Google' ? 'google.svg' : 'facebook.png'}`} alt="" width="22" height="22" onError={(e) => e.currentTarget.replaceWith(name[0])} />
                  </button>
                ))}
              </div>
            </>
          )}

          {sent && (
            <>
              <div>OTP for +91 {f.phone} <button type="button" style={link} onClick={() => setSent('')}>Change</button></div>
              <div style={{ background: '#fff4d6', padding: '10px', borderRadius: '6px', fontSize: '13px' }}>Demo mode, SMS is not sent. Your OTP: <strong>{sent}</strong></div>
              <input aria-label="OTP" placeholder="Enter OTP" autoFocus required inputMode="numeric" autoComplete="one-time-code" maxLength="4" value={otp} onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))} style={{ ...input, padding: '14px', textAlign: 'center', fontSize: '20px', letterSpacing: '8px' }} />
              <button type="button" disabled={wait > 0} onClick={send} style={{ ...link, alignSelf: 'flex-end', opacity: wait > 0 ? 0.5 : 1 }}>{wait > 0 ? `Resend OTP in ${wait}s` : 'Resend OTP'}</button>
              <button type="submit" style={{ ...main, padding: '15px' }}>Verify OTP</button>
            </>
          )}

          {msg && <p role="alert" style={{ margin: 0, color: '#b00020', textAlign: 'center' }}>{msg}</p>}

          <div style={{ textAlign: 'center', fontSize: '14px' }}>
            {signup ? 'Already a member? ' : 'Not a member? '}
            <button type="button" style={link} onClick={() => { setMode(signup ? 'login' : 'signup'); setSent(''); setMsg(''); }}>{signup ? 'Login' : 'Register now'}</button>
          </div>
          <button type="button" style={{ ...link, textDecoration: 'none', color: '#666' }} onClick={onClose}>Continue without login</button>
        </form>
      </div>
    </div>
  );
}
