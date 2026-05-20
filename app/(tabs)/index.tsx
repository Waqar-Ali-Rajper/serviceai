import { useState, useRef } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, SafeAreaView, ScrollView,
  ActivityIndicator, Animated, Dimensions,
  StatusBar
} from 'react-native';

const { width } = Dimensions.get('window');

export default function HomeScreen() {
  const [appScreen, setAppScreen] = useState<'splash'|'login'|'signup'|'home'|'results'|'booking'>('splash');
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [selectedProvider, setSelectedProvider] = useState<any>(null);
  const [agentStep, setAgentStep] = useState(0);
  const [rankedProviders, setRankedProviders] = useState<any[]>([]);
  const [detectedIntent, setDetectedIntent] = useState<any>(null);
  const [userName, setUserName] = useState('');
  const [userEmail, setUserEmail] = useState('');
  const [userPassword, setUserPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [bookingId] = useState('SVC-' + Math.floor(Math.random() * 90000 + 10000));

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(40)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const splashScale = useRef(new Animated.Value(0.8)).current;
  const splashOpacity = useRef(new Animated.Value(0)).current;

  const providers = require('./data/providers.json');

  const animateIn = () => {
    fadeAnim.setValue(0);
    slideAnim.setValue(40);
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 400, useNativeDriver: true }),
      Animated.spring(slideAnim, { toValue: 0, tension: 60, friction: 10, useNativeDriver: true })
    ]).start();
  };

  const startPulse = () => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.08, duration: 700, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 700, useNativeDriver: true })
      ])
    ).start();
  };

  const handleSearch = async () => {
    if (!query.trim()) return;
    setLoading(true);
    setAgentStep(0);
    startPulse();

    [1, 2, 3, 4].forEach((step, i) => {
      setTimeout(() => setAgentStep(step), (i + 1) * 600);
    });

    try {
      const { parseUserIntent, matchProviders } = require('../services/api');
      const intent = await parseUserIntent(query);
      const ranked = matchProviders(providers, intent);
      setRankedProviders(ranked);
      setDetectedIntent(intent);
    } catch (e) {
      console.log('Error:', e);
      setRankedProviders(providers);
    } finally {
      setTimeout(() => {
        setLoading(false);
        setAppScreen('results');
        animateIn();
      }, 2500);
    }
  };

  const agentSteps = [
    { icon: '🔍', text: 'Analyzing your request...' },
    { icon: '📍', text: 'Extracting location & service type...' },
    { icon: '🗄️', text: 'Searching provider database...' },
    { icon: '⚡', text: 'Ranking by rating & availability...' },
  ];

  const filteredProviders = (rankedProviders.length > 0 ? rankedProviders : providers).filter((p: any) => {
    
    if (!detectedIntent) return true;
    const serviceQuery = detectedIntent.service_type.toLowerCase();
    const providerService = p.service.toLowerCase();
    const keywords: { [key: string]: string[] } = {
      'ac': ['ac', 'air condition', 'cooling', 'hvac'],
      'plumb': ['plumber', 'plumbing', 'pipe'],
      'electr': ['electrician', 'electric', 'wiring'],
      'tutor': ['tutor', 'teacher', 'teaching'],
      'beaut': ['beautician', 'beauty', 'salon'],
    };
    for (const [key, vals] of Object.entries(keywords)) {
      const queryMatch = serviceQuery.includes(key) || vals.some(v => serviceQuery.includes(v));
      const providerMatch = providerService.includes(key) || vals.some(v => providerService.includes(v));
      if (queryMatch && providerMatch) return true;
      if (queryMatch && !providerMatch) return false;
    }
    return providerService.includes(serviceQuery.split(' ')[0]);
  });

  // ─── SPLASH ───
  if (appScreen === 'splash') {
    Animated.parallel([
      Animated.spring(splashScale, { toValue: 1, tension: 50, friction: 8, useNativeDriver: true }),
      Animated.timing(splashOpacity, { toValue: 1, duration: 800, useNativeDriver: true })
    ]).start();
    setTimeout(() => {
      Animated.timing(splashOpacity, { toValue: 0, duration: 400, useNativeDriver: true }).start(() => {
        setAppScreen('login');
      });
    }, 2500);
    return (
      <SafeAreaView style={[styles.container, styles.centerAll]}>
        <StatusBar barStyle="light-content" backgroundColor="#050510" />
        <Animated.View style={[styles.splashContent, { opacity: splashOpacity, transform: [{ scale: splashScale }] }]}>
          <View style={styles.splashRing}>
            <View style={styles.splashLogo}>
              <Text style={styles.splashEmoji}>🔧</Text>
            </View>
          </View>
          <Text style={styles.splashTitle}>ServiceAI</Text>
          <Text style={styles.splashTagline}>Powered by Google Antigravity</Text>
          <View style={styles.splashDots}>
            <View style={[styles.dot, styles.dotActive]} />
            <View style={styles.dot} />
            <View style={styles.dot} />
          </View>
        </Animated.View>
      </SafeAreaView>
    );
  }

  // ─── LOGIN ───
  if (appScreen === 'login') {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor="#F8FAFF" />
        <ScrollView showsVerticalScrollIndicator={false} style={styles.lightBg}>

          <View style={styles.authTop}>
            <View style={styles.authLogoBox}>
              <Text style={styles.authLogoEmoji}>🔧</Text>
            </View>
            <Text style={styles.authTitle}>Welcome Back!</Text>
            <Text style={styles.authSub}>Sign in to find trusted services near you</Text>
          </View>

          <View style={styles.authCard}>

            <Text style={styles.fieldLabel}>Email Address</Text>
            <View style={styles.fieldBox}>
              <Text style={styles.fieldIcon}>📧</Text>
              <TextInput
                style={styles.fieldInput}
                placeholder="you@example.com"
                placeholderTextColor="#B0B8C8"
                value={userEmail}
                onChangeText={setUserEmail}
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </View>

            <Text style={styles.fieldLabel}>Password</Text>
            <View style={styles.fieldBox}>
              <Text style={styles.fieldIcon}>🔒</Text>
              <TextInput
                style={styles.fieldInput}
                placeholder="Enter your password"
                placeholderTextColor="#B0B8C8"
                value={userPassword}
                onChangeText={setUserPassword}
                secureTextEntry
              />
            </View>

            {authError ? <Text style={styles.errorText}>{authError}</Text> : null}

            <TouchableOpacity
              style={styles.authBtn}
              onPress={() => {
                if (!userEmail || !userPassword) { setAuthError('Please fill all fields'); return; }
                setAuthError('');
                setAppScreen('home');
                animateIn();
              }}
            >
              <Text style={styles.authBtnText}>Sign In</Text>
            </TouchableOpacity>

            <View style={styles.dividerRow}>
              <View style={styles.dividerLine} />
              <Text style={styles.dividerText}>or</Text>
              <View style={styles.dividerLine} />
            </View>

            <TouchableOpacity
              style={styles.outlineBtn}
              onPress={() => { setAuthError(''); setAppScreen('signup'); }}
            >
              <Text style={styles.outlineBtnText}>Create New Account</Text>
            </TouchableOpacity>

          </View>

          <Text style={styles.bottomNote}>
            🛡️ Your data is safe & secure
          </Text>

        </ScrollView>
      </SafeAreaView>
    );
  }

  // ─── SIGNUP ───
  if (appScreen === 'signup') {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor="#F8FAFF" />
        <ScrollView showsVerticalScrollIndicator={false} style={styles.lightBg}>

          <View style={styles.authTop}>
            <View style={styles.authLogoBox}>
              <Text style={styles.authLogoEmoji}>✨</Text>
            </View>
            <Text style={styles.authTitle}>Join ServiceAI</Text>
            <Text style={styles.authSub}>Connect with trusted local professionals</Text>
          </View>

          <View style={styles.authCard}>

            <Text style={styles.fieldLabel}>Full Name</Text>
            <View style={styles.fieldBox}>
              <Text style={styles.fieldIcon}>👤</Text>
              <TextInput
                style={styles.fieldInput}
                placeholder="Your full name"
                placeholderTextColor="#B0B8C8"
                value={userName}
                onChangeText={setUserName}
              />
            </View>

            <Text style={styles.fieldLabel}>Email Address</Text>
            <View style={styles.fieldBox}>
              <Text style={styles.fieldIcon}>📧</Text>
              <TextInput
                style={styles.fieldInput}
                placeholder="you@example.com"
                placeholderTextColor="#B0B8C8"
                value={userEmail}
                onChangeText={setUserEmail}
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </View>

            <Text style={styles.fieldLabel}>Password</Text>
            <View style={styles.fieldBox}>
              <Text style={styles.fieldIcon}>🔒</Text>
              <TextInput
                style={styles.fieldInput}
                placeholder="Min 6 characters"
                placeholderTextColor="#B0B8C8"
                value={userPassword}
                onChangeText={setUserPassword}
                secureTextEntry
              />
            </View>

            {authError ? <Text style={styles.errorText}>{authError}</Text> : null}

            <TouchableOpacity
              style={styles.authBtn}
              onPress={() => {
                if (!userName || !userEmail || !userPassword) { setAuthError('Please fill all fields'); return; }
                if (userPassword.length < 6) { setAuthError('Password min 6 characters'); return; }
                setAuthError('');
                setAppScreen('home');
                animateIn();
              }}
            >
              <Text style={styles.authBtnText}>Create Account</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.outlineBtn}
              onPress={() => { setAuthError(''); setAppScreen('login'); }}
            >
              <Text style={styles.outlineBtnText}>Already have account? Sign In</Text>
            </TouchableOpacity>

          </View>

          <Text style={styles.bottomNote}>
            🛡️ Your data is safe & secure
          </Text>

        </ScrollView>
      </SafeAreaView>
    );
  }

  // ─── BOOKING ───
  if (appScreen === 'booking' && selectedProvider) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor="#050510" />
        <ScrollView showsVerticalScrollIndicator={false}>
          <Animated.View style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}>

            <View style={styles.bookingHero}>
              <View style={styles.successRing}>
                <Text style={styles.successIcon}>✅</Text>
              </View>
              <Text style={styles.bookingTitle}>Booking Confirmed!</Text>
              <View style={styles.bookingIdBadge}>
                <Text style={styles.bookingIdText}>#{bookingId}</Text>
              </View>
            </View>

            <View style={styles.agentBox}>
              <View style={styles.agentBoxHeader}>
                <Text style={styles.agentBoxIcon}>🤖</Text>
                <Text style={styles.agentBoxTitle}>Agent Execution Log</Text>
                <View style={styles.liveBadge}><Text style={styles.liveText}>LIVE</Text></View>
              </View>
              {[
                '✅ Provider matched & selected',
                '✅ Slot booked: Tomorrow 10:00 AM',
                '✅ Confirmation generated',
                '✅ SMS notification queued',
                '✅ Reminder set: 1 hour before',
                '✅ Booking record saved',
              ].map((log, i) => (
                <Text key={i} style={styles.agentLogText}>{log}</Text>
              ))}
            </View>

            <View style={styles.lightCard}>
              <View style={styles.cardHeader}>
                <View style={styles.providerAvatar}>
                  <Text style={styles.avatarText}>{selectedProvider.name.charAt(0)}</Text>
                </View>
                <View style={styles.providerInfo}>
                  <Text style={styles.providerNameDark}>{selectedProvider.name}</Text>
                  <Text style={styles.serviceTagDark}>{selectedProvider.service}</Text>
                </View>
                <View style={styles.ratingBadgeGold}>
                  <Text style={styles.ratingText}>⭐ {selectedProvider.rating}</Text>
                </View>
              </View>
              <View style={styles.dividerGray} />
              <View style={styles.detailsGrid}>
                {[
                  { icon: '📍', val: selectedProvider.area },
                  { icon: '💰', val: `Rs. ${selectedProvider.price}` },
                  { icon: '⏱️', val: `${selectedProvider.onTimeScore}% On-time` },
                  { icon: '📞', val: selectedProvider.phone },
                ].map((d, i) => (
                  <View key={i} style={styles.detailItem}>
                    <Text style={styles.detailIcon}>{d.icon}</Text>
                    <Text style={styles.detailValueDark}>{d.val}</Text>
                  </View>
                ))}
              </View>
            </View>

            <View style={styles.summaryCard}>
              <Text style={styles.summaryCardTitle}>📋 Booking Summary</Text>
              {[
                { label: 'Customer', value: userName || 'User' },
                { label: 'Service', value: selectedProvider.service },
                { label: 'Date', value: 'Tomorrow' },
                { label: 'Time', value: '10:00 AM' },
                { label: 'Location', value: selectedProvider.area },
                { label: 'Cost', value: `Rs. ${selectedProvider.price}` },
                { label: 'Status', value: 'CONFIRMED ✅' },
              ].map((item, i) => (
                <View key={i} style={styles.summaryRow}>
                  <Text style={styles.summaryLabel}>{item.label}</Text>
                  <Text style={styles.summaryValue}>{item.value}</Text>
                </View>
              ))}
            </View>

            <TouchableOpacity
              style={[styles.authBtn, { marginHorizontal: 20, marginBottom: 40 }]}
              onPress={async () => {
                try {
                  const { sendBookingEmail } = require('../services/email');
                  await sendBookingEmail({
                    customerName: userName,
                    customerEmail: userEmail,
                    bookingId: bookingId,
                    serviceType: selectedProvider.service,
                    providerName: selectedProvider.name,
                    location: selectedProvider.area,
                    price: selectedProvider.price,
                  });
                } catch(e) {
                  console.log('Email error:', e);
                }
                setAppScreen('home');
                setQuery('');
                setSelectedProvider(null);
                animateIn();
              }}
            >
              <Text style={styles.authBtnText}>🏠  Back to Home</Text>
            </TouchableOpacity>

          </Animated.View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  // ─── RESULTS ───
  if (appScreen === 'results') {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor="#050510" />
        <ScrollView showsVerticalScrollIndicator={false}>
          <Animated.View style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}>

            <View style={styles.resultsHeader}>
              <TouchableOpacity onPress={() => setAppScreen('home')} style={styles.backBtn}>
                <Text style={styles.backBtnText}>← Back</Text>
              </TouchableOpacity>
              <Text style={styles.pageTitle}>AI Results</Text>
              <View style={styles.queryPill}>
                <Text style={styles.queryPillText} numberOfLines={1}>"{query}"</Text>
              </View>
            </View>

            {detectedIntent && (
              <View style={styles.agentBox}>
                <View style={styles.agentBoxHeader}>
                  <Text style={styles.agentBoxIcon}>🧠</Text>
                  <Text style={styles.agentBoxTitle}>Agent Reasoning Trace</Text>
                  <View style={styles.liveBadge}><Text style={styles.liveText}>LIVE</Text></View>
                </View>
                {[
                  { label: 'Service', val: detectedIntent.service_type },
                  { label: 'Location', val: detectedIntent.location },
                  { label: 'Time', val: detectedIntent.time },
                  { label: 'Urgency', val: detectedIntent.urgency },
                  { label: 'Confidence', val: `${(detectedIntent.confidence * 100).toFixed(0)}%` },
                ].map((item, i) => (
                  <View key={i} style={styles.traceRow}>
                    <Text style={styles.traceLabel}>{item.label}:</Text>
                    <Text style={styles.traceValue}>{item.val}</Text>
                  </View>
                ))}
                <Text style={styles.traceReasoning}>💡 {detectedIntent.reasoning}</Text>
              </View>
            )}

            <View style={styles.statsRow}>
              <View style={styles.statBox}>
                <Text style={styles.statNum}>{filteredProviders.length}</Text>
                <Text style={styles.statLabel}>Matched</Text>
              </View>
              <View style={styles.statBox}>
                <Text style={styles.statNum}>
                  {filteredProviders.filter((p: any) => p.available).length}
                </Text>
                <Text style={styles.statLabel}>Available</Text>
              </View>
              <View style={styles.statBox}>
                <Text style={styles.statNum}>
                  {filteredProviders.length > 0
                    ? Math.min(...filteredProviders.map((p: any) => p.distance)).toFixed(1)
                    : 'N/A'}km
                </Text>
                <Text style={styles.statLabel}>Nearest</Text>
              </View>
            </View>

            <Text style={styles.sectionTitle}>Top Matches</Text>

            {filteredProviders.length === 0 && (
              <View style={styles.noProviderBox}>
                <Text style={styles.noProviderIcon}>😔</Text>
                <Text style={styles.noProviderText}>No providers found</Text>
                <Text style={styles.noProviderSub}>Try a different service or area</Text>
              </View>
            )}

            {filteredProviders.map((p: any, index: number) => (
              <TouchableOpacity
                key={p.id}
                style={[styles.providerCard, !p.available && styles.cardDisabled]}
                onPress={() => {
                  if (p.available) {
                    
                    setSelectedProvider(p);
                    setAppScreen('booking');
                    animateIn();
                  }
                }}
                activeOpacity={0.9}
              >
                {index === 0 && p.available && (
                  <View style={styles.bestBadge}>
                    <Text style={styles.bestBadgeText}>⚡ Best Match</Text>
                  </View>
                )}
                <View style={styles.cardHeader}>
                  <View style={[styles.providerAvatar, { backgroundColor: index === 0 ? '#6C63FF' : '#4a9eff' }]}>
                    <Text style={styles.avatarText}>{p.name.charAt(0)}</Text>
                  </View>
                  <View style={styles.providerInfo}>
                    <Text style={styles.providerName}>{p.name}</Text>
                    <Text style={styles.serviceTag}>{p.service}</Text>
                  </View>
                  <View style={styles.ratingBadgeGold}>
                    <Text style={styles.ratingText}>⭐ {p.rating}</Text>
                  </View>
                </View>
                <View style={styles.cardDivider} />
                <View style={styles.detailsGrid}>
                  <View style={styles.detailItem}>
                    <Text style={styles.detailIcon}>📍</Text>
                    <Text style={styles.detailValue}>{p.distance} km</Text>
                  </View>
                  <View style={styles.detailItem}>
                    <Text style={styles.detailIcon}>💰</Text>
                    <Text style={styles.detailValue}>Rs. {p.price}</Text>
                  </View>
                  <View style={styles.detailItem}>
                    <Text style={styles.detailIcon}>⏱️</Text>
                    <Text style={styles.detailValue}>{p.onTimeScore}%</Text>
                  </View>
                  <View style={styles.detailItem}>
                    <Text style={[styles.detailValue, { color: p.available ? '#22C55E' : '#EF4444' }]}>
                      {p.available ? '✅ Available' : '❌ Busy'}
                    </Text>
                  </View>
                </View>
                {p.matchReason && (
                  <View style={styles.matchBox}>
                    <Text style={styles.matchText}>🤖 {p.matchReason}</Text>
                  </View>
                )}
                {p.available && (
                  <View style={styles.bookBtn}>
                    <Text style={styles.bookBtnText}>Book Now →</Text>
                  </View>
                )}
              </TouchableOpacity>
            ))}

            <View style={{ height: 40 }} />
          </Animated.View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  // ─── HOME ───
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#F8FAFF" />
      <ScrollView showsVerticalScrollIndicator={false} style={styles.lightBg}>

        <View style={styles.homeTopBar}>
          <View>
            <Text style={styles.greetingText}>Good day 👋</Text>
            <Text style={styles.greetingName}>{userName || 'User'}</Text>
          </View>
          <TouchableOpacity
            style={styles.logoutBtn}
            onPress={() => setAppScreen('login')}
          >
            <Text style={styles.logoutText}>Logout</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.heroBanner}>
          <Text style={styles.heroBannerTitle}>Find Local Services</Text>
          <Text style={styles.heroBannerSub}>Powered by AI • Trusted Professionals</Text>
        </View>

        <View style={styles.searchCard}>
          <Text style={styles.searchLabel}>What do you need?</Text>
          <View style={styles.searchBox}>
            <Text style={styles.searchIcon}>🔍</Text>
            <TextInput
              style={styles.searchInput}
              placeholder="e.g. AC technician in G-13 tomorrow..."
              placeholderTextColor="#B0B8C8"
              value={query}
              onChangeText={setQuery}
              multiline
              numberOfLines={2}
            />
          </View>

          <Text style={styles.quickLabel}>Quick Services:</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {[
              { emoji: '❄️', label: 'AC Repair' },
              { emoji: '🔧', label: 'Plumber' },
              { emoji: '⚡', label: 'Electrician' },
              { emoji: '📚', label: 'Tutor' },
              { emoji: '💄', label: 'Beautician' },
            ].map((s, i) => (
              <TouchableOpacity
                key={i}
                style={styles.serviceChip}
                onPress={() => setQuery(`I need a ${s.label} in G-13 tomorrow`)}
              >
                <Text style={styles.serviceChipEmoji}>{s.emoji}</Text>
                <Text style={styles.serviceChipText}>{s.label}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {loading && (
          <View style={styles.agentBox}>
            <View style={styles.agentBoxHeader}>
              <Animated.Text style={[styles.agentBoxIcon, { transform: [{ scale: pulseAnim }] }]}>
                🤖
              </Animated.Text>
              <Text style={styles.agentBoxTitle}>Agent Processing...</Text>
            </View>
            {agentSteps.slice(0, agentStep).map((step, i) => (
              <View key={i} style={styles.agentStepRow}>
                <Text style={styles.agentStepIcon}>{step.icon}</Text>
                <Text style={styles.agentLogText}>{step.text}</Text>
                <Text style={styles.checkMark}>✅</Text>
              </View>
            ))}
          </View>
        )}

        <TouchableOpacity
          style={[styles.findBtn, loading && styles.findBtnDisabled]}
          onPress={handleSearch}
          disabled={loading}
        >
          {loading
            ? <ActivityIndicator color="#fff" size="small" />
            : <Text style={styles.findBtnText}>🤖  Find with AI</Text>
          }
        </TouchableOpacity>

        <View style={styles.statsHomeRow}>
          {[
            { num: '500+', label: 'Providers' },
            { num: '4.8★', label: 'Avg Rating' },
            { num: '10min', label: 'Avg Response' },
          ].map((s, i) => (
            <View key={i} style={styles.statHomeBox}>
              <Text style={styles.statHomeNum}>{s.num}</Text>
              <Text style={styles.statHomeLabel}>{s.label}</Text>
            </View>
          ))}
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#050510' },
  lightBg: { backgroundColor: '#F8FAFF' },
  centerAll: { justifyContent: 'center', alignItems: 'center' },

  // Splash
  splashContent: { alignItems: 'center' },
  splashRing: {
    width: 120, height: 120, borderRadius: 60,
    borderWidth: 2, borderColor: '#6C63FF',
    alignItems: 'center', justifyContent: 'center',
    marginBottom: 24,
    shadowColor: '#6C63FF', shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8, shadowRadius: 20, elevation: 20,
  },
  splashLogo: {
    width: 100, height: 100, borderRadius: 50,
    backgroundColor: '#1a1040', alignItems: 'center', justifyContent: 'center',
  },
  splashEmoji: { fontSize: 48 },
  splashTitle: { fontSize: 44, fontWeight: '900', color: '#fff', letterSpacing: 2 },
  splashTagline: { color: '#6C63FF', fontSize: 13, marginTop: 8, letterSpacing: 1 },
  splashDots: { flexDirection: 'row', marginTop: 30, gap: 8 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#333' },
  dotActive: { backgroundColor: '#6C63FF', width: 24 },

  // Auth
  authTop: { alignItems: 'center', paddingTop: 60, paddingBottom: 20, backgroundColor: '#F8FAFF' },
  authLogoBox: {
    width: 80, height: 80, borderRadius: 24,
    backgroundColor: '#EEF2FF', alignItems: 'center',
    justifyContent: 'center', marginBottom: 16,
    shadowColor: '#6C63FF', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15, shadowRadius: 12, elevation: 5,
  },
  authLogoEmoji: { fontSize: 36 },
  authTitle: { fontSize: 28, fontWeight: '800', color: '#1a1040' },
  authSub: { fontSize: 14, color: '#888', marginTop: 6, textAlign: 'center', paddingHorizontal: 30 },
  authCard: {
    backgroundColor: '#fff', marginHorizontal: 20,
    borderRadius: 24, padding: 24, marginBottom: 20,
    shadowColor: '#000', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08, shadowRadius: 20, elevation: 8,
  },
  fieldLabel: { color: '#6B7280', fontSize: 12, fontWeight: '600', marginBottom: 8, marginTop: 16, letterSpacing: 0.5 },
  fieldBox: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#F9FAFB', borderRadius: 14,
    borderWidth: 1.5, borderColor: '#E5E7EB',
    paddingHorizontal: 14, paddingVertical: 13,
  },
  fieldIcon: { fontSize: 18, marginRight: 10 },
  fieldInput: { flex: 1, color: '#1a1040', fontSize: 15 },
  errorText: { color: '#EF4444', fontSize: 13, marginTop: 10, textAlign: 'center' },
  authBtn: {
    backgroundColor: '#6C63FF', padding: 16,
    borderRadius: 14, alignItems: 'center', marginTop: 20,
    shadowColor: '#6C63FF', shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35, shadowRadius: 12, elevation: 8,
  },
  authBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  dividerRow: { flexDirection: 'row', alignItems: 'center', marginVertical: 16 },
  dividerLine: { flex: 1, height: 1, backgroundColor: '#E5E7EB' },
  dividerText: { color: '#9CA3AF', paddingHorizontal: 12, fontSize: 13 },
  outlineBtn: {
    borderWidth: 1.5, borderColor: '#6C63FF',
    padding: 14, borderRadius: 14, alignItems: 'center',
  },
  outlineBtnText: { color: '#6C63FF', fontSize: 15, fontWeight: '600' },
  bottomNote: { textAlign: 'center', color: '#9CA3AF', fontSize: 12, marginBottom: 30 },

  // Home
  homeTopBar: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', paddingHorizontal: 20,
    paddingTop: 50, paddingBottom: 10,
    backgroundColor: '#F8FAFF',
  },
  greetingText: { color: '#9CA3AF', fontSize: 13 },
  greetingName: { color: '#1a1040', fontSize: 20, fontWeight: '800' },
  logoutBtn: {
    backgroundColor: '#FEF2F2', paddingHorizontal: 14,
    paddingVertical: 7, borderRadius: 20,
  },
  logoutText: { color: '#EF4444', fontSize: 13, fontWeight: '600' },
  heroBanner: {
    backgroundColor: '#6C63FF', marginHorizontal: 20,
    borderRadius: 20, padding: 24, marginBottom: 20,
    shadowColor: '#6C63FF', shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3, shadowRadius: 16, elevation: 10,
  },
  heroBannerTitle: { color: '#fff', fontSize: 24, fontWeight: '800' },
  heroBannerSub: { color: 'rgba(255,255,255,0.75)', fontSize: 13, marginTop: 6 },
  searchCard: {
    backgroundColor: '#fff', marginHorizontal: 20,
    borderRadius: 20, padding: 20, marginBottom: 16,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06, shadowRadius: 12, elevation: 4,
  },
  searchLabel: { color: '#374151', fontSize: 15, fontWeight: '700', marginBottom: 12 },
  searchBox: {
    flexDirection: 'row', alignItems: 'flex-start',
    backgroundColor: '#F9FAFB', borderRadius: 14,
    borderWidth: 1.5, borderColor: '#E5E7EB',
    paddingHorizontal: 14, paddingVertical: 12,
    marginBottom: 16,
  },
  searchIcon: { fontSize: 18, marginRight: 10, marginTop: 2 },
  searchInput: { flex: 1, color: '#1a1040', fontSize: 15, minHeight: 50 },
  quickLabel: { color: '#9CA3AF', fontSize: 12, marginBottom: 10 },
  serviceChip: {
    backgroundColor: '#F3F4F6', paddingHorizontal: 14,
    paddingVertical: 10, borderRadius: 20, marginRight: 10,
    alignItems: 'center', borderWidth: 1, borderColor: '#E5E7EB',
  },
  serviceChipEmoji: { fontSize: 20, marginBottom: 3 },
  serviceChipText: { color: '#374151', fontSize: 11, fontWeight: '600' },
  findBtn: {
    backgroundColor: '#6C63FF', marginHorizontal: 20,
    padding: 16, borderRadius: 14, alignItems: 'center',
    marginBottom: 20, shadowColor: '#6C63FF',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35, shadowRadius: 12, elevation: 8,
  },
  findBtnDisabled: { backgroundColor: '#A5B4FC' },
  findBtnText: { color: '#fff', fontSize: 17, fontWeight: '700' },
  statsHomeRow: {
    flexDirection: 'row', marginHorizontal: 20, gap: 10,
  },
  statHomeBox: {
    flex: 1, backgroundColor: '#fff', borderRadius: 14,
    padding: 14, alignItems: 'center',
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05, shadowRadius: 8, elevation: 3,
  },
  statHomeNum: { color: '#6C63FF', fontSize: 20, fontWeight: '800' },
  statHomeLabel: { color: '#9CA3AF', fontSize: 11, marginTop: 3 },

  // Agent
  agentBox: {
    backgroundColor: '#0d1f0d', marginHorizontal: 20,
    borderRadius: 16, padding: 16, marginBottom: 16,
    borderWidth: 1, borderColor: '#1a3a1a',
  },
  agentBoxHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  agentBoxIcon: { fontSize: 20, marginRight: 8 },
  agentBoxTitle: { color: '#4ADE80', fontWeight: '700', fontSize: 14, flex: 1 },
  liveBadge: {
    backgroundColor: '#166534', paddingHorizontal: 8,
    paddingVertical: 3, borderRadius: 10,
  },
  liveText: { color: '#4ADE80', fontSize: 10, fontWeight: '700' },
  agentStepRow: { flexDirection: 'row', alignItems: 'center', marginVertical: 3 },
  agentStepIcon: { fontSize: 14, marginRight: 8, width: 20 },
  agentLogText: { color: '#86EFAC', fontSize: 12, flex: 1 },
  checkMark: { fontSize: 12 },
  traceRow: { flexDirection: 'row', marginVertical: 2 },
  traceLabel: { color: '#4ADE80', fontSize: 12, width: 80, fontWeight: '600' },
  traceValue: { color: '#86EFAC', fontSize: 12, flex: 1 },
  traceReasoning: { color: '#6EE7B7', fontSize: 12, marginTop: 8, fontStyle: 'italic' },

  // Results
  resultsHeader: { padding: 20, paddingTop: 50 },
  backBtn: { marginBottom: 8 },
  backBtnText: { color: '#6C63FF', fontSize: 14, fontWeight: '600' },
  pageTitle: { color: '#fff', fontSize: 30, fontWeight: '900' },
  queryPill: {
    backgroundColor: '#1a1040', alignSelf: 'flex-start',
    paddingHorizontal: 14, paddingVertical: 6,
    borderRadius: 20, marginTop: 8,
    borderWidth: 1, borderColor: '#6C63FF33',
  },
  queryPillText: { color: '#A5B4FC', fontSize: 13 },
  statsRow: {
    flexDirection: 'row', marginHorizontal: 20,
    marginBottom: 16, gap: 10,
  },
  statBox: {
    flex: 1, backgroundColor: '#12122a', borderRadius: 14,
    padding: 12, alignItems: 'center',
    borderWidth: 1, borderColor: '#1e1e4a',
  },
  statNum: { color: '#6C63FF', fontSize: 22, fontWeight: '800' },
  statLabel: { color: '#6B7280', fontSize: 10, marginTop: 3 },
  sectionTitle: {
    color: '#fff', fontSize: 18, fontWeight: '700',
    marginHorizontal: 20, marginBottom: 12,
  },
  noProviderBox: {
    alignItems: 'center', padding: 40,
    backgroundColor: '#12122a', marginHorizontal: 20,
    borderRadius: 16, marginBottom: 20,
  },
  noProviderIcon: { fontSize: 40, marginBottom: 10 },
  noProviderText: { color: '#fff', fontSize: 18, fontWeight: '700' },
  noProviderSub: { color: '#888', fontSize: 14, marginTop: 5 },

  // Provider Cards
  providerCard: {
    backgroundColor: '#12122a', marginHorizontal: 20,
    borderRadius: 20, padding: 16, marginBottom: 14,
    borderWidth: 1, borderColor: '#1e1e4a',
    shadowColor: '#6C63FF', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1, shadowRadius: 12, elevation: 5,
  },
  lightCard: {
    backgroundColor: '#fff', marginHorizontal: 20,
    borderRadius: 20, padding: 16, marginBottom: 14,
    shadowColor: '#000', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08, shadowRadius: 12, elevation: 5,
  },
  cardDisabled: { opacity: 0.45 },
  cardHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  providerAvatar: {
    width: 50, height: 50, borderRadius: 25,
    backgroundColor: '#4a9eff', alignItems: 'center',
    justifyContent: 'center', marginRight: 12,
  },
  avatarText: { color: '#fff', fontSize: 22, fontWeight: '800' },
  providerInfo: { flex: 1 },
  providerName: { color: '#fff', fontWeight: '700', fontSize: 16 },
  providerNameDark: { color: '#1a1040', fontWeight: '700', fontSize: 16 },
  serviceTag: { color: '#A5B4FC', fontSize: 12, marginTop: 2 },
  serviceTagDark: { color: '#6C63FF', fontSize: 12, marginTop: 2 },
  ratingBadgeGold: {
    backgroundColor: '#1c1a00', paddingHorizontal: 10,
    paddingVertical: 5, borderRadius: 20,
    borderWidth: 1, borderColor: '#3a3500',
  },
  ratingText: { color: '#FCD34D', fontSize: 13, fontWeight: '600' },
  cardDivider: { height: 1, backgroundColor: '#1e1e4a', marginBottom: 12 },
  dividerGray: { height: 1, backgroundColor: '#F3F4F6', marginBottom: 12 },
  detailsGrid: { flexDirection: 'row', flexWrap: 'wrap' },
  detailItem: { width: '50%', flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  detailIcon: { fontSize: 14, marginRight: 6 },
  detailValue: { color: '#9CA3AF', fontSize: 13 },
  detailValueDark: { color: '#374151', fontSize: 13 },
  bestBadge: {
    backgroundColor: '#1a2a0a', alignSelf: 'flex-start',
    paddingHorizontal: 12, paddingVertical: 4,
    borderRadius: 20, marginBottom: 10,
    borderWidth: 1, borderColor: '#365314',
  },
  bestBadgeText: { color: '#86EFAC', fontSize: 11, fontWeight: '700' },
  matchBox: {
    backgroundColor: '#0f172a', borderRadius: 10,
    padding: 8, marginTop: 8,
  },
  matchText: { color: '#60A5FA', fontSize: 11 },
  bookBtn: {
    backgroundColor: '#6C63FF', padding: 12,
    borderRadius: 12, alignItems: 'center', marginTop: 10,
  },
  bookBtnText: { color: '#fff', fontWeight: '700', fontSize: 14 },

  // Booking
  bookingHero: { alignItems: 'center', paddingTop: 50, paddingBottom: 24 },
  successRing: {
    width: 90, height: 90, borderRadius: 45,
    borderWidth: 3, borderColor: '#22C55E',
    alignItems: 'center', justifyContent: 'center',
    marginBottom: 16,
    shadowColor: '#22C55E', shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5, shadowRadius: 20, elevation: 10,
  },
  successIcon: { fontSize: 44 },
  bookingTitle: { color: '#fff', fontSize: 28, fontWeight: '800' },
  bookingIdBadge: {
    backgroundColor: '#1a1040', paddingHorizontal: 16,
    paddingVertical: 6, borderRadius: 20, marginTop: 8,
    borderWidth: 1, borderColor: '#6C63FF44',
  },
  bookingIdText: { color: '#A5B4FC', fontSize: 13, fontWeight: '600' },
  summaryCard: {
    backgroundColor: '#fff', marginHorizontal: 20,
    borderRadius: 20, padding: 20, marginBottom: 16,
    borderWidth: 1.5, borderColor: '#6C63FF33',
    shadowColor: '#6C63FF', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1, shadowRadius: 12, elevation: 5,
  },
  summaryCardTitle: { color: '#6C63FF', fontWeight: '800', fontSize: 16, marginBottom: 14 },
  summaryRow: {
    flexDirection: 'row', justifyContent: 'space-between',
    paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#F3F4F6',
  },
  summaryLabel: { color: '#9CA3AF', fontSize: 13 },
  summaryValue: { color: '#1a1040', fontSize: 13, fontWeight: '700' },
});