/* ==========================================================
   AUTH - Autenticación con Supabase (incluye MFA/TOTP)
   ========================================================== */
const Auth = {
  currentUser: null,
  isAdmin: false,
  listeners: [],

  async init() {
    const sb = getSupabase();
    if (!sb) return;

    const { data: { session } } = await sb.auth.getSession();
    if (session) {
      this.currentUser = session.user;
      await this.checkAdmin();
    }

    sb.auth.onAuthStateChange(async (event, session) => {
      if (session) {
        this.currentUser = session.user;
        await this.checkAdmin();
      } else {
        this.currentUser = null;
        this.isAdmin = false;
      }
      this.notify();
    });

    this.notify();
  },

  async checkAdmin() {
    if (!this.currentUser) { this.isAdmin = false; return; }
    try {
      const sb = getSupabase();
      const { data } = await sb
        .from('profiles')
        .select('role')
        .eq('id', this.currentUser.id)
        .single();
      this.isAdmin = data?.role === 'admin';
    } catch {
      this.isAdmin = false;
    }
  },

  async register(email, password, userData = {}) {
    const sb = getSupabase();
    const { data, error } = await sb.auth.signUp({
      email,
      password,
      options: { data: userData }
    });
    if (error) throw error;
    return data;
  },

  async login(email, password) {
    const sb = getSupabase();
    const { data, error } = await sb.auth.signInWithPassword({ email, password });
    if (error) throw error;
    this.currentUser = data.user;
    await this.checkAdmin();
    this.notify();
    return data;
  },

  async logout() {
    const sb = getSupabase();
    const { error } = await sb.auth.signOut();
    if (error) throw error;
    this.currentUser = null;
    this.isAdmin = false;
    this.notify();
  },

  async sendPasswordReset(email) {
    const sb = getSupabase();
    const { error } = await sb.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/auth/recovery.html`
    });
    if (error) throw error;
  },

  async setupMFA() {
    const sb = getSupabase();
    const { data, error } = await sb.auth.mfa.enroll({
      factorType: 'totp',
      friendlyName: 'Halo E-commerce 2FA'
    });
    if (error) throw error;
    return data;
  },

  async verifyMFA(factorId, code) {
    const sb = getSupabase();
    const { data, error } = await sb.auth.mfa.verify({
      factorId,
      code
    });
    if (error) throw error;
    return data;
  },

  async unenrollMFA(factorId) {
    const sb = getSupabase();
    const { error } = await sb.auth.mfa.unenroll({ factorId });
    if (error) throw error;
  },

  onChange(callback) {
    this.listeners.push(callback);
    return () => {
      this.listeners = this.listeners.filter(l => l !== callback);
    };
  },

  notify() {
    const state = { user: this.currentUser, isAdmin: this.isAdmin };
    this.listeners.forEach(fn => fn(state));
  }
};

// Auto-init on DOM ready
if (document.readyState !== 'loading') {
  Auth.init();
} else {
  document.addEventListener('DOMContentLoaded', () => Auth.init());
}
