import { useState } from 'react';

const read = () => {
  try { return JSON.parse(localStorage.getItem('aerox_profiles')) || {}; } catch { return {}; }
};
const box = { border: '1px solid #e3e6ec', borderRadius: '6px' };
const input = { display: 'block', width: '100%', boxSizing: 'border-box', marginTop: '5px', padding: '10px', border: '1px solid #c8ced9', borderRadius: '5px', background: '#fff', color: '#222', font: 'inherit' };
const btn = { padding: '11px', borderRadius: '5px', border: '1px solid #222', background: '#fff', color: '#222', fontWeight: 700, cursor: 'pointer' };

export default function ProfilePage({ user, apiBase, onSave, onLogout, onClose }) {
  const saved = read()[user.phone] || {};
  const [first, ...rest] = (saved.name || user.name || '').split(' ');
  const [f, setF] = useState({
    first, last: rest.join(' '), dob: saved.dob || '', gender: saved.gender || 'Male',
    email: user.email === 'Not added' ? '' : user.email, address: saved.address || ''
  });
  const [tab, setTab] = useState('profile');
  const [orders, setOrders] = useState(null);
  const [msg, setMsg] = useState('');

  const showOrders = async () => {
    setTab('orders'); setOrders(null); setMsg('');
    try {
      const all = await (await fetch(`${apiBase}/api/orders`)).json();
      setOrders(all.filter((o) => o.phone === user.phone));
    } catch {
      setOrders([]); setMsg('Orders cannot be loaded right now.');
    }
  };

  const save = (e) => {
    e.preventDefault();
    const name = `${f.first} ${f.last}`.trim();
    localStorage.setItem('aerox_profiles', JSON.stringify({ ...read(), [user.phone]: { ...saved, name, email: f.email, dob: f.dob, gender: f.gender, address: f.address } }));
    onSave({ ...user, name, email: f.email || 'Not added' });
    setMsg('Saved.');
  };

  const remove = () => {
    if (!window.confirm('Delete your account from this browser?')) return;
    const all = read();
    delete all[user.phone];
    localStorage.setItem('aerox_profiles', JSON.stringify(all));
    onLogout();
  };

  const field = (key, title, extra = {}) => (
    <label style={{ flex: '1 1 200px', fontSize: '13px', fontWeight: 600 }}>
      {title}
      <input value={f[key]} onChange={(e) => setF({ ...f, [key]: e.target.value })} style={input} {...extra} />
    </label>
  );
  const nav = (id, title, onClick) => (
    <button type="button" onClick={onClick || (() => { setTab(id); setMsg(''); })} style={{ ...btn, border: 0, borderBottom: '1px solid #e3e6ec', borderRadius: 0, textAlign: 'left', background: tab === id ? '#f3f4f6' : '#fff' }}>{title}</button>
  );

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 150, overflowY: 'auto', background: '#fff', color: '#222', textAlign: 'left' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', padding: '16px 24px', borderBottom: '1px solid #e3e6ec' }}>
        <strong style={{ letterSpacing: '5px' }}>AEROX</strong>
        <button type="button" onClick={onClose} style={{ ...btn, padding: '6px 14px' }}>Back to store</button>
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-start', gap: '24px', maxWidth: '900px', margin: '0 auto', padding: '24px 16px' }}>
        <div style={{ flex: '1 1 220px', maxWidth: '100%', display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div style={{ ...box, padding: '16px', background: '#f3f4f6' }}>
            <strong>{user.name}</strong>
            <div style={{ fontSize: '12px', color: '#666' }}>{user.email}</div>
          </div>
          <div style={{ ...box, display: 'flex', flexDirection: 'column' }}>
            {nav('profile', 'My Profile')}
            {nav('orders', 'Orders (track your order)', showOrders)}
            {nav('address', 'Saved Address')}
            {nav('faq', 'FAQs')}
          </div>
          <button type="button" onClick={remove} style={{ ...btn, color: '#b00020', borderColor: '#b00020' }}>Delete my account</button>
          <button type="button" onClick={onLogout} style={btn}>Logout</button>
        </div>

        <div style={{ ...box, flex: '3 1 320px', padding: '24px' }}>
          {(tab === 'profile' || tab === 'address') && (
            <form onSubmit={save} style={{ display: 'flex', flexWrap: 'wrap', gap: '16px' }}>
              {tab === 'profile' ? (
                <>
                  {field('first', 'First Name', { required: true })}
                  {field('last', 'Last Name')}
                  {field('email', 'Email Id', { type: 'email' })}
                  <label style={{ flex: '1 1 200px', fontSize: '13px', fontWeight: 600 }}>Mobile Number<input readOnly value={user.phone} style={{ ...input, background: '#f3f4f6' }} /></label>
                  {field('dob', 'Date of Birth', { type: 'date' })}
                  <div style={{ flex: '1 1 200px', fontSize: '14px' }}>
                    <strong>Gender</strong><br />
                    {['Male', 'Female', 'Other'].map((g) => (
                      <label key={g} style={{ marginRight: '14px' }}><input type="radio" name="profile-gender" checked={f.gender === g} onChange={() => setF({ ...f, gender: g })} /> {g}</label>
                    ))}
                  </div>
                </>
              ) : field('address', 'Delivery Address', { required: true })}
              <button type="submit" style={{ ...btn, flexBasis: '100%', background: '#222', color: '#fff' }}>Save</button>
            </form>
          )}
          {tab === 'orders' && (orders === null ? <p>Loading…</p> : orders.length === 0 ? <p>{msg || 'No orders yet.'}</p> : orders.map((o) => (
            <div key={o._id} style={{ ...box, padding: '12px', marginBottom: '10px' }}>
              <strong>₹{o.totalAmount}</strong> · {new Date(o.createdAt).toLocaleDateString('en-IN')}
              <div style={{ fontSize: '13px', color: '#666' }}>{(o.items || []).map((i) => i.name).join(', ')}</div>
            </div>
          )))}
          {tab === 'faq' && (
            <p>For order or size questions, open the Contact section of the store.</p>
          )}
          {tab !== 'orders' && msg && <p>{msg}</p>}
        </div>
      </div>
    </div>
  );
}
