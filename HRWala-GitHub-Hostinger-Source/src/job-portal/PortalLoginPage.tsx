import { useState, type FormEvent } from 'react';
import './portal-login.css';

const assets = '/assets/portal-account/';

export default function PortalLoginPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState('');
  function unavailable(event?: FormEvent) {
    event?.preventDefault();
    setMessage('Account access will be available soon.');
  }
  return <div className="portal-login-page" data-node-id="622:2">
    <header className="portal-login-header">
      <a href="/" aria-label="HRWala home"><img src={`${assets}logo.png`} alt="HRwala.net" width="169" height="50" /></a>
      <nav aria-label="Main navigation"><a href="/">Discover</a><a href="/job-portal">Job Portal</a><a href="/job-portal/login" aria-current="page">My Portal</a></nav>
    </header>
    <main className="portal-login-main">
      <img className="portal-login-photo" src={`${assets}professionals.png`} alt="Chef, engineer and healthcare professional" />
      <section className="portal-login-content" aria-labelledby="portal-login-heading">
        <h1 id="portal-login-heading">Your Next Move <span>Starts Here</span></h1>
        <p className="portal-login-tagline">Bring what you’ve learned to a role that challenges you to grow.</p>
        <form className="portal-login-form" onSubmit={unavailable}>
          <h2>Log in to HRwala</h2>
          <p className="portal-login-intro">Access your profile</p>
          <label className="portal-login-field">Email Address<input type="email" name="email" autoComplete="email" placeholder="you@example.com" required /></label>
          <label className="portal-login-field">Password<span className="portal-login-password"><input type={showPassword ? 'text' : 'password'} name="password" aria-label="Password" autoComplete="current-password" placeholder="Enter your password" required /><button type="button" onClick={() => setShowPassword(value => !value)} aria-pressed={showPassword}>{showPassword ? 'Hide' : 'Show'}</button></span></label>
          <div className="portal-login-options"><label><input type="checkbox" name="remember" />Remember me</label><button type="button" onClick={() => unavailable()}>Forgot password?</button></div>
          <button className="portal-login-submit" type="submit">Log In</button>
          <button className="portal-login-google" type="button" onClick={() => unavailable()}><img src={`${assets}google.svg`} alt="" />Log in with Google</button>
          <p className="portal-login-switch">New to HRWala? <button type="button" onClick={() => unavailable()}>Sign in</button></p>
          {message && <p className="portal-login-message" role="status">{message}</p>}
        </form>
      </section>
    </main>
    <footer>© 2015 HRwala.net. All rights reserved.</footer>
  </div>;
}

